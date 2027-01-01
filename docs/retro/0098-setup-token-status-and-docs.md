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

## Stage: Final Retrospective (2027-01-01T21:11:32Z)

### Session summary

One session planned, implemented, shipped, and released #98 as v3.10.0: a README section on `claude setup-token` tokens, and two clearer `/anthropic-auth:status` lines.
The operator confirmed the 403 line with a real setup-token before the release.

### Observations

#### What went well

- A plain reading of Pi's own docs and tracker turned a feature request into a docs and wording change: `ANTHROPIC_OAUTH_TOKEN` already did the job.
- Novel: a small Python runner applied all eight killing mutations in two calls.
  It asserts that each string matches exactly once and restores from the saved green text, so it avoids both the silent no-match and the saved-copy race of the `cp` and `Edit` method.
- The transcript answered a question the breadcrumbs got wrong: the TDD note blamed a missing-steps question, but the steps had been written and never shown (see below).

#### What caused friction (agent side)

- `other` (user-caught) — the live-check context, command included, was recorded as a `thinking` block in the same turn as the `ask_user` call, so the operator saw only the question and had to ask how to do it.
  Impact: one wasted dialog and one extra turn.
  This is the same symptom as #80 ("Your thinking is hidden"), now with a mechanism.
- `missing-context` (user-caught) — the operator was asked to create a year-long token without being told how to revoke it.
  Impact: one extra question and a web search after the fact; the cleanup belonged in the original steps.
- `other` (reviewer-caught) — the step 1 commit (`pnpm run lint && git add -A src test && git commit`) ran in the same tool batch as step 2's test edits, which landed first.
  Impact: a commit that failed on its own, caught only by the pre-completion reviewer, and a three-commit rebuild.
  The same-batch race is recorded in the retros for #56, #70, #86, #90, #91, and #93; the existing rule covers only the `cp` form.
- `other` (user-caught) — a `pi` launch inside a loop over `env` values was denied as opaque.
  Impact: one denied batch; the unrelated searches in it had to be re-run.
- `other` — npm served 404 for 3.10.0 for about 4.5 minutes after `publish` succeeded.
  Impact: four calls of checking, after nine calls for the same lag in #93.

#### What caused friction (user side)

- None of substance; asking "how?" instead of picking an option is what exposed the hidden context.

### Diagnostic details

- **Model-performance correlation** — every turn ran on `claude-opus-5-6`; the `pre-completion-reviewer` ran on `claude-opus-5-5` and found the one real defect, the badly split commit.
- **Hidden `ask_user` context** — counted over this repo's stored sessions: 61 of 232 `ask_user` turns carry no message text.
  By model: `claude-opus-5-5` 46 of 96 and `claude-opus-5-6` 4 of 7, against 1 of 57 for `claude-opus-4-8` and 1 of 47 for `claude-opus-5`.
  By shape: 4 of 4 when batched with other calls, 16 of 34 right after another `ask_user` result, 45 of 198 otherwise.
  Some of those turns may have had no context to show, so these are upper bounds on lost context.
- **Feedback-loop gap analysis** — checks ran after every step, but always on the working tree, never on the commit, so a commit holding the wrong files stayed green.

### Changes made

1. `AGENTS.md`, `ask_user` section: "Manual actions" now ends the turn with numbered steps, outcomes, and cleanup instead of calling `ask_user`; "Context before, not inside" says that text beside an `ask_user` call may never be shown, and not to batch the call.
2. `.pi/prompts/tdd-plan.md`: mutations run from one script call that asserts a single match and restores in a `finally`, replacing the `cp` and `Edit` instructions; commits go in their own turn.
3. `.pi/skills/pi-cli-repro/SKILL.md`: launch `pi` as one literal command per tool call.

Considered and not proposed: an npm propagation note (declined in the #93 retro), running tests in the commit hook, and adding `-ne` to the sample commands in the `pi-cli-repro` and `anthropic` skills, which contradict `AGENTS.md`.
