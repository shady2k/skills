---
name: groom-backlog
description: "Restore a usable backlog by snapshotting it, choosing the live slice and deferring the rest. Use during setup to reconcile a project, or when the backlog has stopped being a queue."
---

# Groom backlog

Reviewing a dumped backlog issue by issue never finishes. Instead, agree what
is being built now, keep that, and defer everything else in one pass. Deferring
is not a verdict, so it needs no review: what matters comes back through a bug,
a spec or a question.

This project's **backlog integration** should have been provided to you: how
its gate is run, how its tracker is driven, where its vision and charters
live. The project's agent doc points at it; follow the pointer before you
write anything. If there is none, tell the user to run
`/setup-shady2k-skills`, and leave the backlog as it is until then. The
protocol (levels, lanes, the horizon, what a clean gate is) is
[`protocol.md`](protocol.md), beside this file.

**When setup calls this**, use its verified tracker operations, snapshot
location and proposed config. Return the agreed cleanup to setup. If the
queue is usable, keep it. Work waiting for acceptance remains live.

Everything the owner reads follows the protocol's [**Speaking to the
owner**](references/speaking.md).

## 1. Take the snapshot

**Before you change anything**, save the tracker export. Save another
immediately after a bulk edit. The two snapshots distinguish edits made by
cleanup from independent activity and support field-level recovery.

## 2. Measure

Count open, ready, active and deferred issues, plus the roots with live work.
Use tracker timestamps and the snapshots when reporting inactivity.

## 3. Agree the slice with the owner

The slice is the current milestone: what is actually being built now. Gather
the evidence first: recently moved issue trees, tasks named in recent commits,
work genuinely in progress. Then read the project's goal, by the protocol's
[**A project's goal is its key results, and every piece of work names the one it
moves**](references/okr.md): the objective, the two or three key results and the
date the period closes. Propose the features it points to, by name, and
reuse an agreed slice that still fits. The slice is the work that moves those
key results: say, for each root you propose, which key result it moves, and
leave a root whose contribution nobody can state outside the slice — deferred,
with the link unknown written on it, or as a question for the owner. Where the
project has no goal yet, say so in one line, propose one with the cleanup, and
take the slice the evidence above points to, every link written as unknown: an
unset goal defers nothing on its own, and an agreed slice stays agreed, by
[okr.md](references/okr.md)'s **An agreed record is not reopened for a missing
link**. Never name
a key result for a root to keep it live: a link nobody can establish is written
as unknown. Say what stays live and what waits. Do
not ask the owner to pick tracker labels or read dependency ids. The slice can
be confirmed together with step 4's proposal or setup's profile; a choice
already approved stays approved, by the protocol's [**A decision given is not
reopened by better analysis**](references/deciding.md).

If the config has no current milestone, this step creates one: a label named
for what ships, written to `currentMilestone` and `milestoneLabels`, and put on
the root of every feature in the slice. Its charter comes later, from
`/to-milestone`.

Done when the owner has confirmed the slice by name, the config names the
milestone, and every root in the slice carries its label and says which key
result it moves — or says the link is unknown, where the project has no goal or
nobody can state it.

## 4. Propose the cleanup

Everything live outside the slice is deferred with a review date. Show the
proposal as **counts by kind**, not a list of issues:

- later-milestone features with their whole trees: deferred, keeping that
  milestone's label so they come back whole;
- bugs untouched past the stale limit: deferred;
- brainstorms and proposals: moved to the ideas lane;
- catch-all issues that absorb any new bug in their area: deferred, since they
  can never finish;
- tasks marked as taken that nobody is working on: returned to the queue;
- tasks held under the person's name that an agent is actually doing: moved
  to that agent, since the holder is whoever does the work.

Sorting hundreds of issues into these kinds is the batch the protocol's
[**The agent decides where Jev helps**](references/judging.md) describes; the
proposal is still yours, and what the owner sees is the same.

For each kind, say what it means, why, how it affects current work, roughly how
long it will take and how to undo it, by the protocol's [**A time told to the
owner is measured, and a dispute is answered with its basis**](references/running.md).
The owner accepts the whole proposal or pulls items back by name.
**Nothing is closed or deleted.** Do not take work away from someone active,
and do not defer an independent feature because another one is running. Get
approval for the bulk scope unless the user already authorized exactly this
cleanup.

## 5. Apply it reversibly

For each issue, record prior and new values of status, labels, parent,
dependencies, holder and review date, plus config changes. Apply with the
tracker's operations, then record the results and the after snapshot. Rollback
restores exactly those fields; before restoring, compare current values with
the recorded results so later work by someone else is not overwritten. The
integration documents the restore operation and any field it cannot restore.

## 6. Mend the dependencies

Read the dependencies and fix:

- a live issue **blocked by a deferred one**: bring the blocker into the slice,
  or defer the blocked issue too;
- a **stale dependency**: remove it, or move it to the task that really needs
  that result or conflicts with it;
- dependency cycles. Age alone does not make a real prerequisite unnecessary.

Investigate what each dependency really needs yourself and propose the repairs
as a group, with their consequences. Routine repairs within the approved
cleanup need no question each. Only an open scope or priority trade-off goes
to the owner, as the protocol's
[**How an open question is put**](references/speaking.md) says, with a
recommendation and real alternatives.

Record the bulk edit’s date and both snapshot paths in the integration.
Read back the agreed slice and publish through the authorized workflow.

## 7. Report

Step 2's table with an "after" column, the rollback file, and the slice by name
with the key result each root moves and the tasks that can start now. Then one
line: what to run next, which is `/to-milestone` if the slice has no charter.
