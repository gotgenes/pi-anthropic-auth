---
issue: 94
issue_title: "Run the OAuth transport without nodejs_compat: Web Crypto hashing and a portable env read"
---

# Run the OAuth transport without Node.js APIs

## Release Recommendation

**Release:** ship independently

Issue #94 is not part of any `docs/architecture.md` roadmap batch; it follows the v3.8.0 public entry ([#93]) on its own.

## Problem Statement

The public `@gotgenes/pi-anthropic-auth/oauth-transport` entry ([#93]) is meant for pi-ai `Models` hosts such as a pi-durable harness in a Cloudflare Worker.
Its runtime import closure uses two Node-only APIs:

| Use | Where | Without Node compat |
| --- | --- | --- |
| `createHash("sha256")` from `node:crypto` | `src/billing-header.ts`, `buildBillingHeaderValue` (both hashes) | the module does not load: `No such module "node:crypto"` |
| `process.env` | `src/debug.ts` (`PI_ANTHROPIC_AUTH_DEBUG`), `src/claude-code-version.ts` (`PI_ANTHROPIC_AUTH_CLAUDE_CODE_VERSION`, as default parameters) | `process` is undefined, so every OAuth request fails with a `ReferenceError` |

Both failure modes were reproduced in workerd (see Design Overview); nothing else in the closure is Node-specific.

Planning found the premise is now date-dependent.
Cloudflare enables `nodejs_compat` and `nodejs_compat_v2` by default for compatibility dates of 2026-08-04 or later ([changelog](https://developers.cloudflare.com/changelog/post/2026-08-04-nodejs-compat-default)), and pi-durable's own Workers tests run on `2026-10-01`.
The change still matters for a Worker on an older compatibility date without the flag, a Worker that turns Node off (`no_nodejs_compat` plus `no_nodejs_compat_v2`), and any runtime without Node APIs.
The operator chose to proceed.

## Goals

- The `./oauth-transport` runtime import closure has no `node:*` imports and no unguarded `process` access.
- Billing headers are byte-identical to today's for the same inputs, including non-ASCII text and a lone surrogate at a sampled position.
- `PI_ANTHROPIC_AUTH_DEBUG` and `PI_ANTHROPIC_AUTH_CLAUDE_CODE_VERSION` still work from `process.env` wherever it exists, exactly as today in Pi.
- A test fails if a Node-only API re-enters the closure.
- The README's `nodejs_compat` limitation matches the new behavior.
- Not breaking: Pi's behavior, the public exports, and their signatures are unchanged; only internal functions become `async`.

## Non-Goals

- **Reading `PI_ANTHROPIC_AUTH_*` from the request's `options.env`.**
  The issue proposed it, mirroring pi-ai's `getProviderEnvValue`, but it does not reach the motivating host: pi-durable's `ConversationStreamOptions` has no `env` field, and `Models.applyAuth` merges `env` only from the caller's options or an api-key credential, never from an OAuth login.
  The operator declined it, along with a new host option on `AnthropicOAuthStreamOptions` (a typed `readClaudeCodeVersion` or a generic `readEnv`).
  A Node-free host therefore gets the defaults: no debug logging and no version override.
  The `readEntrypoint` option is the precedent to follow if a host later asks; no follow-up issue is filed, because none has.
- **Whether a pi-durable host can drop Node compat entirely.**
  That rests on pi-ai and pi-durable, not this package; the guard here answers it only for our closure.
- **A real Workers-runtime test.**
  Miniflare/workerd was prototyped and works, but costs about 211 MB of `node_modules` (147 MB workerd binary, measured) and a Miniflare 5 API that changed this week; the operator chose the `node:vm` sandbox.
- **A synchronous SHA-256** (`@noble/hashes`, which would be the first runtime dependency, or a hand-written one).
- **`src/index.ts` and `src/extension-config.ts`**, which import `node:url`, `node:fs`, and `node:path`.
  They are the Pi extension entry, outside the public closure.

## Background

- `src/oauth-transport.ts` is the public entry.
  Its runtime closure is `billing-header`, `billing-version-sync`, `claude-code-version`, `request-shaping`, `debug`, `system-prompt-shaping`, `system-prompt-sections`, `thread-continuation`, `version-rejection`, `constants`, and `anthropic-message`; `host-transport` and `@earendil-works/pi-ai` are imported as types only, so the bundled closure has no external imports at all.
- `buildBillingHeaderValue(messageText, version, entrypoint)` computes two SHA-256 hex prefixes (`cch` over the first user text, the `cc_version` suffix over salt + sampled characters + version).
  It is called from `prependBillingHeader` in `src/request-shaping.ts` (inside `onPayload`) and three times inside `createBillingVersionSync` in `src/billing-version-sync.ts` (inside the injected `fetch`).
  Every caller already runs in async code.
- `test/billing-header-fixtures.ts`' `buildExpectedBillingHeader` is a deliberately independent `node:crypto` implementation of the recipe, used as the oracle across `request-shaping`, `billing-version-sync`, and `oauth-transport` tests.
  It keeps `node:crypto`: tests run in Node, and an oracle built on the new code would make every assertion vacuous.
- `test/package-exports.test.ts` already pins one closure property (it never reaches `@earendil-works/pi-coding-agent`); the new guard pins another.
- AGENTS.md: a change to import specifiers needs the live `pi -ne -e` repro before it is done, because pi's loader resolves modules differently from vitest.
- eslint's `@typescript-eslint/await-thenable` is on for `test/`, so a test cannot `await` a function before it becomes `async`.

## Design Overview

### Hashing with Web Crypto

`src/billing-header.ts` gains a private helper below `buildBillingHeaderValue`:

```typescript
async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
```

`buildBillingHeaderValue` becomes `async` and returns `Promise<string | undefined>`.
`crypto.subtle` is a global in Node >= 19 (the `engines` floor is 22), Bun, Deno, Workers, and browsers.
`Uint8Array.prototype.toHex` is not used: it is newer than the ES2024 target.

Measured equivalence (Node 26): `crypto.subtle.digest` over `TextEncoder` bytes equals `createHash("sha256").update(text)` on 2,009 strings, including random UTF-16 with lone surrogates.
That case is reachable: a sampled position (4, 7, 20) can split an emoji, so `sampledCharacters` can hold a lone surrogate, and both encoders turn it into U+FFFD.
The prototype emitted the same header in Node and in workerd with Node off: `cc_version=2.1.323.7c0; cc_entrypoint=sdk-cli; cch=86a20;` for `"hello world, a test"`.
Both prototypes ran on a scratch copy of `src/` patched with the design below (Web Crypto plus a `typeof process` guard).

### Async callers

- `src/request-shaping.ts`: a preparatory step splits `prependBillingHeader` so the exported function builds the header and the helper only prepends it.
  After it, the conversion adds one `await` in `shapeAnthropicOAuthPayload`, which becomes `async` and returns `Promise<unknown>`, and the helper stays sync and pure:

  ```typescript
  const billingHeader = await buildBillingHeaderValue(
    getFirstUserText(normalizedMessages),
    resolveClaudeCodeVersion(),
    entrypoint,
  );
  const finalSystem = prependBillingBlock(shapedSystem, billingHeader);
  ```

- `src/billing-version-sync.ts`: a preparatory step adds a `headerAt(version)` closure inside `createBillingVersionSync`, capturing `firstUserText` and `entrypoint`, so its three `buildBillingHeaderValue` calls become one.
  The conversion then makes `headerAt`, `rebuildBody`, `attachToContinuation`, `prepareOutgoing`, and `planRecovery` `async`; `syncFetch` is already `async` and awaits them.
  `rebuildBody` can build both headers with `Promise.all`.
- `src/oauth-transport.ts` needs no textual change: `onPayload` is already `async` and returns the shaping result, and `return-await` (`error-handling-correctness-only`) does not fire outside a `try`.
  `shapeAnthropicOAuthPayload` is not a public export, so no public signature changes.

### A guarded environment read

New module `src/process-environment.ts`:

```typescript
/**
 * The host's process environment, or an empty one on a runtime without
 * `process`, such as a Cloudflare Worker without Node compat (Issue #94).
 */
export function processEnvironment(): Readonly<
  Record<string, string | undefined>
> {
  return typeof process === "undefined" ? {} : process.env;
}
```

- `src/claude-code-version.ts`: the default parameters of `resolveClaudeCodeVersion` and `hasClaudeCodeVersionOverride` become `environment: Readonly<Record<string, string | undefined>> = processEnvironment()`.
  The explicit-argument tests (`resolveClaudeCodeVersion({})`) keep working.
- `src/debug.ts`: `isDebugEnabled` and `isToolUseOnlyDebugEnabled` read through one private `currentDebugMode()` that calls `getDebugMode(processEnvironment()[DEBUG_ENV])`.

Both consumers share the one guard, so a single dispatch point decides whether `process` exists.
The probe file `src/_probe94.ts` (deleted) confirmed `typeof process === "undefined"` passes `@typescript-eslint/no-unnecessary-condition` and `tsc`; `globalThis.process?.env` would trip it, since `@types/node` types `process` as always defined.

### The guard: a Node-free sandbox

New `test/portable-transport.test.ts`:

1. Bundle `src/oauth-transport.ts` with esbuild (`bundle: true`, `platform: "neutral"`, `format: "iife"`, `globalName`, `write: false`).
   With `platform: "neutral"` esbuild resolves no Node builtin, so a `node:*` import fails the build: `Could not resolve "node:crypto"` (measured on today's code).
2. Evaluate the bundle with `node:vm` in a context holding only web-standard globals: `crypto`, `TextEncoder`, `TextDecoder`, `Request`, `Response`, `Headers`, `URL`, `AbortController`, `console`.
   A control assertion pins that `typeof process` and `typeof require` are `"undefined"` inside the context.
3. Drive `createAnthropicOAuthStreamSimple` with a fake delegate that calls `options.onPayload` and then `options.fetch`, and a caller `fetch` stub, through the paths that read the environment and build headers:
   - a create request whose stub answers a `claude_code_version_too_old` 400 naming a higher floor and then a 200, which exercises shaping, `recordRequest`, `prepareOutgoing`, `planRecovery`, `rebuildBody`, and `debugLog`;
   - a message-thread continuation body without `system`, which exercises `attachToContinuation`.
4. Assert the headers sent equal `buildExpectedBillingHeader` (the `node:crypto` oracle), so the sandbox also pins byte-identity in a Node-free realm.

Measured on the prototype: the sandbox run fails with `ReferenceError: process is not defined` once the hash is fixed but `process` is unguarded, and passes with both fixed, in about 30 ms including the build.

`esbuild` becomes a direct devDependency at the version already in the lockfile (0.28.2, via vite); pnpm does not hoist it, so the test cannot import it otherwise.
`pnpm-workspace.yaml` already allows its build script.

### Edge cases

- The version override throwing on a malformed value still throws inside `onPayload` or the `fetch` wrapper, so the error still arrives on the delegate's stream; the wrapper still throws nothing of its own.
- `recordRequest` still runs in `onPayload` before `fetch` reads `firstUserText`; the async conversion does not reorder them.
- Pi under Bun: `crypto.subtle` and `process` both exist, so nothing changes.

## Module-Level Changes

| File | Change |
| --- | --- |
| `src/request-shaping.ts` | Step 1: split `prependBillingHeader` into the header build (moved into `shapeAnthropicOAuthPayload`) and a sync `prependBillingBlock(system, billingHeader)`. Step 4: `shapeAnthropicOAuthPayload` becomes `async`. |
| `src/billing-version-sync.ts` | Step 2: add the `headerAt(version)` closure. Step 4: `headerAt`, `rebuildBody`, `attachToContinuation`, `prepareOutgoing`, `planRecovery` become `async`. |
| `src/billing-header.ts` | Step 4: drop `node:crypto`; add `sha256Hex`; `buildBillingHeaderValue` becomes `async`. Update the header comment. |
| `src/process-environment.ts` | Step 5: new, `processEnvironment()`. |
| `src/claude-code-version.ts` | Step 5: default parameters read `processEnvironment()`; the parameter type drops `NodeJS.ProcessEnv`. |
| `src/debug.ts` | Step 5: read through `currentDebugMode()` and `processEnvironment()`. |
| `src/oauth-transport.ts` | Predicted unchanged (see Async callers). |
| `src/system-prompt-shaping.ts` | Predicted unchanged: it calls `debugLog` and `isToolUseOnlyDebugEnabled`, whose signatures do not change. |
| `test/billing-header.test.ts` | Step 3: new, the non-ASCII byte pins; step 4 adds `await`. |
| `test/request-shaping.test.ts` | Step 4: the `shapedMessages` helper becomes `async`; 27 call sites gain `await` (13 direct `shapeAnthropicOAuthPayload(` calls plus 14 `shapedMessages(` calls, re-counted with `rg -c`), and their test callbacks become `async`. |
| `test/pi-anthropic-ordering-experiment.test.ts` | Step 4: `shapedAssistantBlockTypes` becomes `async`; its 3 callers gain `await`. |
| `test/portable-transport.test.ts` | Step 5: new, the sandbox guard. |
| `test/billing-header-fixtures.ts` | Predicted unchanged: the oracle stays on `node:crypto` and stays sync. |
| `test/billing-version-sync.test.ts`, `test/oauth-transport.test.ts`, `test/index-registration.test.ts`, the drift tests | Predicted unchanged: they drive the already-async `onPayload`/`fetch` (confirmed by the Tidy-First assessor). |
| `test/claude-code-version.test.ts` | Predicted unchanged: the default-parameter change is pinned through `process.env` by `withVersionOverride` callers and, Node-free, by the sandbox. |
| `test/package-exports.test.ts` | Predicted unchanged. |
| `package.json`, `pnpm-lock.yaml` | Step 5: `esbuild` devDependency. |
| `README.md` | Step 6: rewrite the `nodejs_compat` limitation under "Use the transport outside Pi". |
| `docs/architecture.md` | Step 6: "Public entry for other pi-ai hosts" gains the Node-free closure and its guard; "Related files" gains `src/process-environment.ts`, and the `src/billing-header.ts` entry names Web Crypto. |
| `AGENTS.md` | Step 6: Current Status gains an item; Local Files gains `src/process-environment.ts`; Coverage areas gains `test/billing-header.test.ts` and `test/portable-transport.test.ts`. |

No export is removed or renamed.
Greps run at planning time: `createHash|sha256|node:crypto|process\.env|nodejs_compat|shapeAnthropicOAuthPayload|buildBillingHeaderValue` over `README.md`, `AGENTS.md`, `docs/*.md`, and `.pi/skills`.
The only stale claim found is README line 128; the `anthropic` skill's mention of `buildBillingHeaderValue` (build probe headers with it) stays true.
`docs/architecture.md`'s Mermaid blocks model call order, which the change does not alter.

## Test Impact Analysis

1. Newly possible: a direct test of `buildBillingHeaderValue` (none exists; it was only covered through shaping), and a whole-closure test in a realm without Node globals.
2. Redundant: none.
   The oracle assertions across the existing suites stay the main byte-identity pin; the new non-ASCII cases cover the input class they never reached.
3. Kept as-is: every suite that drives `onPayload` or `fetch`, because the async conversion is internal to them.

The guard's input domain is the closure's set of environment reads and header builds.
The sandbox drives every one of them: `resolveClaudeCodeVersion` (shaping, `prepareOutgoing`, `planRecovery`), `hasClaudeCodeVersionOverride` (`targetVersion`, `planRecovery`), `isToolUseOnlyDebugEnabled` (request and prompt shaping), `isDebugEnabled` (`debugLog`), and `buildBillingHeaderValue` (shaping, `rebuildBody`, `attachToContinuation`).
An unguarded read on a path the sandbox does not drive would slip through; today there is none.

## Invariants at risk

| Invariant | Constituency | Pinned by |
| --- | --- | --- |
| Billing header bytes unchanged | every OAuth user; Anthropic validates `cch` and the suffix | the `node:crypto` oracle across `request-shaping`, `billing-version-sync`, and `oauth-transport` tests; new `test/billing-header.test.ts`; the sandbox's oracle assertion |
| Shaping and the sync build the same header string (the exact-string rebuild) | the version raise, recovery, and continuation splice ([#74], [#75], [#90]) | `test/billing-version-sync.test.ts` (unchanged), which asserts each rebuilt header against the oracle |
| `PI_ANTHROPIC_AUTH_*` from `process.env` in Pi | Pi users | `withVersionOverride` callers in `test/billing-version-sync.test.ts` and `test/request-shaping.test.ts`; the live repro |
| The closure never reaches `pi-coding-agent` | non-Pi hosts ([#93]) | `test/package-exports.test.ts` |
| The wrapper throws nothing of its own | every host | `test/oauth-transport.test.ts` (unchanged) |

## TDD Order

1. **refactor: build the billing header in `shapeAnthropicOAuthPayload`** (Tidy-First, recommended).
   Prepares step 4: today `prependBillingHeader` both builds the header (the part going async) and prepends it (pure); after the split the conversion is one `await` and the helper stays sync.
   Move the `buildBillingHeaderValue(getFirstUserText(normalizedMessages), resolveClaudeCodeVersion(), entrypoint)` call into `shapeAnthropicOAuthPayload`, and rename the helper `prependBillingBlock(system, billingHeader: string | undefined)`.
   Verify: `pnpm test test/request-shaping.test.ts && pnpm run check`, unchanged tests green.
2. **refactor: build each sync header through one closure** (Tidy-First, optional, adopted because it shrinks step 4).
   Add `headerAt(version)` inside `createBillingVersionSync`; `rebuildBody` and `attachToContinuation` call it instead of repeating `buildBillingHeaderValue(firstUserText, …, entrypoint)`.
   Verify: `pnpm test test/billing-version-sync.test.ts && pnpm run check`.
3. **test: pin billing header bytes for non-ASCII text** — new `test/billing-header.test.ts`, written sync against today's code (`await-thenable` forbids awaiting it yet).
   `describe("buildBillingHeaderValue")` with cases compared to `buildExpectedBillingHeader`: accented Latin (`"héllo wörld"`), CJK, an emoji whose surrogates straddle sampled position 4 (`"abc😀 sampled"`, `"abcd😀 split"`), plus the empty-text `undefined` case.
   These are invariant pins: green before the change.
   Killing mutation: pass `"latin1"` as the second argument to both `.update(…)` calls in `buildBillingHeaderValue`; every non-ASCII case goes red and an ASCII control stays green (measured with the equivalent `& 0xff` byte mapping).
   Commit: `test: pin billing header bytes for non-ASCII text`.
4. **refactor: hash the billing header with Web Crypto** — `src/billing-header.ts` (`sha256Hex`, `async` builder), `src/request-shaping.ts` (`async` export), `src/billing-version-sync.ts` (`async` internals), and the awaits in `test/billing-header.test.ts`, `test/request-shaping.test.ts` (27 sites, helper `shapedMessages` made `async`), and `test/pi-anthropic-ordering-experiment.test.ts` (helper `shapedAssistantBlockTypes` plus 3 callers).
   One commit, because the signature change breaks every awaited call site at the type level.
   `refactor:`, not `feat:`: `process` is still unguarded, so no host can observe a difference yet.
   Killing mutation for the step-3 pins, now against the new code: encode with `Uint8Array.from(text, (c) => c.charCodeAt(0) & 0xff)` instead of `new TextEncoder().encode(text)`; the non-ASCII pins go red (measured on four non-ASCII strings; the ASCII control stays equal).
   Verify: `pnpm test && pnpm run check && pnpm run lint`.
   Commit: `refactor: hash the billing header with Web Crypto`.
5. **feat: run the OAuth transport without Node.js APIs** — red first: add `test/portable-transport.test.ts` and the `esbuild` devDependency (`pnpm add -D esbuild@0.28.2`, commit the lockfile); the sandbox run fails with `ReferenceError: process is not defined` (measured on the prototype).
   Green: add `src/process-environment.ts`; route `src/claude-code-version.ts`' defaults and `src/debug.ts` through it.
   Killing mutations, one per equivalence class:
   - make `processEnvironment` return `process.env` unconditionally → the sandbox goes red with `ReferenceError` (guard class);
   - in `src/debug.ts`, read `process.env.PI_ANTHROPIC_AUTH_DEBUG` directly instead of through `processEnvironment()` → red (a consumer bypassing the guard);
   - add `import { createHash } from "node:crypto";` plus a use of it in `src/billing-header.ts` → the build fails with `Could not resolve "node:crypto"` (import class; measured on today's code);
   - add `process` to the vm context → the `typeof process` control assertion goes red (proves the control discriminates).
   Verify: `pnpm test && pnpm run check && pnpm run lint && pnpm fallow:dead-code`, then the live repro: `pi --model anthropic/claude-haiku-4-5 -ne --no-session --tools read,grep,find,ls -e ./src/index.ts -p "reply with exactly: PONG"`, which carries this repo's `AGENTS.md` and so needs a valid billing header.
   Commit: `feat: run the OAuth transport without Node.js APIs, so Workers need no nodejs_compat`.
6. **docs: document the Node-free transport** — `README.md` limitation, `docs/architecture.md`, `AGENTS.md` (see Module-Level Changes).
   The README states that the transport uses only web-standard APIs, so a Worker runs it without `nodejs_compat`; that a compatibility date of 2026-08-04 or later turns Node compat on anyway; and that `PI_ANTHROPIC_AUTH_DEBUG` and `PI_ANTHROPIC_AUTH_CLAUDE_CODE_VERSION` are read from `process.env` only where it exists, so a Node-free host gets the defaults.
   Verify: `pnpm run lint`.
   Commit: `docs: document the Node-free OAuth transport`.

## Risks and Mitigations

- **Web Crypto and `node:crypto` disagree on some input.**
  Measured equal on 2,009 strings including lone surrogates; the oracle stays `node:crypto`, so any divergence fails every header assertion.
- **A missed `await` in a test.**
  `as`-casting a `Promise<unknown>` to a payload type is a `tsc` error (TS2352), and `assert.equal(shapeAnthropicOAuthPayload(payload), payload)` fails at runtime; step 4 verifies with both.
- **Pi's loader treats the changed imports differently from vitest.**
  The step-5 live repro covers it.
- **The vm sandbox is not workerd.**
  It checks the property that matters (no Node globals, no Node builtins) rather than Workers fidelity; Miniflare was prototyped green with `no_nodejs_compat,no_nodejs_compat_v2` on 2026-12-01 and with no flags on 2026-08-03, so the sandbox's verdict matched workerd's on both the failing and the fixed code.
- **A future runtime import of `@earendil-works/pi-ai` enters the closure.**
  The bundle would then inline or fail to resolve pi-ai, and the guard goes red; that is the right moment to decide whether pi-ai's own closure is Node-free.

## Open Questions

- None blocking.
  Whether a host option for the version override is worth adding is deferred until a Node-free host asks (see Non-Goals).

[#74]: https://github.com/gotgenes/pi-anthropic-auth/issues/74
[#75]: https://github.com/gotgenes/pi-anthropic-auth/issues/75
[#90]: https://github.com/gotgenes/pi-anthropic-auth/issues/90
[#93]: https://github.com/gotgenes/pi-anthropic-auth/issues/93
