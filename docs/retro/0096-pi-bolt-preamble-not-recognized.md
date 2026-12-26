---
issue: 96
issue_title: "Pi-Bolt 1.6.0 (pi 1.10.0) preamble not recognized"
pr: 97
---

# Retro: #96 — Pi-Bolt 1.6.0 (pi 1.10.0) preamble not recognized

## Stage: PR Review (2026-12-26T19:06:57Z)

### Session summary

PR #97 (`@nabsiddiqui`) adds the opening sentence of Pi-Bolt, a third-party fork of Pi, to `PI_DEFAULT_PROMPT_PREFIXES`, so its default prompt is shaped instead of passed through with a warning.
The operator chose to adopt it as-is, for the current Pi-Bolt wording only.
It was rebase-merged as `e473419` with the contributor's authorship kept.

### Evaluation

- The defect reproduced on `main` at `9bf9f70`: with Pi-Bolt's text swapped into a prompt built by the installed Pi's `buildSystemPrompt`, `shapeSystemBlocks` returned the block unchanged and warned once.
  With the PR, the preamble was replaced, `docs` was dropped, the project context survived, and nothing warned.
- Pi-Bolt's `system-prompt.ts` at 1.6.0 and 1.7.3 was compared with the Pi tags it forks (1.10.0 and 1.11.0).
  The preamble is the only text shaping keys on that differs; Pi-Bolt also adds a bullet inside `docs`, which goes when the section is dropped.
- The PR follows the one-entry-per-wording pattern and cannot match stock Pi's prompt.
  Three of its tests fail on `main`'s constants.
- Not tested: the Pi-Bolt binary was not run, because it would have read the operator's OAuth credentials, and no report says Anthropic rejects the unshaped prompt.
- The drift tests cover only stock Pi, so a reworded Pi-Bolt preamble would surface through the runtime warning.

### Decision and attribution

- Direction: adopt as-is.
  The one follow-up is the comment on `PI_DEFAULT_PROMPT_PREFIXES`, which described Pi wordings only.
- Non-goal: Pi-Bolt 0.8.0 through 1.0.9 opened with `You are an expert coding assistant operating inside Pi-Bolt`, which stays unmatched; it was superseded in November 2026 and nobody has reported it.
- Precedent: pi-durable (Issue #93) and pi-multi-pass (Issue #70) were supported without naming them in `src/`, so this is the first third-party project our constants name.
  The operator approved this rule for a fork's wording: a user of the fork reports it, the wording can be checked in the fork's public source, and the prompt keeps Pi's section structure so one prefix is enough.
  If a second or third fork appears, consider a general mechanism instead of growing the list.
- Trailer for follow-up commits: `Co-authored-by: nabsiddiqui <11954508+nabsiddiqui@users.noreply.github.com>`.
  Credit `@nabsiddiqui` for the PR and `@kreeger` for the report and the prefix.

### Observations

- CI failed twice on the PR because of our own `scripts/verify-public-types.sh`: `tar | grep -q` under `pipefail` reads GNU tar's SIGPIPE as a missing file.
  In `ubuntu:26.04`, 498 of 500 runs failed on `main`'s tarball and 500 of 500 on the PR's, and none failed once `grep` read all its input.
  Fixed on `main` in `5be7b8f` before the merge.
- `ci_watch` returned at once on the `action_required` run, because the approval had not registered yet.
