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
