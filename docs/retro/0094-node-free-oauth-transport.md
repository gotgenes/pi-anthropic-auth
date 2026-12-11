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

## Stage: Implementation — TDD (2026-12-10T07:18:07Z)

### Session summary

All six planned steps landed as six commits: the `prependBillingHeader` split, the `headerAt` closure, the non-ASCII byte pins, the Web Crypto conversion, the guarded `processEnvironment()` with the `node:vm` sandbox test, and the docs.
A seventh commit (`b507c37`) shared one `Environment` type after the reviewer flagged the duplicate.
The suite went from 338 to 348 tests (+7 in `test/billing-header.test.ts`, +3 in `test/portable-transport.test.ts`).

### Observations

- Every planned killing mutation killed exactly what the plan predicted: the latin1 encoding turned only the 5 non-ASCII pins red (both before and after the conversion), and the guard, the `debug.ts` bypass, and the added `process` in the context each turned the expected sandbox tests red.
- The `node:crypto`-import mutation fails the esbuild build in `beforeAll`, so Vitest reports a failed suite with 3 skipped tests and exit 1, not per-test reds; it still discriminates, but at the suite level (the same shape #93's export mutation had).
- The step-4 rewrite script missed one call shape (`assert.deepEqual(shapedMessages(payload), …)`); the `tsc` error list and a grep for un-awaited calls caught it before the run.
- `pnpm add -D esbuild@0.28.2` wrote an exact pin; it was changed to `^0.28.2` to match the other devDependencies.
  The lockfile change also dropped `optional: true` from esbuild's snapshot, since it is now a direct dependency.
- Live repro, run in step 5: `pi --model anthropic/claude-haiku-4-5 -ne --no-session --tools read,grep,find,ls -e ./src/index.ts -p "reply with exactly: PONG"` returned `PONG`; with `PI_ANTHROPIC_AUTH_DEBUG=all` it logged `before-provider-request` and `system-prompt-shaping`, so the Web Crypto header is accepted live and `process.env` still drives debug under Pi.
- `pnpm run verify:public-types` passed; the declaration bundle is unaffected.
- Pre-completion reviewer: FAIL, then WARN on the delta.
  The FAIL was the record, not the code: acceptance criterion 3 still promised `options.env`, which the operator had descoped at planning time; at the operator's choice the #94 body was edited to strike that half with the reason and a link to the plan's Non-Goals.
  The operator also took the reviewer's suggestion to export one `Environment` type (`b507c37`).
  Reviewer warnings: the live repro was unrecorded (recorded above); a delta-round note that `src/process-environment.ts` was missing from AGENTS.md Local Files was a false positive (it is item 19).
- The reviewer noted that `prepareOutgoing` now has an `await` between reading the pin and computing the target, so another request's rejection can raise the shared learned floor in between; harmless, because the rebuild still verifies against the pinned header.

## Stage: Final Retrospective (2026-12-11T01:24:14Z)

### Session summary

One trunk session planned, implemented, shipped, and released #94 as v3.9.0: the public `./oauth-transport` entry now hashes with Web Crypto and reads `PI_ANTHROPIC_AUTH_*` through a guarded `processEnvironment()`, and `test/portable-transport.test.ts` runs the bundled entry in a `node:vm` realm without Node globals.
Planning found that Cloudflare turned Node compat on by default from compatibility date 2026-08-04, and the operator kept the work but dropped the issue's `options.env` read.

### Observations

#### What went well

- Testing the premise before the first gate changed the framing: a Miniflare/workerd spike bisected the default-on date to 2026-08-04 (then confirmed by Cloudflare's changelog and `strings` on the workerd binary), so the gate offered "proceed" knowing the benefit had narrowed.
- The guard was prototyped on a scratch copy of `src/` at planning time, so every step-5 killing mutation had a measured outcome before the plan named it, and each killed exactly as predicted.
  The #93 friction (a planned mutation never run through the prototype, `external: []`) did not recur.
- Keeping the `node:crypto` oracle sync and independent shrank the issue's estimated churn (the issue expected `test/billing-header-fixtures.ts` to need `await`) and made byte-identity a property every existing suite already checks.
- Reading pi-durable's `ConversationStreamOptions` and pi-ai's `Models.applyAuth` showed the issue's `options.env` proposal could not reach the motivating host, before any design was built around it.

#### What caused friction (agent side)

- `missing-context` — the first env gate offered "Host option, then process" without naming the existing mechanism it meant (the `AnthropicOAuthStreamOptions` bag that already carries `readEntrypoint`); the operator answered with a question ("Do we have other mechanisms to provide this? Is that what Host option means?").
  User-caught.
  Impact: one extra gate round; the second gate inventoried the five env sources and was answered at once.
- `missing-context` — when the operator descoped the `options.env` half of an acceptance criterion at planning time, the plan recorded it in Non-Goals but the issue body still listed it, so the pre-completion reviewer returned FAIL on the record.
  Reviewer-caught.
  Impact: an issue edit, a delta review round (6 subagent tool calls), and one `ask_user`; no code rework.
- `other` — the step-4 rewrite script matched only `const shaped = …`/`const messages = …` call shapes and missed `assert.deepEqual(shapedMessages(payload), …)`.
  Self-caught by a grep for un-awaited calls.
  Impact: one extra edit, before any test run.
- `other` — the `node:crypto`-import mutation fails the esbuild build in `beforeAll`, which a filtered full-suite run reported as `345 passed | 3 skipped`; it read like a surviving mutation until a re-run showed `Test Files 1 failed` and exit 1.
  The same suite-level shape appeared in #93's export mutation.
  Impact: one extra mutation round.
- `other` — `pnpm add -D esbuild@0.28.2` wrote an exact pin, changed to `^0.28.2` to match the other devDependencies.
  Impact: one extra install.

#### What caused friction (user side)

- The operator's redirecting question on the env gate was the session's highest-leverage intervention: it turned an underspecified option set into an inventory of mechanisms, from which the simplest choice was obvious.

### Diagnostic details

- **Model-performance correlation** — the main session and all three subagents (the tidy-first assessor and both pre-completion reviews) ran on `claude-opus-5-5`.
  The assessor's judgment work was well matched: it corrected the test churn count (27 and 3 call sites, not 14 and 1).
  The delta review (6 tool calls) was mechanical enough for a cheaper model, and its one finding (`src/process-environment.ts` missing from AGENTS.md) was a false positive.
- **Feedback-loop gap analysis** — `pnpm run check` and the affected test file ran after every step, and the full suite, lint, and fallow ran before each commit from step 4 on; no gap.

### Changes made

1. `.pi/prompts/plan-issue.md`, Decide section: when an operator's answer drops or rewrites an acceptance criterion the issue lists, edit the issue's Acceptance list right after the decision (strike, reason, plan link), because the pre-completion reviewer checks criteria against the issue body.
   The operator asked for the edit to sit close in time to the decision, not tied to the plan commit.

Proposed and declined: a `testing` skill note that a mutation breaking a `beforeAll` hook reports skipped tests under a failed suite rather than `×` reds.
