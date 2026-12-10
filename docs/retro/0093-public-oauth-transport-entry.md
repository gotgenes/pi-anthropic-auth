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
