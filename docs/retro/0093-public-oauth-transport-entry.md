---
issue: 93
issue_title: "Let hosts other than the coding agent use the OAuth transport: an exports entry and an optional pi-coding-agent peer"
---

# Retro: #93 — Let hosts other than the coding agent use the OAuth transport: an exports entry and an optional pi-coding-agent peer

## Stage: Planning (2026-12-10T06:11:09Z)

### Session summary

Planned a public `@gotgenes/pi-anthropic-auth/oauth-transport` entry for the third-party pi-durable request (`zolped`): `exports` with a rolled-up declaration bundle, an optional `pi-coding-agent` peer, and a new `withAnthropicOAuthShaping(provider)` helper for pi-ai `Models` hosts.
The operator confirmed supporting the use case, chose the pi-packages `{ types: dist/*.d.ts, default: src/*.ts }` convention over source-only exports, declined a pi-durable peer, and added the provider helper after a gap analysis of pi-durable's source.

### Observations

- The issue's mechanism was right but incomplete: reading `packages/durable` and pi-ai's `Models.applyAuth` showed every pi-ai `Models` host must hand-wrap a `Provider`, and pi-durable's native `beforeProviderRequest` hook cannot reach `options.fetch`, so continuations (pi-durable always sends a `sessionId`, so threads are on) would lose the billing header.
  The operator's "could we provide first-class support" question surfaced this; the first plan draft would have shipped only the transport.
- Measured, not argued: source-only exports type-check clean only under `Bundler` + default `strict` (4 errors with `noUncheckedIndexedAccess`, 23 with `noPropertyAccessFromIndexSignature`, `NodeNext` fails); the declaration bundle is clean under all of them.
  pnpm installs `pi-coding-agent` into a bare consumer with the required peer (1) and not with the optional meta (0).
- The closure pin (`vi.mock` of `pi-coding-agent` with a throwing factory) was spiked with mutations: a side-effect import or a used transitive import kills it; an unused named import survives because esbuild elides it, which matches what a consumer's bundler ships.
- The Tidy-First assessor's one recommendation (drop the test-only, uncalled `learnedFloor` option before the surface freezes) was verified by grep and became step 1; its Pi-only-JSDoc and label-pattern notes were folded into step 2's doc rework.
- Pi itself is unaffected by `exports`: its loader and package manager join `package.json` paths on the filesystem, and managed installs already omit peers.
- After the plan commit, the operator offered to make pi-durable an optional peer if that was more direct.
  pi-durable's `Extension` type (`tools`, `sections`, `hooks`, `wraps`, `tasks`) has no provider seam, and model access is only `HarnessOptions.models`, a pi-ai `Models`, so a peer or a `./pi-durable` adapter would save the host one line while adding an experimental-API dependency, a second exact-pinned pi-ai copy, and CI coverage; the operator kept the plan.
- The pi-durable explanation the operator asked for took two rounds; reading the dependency's source (`~/development/pi/pi/packages/durable`) earlier would have framed the issue as "pi-ai `Models` host support" from the start.

#### Deferred tidyings

- `README.md`: the Development section documents a dead build (`pnpm run build`, `dist/index.js`); the plan fixes it in step 6 only because that block is edited anyway.
- `dist/`: stale pre-2.0 artifacts sit in the gitignored directory; harmless once `files` names the one declaration file, but a `rm -rf dist` would remove the confusion.

## Stage: Implementation — TDD (2026-12-10T06:27:57Z)

### Session summary

All six planned steps landed as six commits: the `learnedFloor` removal, the `./oauth-transport` export with its closure pin, the rolled-up declaration bundle with `verify:public-types` in CI, the optional `pi-coding-agent` peer, `withAnthropicOAuthShaping`, and the docs.
The suite went from 330 to 338 tests (+3 in `test/package-exports.test.ts`, +5 for the helper), and the live `pi -ne -e` repros passed through both `src/index.ts` and the repository directory.
After a WARN review, one docs commit narrowed the `docs`-section residual; an operator-requested commit then dropped the prompt templates' model pins before shipping.

### Observations

- Step 2's rename-the-key mutation killed the file at suite level, not per test: vite resolves a literal dynamic `import()` at transform time and fails the whole file with "not exported under the conditions"; still a discriminating red, but coarser than the plan predicted.
- Step 3's planned `external: []` mutation was vacuous: `rollup-plugin-dts` keeps bare `node_modules` specifiers external by default, so the bundle came out identical.
  The replacement mutation externalized a relative module (`./host-transport`), and the self-containment guard caught it.
- The concurrent-copy race the skill warns about happened: a `cp` of the green `package.json` in the same batch as the mutating `Edit` captured the mutated file, and the restore wrote it back.
  It was caught from the `diff` output and repaired by hand; later copies ran alone in their own turn.
- The "delete the `types` condition" mutation produced exactly the 4 `noUncheckedIndexedAccess` errors measured at planning time, so the consumer probe pins the benefit the declaration bundle buys.
- fallow's rollup plugin claimed `rollup.dts.config.mjs` and both devDependencies (23 plugin entries), so `.fallowrc.json` stayed unchanged, as the plan predicted conditionally.
- `tsc` passes with the `types` target absent, so CI's typecheck does not depend on the pack that runs after it.
- Pre-completion reviewer: WARN, then PASS on the delta.
  The WARN found the README, architecture doc, and plan overstated the `docs` residual: an updated `docs` section drops only when it carries Pi's documentation anchors, and only the `Removed … "docs"` notice drops by name; it also flagged a run-on JSDoc line that ships in the declaration bundle.
- Out of plan scope, at the operator's request before shipping: `docs(prompts)` removed `model:` from four prompt templates and moved both subagents from Sonnet to Opus, mirroring pi-packages `b77efd63` and its current agent pins; `Explore` guidance keeps `sonnet-5-5` by the operator's choice.
  `.pi/**` is outside the release scope, so it ships no version of its own.

## Stage: Final Retrospective (2026-12-10T06:38:57Z)

### Session summary

One trunk session planned, implemented, shipped, and released #93 as v3.8.0: a public `./oauth-transport` entry with a rolled-up declaration bundle, an optional `pi-coding-agent` peer, and `withAnthropicOAuthShaping` for pi-ai `Models` hosts.
The operator's questions during planning turned a packaging request into first-class pi-durable support, and an out-of-plan commit removed the prompt templates' model pins before shipping.

### Observations

#### What went well

- Measuring the typing options in a throwaway consumer (0 vs 4/23 errors, and `NodeNext` failing) made the `types`-bundle decision a table rather than an argument, and the same measurement became step 3's killing mutation, which reproduced the 4 errors exactly.
- Reading pi-durable's source (`generation.ts`, `HarnessOptions`, the `Extension` type) found the real gap: its `beforeProviderRequest` hook cannot reach `options.fetch`, so only a wrapped `Provider` keeps the billing header on thread continuations.
  It also settled the optional-peer question twice with evidence (no provider seam in pi-durable's extensions).
- The Sonnet-run reviewer caught a genuine semantic overstatement (the `docs` residual) by reading `decideSection` against the README prose.
- `verify:public-types` pinned the optional peer with a real package-manager install (1 vs 0 `pi-coding-agent` directories) rather than a manifest-literal test.

#### What caused friction (agent side)

- `missing-context` — the first planning gates framed pi-durable from its README and the issue body, without reading `~/development/pi/pi/packages/durable`; the operator asked three times ("I don't understand the relationship", "Why must they point their bundler at that file?", "could we provide first-class support if we have a gap?") before the source read found the provider-level seam.
  User-caught.
  Impact: three extra explanation/gate rounds during planning and a re-gated design; no commit rework, because it landed before the plan commit.
- `instruction-violation` — step 3 saved the green `package.json` with `cp` in the same tool batch as the mutating `Edit`, which `tdd-plan.md` forbids; the copy captured the mutation and the restore wrote it back.
  Self-identified from the `diff` output and repaired by hand.
  Impact: two extra tool calls; nothing committed wrong.
- `instruction-violation` — the plan named `external: []` as a killing mutation without running it through the planning-time `rollup` prototype, as `plan-issue.md` requires; `rollup-plugin-dts` keeps bare specifiers external by default, so the mutation was vacuous.
  Self-identified at execution.
  Impact: one replacement mutation designed mid-step.
- `missing-context` — the `docs` residual was written into the plan, README, and architecture doc from `shapeUpdatePart` alone, without reading `decideSection`'s anchor condition, so it overstated what drops.
  Reviewer-caught.
  Impact: follow-up commit 30e111c and a delta review.
- `other` — the step-2 JSDoc `Edit` anchored mid-sentence and left a 142-character line in a comment that ships in the declaration bundle; the first repair moved the run-on down a line instead of fixing it.
  Impact: two extra edits, folded into 30e111c.
- `other` — after the release, npm served 404 for the 3.8.0 version and then its tarball for about 7 minutes after the `publish` job reported success; nine consecutive polling calls confirmed it was propagation lag.
  Impact: about 7 minutes; correctly not re-running `publish`, which would have failed on the existing version.

#### What caused friction (user side)

- The operator's redirecting questions ("Why must they point their bundler at that file?", "could we provide first-class support") were the highest-leverage interventions of the session; stating "support pi-durable as a host, read its source" in the first message would have saved two rounds.
- The model-pin removal arrived between the pre-completion WARN and shipping; landing it as its own commit kept it out of the issue's changelog, but it interleaved with the reviewer fixes.

### Diagnostic details

- **Model-performance correlation** — the main session ran entirely on `anthropic/claude-opus-5-5`.
  The tidy-first assessor and the first pre-completion review ran on `claude-sonnet-5-5` (their pins at the time); both did judgment work well, the review catching the `docs` overstatement.
  The delta review ran on `claude-opus-5-5` after `12dc5dd` moved the agent pins.
  No `Explore` dispatch; the pi-durable trace stayed inline, which the `code-design` rule permits for a trace whose output is a design-bearing claim.
- **Escalation-delay tracking** — the npm 404 took nine consecutive tool calls; each changed the probe (packument, tarball, cache-buster, `npm pack`, 3.7.0 control), so it was diagnosis rather than repetition, but a recorded propagation window would have made it two calls.
- **Unused-tool detection** — for the pi-durable `missing-context`, the source clone was already on disk; no tool was missing, only the read.

### Changes made

1. `.pi/prompts/plan-issue.md`, Gather context step 3: the read-the-source rule now covers a project the report names as a consuming host, not only one it blames, and points Pi packages at the local clone `~/development/pi/pi` first (operator note).

Proposed and declined: a `ship-issue.md` step 6b.2 note on npm's post-publish 404 window (about 7 minutes for v3.8.0).

2. Filed [#94] after the retro: run the transport without `nodejs_compat` by hashing with Web Crypto (`crypto.subtle.digest`, async) and reading `PI_ANTHROPIC_AUTH_*` from the request's `options.env` before a guarded `process.env`, as pi-ai's `getProviderEnvValue` does.
   Whether a pi-durable host can drop the flag entirely is open, since pi-durable's own Workers tests enable it.

[#94]: https://github.com/gotgenes/pi-anthropic-auth/issues/94
