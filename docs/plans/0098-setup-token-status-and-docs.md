---
issue: 98
issue_title: "is the `CLAUDE_CODE_OAUTH_TOKEN` environment variable supported? (`claude setup-token`) ... ANSWER: \"yes\" (see details inside)"
---

# Document `claude setup-token` tokens and report them correctly in the status command

## Release Recommendation

**Release:** ship independently

Issue #98 is not part of any `docs/architecture.md` roadmap batch, and the change is a self-contained user-facing improvement (a minor bump).

## Problem Statement

The reporter (third-party, `danielweck`) runs Pi in a sandbox with a long-lived `CLAUDE_CODE_OAUTH_TOKEN` from `claude setup-token`, and asked whether this extension supports it.
What they saw, in order:

1. With only `CLAUDE_CODE_OAUTH_TOKEN` set, `/anthropic-auth:status` reported `anthropic: no OAuth login`.
2. With the token hand-written into `~/.pi/agent/auth.json` as an `oauth` entry, it reported `anthropic: unavailable (HTTP 403)`, which read as "still broken".
3. They sent prompts anyway, and shaping worked; they retitled the issue to say the answer is "yes".

Nothing told them that Pi reads the same token from `ANTHROPIC_OAUTH_TOKEN`, and the status command made a working token look broken.

## Goals

- The README says how to use a `claude setup-token` token: put it in `ANTHROPIC_OAUTH_TOKEN`.
- `/anthropic-auth:status` reports a token that lacks profile access as a working OAuth token whose plan it cannot read, instead of `unavailable (HTTP 403)`.
- `/anthropic-auth:status` names `ANTHROPIC_OAUTH_TOKEN` when `anthropic` has no OAuth token and only `CLAUDE_CODE_OAUTH_TOKEN` is set.
- Not breaking: only the wording of two status lines changes, in the two situations above.
  Requests, credentials, and every other status line stay the same.

## Non-Goals

- Reading `CLAUDE_CODE_OAUTH_TOKEN` as a credential.
  The available seam is an `apiKey` on this extension's `anthropic` registration, and Pi's `composeApiKeyAuth` checks that before `ANTHROPIC_OAUTH_TOKEN` and `ANTHROPIC_API_KEY`.
  Someone who has the variable set for Claude Code and an API key for Pi would silently move to their subscription, which breaks the API-key baseline in `AGENTS.md`.
  Pi was asked for the same thing in [earendil-works/pi#3591], and the answer was that `ANTHROPIC_OAUTH_TOKEN` is the variable to use.
  The operator chose the docs and status change over this.
- Shaping a token sent through `ANTHROPIC_AUTH_TOKEN`.
  Pi sends that as a plain `Authorization` header with no `apiKey`, so the token gate never sees it; the README warns about it instead.
- Showing the plan behind a setup-token.
  Anthropic does not let these tokens read it.
- Issue [#99] (the `PI_*` rule left in the shaped prompt), by the same reporter but unrelated to credentials.

## Background

- `src/account-profile.ts` resolves a provider's token through `ctx.modelRegistry.getApiKeyForProvider`, then calls `GET /api/oauth/profile`.
  Every non-2xx response becomes `{ kind: "unavailable", reason: "HTTP <status>" }`, without reading the body.
- `src/diagnostics.ts` formats each lookup in `describeLookup`, an exhaustive switch over `AccountLookup` with no `default`.
- `src/index.ts` builds `ExtensionDiagnostics` in `readDiagnostics`, on every run of the command.
- `src/process-environment.ts` provides `Environment` and `processEnvironment()`.
- Pi resolves a credential in this order: a stored credential in `auth.json`, then `ANTHROPIC_AUTH_TOKEN`, then `ANTHROPIC_OAUTH_TOKEN`, then `ANTHROPIC_API_KEY`.
  The environment order is the same at `v0.86.0` (the peer floor), `v1.5.2` (the pin), and `v1.12.0`.
- Pi's own `docs/containerization.md` documents the reporter's arrangement: a setup-token behind a credential proxy, with an `sk-ant-oat01-` placeholder in `ANTHROPIC_OAUTH_TOKEN`.
- `AGENTS.md` constrains this change twice: API-key behavior is the baseline, and when a failure is ours to explain, prefer an actionable message over the raw upstream error.

### Evidence

Measured on Pi 1.12.0 with this working tree, an empty agent directory, and a fake `sk-ant-oat01-` token:

| Variable set | Status line | Request shaped |
| --- | --- | --- |
| `CLAUDE_CODE_OAUTH_TOKEN` | `no OAuth login` (the reporter's first symptom) | no model available |
| `ANTHROPIC_OAUTH_TOKEN` | `unavailable (HTTP 401)` (the token is fake) | yes, per the debug log |
| `ANTHROPIC_AUTH_TOKEN` | not measured | no, no debug line |

Not measured: a real setup-token.
The 403 rests on two independent reports of the same message from `/api/oauth/profile`: this issue, and [anthropics/claude-code#79360], which also shows the same token succeeding on `/v1/messages`.
The full 403 body from the profile endpoint has not been captured, so the test fixture is built from those excerpts and is labeled that way.

## Design Overview

### Recognizing a token without profile access

`AccountLookup` gains a variant:

```typescript
export type AccountLookup =
  | { kind: "not-oauth" }
  | { kind: "no-profile-access" }
  | { kind: "unavailable"; reason: string }
  | { kind: "profile"; profile: AccountProfile };
```

On a non-2xx response, `lookupProviderAccount` reads the body as text and returns `no-profile-access` when it matches `/oauth_scope_insufficient|does not meet scope requirement/`.
Anything else, including an unreadable body, stays `unavailable (HTTP <status>)`.

The match is on raw text rather than a JSON field because the reporter quoted both strings without their position, and reports for other endpoints put the code in different places.
It does not depend on the status code: [anthropics/claude-code#92149] shows the same code on a 401.
A 403 from a proxy or a region block matches neither string, so it is still reported as a failure.

The candidate pattern was run over six bodies: this issue's message, [anthropics/claude-code#8473]'s full body, and #92149's body matched; an invalid-token 401 captured today, an HTML 403, and an empty body did not.

`describeLookup` renders the new variant as:

```text
anthropic: OAuth token without profile access (normal for `claude setup-token`); requests are still shaped
```

"Still shaped" holds because the lookup only reaches the endpoint for a token that passes `isAnthropicOAuthToken`, the same gate shaping uses, and the report only lists shaped providers.

### Naming the variable Pi reads

`ExtensionDiagnostics` gains a required field, and `src/diagnostics.ts` a pure predicate that fills it:

```typescript
/** `CLAUDE_CODE_OAUTH_TOKEN` is set, and `ANTHROPIC_OAUTH_TOKEN` is not. */
claudeCodeTokenUnread: boolean;

export function isClaudeCodeTokenUnread(environment: Environment): boolean;
```

`readDiagnostics` in `src/index.ts` calls it:

```typescript
claudeCodeTokenUnread: isClaudeCodeTokenUnread(processEnvironment()),
```

`formatDiagnosticsReport` passes the flag to `formatAccounts`, which adds the hint only to `anthropic`, and only when its lookup is `not-oauth`:

```text
anthropic: no OAuth login (CLAUDE_CODE_OAUTH_TOKEN is set, but Pi reads ANTHROPIC_OAUTH_TOKEN)
```

Edge cases:

- Empty strings count as unset, as they do in Pi.
- Both variables set: no hint, because the user has already done what it says.
- A provider such as `anthropic-2` never gets the hint; Pi reads these variables only for `anthropic`.
- A user with an API key for Pi and the variable set for Claude Code sees the hint too.
  It is still true, and the status command is the only place it appears.
- The token's value is never printed.

## Module-Level Changes

- `src/account-profile.ts`: add the `no-profile-access` variant with a doc comment; read the body in the `!response.ok` branch; add a private matcher below its caller.
  Update the `lookupProviderAccount` doc comment, which says every request failure is `unavailable`.
- `src/diagnostics.ts`: add the `describeLookup` arm, the `claudeCodeTokenUnread` field, `isClaudeCodeTokenUnread`, and the hint in `formatAccounts`.
- `src/index.ts`: fill the field in `readDiagnostics`.
- `test/account-profile.test.ts`, `test/diagnostics.test.ts`, `test/index-registration.test.ts`: new cases; `SAMPLE` in `test/diagnostics.test.ts` gains `claudeCodeTokenUnread: false`.
  `SAMPLE` and `readDiagnostics` are the only two places that construct an `ExtensionDiagnostics`.
- `README.md`:
  - New `### Use a claude setup-token token` section under Usage, before "Additional Anthropic subscriptions".
  - The paragraph after the sample status report, which describes `no OAuth login` and `unavailable`, gains both new lines.
- `docs/architecture.md`: the `src/diagnostics.ts` and `src/account-profile.ts` entries under Related files.
- `AGENTS.md`: the `src/diagnostics.ts` and `src/account-profile.ts` entries under Local Files, and the `test/account-profile.test.ts` entry under Coverage areas.
- `.pi/skills/anthropic/SKILL.md`: the `accounts:` paragraph in "Confirm the extension is loaded".
- Predicted unchanged: `src/oauth-transport.ts` and everything it imports.
  The change reads no credential and touches no request, and the public `./oauth-transport` entry does not import `src/diagnostics.ts` or `src/account-profile.ts`.

README section content:

- `export ANTHROPIC_OAUTH_TOKEN="$CLAUDE_CODE_OAUTH_TOKEN"`; Pi does not read `CLAUDE_CODE_OAUTH_TOKEN`.
- No `auth.json` edit is needed, and a credential stored there wins over the variable (`/logout anthropic` removes it).
- Do not use `ANTHROPIC_AUTH_TOKEN`: Pi prefers it and sends it as a plain bearer header, which this extension does not shape.
- Behind a credential proxy, the placeholder must contain `sk-ant-oat`, because that is how both Pi and this extension recognize an OAuth token.
  Link Pi's containerization guide.
- The status command cannot show the plan for such a token, and says so.

## Test Impact Analysis

This is not an extraction, so no existing test becomes redundant.
Existing `unavailable` tests in `test/account-profile.test.ts` stay as they are: their bodies match neither marker, so they pin that other failures keep their wording.
Existing `no OAuth login` assertions in `test/diagnostics.test.ts` go through `SAMPLE`, so the developer's real environment cannot reach them.
New `test/index-registration.test.ts` cases must `vi.stubEnv` both variables; the file's `afterEach` already calls `vi.unstubAllEnvs()`.

## Invariants at risk

- The plain report never shows the email or organization name (Issue [#80]).
  Pinned by "never shows the email or organization name without identity" in `test/diagnostics.test.ts` and "omits identity without --account" in the same file.
  The new lines carry no account data and no response text.
- The lookup never throws and makes no request for a non-OAuth credential (Issue [#80]).
  The credential-gate tests pin the second half.
  The first half gains a new way to fail, reading an error body, so step 1 adds a case where that read rejects.
- API-key behavior is unchanged.
  Nothing here reads or registers a credential.

## TDD Order

The Tidy First assessment found no preparatory refactor worth a commit.

1. **Report a token without profile access.**
   Union change, lookup, and formatter arm go together, because the exhaustive switch fails to compile without the arm.
   - `test/account-profile.test.ts`, under "unavailable profile" or a sibling `describe("token without profile access")`:
     - a 403 with the message from this issue returns `{ kind: "no-profile-access" }` (red);
     - a body carrying only `oauth_scope_insufficient` returns the same (red);
     - a 403 with an HTML body returns `unavailable` with `HTTP 403` (pin);
     - a 403 whose `text()` rejects returns `unavailable` with `HTTP 403` (pin).
   - `test/diagnostics.test.ts`: `accountLines({ kind: "no-profile-access" })` equals the full line (red).
   - Killing mutations:
     - drop the `does not meet scope requirement` alternative: kills the first case only;
     - drop the `oauth_scope_insufficient` alternative: kills the second case only;
     - return `no-profile-access` for every 403: kills the HTML and rejected-read cases;
     - remove the `.catch` on the body read: kills the rejected-read case.
   - Commit: `feat: report a claude setup-token token as working in /anthropic-auth:status`
2. **Name the variable Pi reads.**
   - `test/diagnostics.test.ts`:
     - `isClaudeCodeTokenUnread`: true with only `CLAUDE_CODE_OAUTH_TOKEN` (red); false with neither, with both, and with an empty `CLAUDE_CODE_OAUTH_TOKEN`; true with an empty `ANTHROPIC_OAUTH_TOKEN`;
     - the hint on `anthropic` when the flag is set and the lookup is `not-oauth` (red), no hint on `anthropic-2` in the same report, and no hint on `anthropic` when its lookup is a profile.
     - Call `formatDiagnosticsReport` directly rather than adding a parameter to `accountLines`.
   - `test/index-registration.test.ts`: with both variables stubbed, the status report carries the hint when only `CLAUDE_CODE_OAUTH_TOKEN` is set (red), and not when both are; neither report contains the token's value.
   - Killing mutations:
     - make `isClaudeCodeTokenUnread` ignore `ANTHROPIC_OAUTH_TOKEN`: kills the "both set" cases;
     - drop the `provider === "anthropic"` condition: kills the `anthropic-2` case;
     - drop the `not-oauth` condition: kills the profile case;
     - hardcode `claudeCodeTokenUnread: false` in `src/index.ts`: kills the index-registration hint case only.
   - Commit: `feat: point CLAUDE_CODE_OAUTH_TOKEN users to ANTHROPIC_OAUTH_TOKEN in /anthropic-auth:status`
3. **Docs.**
   `README.md`, `docs/architecture.md`, `AGENTS.md`, and `.pi/skills/anthropic/SKILL.md`, as listed above.
   - Commit: `docs: explain how to use a claude setup-token token`
4. **Live check (no commit).**
   Run these one at a time as plain commands; a loop or variable-built `pi` launch is denied as opaque by the permission rules.

   ```bash
   PI_CODING_AGENT_DIR=/tmp/pi98-empty-agent-dir CLAUDE_CODE_OAUTH_TOKEN=sk-ant-oat01-fake pi -ne --no-session -e /Users/chris/development/pi/pi-anthropic-auth/src/index.ts -p "/anthropic-auth:status"
   ```

   Expected: the hint.
   With `ANTHROPIC_OAUTH_TOKEN` in place of that variable: `unavailable (HTTP 401)`, as today.
   The `no-profile-access` line needs a real setup-token; offer the operator the choice of supplying one through `ANTHROPIC_OAUTH_TOKEN` in their own shell, and otherwise record it as unmeasured.

## Risks and Mitigations

- **The 403 fixture is not a captured body.**
  Both markers come from reports, and a body matching neither falls back to today's `unavailable (HTTP 403)`, so a wrong guess costs the improvement, not correctness.
  The close comment can ask the reporter to confirm the new line.
- **Anthropic rewords the message.**
  Same fallback.
- **The hint shows for someone who uses an API key on purpose.**
  It is one clause in a command they ran, and it is accurate.
- **Pi starts reading `CLAUDE_CODE_OAUTH_TOKEN`.**
  The lookup would then find the token, so the `not-oauth` condition hides the hint without a change here.

## Open Questions

- Does a real setup-token produce the expected line?
  Settled by the live check or by the reporter; it does not block the change.

[#80]: https://github.com/gotgenes/pi-anthropic-auth/issues/80
[#99]: https://github.com/gotgenes/pi-anthropic-auth/issues/99
[anthropics/claude-code#79360]: https://github.com/anthropics/claude-code/issues/79360
[anthropics/claude-code#8473]: https://github.com/anthropics/claude-code/issues/8473
[anthropics/claude-code#92149]: https://github.com/anthropics/claude-code/issues/92149
[earendil-works/pi#3591]: https://github.com/earendil-works/pi/issues/3591
