---
name: diagnose-bug
description: "Investigate a bug or slowdown through reproducible symptoms and distinguishing evidence. Use whenever the cause of a reported or observed failure is not yet known, simple-looking ones included, and for stubborn or flaky failures and red CI; fixing requires a tracked task."
---

# Diagnose bug

For the bug that a quick look did not solve. Look for a reproducible symptom
and testable hypotheses, not a plausible story. A request to diagnose permits
investigation, not a fix or a commit. Fix only when that was asked for or is
already part of the current tracked task.

Talk and keep things by the protocol's [**Language**](references/speaking.md).

Hide every secret in anything you show. Read credentials from environment
variables so none reaches the transcript.

## 1. Build the loop

One command, already run once, that is:

- **red on this bug**: it drives the real path and checks the **user's exact
  symptom**, not "does not crash";
- **deterministic**, or for a flaky bug, failing at a known rate high enough to
  work with;
- **fast**: seconds;
- **runnable by you alone**.

Ways to get one, roughly in this order: a failing test wherever the bug can be
reached; a script against a running instance; a command with a fixed input,
compared with a known-good output; a headless browser; a **replayed capture**
(a saved request, payload or event log pushed through that path alone); a
throwaway harness around one module; a thousand random inputs for "sometimes
wrong"; bisection between a good and a bad state; the same input through the
old and new version, compared. A person clicking is the last resort, and then
a script tells them what to click.

Then **tighten** it: faster (skip unrelated setup), sharper (check the
symptom), steadier (fix the clock, seed randomness, isolate the filesystem).
For an intermittent failure, **read before you loop**, as the protocol's
[**A check is never rerun**](references/checks.md) says. Where reading does not
settle it, aim for a **higher failure rate**, not a clean repro: loop it, run
it in parallel, add load, narrow the timing. One in two is
workable; one in a hundred is not.

If you cannot build one, say what is missing and narrow the options with
existing logs, captures, code reading or small experiments, and name a cause
only by [**A claim reaches only as far as its
evidence**](references/deciding.md). Ask for a missing artifact or access when
needed; adding instrumentation to production needs permission. Where the
project has a backlog integration and agreed to Jev, logs, failures or captures
too many or too long to read may be sorted by it first, by the protocol's
[**The agent decides where Jev helps**](references/judging.md); the cause is
still named only from what you read. A slow or rare
failure is still worth pursuing even if it never fits a seconds-long loop.

Evidence the product or its checks do not give is added first, by the
protocol's **Failures explain themselves**. Whether the bug predates the current
work changes nothing, by **A red check is this run's work**.

A failure seen in CI gets its loop built here, by **CI is not where failures
are diagnosed**. The loop is the cheapest check that shows the failure, and
once the fix holds it widens one step at a time, by **Cheapest check first**
and **Know what a push starts, and push once**.

Ask the user only for evidence you cannot get yourself. Speak to the role the
protocol's **Speaking to the owner** assumes: say what the observation will
tell apart, recommend the least disruptive way to get it, and its effort and
risk. Do not make them pick debugging tools or repeat known facts.

## 2. Reproduce, then minimise

See it fail on the failure the **user** described, not a similar one. Then
remove inputs, callers, config and steps **one at a time**, re-running after
each, until removing anything more makes it pass. What is left is where the
cause hides, and later becomes the regression check.

## 3. Several hypotheses

Rank the plausible explanations before choosing one; do not invent extras to
fill a quota. Each makes a prediction: "if X is the cause, changing Y makes it
disappear". No prediction, no hypothesis. Show the ranking in terms the user
can judge, with the next probe you recommend and why. Invite corrections of
fact, not approval of each hypothesis, and keep investigating safely without
waiting for it.

## 4. Probe

Change one thing at a time, each probe testing one prediction. Prefer a
debugger to logs; log only where it tells hypotheses apart, never everywhere.
Mark every temporary line with one unique prefix so one search removes them
all. For a slowdown, measure first: a baseline, then bisect.

## 5. Fix, behind a check

A fix that passes by weakening the check is not a fix, by the protocol's
[**A check changes only with the requirement it encodes**](references/checks.md):
what that check encodes here is the original symptom. Where the failing thing is
the gate itself — a hook, a wrapper or a rule that refuses work which owes it
nothing — the gate is the code under diagnosis, by the protocol's [**The gate is
the project's code, and an agent wrote it**](references/checks.md).

For diagnosis only, return the cause or the remaining hypotheses, the evidence
and the proposed fix. An approved fix is tracked work before it is implemented,
by the protocol's [**Tracked work**](references/keeping.md). The original
symptom stays the fix's criterion.

Turn the minimised repro into a failing check **at the boundary where the bug
really happens** (a public interface, endpoint or command where the behaviour
can be observed), shaped by the protocol's [**Tests check behaviour through
the interface**](references/building.md). See it fail, fix, see it pass, then run the step 1 loop on
the original, full case.

If no such boundary can reproduce the real pattern, a check at a shallower one
gives false comfort. **The missing boundary is itself the finding**: say so.

## 6. Leave nothing behind

- The original loop passes; the regression check exists, or why it does not is
explained. - Every marked line is gone; throwaway harnesses are deleted. - Any
approved fix says which hypothesis was confirmed and links its task in the result. -
Passing local checks do not close the task: hand the result to the stage's
integration and final acceptance, by this project's way of landing and the
protocol's **How this project lands is recorded, and no skill assumes one
way**. - Where the project has a backlog integration, file other findings,
such as a missing boundary, through `to-backlog`. The original bug's task
existed before the fix; its criterion is the step 1 command.