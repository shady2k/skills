# The normalized backlog

An adapter can export the tracker for reporting, forecasting and work records.
The `source` line records where the state came from and the revision if a
historical snapshot was requested.

```json
{
  "generatedAt": "2026-09-17T19:40:00Z",
  "source": "<store> <where it was read> @ <revision>",
  "issues": [
    {
      "id": "PRJ-101",
      "title": "A person can do the thing they could not do before",
      "type": "epic",
      "status": "active",
      "labels": ["transport", "milestone", "v1-2"],
      "parent": null,
      "blockedBy": ["PRJ-87"],
      "body": "…full description, for readers…",
      "updatedAt": "2026-09-17T17:05:00Z",
      "createdAt": "2026-08-30T09:12:00Z",
      "holder": "somebody",
      "comments": [
        { "id": "c-9031", "at": "2026-09-17T16:40:00Z", "author": "somebody", "body": "[shady2k-time v1] claim\n…" }
      ]
    }
  ]
}
```

| Field       | Values                                     | Notes                                                        |
| ----------- | ------------------------------------------ | ------------------------------------------------------------ |
| `type`      | `epic` `task` `bug` `chore` `other`        | Anything the tracker calls something else maps to `other`.   |
| `status`    | `open` `active` `submitted` `implemented` `deferred` `closed` | `submitted` awaits integration; `implemented` awaits stage acceptance. |
| `parent`    | an id, or `null`                           | One parent. A tracker with several picks one and says so.     |
| `blockedBy` | ids of concrete prerequisite leaves        | Required results or conflicts, never hierarchy or list order. |
| `body`      | free text, may be empty                    | Full tracker description. |
| `createdAt` | a timestamp, optional                      | Creation time recorded by the tracker.      |
| `outcomes`  | `[{ "id": "O1", "title": "…", "serves": ["J1", "P1"] }]`, optional | The charter's gains with their stable ids, and the vision journeys and principles each serves. Omit when the charter has no outcome IDs. |
| `holder`    | who holds it, `null` for nobody; optional  | Omit the key if the tracker cannot say. |
| `integration` | `{ "revision": "...", "evidence": "..." } | Required on implemented leaves under a stage; coordinator records the integrated revision and related-check evidence. |
| `delivery` | `{ "revision": "...", "evidence": "..." } | Required on submitted leaves; durable result revision/location and local-check evidence, before integration. |
| `comments` | `[{ "id", "at", "author", "body" }]` | The item's comments whose body starts with `[shady2k-time` (the set's records of claims and time, in `time-format.mjs`) or with `<!-- shady2k-exec v1 -->` (the command runner's journal of durations, in `runs.mjs`). Others may be left out. |

## The outcome lines

Keep these one-line facts readable in the feature and charter.

| Line, in the body of | Meaning |
| --- | --- |
| a stage (an issue that carries work: it has children, or it is the only child of its feature): `Serves: O1, O2` | the outcome ids this stage serves |
| a feature: `Seen at: signup-page, receipt-email` | the handles of the places a person reaches this feature's outcome |
| a stage: `Preparatory: <reason>` | this stage is prefactoring, and why |
| a feature: `Design: <the decision record>` | where the design of this change is recorded, so the breakdown is cut from the record and not from whoever reached the plan first |
| a feature: `Design: tailored past — <reason>` | the design step was not owed, and why |
| a feature: `Agreed direction: <time> — "<the owner's words>"` | the direction was shown and agreed: how the system meets the outcome, with the inventory of what already does that job |
| a feature: `Agreed plan: <time> — "<the owner's words>"` | the plan was shown and agreed: the stages, what each makes true, their DONE WHEN and their order |
| a charter or a feature: `Target: <date>` | the date this document promises |
| a charter or a feature: `Forecast: <duration>` | the duration it reports, in the same shape |

## Feature agreements

Record the direction and plan in the owner’s words with the time of each
agreement. Keep the design location or the reason the work could proceed
without design.

## The vision record, and the chain up to it

The owner's journeys and principles, each with a stable id and his own wording,
are read once into `vision: {journeys: [{id, title}], principles: [{id, title}]}`.
Use existing vision IDs in the charter’s `Serves:` lines.

## Forecast records

A date or a duration a document promises stands beside a record the run script
computed: `forecasts: [{scope, stated, tasks: [id], digest, enough, runs, low,
high}]` — the issue it stands beside, the date or duration as the document says
it, the exact task set covering the outcomes that promise serves, and that set's
digest, sha256 over the sorted ids, one per line, the same definition the run
script uses. Say when the history is too small for a measured forecast.

## Execution mapping

Submitted work awaits integration. Implemented work keeps its accepted
integration revision and evidence. Preserve both across handoffs. Where
the tracker lacks these statuses, use durable project metadata.

Ready selection is context-dependent: unheld open leaves in the requested
stage and checkout. Closed prerequisites are satisfied everywhere. Implemented
prerequisites are satisfied only in the same stage after their revision is
integrated and related checks pass there. In a later stage of the same
feature, they are satisfied once their stage is accepted and its accepted
revision is in the checkout, though the stage stays open until it lands. In
another feature, wait for closure. Missing prerequisites remain blocked. Containers are not
worker tasks; a coordinator may hold a stage separately from its workers.

## Landed work

Read the linked landing and match its revision before closing or offering
an item. A project may still export historical `landed` records for reports.

## What an adapter must get right

**`blockedBy` carries gating edges and nothing else.** A tracker that also
records provenance ("found while working on") must leave those out. On 2026-09-17 three
brainstorms reached a work queue because a provenance edge was read as a
dependency by a hand-written script; the tracker itself never blocked on them.

**`updatedAt` is the tracker's own last-modified**, honestly copied and never
improved. A snapshot before and after a bulk edit helps distinguish that
edit from later independent activity.

**Historical reads** use an existing snapshot where one is available.
A missing snapshot is unknown history. Current delivery does not require it.

**A native milestone is emitted as a label.** Where reports use labels, a tracker with a milestone field can export that
milestone's name to `labels`, spelled as the config's `milestoneLabels` spell it.

**Every record comment is exported, raw and whole.** A comment starting with
`[shady2k-time` goes out with the tracker's own stable comment id, its time,
its author and its body exactly as stored. Keep damaged records available for diagnosis.
A record is retired by a void that names its comment id, so the id must stay
the same in every export.
The run scripts read the same export, so the adapter is how every machine sees
the same records. Posting a record is the tracker's ordinary comment
operation, with the text the script printed, unchanged.

**An adapter emits closed issues too.** Reports need to tell "closed" from
"absent", and an adapter that filters them makes a deleted issue and a finished
one indistinguishable.

**On a change the adapter publishes: commit the store's state to its own ref
and push it, so that the change is on the remote within seconds of it, never
when a branch lands and never when an agent remembers.** The debounce before
that push is seconds, not minutes, and a refused push is retried until it
lands; pushing that ref starts no code CI. While the remote cannot be reached
the change is kept locally and published within seconds of its return, and a
read that needs another machine's state says the remote is unreachable rather
than answering from this machine's store as if it were the whole state.

**On a short timer the adapter syncs: fetch that ref and merge the other
machines' snapshots before anything reads the store.** A read never meets
another machine's state unwritten. The timer is short enough that what a
machine reads is never older than the seconds a change takes to publish, and
both bounds are the project's to keep and setup's to prove.

**The merge is per item and never by text.** Records that only append keep both
sides. The same field changed twice takes the newer value, and the overwritten
value is recorded on the item. The ordering is the merge's own for that field;
where it cannot separate two values, the order they were published on the ref
decides, never a machine's clock.

**A refused push is not retried blind: fetch and merge, and push again.** Where
the push is refused because the remote moved, fetch and merge first. By **The
tracker stays in step across machines**, a claim or a status transition counts
only once it is on the remote — fetch, merge, write,
push — and where the remote now holds another holder, or the transition has
already moved, the pending write is discarded, said out loud, and the session
re-reads and takes other work.

**A claim lands through the remote's own ordering: the remote accepts a push
only on top of its own latest state, so of two simultaneous claims one lands.**
The other session re-reads and takes other work rather than holding an item
twice.
