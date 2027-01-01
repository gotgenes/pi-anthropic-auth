---
issue: 98
issue_title: "is the `CLAUDE_CODE_OAUTH_TOKEN` environment variable supported? (`claude setup-token`) ... ANSWER: \"yes\" (see details inside)"
---

# Retro: #98 — is the `CLAUDE_CODE_OAUTH_TOKEN` environment variable supported?

## Stage: Planning (2027-01-01T19:58:00Z)

### Session summary

Planned a README section on `claude setup-token` tokens and two clearer `/anthropic-auth:status` lines, in `docs/plans/0098-setup-token-status-and-docs.md`.
The issue is third-party, so the operator confirmed the direction and the environment-variable hint before the plan was written.

### Observations

- Pi already supports these tokens through `ANTHROPIC_OAUTH_TOKEN`; the reporter's variable is Claude Code's, and Pi declined to read it in earendil-works/pi#3591.
- Reading `CLAUDE_CODE_OAUTH_TOKEN` here was rejected: an `apiKey` on our `anthropic` registration outranks `ANTHROPIC_API_KEY`, so it would silently move API-key users to their subscription.
- Measured on Pi 1.12.0 with a fake token: `ANTHROPIC_OAUTH_TOKEN` is shaped, `ANTHROPIC_AUTH_TOKEN` is not.
- Not measured: a real setup-token, and the full 403 body from `/api/oauth/profile`; the match rests on the message quoted in this issue and in anthropics/claude-code#79360.
- Workflow friction: a `pi` launch wrapped in a loop over `env` values was denied as opaque; the same probes as plain single commands were approved.
- The Tidy-First assessor recommended no preparatory commits, and confirmed that `ExtensionDiagnostics` has two constructors and `AccountLookup` one consumer.

## Stage: Implementation — TDD (2027-01-01T20:36:05Z)

### Session summary

Implemented both TDD steps and the docs step: `/anthropic-auth:status` reports a `claude setup-token` token as working, and names `ANTHROPIC_OAUTH_TOKEN` when only `CLAUDE_CODE_OAUTH_TOKEN` is set.
Tests went from 356 to 370 (+14); `check`, `lint`, and `fallow:dead-code` are clean.

### Observations

- Live check with a real setup-token, run by the operator on Pi 1.12.0 (n=1): the status line read `OAuth token without profile access`, as designed.
  This settles the plan's open question: the real 403 body matches the pattern.
  The body itself was not captured, so which of the two strings matched is unknown, and no model request was sent with that token.
- All eight planned killing mutations killed exactly the tests the plan named.
- No deviations from the plan's module list.
- Pre-completion reviewer: WARN, nothing blocking.
- Reviewer warnings:
  - The first `feat:` commit contained the second step's tests, so it failed on its own.
    Cause: the `git add -A` commit ran in the same parallel tool batch as the next step's test edits.
    Fixed before any push by rebuilding both commits; the final tree is identical to the reviewed one, and each commit passes tests and typecheck.
  - The 403 fixtures come from quoted excerpts; the live check above covers the gap.
  - Optional: move the hint out of `formatAccounts`; left as is, since it has one use.
- Workflow friction: the live-check request first went out as a question without steps, and the operator had to ask how to run it; a manual check needs numbered steps, token handling, and a table of outcomes up front.
