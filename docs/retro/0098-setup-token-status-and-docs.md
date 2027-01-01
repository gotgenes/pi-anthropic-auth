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
