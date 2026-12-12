## Backlog integration

Maintained by `setup-shady2k-skills`. The protocol ships with the skills;
project facts and verified commands live here.

Setup version: <version from protocol.md>

- **Config:** <path; read current values there>
- **Scope:** <personal or team, from the config; how others get the plugin in team scope>
- **Vision, roadmap and charters:** <paths; roadmap may be a vision section; status comes from the tracker>
- **Current specifications:** <canonical capability docs for accepted mainline behaviour; coverage limits>
- **Changes:** <proposals/deltas and archive; short deltas may live on tasks with a spec pointer>
- **Document resources:** <installed templates and documents.md contract; preserved local format overrides>
- **Workflow ownership:** <existing tools retained; single authority per artifact and task status; detected conflicts>
- **Architecture and explorations:** <paths only where useful; exploratory notes are optional and not commitments>
- **Glossary and decisions:** <paths or none>
- **Acceptance records:** <where stage base/final revisions, included tasks,
  criteria, test/mutation/review evidence and pending limitations are retained>
- **Features and stages:** <native type mapped to epic; coordinator ownership>
- **Feature agreement:** <where direction and plan are recorded with the owner’s approval>
- **Implemented:** <native status or durable metadata mapping, integration
  revision and local-check evidence; neither ready nor closed>
- **Submitted:** <native status or metadata, durable result revision/location
  and local evidence; pending integration, never ready to reimplement>
- **Cleanup recovery:** <before/after snapshots, field-level change journal and
  restore command; preserve later independent changes>

### Checks and execution

- **Backlog adapter:** <current export and tracker operations>
- **Work records:** <raw record export for the run script and posting operation>
- **Tracker synchronization:** <independent commands, store and supervisor if applicable>
- **Connecting a clone:** <project command and what it connects>
- **Static checks:** <local command, rules, fixtures and remediation>
- **Trusted CI:** <required status and its protected producer, base policy and tests,
  candidate revision, isolation, owner approval and setup proofs>
- **Related tests:** <how workers select changed and affected behaviour>
- **Full stage checks:** <commands and required environment>
- **Mutation checks:** <changed-code selection and command; budget/fallback in config>
- **Reviewer:** <how to select another available model and detect availability;
  preference/fallback in config>
- **Parallel execution:** <isolated checkout mechanism, atomic claims or
  serialized assignment, integration ownership and shared-resource conflicts>

### Tracker operations

Point to the tracker's own doc/skill instead of copying its commands. Add only
what this protocol needs. Verify read operations and document unsupported
capabilities and their substitutes.

| operation | project implementation |
| --- | --- |
| create | <title, type, labels, parent, criterion> |
| publish | <the store's own publish: on a change, after a short debounce, commit the store's state to its ref and push; the process that runs it, how it is kept and proved; pushing that ref starts no code CI> |
| sync | <on a short timer, fetch the store's ref and merge the other machines' snapshots per item before anything reads the store; the same field changed twice takes the newer value and records the overwritten one on the item; what it does while it cannot reach the remote> |
| link / unlink | <required-result or conflict edges on leaves, reason, release condition; provenance separate> |
| claim | <counts only once it is on the remote: fetch, merge, write, push; where the push is refused because another session won, its write is discarded, said out loud, and the session re-reads and takes other work; atomic owner assignment or a serialized coordinator; not last-write-wins readback; the holder is the agent doing the work (coordinator or numbered worker), never the person by default; how a dependant of an implemented prerequisite in the same stage, or of an accepted, still-open stage of the same feature, is claimed where the tracker refuses claims on blocked issues, keeping the edge> |
| release | <unfinished holds only; preserve implemented work> |
| implemented | <record integrated revision and local evidence; coordinator only> |
| submitted | <preserve the worker result and evidence pending integration; clear worker hold> |
| reopen | <invalidate obsolete integration/acceptance evidence and reassess consumers> |
| close | <accepted work with stage evidence, or explicit cancellation/duplicate disposition> |
| comment / edit | <notes, criteria, reparenting, state updates; a work record posted exactly as the run script printed it, never reflowed, edited or deleted; a wrong one is voided by the run script's record> |
| defer / undefer | <review date; reversible metadata changes> |
| milestone / label | <values read from config> |
| ready | <open unheld leaves in the stage and checkout; implemented prerequisites satisfied only within that same stage after integration; accepted stages satisfy later stages of the same feature once their accepted revision is in the checkout; closed ones everywhere> |
| holds | <active issues and owners, including stage coordinators> |
| pending integration / acceptance | <submitted/implemented leaves and their stages with recorded revisions> |
| children | <all children in every status, including submitted, implemented and closed> |
| search / show | <behaviour search, area listing, complete issue and comments> |
| authorized sync | <publish to the shared remote after the project's checks; distinct from the store's own publish> |

When a skill reports the installation is out of date, run `setup-shady2k-skills`. An explicit
setup invocation rechecks everything even if its recorded version matches.
