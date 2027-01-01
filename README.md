# pi-anthropic-auth

[![npm version](https://img.shields.io/npm/v/@gotgenes/pi-anthropic-auth?style=flat&logo=npm&logoColor=white)](https://www.npmjs.com/package/@gotgenes/pi-anthropic-auth)
[![CI](https://img.shields.io/github/actions/workflow/status/gotgenes/pi-anthropic-auth/ci.yml?style=flat&logo=github&label=CI)](https://github.com/gotgenes/pi-anthropic-auth/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![pnpm](https://img.shields.io/badge/pnpm-%3E%3D10-F69220?style=flat&logo=pnpm&logoColor=white)](https://pnpm.io/)
[![Pi Package](https://img.shields.io/badge/Pi-Package-6366F1?style=flat)](https://pi.mariozechner.at/)

A [Pi](https://pi.mariozechner.at/) extension that improves compatibility with Anthropic Claude Pro/Max OAuth (i.e., your Claude subscription) while preserving Pi's normal Anthropic behavior.

## What It Does

Pi works great with Anthropic API keys out of the box.
This extension fills in the gaps for users who want to use their **Claude Pro or Max subscription** via OAuth instead.

It keeps everything you'd expect — the built-in `anthropic` provider, the full model list, API-key behavior, and the native `/login anthropic` flow — and layers on the compatibility fixes needed to make OAuth subscriptions work reliably.

Requests to non-Anthropic providers and plain API-key Anthropic requests pass through completely untouched — the extension only activates when it detects an Anthropic OAuth access token (`sk-ant-oat`).

Shaping runs in a thin transport wrapper around Pi's own Anthropic transport, so it applies to interactive turns and to compaction — not just the main turn.
Background agents that run their own agent loop are shaped when they issue requests through `ctx.modelRegistry.streamSimple()`, as pi-observational-memory does; those that call pi-ai's `compat.streamSimple` directly are not.
See [docs/architecture.md](docs/architecture.md) for how this works, and for the supported path if you write such an extension.
Apps built on pi-ai rather than Pi's coding agent can use the same shaping; see [Use the transport outside Pi](#use-the-transport-outside-pi).

Pi's own extra-usage warning still appears on every Anthropic OAuth session and is not suppressed by this extension — see [Pi warns about extra usage on every OAuth session](#pi-warns-about-extra-usage-on-every-oauth-session).

## Install

Requires Pi 0.86.0 or newer.
Pi 0.86.0 restructured its system prompt into XML-tagged sections, and this extension shapes that structure directly; the `2.x` line supports Pi 0.80.8 through 0.85.x.

```bash
pi install npm:@gotgenes/pi-anthropic-auth
```

To try it without permanently installing:

```bash
pi -e npm:@gotgenes/pi-anthropic-auth
```

## Usage

1. Run `/login anthropic` as usual — Pi's native Anthropic login flow is preserved.
   On pi 1.0.0 and later, that includes **Copy code login (headless)**, for when the browser runs on another machine: sign in there, then paste the code Anthropic shows into pi.
2. Select a Claude Pro/Max model and start chatting. The extension handles compatibility transparently.
3. API-key behavior is unaffected; the extension's changes apply only to OAuth sessions.

### Use a `claude setup-token` token

Pi can use the long-lived token from `claude setup-token`, for example in a container or CI, where `/login` is not practical.
Pi reads it from `ANTHROPIC_OAUTH_TOKEN`, not from Claude Code's `CLAUDE_CODE_OAUTH_TOKEN`, so set that variable before starting Pi:

```bash
export ANTHROPIC_OAUTH_TOKEN="$CLAUDE_CODE_OAUTH_TOKEN"
```

- You do not need to edit `~/.pi/agent/auth.json`.
  An `anthropic` credential stored there wins over the variable; `/logout anthropic` removes it.
- Do not put the token in `ANTHROPIC_AUTH_TOKEN`.
  Pi prefers that variable and sends its value as a plain bearer header, which this extension does not shape.
- If a credential proxy swaps in the real token, the placeholder Pi sees must still contain `sk-ant-oat`, which is how Pi and this extension recognize an OAuth token.
  Pi's [containerization guide](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/containerization.md) shows such a setup.
- These tokens cannot read your account profile, so `/anthropic-auth:status` shows `OAuth token without profile access` instead of your plan.
  Requests are shaped as usual.

### Additional Anthropic subscriptions

Pi applies an extension's transport per provider **name**, so by default only the provider named `anthropic` is shaped.
If another extension registers a Claude subscription under its own name ([pi-multi-pass](https://github.com/hjanuschka/pi-multi-pass) registers `anthropic-2`, `anthropic-3`, …), name those providers in the extension's config file:

```json
{
  "providers": ["anthropic-2", "anthropic-3"]
}
```

The file is read from two places, and the providers from both are shaped:

1. `~/.pi/agent/extensions/pi-anthropic-auth/config.json`, when the extension loads
2. `<project>/.pi/extensions/pi-anthropic-auth/config.json`, at session start, and only when the project is trusted

`anthropic` is always shaped and does not need listing.
A malformed file or entry is ignored with a warning rather than failing the extension; run `/anthropic-auth:status` to see which providers are shaped and any config warnings.
A provider removed from the file stays shaped until you run `/reload`.

### Billing entrypoint label

The billing header this extension adds to OAuth requests carries a `cc_entrypoint` label, `sdk-cli` by default.
To send a different label, set `entrypoint` in the same config file:

```json
{
  "entrypoint": "my-label"
}
```

Both files listed above are read, and a trusted project's label overrides the global one.
A label may use letters, digits, `.`, `_`, and `-`, and must start with a letter or digit; anything else is ignored with a warning, and the default applies.
The label applies to every shaped provider; a change takes effect at `/reload` or in the next session.
Run `/anthropic-auth:status` to see the active label.
See [Pi uses the 5-hour window faster than Claude Code](#pi-uses-the-5-hour-window-faster-than-claude-code) for why the label may matter.

## Use the transport outside Pi

Apps built on pi-ai's `Models` rather than Pi's coding agent, such as a [pi-durable](https://www.npmjs.com/package/@earendil-works/pi-durable) harness, can use the same request shaping from the package's `@gotgenes/pi-anthropic-auth/oauth-transport` entry.
Install it with pi-ai; `@earendil-works/pi-coding-agent` is an optional peer and is not needed:

```bash
pnpm add @gotgenes/pi-anthropic-auth @earendil-works/pi-ai
```

Wrap the Anthropic provider before installing it:

```typescript
import { createModels } from "@earendil-works/pi-ai/models";
import { anthropicProvider } from "@earendil-works/pi-ai/providers/anthropic";
import { withAnthropicOAuthShaping } from "@gotgenes/pi-anthropic-auth/oauth-transport";

const models = createModels();
models.setProvider(withAnthropicOAuthShaping(anthropicProvider()));
// pi-durable: Harness.open(storage, { models, registry }, context)
```

The entry exports:

- `withAnthropicOAuthShaping(provider, options?)` returns a copy of an `anthropic-messages` provider whose `streamSimple` is shaped; every other member is the original's.
  Wrap each provider id that carries an Anthropic OAuth login.
- `createAnthropicOAuthStreamSimple(delegate, options?)` wraps a pi-ai Anthropic `streamSimple` transport directly, for hosts that hold a transport rather than a provider.
- `isAnthropicOAuthToken(apiKey)` reports whether a key is an Anthropic OAuth access token.
- `options.readEntrypoint` returns the billing header's `cc_entrypoint` label, `sdk-cli` by default.
  The label is sent verbatim, so it must use only letters, digits, `.`, `_`, and `-`, and start with a letter or digit; the config file described above is not read outside Pi.

Shaping runs only when a request's `apiKey` is an Anthropic OAuth access token (`sk-ant-oat`), which `Models` resolves from the provider's OAuth login; any other request reaches the original transport untouched.
A caller's own `onPayload` and `fetch` still run, and the wrapper throws nothing of its own: errors arrive on the returned stream, as from the original transport.
Each wrapped provider remembers the Claude Code version floor Anthropic names in a `claude_code_version_too_old` rejection, so only the first request after a floor rise pays a retry.

What a non-Pi host gets is the billing header, the Claude Code version raise and rejection recovery, and the billing header on message-thread continuations.
The system prompt sanitizer only rewrites Pi's own default prompt and wording, so your prompt passes through unchanged, with one exception: when a mid-conversation update removes a section you named `docs`, the removal notice is dropped, because the sanitizer takes it for Pi's documentation section.

Limitations:

- Only `streamSimple` is wrapped, so requests through `Provider.stream` are not shaped; `Models.streamSimple` and `Models.completeSimple` are.
- The entry ships TypeScript source with a bundled declaration file, so it needs a bundler (esbuild, Vite, Wrangler); plain Node cannot load `.ts` from `node_modules`.
- The shaping code uses only web-standard APIs (Web Crypto, `fetch`), so a Cloudflare Worker runs it without the `nodejs_compat` compatibility flag; a compatibility date of 2026-08-04 or later turns Node compatibility on anyway.
  `PI_ANTHROPIC_AUTH_DEBUG` and `PI_ANTHROPIC_AUTH_CLAUDE_CODE_VERSION` are read from `process.env` only where it exists, so a host without Node compatibility gets the defaults: no debug logging and no version override.
  A `PI_ANTHROPIC_AUTH_CLAUDE_CODE_VERSION` that is not `X.Y.Z` fails each OAuth request, as in Pi.

The exports listed above follow semver; every other path in the package is internal and may change in any release.

## Troubleshooting

### Verify the extension is loaded

Run `/anthropic-auth:status` in Pi to print a diagnostics report:

```text
pi-anthropic-auth diagnostics
  version: 0.6.5
  module:  /root/.pi/agent/.../src/index.ts
  built-in Anthropic transport: resolved
  entrypoint: sdk-cli (default)
  shaped providers: anthropic, anthropic-2 (global)
  accounts:
    anthropic: claude_max, rate limit default_claude_max_20x, subscription active, extra usage off
    anthropic-2: claude_team, seat team_standard, rate limit default_raven, subscription active, extra usage on
```

The `module` line shows which copy of the extension loaded.
If the command is not found, the extension is not loaded at all.
The `entrypoint` line shows the billing header's `cc_entrypoint` label and where it came from: `default`, `global`, or `project`.
The `shaped providers` line lists `anthropic` and every provider named in a config file, with the file (`global` or `project`) that named it.

The `accounts` block asks Anthropic which subscription each shaped provider's OAuth login belongs to: plan type, seat, rate-limit tier, subscription status, and whether extra usage is enabled.
A provider logged in with an API key, with no login, or whose token could not be refreshed shows `no OAuth login`; a failed lookup shows `unavailable` with the reason.
If only `CLAUDE_CODE_OAUTH_TOKEN` is set, the `no OAuth login` line for `anthropic` says that Pi reads `ANTHROPIC_OAUTH_TOKEN` instead.
`OAuth token without profile access` is not a failure: it is normal for a [`claude setup-token` token](#use-a-claude-setup-token-token), and requests are still shaped.

To tell several logins apart, run `/anthropic-auth:status --account`, which also shows each account's email and organization name:

```text
    anthropic: person@example.com (person@example.com's Organization), claude_max, ...
```

The plain report leaves these out so it is safe to paste into an issue; a personal organization is named after its email, so the organization name is identifying too.

### Another Anthropic provider fails with "You're out of extra usage"

```text
400 invalid_request_error: You're out of extra usage. Add more at claude.ai/settings/usage and keep going.
```

When this appears on a provider such as `anthropic-2` while the same account works on `anthropic`, the request most likely reached Anthropic without the Claude Code billing header, so it was billed as third-party usage.
Short prompts can pass without the header, so the failure often shows up only in real sessions.

Check `/anthropic-auth:status`.
If the failing provider is missing from `shaped providers`, name it in the config file (see [Additional Anthropic subscriptions](#additional-anthropic-subscriptions)).
Its line under `accounts` shows which subscription that provider's login belongs to, and whether extra usage is enabled on it.

### Requests fail after the first tool call on Pi 1.5

Pi 1.5.0 started sending Anthropic requests as message threads: after the first request, each turn sends only the new messages and leaves out the system prompt, where this extension puts the Claude Code billing header.
With pi-anthropic-auth releases from before the fix, the request after a tool call could fail with a `claude_code_version_too_old` error that recovery could not fix, or be reported as third-party usage.

Upgrade pi-anthropic-auth.
It now puts the billing header back on each message-thread continuation, as the only system block, which is how Claude Code sends its own continuations.
OAuth requests keep Pi's message threads, like API-key requests.

If a request after a tool call is still reported as third-party usage, you can turn message threads off for the `anthropic` provider in `~/.pi/agent/models.json`, so every request is sent in full:

```json
{ "providers": { "anthropic": { "compat": { "supportsMessageThreads": false } } } }
```

Please also [open an issue](https://github.com/gotgenes/pi-anthropic-auth/issues) with your plan type, so the default can be revisited.

### Pi warns about extra usage on every OAuth session

Pi prints this warning once per interactive session whenever an Anthropic model is selected and your stored Anthropic credentials are OAuth:

> Anthropic subscription auth is active. Third-party harness usage draws from extra usage and is billed per token, not your Claude plan limits. Manage extra usage at <https://claude.ai/settings/usage>. Disable this warning in `/settings`.

Installing this extension does not silence it, and that is not a sign the extension is broken.
Pi's check looks only at which provider the selected model belongs to and whether the stored credential is an OAuth token.
It has no way to see that a provider registration is in place, so no extension can suppress it.

The warning is also not entirely wrong.
Interactive turns, compaction, and extension calls through `ctx.modelRegistry.streamSimple()` go through this extension's request shaping; requests that extensions send through pi-ai's `compat.streamSimple` do not, and for those the warning describes exactly what happens.
See [docs/architecture.md](docs/architecture.md) for the full call-path table.

This is a startup notice, not a failure.
A request that actually fails with an HTTP 400 saying `You're out of extra usage.` is a different problem — start with [Verify the extension is loaded](#verify-the-extension-is-loaded).

Pi owns the switch for this warning, so the extension leaves it alone.
Turn it off yourself with `/settings` → Warnings → "Anthropic extra usage", or set it in `~/.pi/agent/settings.json`:

```json
{
  "warnings": {
    "anthropicExtraUsage": false
  }
}
```

Because the warning concerns real billing on paths this extension does not cover, that call is yours to make; the extension will never write the setting for you.

### Pi uses the 5-hour window faster than Claude Code

By default, the billing header this extension sends reports `cc_entrypoint=sdk-cli`.
That is the label Claude Code itself sends from its non-interactive print mode; captured from Claude Code 2.1.309:

| Claude Code mode | `cc_entrypoint` |
| --- | --- |
| `claude -p` (print mode) | `sdk-cli` |
| interactive `claude` | `cli` |

Users in [anthropics/claude-code#97074](https://github.com/anthropics/claude-code/issues/97074) have reported requests labeled `sdk-cli` (or `sdk-ts`, from the Agent SDK) drawing down the 5-hour window about twice as fast as the interactive labels, or a label naming their own tool, for the same tokens.
The weekly limit was first thought unaffected, but [one controlled measurement](https://github.com/anthropics/claude-code/issues/97074#issuecomment-6612846004) found `sdk-ts` using the weekly window 1.14 times as fast as a custom label with prompt caching on, and 1.32 times as fast as `cli` without it.
These measurements were made with Claude Code itself, not through Pi.
Anthropic has not said whether this is intended.

The extension's default stays `sdk-cli`, since Pi is closer to a program driving the model than to Claude Code's interactive app; see [#83](https://github.com/gotgenes/pi-anthropic-auth/issues/83).
You can send a different label with the `entrypoint` key; see [Billing entrypoint label](#billing-entrypoint-label).
Which label to send, if any, is your choice; Anthropic does not document how it treats this field, and that may change.

### `ANTHROPIC_API_KEY` is ignored when OAuth credentials exist

Pi's auth resolver gives stored credentials priority over environment variables.
If you have previously run `/login anthropic` and credentials are stored in `~/.pi/agent/auth.json`, Pi uses the stored OAuth token on every request — even when `ANTHROPIC_API_KEY` is also set.

To use the API key instead, run `/logout anthropic` inside Pi to remove the stored credentials, or delete `auth.json` before starting the session.

### A new model is rejected as `claude_code_version_too_old`

Anthropic gates newly released models on a minimum Claude Code version:

```text
400 invalid_request_error: Claude Code 2.1.260 does not support this model;
version 2.1.280 or newer is required.
details.error_code: claude_code_version_too_old
```

This package reports a bundled Claude Code version in the OAuth billing header, and Anthropic gates on that value.
The bundled version is a **floor**, not a fixed value: when the Pi you are running reports a newer Claude Code version in its own `user-agent`, this extension adopts it automatically for the billing header.
So upgrading Pi is usually enough to reach a newly gated model.

When Anthropic raises the floor faster than either Pi or this package ships, the extension recovers on its own.
The rejection names the required version, so the extension rebuilds the billing header at that version and retries the request once.
It remembers that version for the rest of the session, so only the first request after a floor rise pays for the rejected attempt.

If the error still reaches you, it ends with a `[pi-anthropic-auth]` hint saying what to do: raise or unset an override, set one, or upgrade Pi.
When the rejected request carried no billing header, Anthropic checked Pi's own `claude-cli` version, which no override changes, so the hint says to upgrade Pi.
To pin the version yourself:

```bash
export PI_ANTHROPIC_AUTH_CLAUDE_CODE_VERSION=2.1.280
```

The value must be a bare `X.Y.Z` version; anything else fails fast with an explicit error.
An override is absolute: it is taken verbatim, never raised from Pi's version, and turns off automatic recovery, so a stale override can itself cause this error.
Check the current release with `npm view @anthropic-ai/claude-code dist-tags`.

Do not derive the value from a local `claude --version`.
Claude Code's `stable` release channel lags `latest`, so an installed copy is often *below* the floor a new model requires.

### `/compact` fails with a Terms of Service message

```text
Compaction failed: Turn prefix summarization failed: This request was blocked as it seems to
violate Anthropic's Terms of Service restrictions on reverse engineering or duplicating model
outputs.
```

**Fixed in pi 0.87.1. If you see this, upgrade pi.**

This was Anthropic's `reasoning_extraction` classifier responding to pi's turn-prefix summarization prompt, which asserted "This is the PREFIX of a turn that was too large to keep" while sending a transcript of only a few hundred characters, mostly model output.
On `claude-fable-5-1` that combination was refused.

Nothing in this extension caused it or fixed it: the fix is entirely upstream, in [earendil-works/pi#9908](https://github.com/earendil-works/pi/pull/9908).

### Docker: extension missing after volume mount

If you install the extension at image build time with `RUN pi install npm:@gotgenes/pi-anthropic-auth` and then mount a persistent volume over `~/.pi/agent` at runtime, Docker may mask the build-time install.
Docker seeds a named volume with the image directory only on its first creation.
If the volume already exists from a previous image, the extension directory inside it may be empty or out of date.

To fix this, either:

- Remove the volume and let Docker re-seed it: `docker volume rm <volume-name>`.
- Or install the extension at container startup rather than at image build time, after the volume is mounted.

## Development

### Requirements

- `pnpm`
- a local `pi` installation, version 0.86.0 or newer
- Anthropic OAuth credentials configured through Pi

### Commands

```bash
pnpm install      # install dependencies
pnpm run check    # typecheck
pnpm test         # run tests
pnpm run lint     # biome, eslint, and rumdl
pnpm run verify:public-types  # pack, then type-check a consumer of ./oauth-transport
```

### Load a Local Build

```bash
pi -ne -e /absolute/path/to/pi-anthropic-auth
```

Pi loads the extension from the directory's `package.json`; `-ne` keeps an installed copy from loading alongside it.

### Debug Logging

Set `PI_ANTHROPIC_AUTH_DEBUG` to enable structured debug logs from the OAuth shaping layer.

Modes:

- `PI_ANTHROPIC_AUTH_DEBUG=all` — log all Anthropic OAuth shaping events
- `PI_ANTHROPIC_AUTH_DEBUG=tool-use` — log only requests that include `tool_use`

Example:

```bash
PI_ANTHROPIC_AUTH_DEBUG=tool-use \
pi \
  --model anthropic/claude-haiku-4-5 \
  --no-session \
  --tools read,grep,find,ls \
  -e /absolute/path/to/pi-anthropic-auth/src/index.ts \
  -p "How many lines are in @AGENTS.md ?"
```

## Similar Projects

- [opencode-anthropic-auth](https://github.com/ex-machina-co/opencode-anthropic-auth/) — Anthropic OAuth compatibility work for [OpenCode](https://opencode.ai/).
- [pi-anthropic-oauth](https://github.com/leohenon/pi-anthropic-oauth) — a Pi extension that takes a fuller provider-override approach.

For notes on how this project compares to similar work, see [docs/comparison-to-similar-projects.md](docs/comparison-to-similar-projects.md).

## Acknowledgments

This project was inspired by [opencode-anthropic-auth](https://github.com/ex-machina-co/opencode-anthropic-auth/), which solved the same Anthropic OAuth compatibility problem for [OpenCode](https://opencode.ai/).

## License

MIT
