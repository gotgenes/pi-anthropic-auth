---
issue: 94
issue_title: "Run the OAuth transport without nodejs_compat: Web Crypto hashing and a portable env read"
---

# Retro: #94 — Run the OAuth transport without nodejs_compat: Web Crypto hashing and a portable env read

## Stage: Planning (2026-12-10T07:06:15Z)

### Session summary

Planned the Node-free `./oauth-transport` closure: Web Crypto hashing (`buildBillingHeaderValue` and its callers become `async`), a guarded `processEnvironment()` read, and a `node:vm` sandbox test that bundles the entry with esbuild and runs it with web globals only.
The operator confirmed proceeding despite the new finding that Workers enable Node compat by default from compatibility date 2026-08-04, chose the guarded `process.env` read over every `env`-threading option, and chose the vm sandbox over Miniflare.

### Observations

- The issue's premise was date-dependent, found by running workerd through Miniflare (5.20261207.1) and confirmed by Cloudflare's 2026-08-04 changelog: Node compat is on by default from 2026-08-04, and opting out takes `no_nodejs_compat` plus `no_nodejs_compat_v2`; pi-durable's own Workers tests use `2026-10-01`.
- The issue's `options.env` proposal does not reach pi-durable: `ConversationStreamOptions` has no `env`, and `Models.applyAuth` merges `env` only from the caller or an api-key credential.
  The operator's first answer on env asked what other mechanisms exist; the second gate listed the five sources (process, the host-option bag with `readEntrypoint`, request `options.env`, `AuthContext.env`, Pi's config file) and the operator chose the guarded read alone.
- Measured, not argued: Web Crypto equals `createHash` on 2,009 strings including lone surrogates (reachable because a sampled position can split an emoji); the prototype's header matched across Node and workerd; the vm sandbox reproduced both failure modes (`Could not resolve "node:crypto"`, `ReferenceError: process is not defined`) and the green, matching workerd's verdict.
- The test oracle in `test/billing-header-fixtures.ts` stays on `node:crypto` and sync, contrary to the issue's estimate that it would need `await`; it is the independent byte-identity check.
- The Tidy-First assessor corrected the churn count: 27 awaited call sites in `test/request-shaping.test.ts` (13 direct plus 14 through `shapedMessages`) and 3 in the ordering experiment, not 14 and 1; re-counted with `rg -c` before recording.
  Its recommended `prependBillingHeader` split and the optional `headerAt` closure became steps 1 and 2.
- `typeof process === "undefined"` passes `no-unnecessary-condition` (probed with a throwaway `src/` file); `globalThis.process?.env` would not.

#### Deferred tidyings

- `test/request-shaping.test.ts`: the `resolveClaudeCodeVersion` tests (lines ~111–165) exercise `src/claude-code-version.ts` and belong in `test/claude-code-version.test.ts`, which has no `describe` for it or for `hasClaudeCodeVersionOverride` (untested directly).
- `src/debug.ts`: `isDebugEnabled` is exported but used only inside the module.
