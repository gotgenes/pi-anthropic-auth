---
issue: 93
issue_title: "Let hosts other than the coding agent use the OAuth transport: an exports entry and an optional pi-coding-agent peer"
---

# Public OAuth transport entry for pi-ai hosts

## Release Recommendation

**Release:** ship independently

Issue #93 is not part of any `docs/architecture.md` roadmap batch; it adds a public entry point and a helper without changing anything a Pi user observes (a minor bump).

## Problem Statement

Issue #93 (third-party, `zolped`) runs this package's request shaping outside Pi's coding agent: a Cloudflare Worker hosting Pi Durable (`@earendil-works/pi-durable`), which calls `createAnthropicOAuthStreamSimple` around pi-ai's Anthropic transport, the way `src/index.ts` registers it for Pi.
It works, with two frictions:

1. `@earendil-works/pi-coding-agent` is a required peer, so pnpm and npm install the whole coding-agent tree into a host that never loads it (and that tree once failed the reporter's audit on `cross-spawn`).
2. The package has no `main` or `exports`, so there is no public import path and no types: the reporter aliases a file path in the bundler and keeps a hand-written `.d.ts`.

Planning found a third gap the issue does not name.
Every pi-ai `Models` host (pi-durable included) has to hand-assemble a wrapped `Provider` to reach the one seam that covers the whole request, and the host-native alternative silently loses half of what the wrapper does (see Background).

## Goals

- `@gotgenes/pi-anthropic-auth/oauth-transport` is a public, semver-covered entry: `createAnthropicOAuthStreamSimple`, `isAnthropicOAuthToken`, `withAnthropicOAuthShaping`, and their option and function types.
- Its types ship as a rolled-up declaration bundle (`types` → `dist/oauth-transport.d.ts`, `default` → the source), the convention `@gotgenes/pi-subagents` and `@gotgenes/pi-permission-system` use, so a consumer's strictness flags and module resolution do not type-check our source.
- `@earendil-works/pi-coding-agent` becomes an optional peer: a host that imports only the transport no longer gets it installed; Pi, which never installs peers, is unaffected.
- A new `withAnthropicOAuthShaping(provider, options?)` wraps any pi-ai `Provider<"anthropic-messages">`, so a pi-ai `Models` host shapes Anthropic OAuth with one line: `models.setProvider(withAnthropicOAuthShaping(anthropicProvider()))`.
- The transport entry's import closure stays free of runtime `@earendil-works/pi-coding-agent` imports, pinned by a test.
- Not breaking.
  The `exports` map blocks deep imports of undocumented paths (`@gotgenes/pi-anthropic-auth/src/...`), which were never a published contract; Pi loads the extension through `pi.extensions` by filesystem path and never reads `exports`.
  The removed `learnedFloor` option was never reachable through a public entry.

## Non-Goals

- Declaring `@earendil-works/pi-durable` as a peer, optional or not.
  The transport imports nothing from it; the host hands in pi-ai's transport.
  An optional peer would assert a pi-durable range nothing tests (pnpm checks it whenever pi-durable is present), and pi-durable is young (25 versions since 2026-09-19).
  The operator chose a README example instead.
  Revisit only if we ship a pi-durable-specific adapter that imports pi-durable.
- A pi-durable extension built on its `beforeProviderRequest` hook.
  That hook sees only the request body, so it cannot reach `options.fetch`: message-thread continuations would go out header-less (the Issue [#88] 400), and the `cc_version` raise and rejection retry would be lost.
- Wrapping `Provider.stream` (the non-simple path).
  pi-durable calls only `streamSimple` (generation) and `completeSimple` (compaction, which delegates to `streamSimple`), and the Pi registration wraps only `streamSimple` too.
- Porting the transport off Node APIs.
  The closure reads `process.env` (`src/debug.ts`, `src/claude-code-version.ts`) and imports `node:crypto` (`src/billing-header.ts`); Cloudflare Workers need the `nodejs_compat` flag, which the reporter already runs.
  The README documents the requirement; nobody has asked for a port.
- Exporting `resolveBuiltinAnthropicStreamSimple` or the config-file machinery (`extension-config`, `entrypoint-setting`): hosts bring their own transport and their own label.
- An option to turn prompt sanitization off for non-Pi hosts (see Design Overview, "What shaping does for a non-Pi prompt").

## Background

### The package today

`package.json` has `imports` (`#src/*`, `#test/*`) but no `main` and no `exports`; `files` ships `src`, so every source file is in the tarball.
`.fallowrc.json` names `src/index.ts` as its only manual entry.
`dist/` is gitignored and holds stale artifacts of a pre-2.0 build (`anthropic-oauth.js`, …); nothing builds into it today.
The README's Development section still documents that dead build (`pnpm run build`, `dist/index.js`).

`src/oauth-transport.ts` imports only types from `@earendil-works/pi-ai`; its runtime closure is `billing-header`, `billing-version-sync`, `claude-code-version`, `request-shaping` and their imports (`debug`, `constants`, `system-prompt-*`, `thread-continuation`, `version-rejection`, `anthropic-message`).
`host-transport` is reached type-only.
Only `src/index.ts` imports `@earendil-works/pi-coding-agent` (`ExtensionAPI`, `getAgentDir`).

`AnthropicOAuthStreamOptions.learnedFloor` is documented as existing "so tests can observe it", but no caller passes it: `src/index.ts` passes only `readEntrypoint`, and `test/oauth-transport.test.ts` "shares the learned Claude Code floor across requests" relies on the default.

### How Pi installs and loads packages (verified in `~/development/pi/pi` at `741ea775c`)

- `package-manager.ts` installs managed packages with `--omit=peer` (pnpm, Bun) or `--legacy-peer-deps` (npm); `docs/packages.md` tells authors to declare host-provided packages as `"*"` peers.
- `resource-loader.ts` warns only when a host-provided package appears in `dependencies`; it never reads `peerDependenciesMeta`.
- `loader.ts` `resolveExtensionEntries` and `package-manager.ts` join `package.json` and `pi.extensions` paths on the filesystem; neither resolves through `exports`.

### How pi-durable reaches Anthropic (verified in `~/development/pi/pi/packages/durable` at `cf4351b2c`, published as 1.9.0)

1. The generation task calls `runtime.models.streamSimple(...)` (`src/harness/generation.ts:810`); compaction calls `runtime.models.completeSimple(...)` (`src/harness/compaction.ts:193`), which is `streamSimple(...).result()` in pi-ai.
2. `runtime.models` is the host's pi-ai `Models`, filled with `models.setProvider(...)` (pi-durable's README Quick Start).
3. pi-ai's `Models.applyAuth` resolves the OAuth token into `options.apiKey` and calls `provider.streamSimple(model, transcript, options)` (`packages/ai/src/models.ts`, `streamSimple`), exactly the call shape `createAnthropicOAuthStreamSimple` wraps and the `apiKey` its `sk-ant-oat` gate reads.
4. pi-durable passes a `sessionId` on every request (`generation.ts:321`), and pi-ai enables message threads by default on `api.anthropic.com` (`anthropic-messages.ts`, `supportsMessageThreads`), so pi-durable hosts receive thread continuations, which only the `fetch`-level splice (Issue [#90]) can give a billing header.
5. pi-durable's own `onPayload` (its `beforeProviderRequest` hooks) arrives as the caller `onPayload`, which the wrapper composes before its own shaping.

`createProvider` (`packages/ai/src/models.ts`) returns an object literal whose `stream`/`streamSimple` are arrow functions, so a spread copy with `streamSimple` replaced keeps every other member working.
`Provider` is exported from the pi-ai root (`dist/index.d.ts` re-exports `models.ts`), and `createModels` has shipped since pi-ai 0.80.0, below the `>=0.86.0` peer floor.
The installed devDependency (pi-ai 1.5.2) exports `./models` and `./providers/*` with `anthropicProvider(): Provider<"anthropic-messages">`.

### The established convention (`~/development/pi/pi-packages`)

`@gotgenes/pi-subagents` and `@gotgenes/pi-permission-system` export `{ "types": "./dist/<name>.d.ts", "default": "./src/<module>.ts" }`.
A `build:types` script runs `rollup -c rollup.dts.config.mjs` with `rollup-plugin-dts` (peer packages external), `prepack` runs it, and `verify:public-types` (`scripts/verify-public-types.sh`) packs the tarball, checks the bundle is self-contained, installs the tarball plus peers into a throwaway consumer, and runs `tsc` on a probe; CI runs that script.
This repo publishes with `pnpm publish` (`scripts/release/publish-released.sh`) after `pnpm install --frozen-lockfile`, so `prepack` runs with devDependencies present.

### Evidence status (measured at planning time unless marked)

| Claim | How it was produced | Result |
| --- | --- | --- |
| Self-reference resolves the subpath | vitest spike, `createRequire(...).resolve` and a dynamic `import()`, with both the plain-string and the `{ types, default }` export forms | resolves to `src/oauth-transport.ts`; passes with `dist/` absent |
| `tsc` survives a `types` target that does not exist | repo `tsc --noEmit` with the conditional form and no `dist/oauth-transport.d.ts` | 0 errors |
| The import closure avoids pi-coding-agent | vitest spike with `vi.mock("@earendil-works/pi-coding-agent", () => { throw … })` | subpath import resolves; the `"."` entry rejects with the probe as the error's `cause` |
| The closure test discriminates | same spike, mutated | killed by `import "@earendil-works/pi-coding-agent";` atop `src/oauth-transport.ts` and by a used value import in `src/debug.ts`; an unused named import survives (esbuild elides it, as a consumer's bundler would) |
| Declaration bundle | `rollup` + `rollup-plugin-dts` over `src/oauth-transport.ts`, pi-ai external | one 112-line file, sole import from `@earendil-works/pi-ai`, 0.9 s |
| Consumer type-check, source-only exports | throwaway consumer, `moduleResolution: "Bundler"`, `strict` | 0 errors; +`noUncheckedIndexedAccess` 4; +`noPropertyAccessFromIndexSignature` 23; `NodeNext` fails on extensionless imports |
| Consumer type-check, declaration bundle | same consumer against the bundle | 0 errors under all of the above, including `NodeNext` |
| Optional peer stops the install | `pnpm pack`, then `pnpm add <tarball> @earendil-works/pi-ai@1.5.2` in a bare consumer | `pi-coding-agent` installed: 1 with the required peer, 0 with `peerDependenciesMeta` optional; install 1.8 s |
| fallow picks up `exports` | `pnpm fallow:dead-code` with the map added | entry points 22 → 23, no issues |
| Reporter's runtime | reported in the issue | the transport runs in their Worker today (`nodejs_compat` inferred, not seen) |

## Design Overview

### Package manifest

```jsonc
{
  "exports": {
    ".": "./src/index.ts",
    "./oauth-transport": {
      "types": "./dist/oauth-transport.d.ts",
      "default": "./src/oauth-transport.ts"
    }
  },
  "files": ["src", "dist/oauth-transport.d.ts", "README.md", "CHANGELOG.md", "LICENSE"],
  "scripts": {
    "build:types": "rollup -c rollup.dts.config.mjs",
    "prepack": "pnpm run build:types",
    "verify:public-types": "bash scripts/verify-public-types.sh"
  },
  "peerDependenciesMeta": {
    "@earendil-works/pi-coding-agent": { "optional": true }
  }
}
```

`files` names the one declaration file rather than `dist`, so the stale artifacts in a developer's local `dist/` can never ship from a local pack.
The `"."` entry stays a plain string: nothing outside Pi imports the extension factory, and Pi does not read it.
`@earendil-works/pi-ai` stays a required peer: the transport's types and the delegate a host passes in both come from it.

### The public surface

`src/oauth-transport.ts` gains a module doc comment: it is the package's public `./oauth-transport` entry, its exports are semver-covered, and its import closure must not import `@earendil-works/pi-coding-agent` at runtime (pinned by `test/package-exports.test.ts`).
Its JSDoc leads with the host-neutral contract (the delegate is pi-ai's Anthropic `streamSimple`; shaping is gated on `sk-ant-oat`; a caller's `onPayload` and `fetch` are composed, not replaced) and moves the Pi-specific coverage narrative under a "Pi extension host" paragraph.
`readEntrypoint` documents that its label is sent verbatim in a header and must match `/^[a-z0-9][a-z0-9._-]*$/i`, the pattern `src/extension-config.ts` enforces for config-file labels; a host passing its own label owns that check.

Before the surface becomes public, the unused `learnedFloor` option is removed (adding an option later is minor; removing one is major).
The floor stays one per wrapper: `createAnthropicOAuthStreamSimple` creates it in its outer body, outside the per-request closure.
That also keeps `LearnedClaudeCodeFloor` out of the declaration bundle.

### `withAnthropicOAuthShaping`

```typescript
import type { Provider } from "@earendil-works/pi-ai";

/**
 * Returns a copy of `provider` whose `streamSimple` applies Anthropic OAuth
 * shaping.  Every other member is the original's.  One learned Claude Code
 * floor is shared by every request through the returned provider.
 */
export function withAnthropicOAuthShaping(
  provider: Provider<"anthropic-messages">,
  options?: AnthropicOAuthStreamOptions,
): Provider<"anthropic-messages"> {
  const streamSimple = createAnthropicOAuthStreamSimple(
    (model, context, streamOptions) =>
      provider.streamSimple(model, context, streamOptions),
    options,
  );
  return { ...provider, streamSimple };
}
```

The wrapper is created once per call, outside `streamSimple`, so the returned provider owns one floor.
The delegate is an arrow over `provider.streamSimple` rather than the bare method reference, so a provider whose members do use `this` keeps working.
It reads one member of the provider (`streamSimple`) and copies the rest, so the `Provider` parameter type is the narrowest that still lets the result be handed to `models.setProvider`.

A host's call site (the README example, type-checked by the `verify:public-types` probe):

```typescript
import { createModels } from "@earendil-works/pi-ai/models";
import { anthropicProvider } from "@earendil-works/pi-ai/providers/anthropic";
import { withAnthropicOAuthShaping } from "@gotgenes/pi-anthropic-auth/oauth-transport";

const models = createModels();
models.setProvider(withAnthropicOAuthShaping(anthropicProvider(), { readEntrypoint: () => "sdk-cli" }));
```

A second subscription registered under another provider id gets the same call, as `anthropic-2` does in Pi's config file.

### What shaping does for a non-Pi prompt

pi-durable's prompt is the host's own sections plus `codemode`.
`shapeSystemBlocks` rewrites only a block carrying Pi's preamble, and its unrecognized-preamble warning needs all of `tools`, `rules`, and `docs`, so a pi-durable prompt passes through untouched and silently.
The billing header, the `cc_version` raise, the rejection retry, and the continuation splice are what such a host gets.
One residual: `shapeSystemUpdateText` drops a `Removed system prompt section "docs".` notice by name, so a host that removes a section literally named `docs` loses that notice; an updated `docs` section is dropped only when it carries Pi's documentation anchors (corrected after the pre-completion review, which found the first wording overstated).
The README states it; no option is added until a host hits it.

### Edge cases

- A consumer whose bundler ignores the `types` condition still type-checks against the source, with the caveats measured above.
- A runtime with no bundler (plain Node importing from `node_modules`) cannot load `.ts` under `node_modules`; the README states that the entry targets bundlers, as Pi's own source-shipped packages do.
- An API-key request through the wrapped provider passes through untouched, as in Pi.

### Import graph

`src/oauth-transport.ts` gains a type-only import of `Provider` from `@earendil-works/pi-ai`, and no new local import, so no cycle is possible.

## Module-Level Changes

- `package.json`: `exports`, `peerDependenciesMeta`, `files`, three scripts, devDependencies `rollup` and `rollup-plugin-dts` (`pnpm add -D`, so `minimumReleaseAge` picks versions at least an hour old).
- `pnpm-lock.yaml`: the two devDependencies.
- `rollup.dts.config.mjs` (new): one input, `src/oauth-transport.ts` → `dist/oauth-transport.d.ts`, `external: [/^@earendil-works\//]`, `dts({ tsconfig: "./tsconfig.json" })`.
- `scripts/verify-public-types.sh` (new), adapted from `pi-subagents`:
  1. `pnpm pack` into a temp dir (runs `prepack`).
  2. Self-containment: every `from '...'` in `dist/oauth-transport.d.ts` names `@earendil-works/pi-ai`, and each public symbol is present.
  3. A bare consumer installs the tarball and `@earendil-works/pi-ai@<devDependency pin>` with `--ignore-workspace --ignore-scripts`.
  4. Asserts `node_modules/.pnpm` holds no `@earendil-works+pi-coding-agent@` directory.
  5. Runs `tsc` on a probe under `moduleResolution: "Bundler"`, `strict`, `skipLibCheck`, `noUncheckedIndexedAccess`, and `exactOptionalPropertyTypes`.
- `.github/workflows/ci.yml`: a `Verify public types` step in the `check` job after `Test`.
- `scripts/release/lib.sh`: `rollup.dts.config.mjs` joins `CLIFF_EXCLUDED_PATHS` (top-level tooling config absent from the tarball).
- `src/oauth-transport.ts`: drop `learnedFloor`; module doc comment and JSDoc rework; `withAnthropicOAuthShaping`.
- `test/package-exports.test.ts` (new): subpath resolution and the closure pin.
- `test/oauth-transport.test.ts`: a `withAnthropicOAuthShaping` describe block.
- `README.md`: a "Use the transport outside Pi" section (contract, wiring example, limitations, semver note); the Development commands block loses `pnpm run build` and gains `pnpm run verify:public-types`; "Load a Local Build" points at `src/index.ts` (or the repo directory) instead of the nonexistent `dist/index.js`.
- `docs/architecture.md`: a "Public entry for other pi-ai hosts" section after "Supported path for extension authors" (the seam, why not `beforeProviderRequest`, the prompt-shaping residual), and the Related files entry for `src/oauth-transport.ts`.
- `AGENTS.md`: Current Status gains an item for the public entry; Architecture notes the entry's closure constraint and semver status; Local Files item 3 names `withAnthropicOAuthShaping`; Commands gains `pnpm run verify:public-types` and `pnpm run build:types`; Testing Guidance's coverage list gains `test/package-exports.test.ts` and the helper.
- `.pi/skills/upstream-watch/SKILL.md`: two watchlist rows, `Models.applyAuth` handing the resolved OAuth token to `provider.streamSimple` as `options.apiKey`, and `createProvider` returning spread-safe arrow members (both `packages/ai/src/models.ts`, behavioral-silent for non-Pi hosts).

Predicted unchanged, and why:

- `src/index.ts`: it passes only `readEntrypoint`, so dropping `learnedFloor` does not touch it.
- `test/index-registration.test.ts`: registration is unchanged.
- `.fallowrc.json`: fallow reads `exports` as an entry (measured 22 → 23); whether its rollup plugin also claims `rollup.dts.config.mjs` and the two devDependencies is unmeasured — if `fallow dead-code` flags them, add the config file to `entry`.
- `.gitignore`: `dist` is already ignored.

## Test Impact Analysis

1. New tests enabled: the subpath's resolution and its import closure were untestable without an `exports` map; the helper is new.
2. Redundant tests: none; the helper reuses the wrapper, whose existing tests stay the authority on shaping.
3. Tests that stay as-is: all of `test/oauth-transport.test.ts`'s existing cases, including "shares the learned Claude Code floor across requests", which becomes the pin for step 1.

The `verify:public-types` script is the testable surface of the packaging steps; its expected outputs, measured above, are: a self-contained bundle importing only pi-ai, zero `pi-coding-agent` directories in the consumer, and a clean `tsc`.

## Invariants at risk

| Invariant | Constituency | Pin |
| --- | --- | --- |
| One learned floor per wrapper, shared across requests (Issue [#75]) | Pi users, and now each wrapped provider | `test/oauth-transport.test.ts` "shares the learned Claude Code floor across requests"; a new helper test for the provider |
| API-key requests pass through untouched | Pi API-key users; hosts mixing auth | existing `oauth-transport` tests; a helper test |
| Pi loads the extension from `pi.extensions` | every Pi user | live repro in step 2 (below); no unit test can see Pi's loader |
| Registration leaves the api registry untouched | Pi users | `test/index-registration.test.ts`, unchanged |

## TDD Order

1. **refactor: drop the unused learnedFloor option from the OAuth transport**
   - Remove `learnedFloor` from `AnthropicOAuthStreamOptions` and its destructuring; create the floor with `const learnedFloor = createLearnedClaudeCodeFloor()` in `createAnthropicOAuthStreamSimple`'s outer body; drop the `LearnedClaudeCodeFloor` type import; fix the interface and `@param` docs.
   - No new tests.
     Existing pin: moving `createLearnedClaudeCodeFloor()` into the returned per-request closure must turn "shares the learned Claude Code floor across requests" red; apply it once to confirm before committing.
   - Verify: `pnpm test && pnpm run check && pnpm run lint`.
2. **feat: export the OAuth transport as `@gotgenes/pi-anthropic-auth/oauth-transport`**
   - Red: `test/package-exports.test.ts` with `vi.mock("@earendil-works/pi-coding-agent", () => { throw new Error("pi-coding-agent reached from the transport entry"); })`:
     - `describe("./oauth-transport")`: `createRequire(import.meta.url).resolve("@gotgenes/pi-anthropic-auth/oauth-transport")` equals the path of `src/oauth-transport.ts`; `await import("@gotgenes/pi-anthropic-auth/oauth-transport")` resolves and `createAnthropicOAuthStreamSimple` is a function.
     - `describe(".")` (the control that proves the mock is live): `await import("@gotgenes/pi-anthropic-auth")` rejects, and the rejection's `cause` names the probe (vitest wraps the factory's throw; the outer message does not carry it).
     - All three fail before the map exists (resolution error).
   - Green: add `exports` as a plain-string pair (`"./oauth-transport": "./src/oauth-transport.ts"`); step 3 converts it to the conditional form.
     Add the module doc comment and the JSDoc rework from Design Overview.
   - Killing mutations: rename the `"./oauth-transport"` key (kills both `./oauth-transport` tests); add `import "@earendil-works/pi-coding-agent";` to `src/debug.ts` (kills the dynamic-import test, the closure pin); delete the `vi.mock` (kills the `"."` control).
   - Verify: `pnpm test && pnpm run check && pnpm run lint && pnpm fallow:dead-code`, then the live repros, because this changes module resolution: the AGENTS.md command with `-ne -e src/index.ts`, and the same with `-e` pointed at the repository directory, which loads through `package.json`'s `pi.extensions`.
   - Commit trailer: `Co-authored-by: zolped <102224704+zolped@users.noreply.github.com>`.
3. **feat: ship type declarations for the oauth-transport entry**
   - Add `rollup` and `rollup-plugin-dts`, `rollup.dts.config.mjs`, the `build:types`/`prepack`/`verify:public-types` scripts, `files`, the conditional `"./oauth-transport"` export, `scripts/verify-public-types.sh` (steps 1–3 and 5 of its Module-Level description; the peer assertion lands in step 4), the CI step, and the `CLIFF_EXCLUDED_PATHS` entry.
   - The probe imports `createAnthropicOAuthStreamSimple` and `type AnthropicOAuthStreamOptions`, and wraps `anthropicMessagesApi().streamSimple` from `@earendil-works/pi-ai/compat`.
   - Killing mutation: delete the `types` condition; the probe's `tsc` must fail under `noUncheckedIndexedAccess` (measured: 4 errors in `src/system-prompt-*.ts`).
     Second: change `external` to `[]`; the self-containment check must fail.
   - Verify: `pnpm run verify:public-types`, then `pnpm fallow:dead-code` (resolve any finding on the rollup config or devDependencies through `.fallowrc.json`), `pnpm run lint`, and `git status` showing only intended files (the pack writes `dist/oauth-transport.d.ts`, which is ignored).
4. **feat: stop installing pi-coding-agent for hosts that use only the OAuth transport**
   - Add `peerDependenciesMeta`, and the script's assertion that the consumer holds no `@earendil-works+pi-coding-agent@` directory.
   - Red: the assertion fails before the meta is added (measured: 1 directory).
   - Killing mutation: delete the `peerDependenciesMeta` entry; the script must fail.
   - Verify: `pnpm run verify:public-types && pnpm test`.
   - Commit trailer: `Co-authored-by: zolped <102224704+zolped@users.noreply.github.com>`.
5. **feat: add `withAnthropicOAuthShaping` for pi-ai `Models` hosts such as pi-durable**
   - Red: a `describe("withAnthropicOAuthShaping")` block in `test/oauth-transport.test.ts` over an inline fake `Provider` whose `streamSimple` is a `vi.fn` returning a stub stream:
     - "keeps every other provider member" (`id`, `name`, `auth`, `getModels`, `stream` are the original's).
     - "shapes OAuth requests through the original transport" (the original `streamSimple` receives an `onPayload` that adds the billing header for an `sk-ant-oat` key).
     - "leaves API-key requests untouched" (`onPayload` returns the payload unchanged and no `fetch` is added).
     - "shares one learned floor across the provider's requests" (mirroring the existing wrapper test).
     - "passes the entrypoint label through" (a `readEntrypoint` returning `cli` shapes `cc_entrypoint=cli`).
   - Green: the helper from Design Overview; add it to the probe (the `createModels` + `anthropicProvider` wiring) and to the script's symbol list.
   - Killing mutations: return `provider` unchanged (kills the shaping and label tests); return `{ streamSimple }` without the spread (kills "keeps every other provider member"); create the wrapper inside `streamSimple` per call (kills the floor test).
   - Verify: `pnpm test && pnpm run check && pnpm run lint && pnpm run verify:public-types && pnpm fallow:dead-code`.
6. **docs: document the oauth-transport entry for pi-ai hosts**
   - `README.md`, `docs/architecture.md`, `AGENTS.md`, and the `upstream-watch` skill, as listed in Module-Level Changes.
   - The README section states: the contract (input, return, nothing thrown by the wrapper itself, the delegate's errors pass through), the wiring example, the semver status, the bundler requirement, `nodejs_compat` on Workers (`process.env`, `node:crypto`), the `PI_ANTHROPIC_AUTH_*` environment variables read from `process.env`, the label pattern, and the `docs`-section residual.
   - Verify: `pnpm run lint` and `pnpm exec rumdl check .pi`, then the non-ASCII scans from `markdown-conventions`.

## Risks and Mitigations

- **`prepack` fails during `publish`, after the tag is pushed.**
  The CI `verify:public-types` step runs the same pack on every push, so a broken build is red before a release is dispatched; if it still fails, AGENTS.md's recovery applies (fix, re-run `publish`).
- **The `exports` map changes how Pi loads the package.**
  Verified in Pi's source that loading reads `pi.extensions` by path; step 2's live repro through the repository directory exercises it.
- **A consumer depends on a deep `src/` import.**
  None was documented; the reporter aliases a filesystem path, which bypasses `exports`.
  The changelog line names the new entry.
- **The public surface freezes internals.**
  Only the four symbols and their option types are public, `learnedFloor` is gone before the freeze, and the declaration bundle carries no internal module paths.
- **fallow disagrees with the new tooling files.**
  Unmeasured; step 3 runs `fallow dead-code` and adjusts `.fallowrc.json` in the same commit.
- **Upstream pi-ai changes `Provider` or `applyAuth`.**
  The two new `upstream-watch` rows name the file; the `pi-ceiling` workflow's typecheck covers the `Provider` shape for `withAnthropicOAuthShaping`.

## Open Questions

- Whether to port the closure off `process.env` (to pi-ai's `options.env`) and `node:crypto`, for runtimes without Node compatibility; deferred until a host asks.
- Whether a host-chosen `docs` section ever collides with the mid-conversation rule; revisit with an opt-out if one does.

[#75]: https://github.com/gotgenes/pi-anthropic-auth/issues/75
[#88]: https://github.com/gotgenes/pi-anthropic-auth/issues/88
[#90]: https://github.com/gotgenes/pi-anthropic-auth/issues/90
