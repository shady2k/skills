# shady2k-skills: work orchestration and executable product checks

**2026-09-17. Design conversation with the owner, recorded after the fact.** It
took place in nocx, the owner's terminal project, whose backlog is the evidence
throughout; "the origin" below means that repository.
Status: version 0.24.4 answers each question with the cheapest check; 0.24.3 reads what starts CI from the repository; 0.24.2 kept
pull requests in draft; 0.24.1 prices every check and reproduces CI failures
locally; 0.24.0 keeps CI from testing guesses and estimates in agent
time; 0.23.0 publishes 0.21-0.22.5, which never shipped; 0.22 made
every red check the run's own; 0.21 separated
talking from building; 0.20 starts skills on
the user's word; 0.19 runs a whole
feature alone to one pull request; 0.18
asked whether the process is personal or for the team;
0.17 kept installation state out of the repository; 0.16
asks for setup only when the installation must change;
0.15 replaced reading assignments with summaries; 0.14
assigned tasks to the agents doing them; 0.13 added a
light evidence level to the document gate; 0.12
separated chat and artifact languages; 0.11 added
anonymized reports to the author; 0.10 made the
document gate a non-blocking stage; 0.9 made
the router a read-only orientation; 0.8.0 added
exploratory dialogue, living documents and a document gate to the revised
execution/setup workflow. Live
project validation of the new end-to-end workflow remains outstanding. §1 and
§2 preserve the original conversation; §§3–11 describe the current design;
§12 records the history through 0.6, §14 the 0.7 decisions, and §15 the 0.8 design.

## Current delivery policy

CI evaluates executable product behaviour and architecture using the policy
at the target revision. Ownership rules and an independent required status
protect executable rules, fixtures, invariant tests, applicable fork policy
and CI configuration.

The earlier backlog and document checks blocked delivery on stale claims and
administrative records while user scenarios could still fail. Version
0.147.0 removes that wiring. Setup preserves tracker data and other checks,
reports ambiguous commands, and proves idempotence. Review stops the second
workaround for the same symptom.

The numbered sections below preserve the history before this decision.

## 1. The owner's idea, as stated

A set of skills for our terminal that is usable **in any harness, not only
ours**. Matt Pocock's skills are the reference for weight: superpowers and
spec-kit are too heavy, and a light set is wanted.

The problem with light skills as they exist: **they oblige nothing.** They can
be invoked at any moment or never, and when nobody invokes them no process is
followed. The evidence is in the origin's own tracker, where tasks are
scattered, half are stale, and so many epics were created in advance that they
could never all be built — many having lost their point precisely because they
were created ahead of time.

Two situations, and they need different treatment:

- **A new project**, started from nothing.
- **Digging out an existing mess.**

What the set has to carry:

- **Specifications, but not only specifications.** A spec alone is too narrow;
  business requirements and the vision belong with it.
- **Ideas.** They should reach the tracker without disturbing the main line of
  work: an idea may lose its point, and then it is closed and forgotten.
- **A flow with an order** — what stage follows what — because work jumps
  around. What has lost its point is closed or re-attached, which needs a real
  dependency graph rather than a pile.
- **Short epics.** Ours do not close in one session and sometimes run for days.
  They should be split by phase or some other criterion.
- **Milestones**, which the tracker does not have; labels were suggested for
  them.
- **Any tracker.** Working with the tracker is a separate skill we do not look
  inside.
- **Assignment to agents**, not just to a human author, because orchestration
  is nearly ready: agents will take free tasks and run them autonomously.
- **A flow for that autonomy**: the specification is written first, with the
  user; after that tasks are taken and done without them, and a problem is
  escalated to the coordinator, who takes it to the user.
- **A horizon.** Writing every spec up front is impossible — half would go
  stale. Decompose a short stretch in detail, keep a vision beyond it, and know
  what the next version contains.
- **Protection from the mistake that keeps happening**: bugs and architectural
  gaps found mid-flight are inserted at the front and push the feature out by a
  week or two. The user should be made to think about this in advance and be
  stopped from doing it.
- **Watching the tracker**, eventually from harness hooks, so the user and the
  model are reminded to keep issues current.
- **Names, never identifiers.** A person does not think in identifiers and
  cannot remember them; the model keeps assuming they can.
- **A wiki**: the system's current state, the stages it went through by
  feature, so one can look back. And **ADRs**, so the reason behind a decision
  survives.

Open at the time: whether we need our own tracker, a central one, or one built
into the product.

## 2. Diagnosis: skills are not the problem

Measured in the origin the same day: **933 issues open, 773 of them
reported ready to work**, across 665 independent roots. 82 of the 83 in progress
had not been touched in over two days. 399 open items had not been touched in
thirty. No milestone label existed; `mvp` and `phase-1/2/3` were the de-facto
roadmap.

773 of 933 "ready" is not a queue, it is a dump with an index. A status that is
false 99% of the time is not a status. Both say the same thing: **there is no
invariant that cannot be broken, and no moment at which anything is checked.** A
skill cannot fix that, because a skill is advice rather than a gate.

So the conclusion is not "heavier skills". It is: build the gate, and let the
skills stay light.

## 3. Levels, readiness and parallelism

The portable protocol is sourced beside the installer and copied into every
consuming skill folder; tests reject drift.

| Level | Role |
| --- | --- |
| Vision | Direction, people served and deliberate exclusions; a document |
| Milestone | Current slice, outcomes and finding budget |
| Feature | One observable outcome, possibly several independent stages |
| Stage | An independently acceptable result sized for one session including acceptance |
| Task / bug | A leaf within the stage, with observable criteria |

Only the current milestone is decomposed below features. Future work stays
coarse or deferred. This horizon does not serialize current work: independent
features, stages and tasks can run concurrently. A required result, conflicting
write or exclusive resource justifies an edge; list order and hierarchy do not.
Dependencies name the consuming and producing leaves, not entire containers.

An open unheld leaf is ready when its prerequisites are available in the
consumer's stage and checkout. A worker's returned result is **submitted**, with
a durable revision/location and local evidence. The coordinator integrates it,
checks affected behaviour and records **implemented**. Implemented prerequisites
may release consumers within that same stage, but cross-stage consumers wait
for acceptance and closure. Neither submitted nor implemented means ready to
implement again. Stopping preserves these states and their next action.

## 4. Ownership and executable guarantees

The set owns the protocol and four portable checks. The project owns the
tracker adapter, message parser, configuration, commands and local/CI wiring.
Tracker usage is documented once in the project's tracker doc, with the
integration section adding only what this protocol needs.

The backlog gate checks the horizon, ideas, finding budget, areas/vocabulary,
holds, criterion markers, parent and live-dependency cycles, edges involving
containers, and evidence presence for submitted/implemented work. Stale or
missing blockers produce warnings for review; age alone does not prove a
dependency invalid. The commit checker rejects missing links and references
to absent issues or containers, independently of backlog strength.

Backlog strength remains an explicit choice: block, block-new or report.
Invalid inputs fail in every mode. Block-new uses historical backlog and
historical config, with the appropriate CI baseline. It does not compare a
branch with itself. Every rule has fixtures; new checks must be deliberately
broken to prove that their fixtures fail.

The document gate checks product intent fields, feature task links and readiness,
requirement/scenario structure, pinned deltas, coverage links, revision/policy-bound
receipts and replayed current requirements at closure. Its normalized inputs come
from a deterministic project export, not a model-written assertion. Reference
Markdown readers ship for the default vision, charter and capability templates.

The gates cannot prove that a message parser is honest, evidence is truthful,
a requirement is good, or a referenced task really describes the commit.
Setup proves the project adapters; acceptance verifies behaviour. Meaningful
titles, session sizing and decomposition depth are instructions, not executable
guarantees. No claim of evidence-kind validation beyond implemented checks.

## 5. Setup starts with the tracker and always reconciles

An existing tracker is inspected and verified. If absent, the owner chooses a
suitable tracker, then setup installs and initializes it. The setup task exists
before repository modifications. Cleanup snapshots native state before any
bulk change; grooming receives a verified bootstrap context so it can operate
before the gate/adapter exists, without recursively demanding setup.

Cleanup retains the agreed current slice and independent active work, preserves
submitted/implemented results, resolves invalid dependencies and defers unrelated
work. It does not delete a backlog. A field-level before/after journal supports
rollback without overwriting later work. Paired snapshots correct only timestamps
still matching the bulk operation; later real work keeps its own age.

Then setup configures the adapter, workflow, checks, hooks and integration.
Every invocation runs the entire proof, even with a matching version: prior
answers survive, but prior assumptions are rechecked. This includes tracker
readiness semantics, atomic claims or serialized assignment, local/CI entry
points, message parsing, test commands and review/mutation capabilities.

When an update changes what setup installs, the skills request setup again
(see 0.16 below). Config holds the last fully proved and landed setup version;
tracker-writing skills compare that and installed script versions with their
protocol's setup version before mutations.
A first-use guard is not a universal automatic update hook. Explicit setup
never short-circuits on the stamp. Pending/failed attempts are recorded separately
from the last successful version, so a failed rerun cannot look verified.

## 6. Design scales with uncertainty; TDD is independent

Small, understood work records a short behavioural delta and acceptance
scenarios. A bug normally retains its source requirement and adds regression
coverage; only a gap or approved behaviour change updates the spec itself.
Substantial risk or unknowns call for brainstorming, research or a bounded
prototype before a full spec and stages. A small irreversible change may need
more design than a large routine one.

Setup asks for TDD or test-after. Both require tests. TDD runs a relevant
failing check, minimal implementation and local refactoring under green tests.
Test-after writes/updates checks after implementation. Acceptance boundaries
do not prohibit useful local behavioural tests at other stable interfaces.

The product engineer is the usual human role: product, analysis and architecture
in one person, without needing code details. Questions concern consequences.
Reversible technical choices belong to the agent; escalate changed requirements,
material cost/risk, irreversible choices and missing authority. Existing approval
is not reopened by each helper.

## 7. Local feedback, integration and final acceptance

One coordinator owns a stage; independent stages can have independent
coordinators. Workers receive bounded tasks, criteria, base revisions, ownership
and local commands. Use isolated checkouts for concurrent interfering writes
and explicit coordination of shared generated files or resources. Claim must
be atomic or assignments serialized; readback of last-write-wins is not a lock.

Workers run static and related tests, including affected neighbouring behaviour.
They submit results, not accepted tasks. The coordinator integrates incrementally,
so real same-stage dependants need not wait for the entire batch. Submitted
results survive a handoff before integration, and implemented results survive
a handoff before acceptance.

At the stage boundary: full required tests and final review, preferably another
model, with mutation testing of changed logic within its configured budget
running beside them — it reads test strength, not change correctness, and
holds no step up; a meaningful surviving mutant is filed as a missing test, and
unsupported tools and timeouts are not passes. Setup defines the fallback. Review covers both behaviour
and maintainability against original requirements and assembled changes, with
one disposition of findings.

Corrections invalidate affected evidence. A code change after the full run
requires full checks on the final revision before acceptance; repeat review
where its evidence changed, and repeat the mutation run only when the fix
changed the logic it measures. Then close included tasks and the stage.
A feature still has its own criterion, and unrelated features need not wait.

## 8. Documents, task links and names

Vision changes slowly; the charter records scope decisions; specifications record
behaviour; the glossary and occasional ADRs preserve concepts and rationale.
Current milestone, budget, vocabulary, execution settings and setup version live
only in config. An acceptance record identifies the actual base/final revision,
tasks, commands, results and unresolved limitations.

Every retained change and every commit belongs to tracked work, including setup,
research, prototypes and documentation. Read-only discussion can happen without
setup. Commit-msg and CI verify references; generated merge/revert messages must
retain links by the chosen convention.

A person sees "Title" (id), never identifiers alone. Current status is queried
from the tracker rather than copied into a hand-maintained roadmap.

## 9. Composition and routing

Setup, ask-shady2k, to-milestone, take-task and handoff remain user-invoked.
Planning/research/prototype helpers and grooming are model-invoked so an
authorized execution or setup request can compose them. Invocation does not
authorize unrelated work, a new service commitment or publication.

The router verifies compatibility, checks actual tracker state and recommends
the next useful action. Pending integration/acceptance is resumed, not
reimplemented. An actively owned stage does not prevent routing independent
ready work. Missing helpers are reported as installation dependencies.

Since 0.9 the router is also where the owner gets oriented, and it is strictly
read-only. One next action was enough for someone in the flow and too little
for someone returning after a break or opening an unfamiliar project. By the
depth of the request it gives the product, progress, the current state,
health and risk, and what lies beyond the horizon, then the ways forward with
what each achieves, costs, postpones and risks. The recommendation still comes
from the ladder, whose order protects finishing before starting; alternatives
outside the milestone are labelled as scope changes and ideas as hypotheses.
Without setup it still reads the repository and says what it cannot know,
instead of answering only "run setup".

In 0.10 the document gate stops blocking. Required for a verified setup in 0.8,
its wiring took several sessions, and until it was done the skills that change
tasks refused to run: an update stopped work for days. Now setup completes on
the backlog and commit checks; the document gate is its own stage in the
current milestone, recorded as not installed in the integration. Meanwhile a
skill that would run it checks the same readiness by reading and records that
the automatic check did not run. Migration rules for older installations were
dropped at the same time: the set has no installations to migrate.
For the same reason grooming no longer demands a backlog with no errors at all:
it is done when the gate is clean and the current slice has no errors, and older
debt outside the slice stays listed with a plan.

0.11 adds `report-to-shady2k`, because the fixes of this round all came from
reading real sessions where a skill went wrong. A user can now send that
evidence as a GitHub issue. The report describes the situation's shape, not the
project: no names, paths, issue numbers, hashes, code or quotes. A shipped scan
looks for the names the checkout and machine reveal and the project's own words
from its gate config; it knows shapes, not meaning, so the real safeguard is
that the user reads the exact text and says yes before anything is published.
It is user-invoked only: nothing is ever published on an agent's initiative.

0.12 separates two languages that had been one. The conversation follows the
user: whatever language they write in, the agent answers in it. What is kept in
the project follows the project: documents, tasks, commit messages and code
comments use its artifact language, recorded as `artifactLanguage`. Setup asks
for it explicitly, recommending English, because inferring it from the person's
chat language would write a team's shared files in one member's language.

0.13 comes from the first live update of a real project. Setup spent an hour
and a half building the document gate as tamper-proof: a runner, receipts and
three rounds of adversarial review closing forgery holes, in a project with no
server CI, where the agent itself called the result an audit. It also ran the
end-to-end suite "for completeness" and required the product's tests for a
change to process documents. So the gate now has two evidence levels: records,
the default without protected CI, check structure and trust the acceptance
record; protected keeps verified receipts for projects whose CI can enforce
them. Required checks can be scoped to change kinds (`appliesTo`), a setup
proves commands the cheapest way and reruns a full suite only when it was never
proved or changed, and it never deletes branches it did not create.

0.14 fixes two things the owner saw in use. Every task was assigned to him,
because the tracker fills in the local user; but he does not do the tasks, the
agents do. The holder is now whoever does the work, the agent under its own
name, and the person only for decisions, manual checks and approvals. And a
step ended without saying what next, so every skill that finishes a step now
names the next action, and recommends a fresh session in time: `/handoff` at a
natural boundary, the harness's compaction in the middle of the same work.

0.15 stops treating the owner as a reader. The skills assumed a product
engineer would read specs, charters and change records; there are many, they
are long, and reading them is not the owner's job. Documents stay the agents'
memory and the record. The owner gets a summary: substance, decisions, the
agent's own assumptions and guesses with what happens if they are wrong, risks,
the strongest case against, and what review found, in plain words without
code. An approval records the summary that was shown, a reviewer checks that
summary against the document, and a document too large to summarize fully is
split rather than approved blind.

0.16 separates two versions. One version had gated everything, and it rose
with every change to a skill's wording; after a day of about ten releases every
project stopped for setup again and again, though most releases changed nothing
installed. Now the plugin version rises with every change, and the setup
version, which the skills compare with the project, only when an installation
must be redone. A test records the files setup installs and fails when they
change under the same setup version, so the cheaper path cannot silently leave
projects on old checks.

0.17 takes installation state out of the repository. Setup ended by writing a
verified stamp into the committed config, which needed a second merge after
the first; and a stamp in the repository cannot describe several contributors,
each with their own plugin version, hooks and runtime. The repository's
installation is now what landed, its version read from the installed checks;
not landed means not installed. Each person's plugin is compared with it: equal
works (after connecting the clone), newer updates the repository through setup,
older updates the plugin instead of rolling the repository back.

0.18 asks who the process is for. The rules bind people: a commit-link check in
CI rejects colleagues' commits too, so installing for the whole repository is a
team decision, not one person's. Setup now asks first: personal (plugin for
one person, hooks in their clone, no CI) or team (plugin offered at project
level where the harness has one, an install line in the agent doc for the
rest, hooks in every clone, CI for everyone). Claude Code's project scope makes
the plugin's source known to anyone who trusts the folder, but each person
still installs it once; Codex has only personal installation.

0.18.1 makes a holder's name findable. "claude:coordinator" named nobody:
several coordinators run at once on different machines and branches, for
different people. A holder now reads `<harness>-<role>:<person>@<machine>:<branch>#<session>`,
so anyone can tell whose work it is, where to find it and whether it is still
alive. It changes nothing installed, so it is the first release under the
split versions that asks no project for setup.

0.19 changes the unit of work from a stage to a feature. The owner plans in the
evening (ideas, specs, stages) and wants the rest to run without him up to one
pull request, which he then tries himself. take-task sized everything to one
session and stopped after each stage, so it kept offering one task at a time.
Now the session limit belongs to a worker's task; a stage is a checkpoint that
checks and review accept inside the run, and the coordinator carries the whole
feature on one branch, keeping its state in the tracker and a decision log so
it can hand itself over when its context grows. Planning ends with a preflight
that brings every decision as one batch, the one exception to asking one
question at a time, and confirms how the work runs (inline, subagents, worker
sessions or cloud), since that decides whether the owner may leave. During the
run a gap the agent can close is decided and logged; an architectural fork, a
costly error, behaviour beyond the spec or a conflict with an earlier decision
stops the affected work with a ready decision. The pull request report shows
what was built, how to try it, and every decision and assumption made alone.
The owner's acceptance is the merge.

0.19.1 bounds the feature. "One feature, one pull request" left a feature's
size open, and the first real candidate held three large steps and days of
work in one branch, against the project's rule to merge into the main line
often. A feature now merges on its own and soon: a run longer than the project
lets a branch live is split into features that each merge and keep the main
line working. Every option offered and every preflight also states a rough
duration and what it rests on, and stages are named by what they deliver, never
by number.

0.20 lets the agent start any skill when the user asks. User-invoked skills
could not be called by the model at all, so after the owner said "yes" the
router told him to run a command and repeat a phrase. The line that matters is
not the mechanism but the initiative: scope, runs, installation, handoff and
publication start only on the user's request or agreement, and say so in their
descriptions; the rest start when the work calls for them.

0.21 separates the conversation from the build. The owner used to open a
worktree before knowing what it was for, talk, then rename the branch and build
in it; plans for several features then sat in one feature's branch, other
checkouts saw a stale backlog, and conversations that led nowhere left
worktrees behind. Now talking in the main checkout changes nothing; the agent
moves into a separate checkout when something is to be kept. On "run" it lands
the conversation's general plan once (a push, or one pull request where the
main line is protected), starts the feature on a branch named after it, and
nobody re-briefs it because the preflight put everything agreed into the spec,
stages and decision log. Product code lands only through the feature's pull
request; there is never a merge per small change, and how a change lands is
decided from what setup recorded, never asked.

0.22 makes every red check the run's own. Agents kept saying a failure "was
there before us" and waiting; but all the code is written by agents, and the
branch cannot merge while it is red. A failure on the way to a merge is now
diagnosed and fixed by the run; its age is only a clue, a flaky check is a bug,
and a failure that also breaks the main line gets its own small fix there.
Alongside it, failures must explain themselves: tests state expected, actual
and the chain of causes, CI shows the cause on its first screen and keeps its
logs, and the product carries log levels and request and trace ids by
conventions the project records once, so diagnosis does not start with
collecting evidence and rerunning CI.

0.23 is a correction. From 0.21.0 to 0.22.5 every release was bumped by
replacing an expected old number, but the manifests already held another one,
so the replacement silently did nothing: the changes were pushed under 0.20.2,
and installed plugins, which update by version, never received them. The tests
only compared the manifests with each other, and they agreed. Versions are now
raised by `npm run bump`, which fails when a number would not rise. 0.23.0 ships
everything from that span.

0.24 comes from a run where a one-hour fix to CI grew into two hours of flaky
tests. The diagnosis was sound where the failure reproduced locally; where it
did not (macOS), the agent rewrote the test on a guess and pushed it for CI to
judge, and reported every passing CI job as a separate message. Now a fix is
pushed only when a local reproduction shows it works, and a failure seen only
in CI first gets instrumentation so its next run names the cause. Waiting on
background work is quiet until a result matters. Estimates had the same
flaw from the other side: "about an hour" for ten minutes of writing and half
an hour per CI run, because the model priced the work as a developer's.
Estimates now come from the project's own history as agent work plus waits,
and when work outgrows its estimate the owner hears it once with the new one.

0.24.1 follows the same run further. After being told, it still used CI as its
test bench: five full runs of ten jobs on one pull request, each push after a
single fix, one push into a pull request with conflicts (which runs nothing)
reported as a running check, and a plan to run the full suite locally before
every push. Checks now cost what they cost: the scope widens from the one
failing test outward, CI comes last and once, a CI failure is instrumented and
reproduced locally, and a run is reported only after it is seen to start.

0.24.2 closes the obvious gap left: the project's CI already skipped drafts,
but the pull request was opened ready, so every push paid for a full run. A
pull request now stays a draft until the local steps are green, goes back to
draft after a red run, and setup recommends skipping drafts where CI does not.

0.24.3 takes the mechanism back out. Drafts are how one repository's CI tells
work in progress from ready work; another runs on every push, another on a
label, another has no CI. The skills now carry the criteria (unfinished work
starts no expensive run, a ready one starts it once, a red run returns to
work) and the agent reads the repository's CI configuration for how to meet
them.

0.24.4 states the principle under all of it: each question gets the cheapest
check that can answer it, by kind (static, unit, local end-to-end, CI), by
breadth (one test outward) and by place (this machine before a remote one).
A behaviour a unit test can prove is proved by one, and a missing unit test is
written before an end-to-end run is reached for.

## 10. Findings and cleanup

Registration and admission are separate. Preserve an over-budget discovery as
deferred while the owner decides whether to admit it. Replacing planned work
with another finding does not reduce the count of findings: the replacement
must explicitly update the config budget and record the charter decision.

A correction necessary to meet an existing criterion remains that work, not
automatically a budgeted finding. Genuine additional work follows the lane and
horizon rules. This prevents acceptance fixes from becoming a device for expanding
the milestone silently.

## 11. Proof and limits

Package tests check fixtures, input handling, portability, versions, invocation
metadata and identical protocol copies. Mutation tests deliberately disable new
rules and require the intended fixtures to fail. Independent forward simulation
checks how instructions handle small bugs, parallel dependencies, repeated setup
and a stop before acceptance.

These are not a live rollout. The adapter remains project-specific, and the new
complete setup/execution flow must still be tried in real projects. Harness
session/update hooks and a historical wiki renderer are not implemented.

## 12. What was built first, what was wrong with it, and what it became

The first draft was a skill called `gate`, inside the origin's own tree: rules
1–10 as ten checks over a normalized model, with an adapter, fixtures and a
self-test. It measured something: against the pre-grooming export, 321
violations across six checks; against the groomed tree, 27 across three.

Two things were wrong, and a third was claimed at the time and is not:

1. **`gate` was a name outside the set.** The gate is what the installer
   installs, not a skill of its own.
2. **The project lived inside the skill**: a config of the origin's labels and
   an adapter for the origin's tracker, both exempted from the guard meant to
   keep the project out. And the skill itself lived inside the project, which
   is the same mistake from the other side.
3. _Not wrong:_ that the rules are a fixed implementation. §4's own table says
   the rules ship identical everywhere; what is generated per project is the
   adapter and the wiring.

It is now [`setup-shady2k-skills`](../skills/backlog/setup-shady2k-skills/SKILL.md)
in this repository: the rules, the model and the fixtures unchanged in
substance, `SKILL.md` rewritten as the install process (explore, ask, write,
prove), the three strengths implemented in `check.mjs` and proved in its
self-test, and the guard widened so that neither a project's nor a tracker's
name may appear in any file of the skill. `npm test` runs that guard against
the origin's words, which are the ones most likely to leak.

What happened after that, in order. A reader who had not written the skills
walked a new project and a 900-issue mess through them and found the router
sending the mess to the wrong skill, `to-milestone` deferring the slice that
grooming had just declared, and a gate that let a parentless issue through. A
second reader, a different model, was asked to construct backlogs that prove a
check wrong: three rules the design called enforced were only warnings,
`block-new` judged the past by today's config, a typo in `--only` ran no check
and exited green. Then the first real install, in the origin, by a session that
had not written the installer: it left files staged in a shared checkout and
another session's commit carried the half-proved gate onto the main branch.
Then the second install, in another project, which followed the cure for that
(a branch in a worktree of its own) to the letter, reported "installed" with
nothing committed, and stopped: the next session, in the main checkout, found
no backlog doc and sent the owner to install again. The installer had no step
for landing what it wrote, so it got one, and "installed" now means the doc is
on the branch people work from. The same install wrote a reading verb it had
not run, with a flag that belongs to another subcommand.
Each of the four changed the text or the code, and the commits say how.

That install also put the question the owner then asked: why does the set hang
on a file at all? Every skill had opened by naming `docs/agents/backlog.md`, so
the session's first act was to list a directory, and a missing file was read as
"not installed" while the gate's hooks were already running in that very clone.
And the file held the protocol, which is the set's and not the project's: a
copy in every project that no update of the set would ever reach. A second
opinion from another model agreed on the direction and corrected the means: a
protocol spread by hand through six skills drifts, and a path out of a skill's
folder breaks where skills are installed one folder at a time. So since 0.5 the
protocol ships as an identical copy inside each skill that uses it, held by a
test; the project keeps only a "backlog integration" section in its own
tracker doc, reached through a pointer in its agent doc; changing values stay
in the gate's config alone; and "is it installed" is asked of the gate.

The same day the owner said the set felt as if it had lost its point, and
asked what had been lost from the reference. The answer was in §1. Every skill
built so far kept the **queue**; none helped think up the work or do it. The
`spec` of the first draft had vanished on the way to `to-stages`, which is the
reference's ticket-cutting and not its spec; the glossary and the decision
records were never built; and the autonomy flow had no skill to take a task at
all, the router ended on "take the first ready leaf" and said nothing about
how. The reference's set is exactly that missing half. The owner's decision:
take its ideas **into** this set, rewritten rather than installed beside it,
because this set will keep moving and needs something to move from. So 0.6
adds the work layer: `brainstorming`, `to-spec`, `take-task` (the reference's
implement, test-first and review folded into one road from claim to close),
`diagnose-bug`, `to-prototype`, `to-research`, `model-domain`. What makes them
this set's and not copies is where they stand: a spec is written only inside
the horizon and ends in the feature's DONE WHEN; a task's red-before-green
check **is** its assertion-shaped criterion, which is why it works for a drill
as well as for a test; what a task finds goes to a lane and spends a budget; a
task closes through `close-out`, on evidence; and an undecided question is an
escalation, released and taken to the owner, which is the first piece of the
autonomy flow to exist. The interview is the one that moved furthest from the
reference, on the owner's first reading of it. There it is a grilling: the
whole frontier of open questions in one round, each with one recommended
answer. The owner's objection was that a person is rarely inside the code and
is not there to be questioned about it: they are there as a product owner, an
analyst or an architect, or, most often, as a **product engineer**: one person
who answers for all three and builds through agents without reading the code,
which is the role to assume when nothing says otherwise. So `brainstorming` asks **one question at a time**, at
the height of the role it belongs to, translated from the technical fork into
its consequence, with two to four positions and what each sets in motion;
whatever has no consequence at that height is the agent's to decide, and the
summary lists those decisions so any can be overruled. Not taken: the reference's triage (ours is
`to-backlog`), its map of decision tickets for a foggy effort, and the rest.

## 13. Still open

- Validate the complete 0.8 workflow on real projects and tracker capabilities,
  including a project with no tracker and an older installed integration.
- Port all four checks on a project without Node and run their fixture corpus.
- Harness-specific session/update hooks; the current update instruction and
  compatibility guard do not claim to implement them.
- The historical wiki renderer and how expired deferred review dates should
  surface without automatically rebuilding an oversized queue.

## 14. The 0.7 revision

The owner rejected work outside the tracker and made TDD a project choice.
They clarified that workers run related tests, while the full suite, mutation
testing and review belong at the end of a stage. Independent tasks, features
and stages must remain parallelizable. This required distinguishing submission,
integration and acceptance, instead of closing each worker's task immediately.

The audit found contradictory autonomous-decision rules, excessive spec/test
restrictions, an untested commit-link requirement, dependency cycles that passed
the gate, and a finding-budget remedy that did not change the count. The revised
skills and checks address those issues together rather than adding more skills.

The owner additionally required setup to start with tracker selection/installation
or cleanup, and to recheck everything whenever invoked, even if already installed.
After updating the set, setup is requested again; valid answers survive while
every integration assumption is proved anew. The setup version is stamped only
after proof and landing, with matching protocol and installed checks.

## 15. Living specifications and exploratory dialogue (0.8)

The owner's next concern was not another mandatory planning ceremony: it was
keeping a reliable description of the accepted system, starting an empty product
without a document factory, and adopting existing workflows without a forced
migration. The reference ideas were current specs versus deltas from OpenSpec,
scenarios/traceability from Spec Kit, and proportional design/evidence from
Superpowers. Their processes are not installed as competing workflow owners.

Vision remains direction; roadmap expresses near outcomes and distant hypotheses,
not a duplicate status database. A charter admits a bounded milestone. Capability
specifications describe accepted mainline behaviour; change records pin old
requirements and propose complete replacements/additions/removals. A feature is
temporary work, a capability is a lasting part of the system. Significant design
and decision records explain why; optional exploration notes carry hypotheses.
New projects create only needed documents, with no fictional current features.
Existing projects adopt usable paths in place and baseline the affected area from
evidence, not from old plans. Unknown legacy coverage remains explicitly unknown.

The new document check has four phases: product, feature, acceptance and close.
It checks typed records and explicit references, not prose length as a substitute
for a good requirement. Closing replays deltas against the actual target baseline
and compares every requirement in the affected capabilities, including untouched
ones. Concurrent work on other requirements remains independent; a stale changed
requirement blocks its own change. Stage-sized changes can advance current docs
before the rest of a large feature finishes. Bug fixes preserve correct contracts
and link regression checks; no-behaviour work needs rationale and preserved refs.

Policy and receipts are separate inputs. Revision/policy/proposal digest binding
detects stale claims, not fraudulent ones: the project wrapper must verify actual
runner/approval records, full source enumeration and protected policy selection.
Required protected CI is a merge boundary; direct tracker closure needs a real
transition guard. No hook, Markdown heading or agent-written passed flag is a
security boundary. Schema validation, executable tests, mutation checks and
semantic review have different jobs. The shipped normalized fixtures, CLI tests,
Markdown reader tests and deliberate rule mutations do not claim a live rollout.

The dialogue change is equally important. Brainstorming now supports exploration,
investigation and decision without making the user select a mode. The agent
contributes ideas and different perspectives instead of only asking questions.
It understands the user's reasoning before giving an independent judgment;
agreement is not politeness, disagreement is not a performance. Facts, assumptions
and preferences are distinct. Obvious factual errors may be corrected directly.
Role changes language/depth, not the allowed range of viewpoints. Exploration
may stop without a conclusion or artifact; research may stay a cited chat answer,
and a scratch prototype does not automatically become production work. Gates
protect commitments, publication and acceptance, not the freedom to think.

## 16. The protocol by topic, and rules cited rather than restated (0.49)

By 0.48 the protocol was one file of 874 lines, and a skill that needed three of
its rules linked all of them. Skills had also started restating the rules they
cited, about 375 lines in all, often beside the citation, and six skills that
must work without setup carried no protocol at all and so had to restate it.
The owner found this through a fix that copied one conversation into three
places instead of naming the practice it lacked. The protocol is now a core
(`protocol.md`: setup version, compatibility, the backlog's rules) and topic
references in `references/`, which is how a skill is meant to be built: the
`SKILL.md` holds the skill's own steps, and what it shares is read when a step
needs it. A skill links what it uses; the copy script follows links between
those files, so a skill carries everything its citations reach, and a test fails
when a cited rule is held by no file the skill carries. The split moved the
rules' text unchanged, which a script checked line by line; the one rule
rewritten was the design decision's, which now asks for the architecture as
architectural design describes it rather than a list taken from one session.

## 17. Starting from nothing, and documents checked against practice (0.50)

The owner asked what the set does in an empty folder with not even an idea, and
the answer was: it sends you to setup. Setup, the milestone and the feature
flow assumed a product already existed. BMAD, studied as the best-worked
reference, starts from ideation, a pressure test that may kill the idea, the
brief and PRD, and a starter template as the first story. The set takes its
order and its stances (diverge before converging, the owner chooses and cuts,
journeys told with a named protagonist, counter-metrics, the walking skeleton
first) but not its documents: the vision, the charter and the specs already hold
what a brief and a PRD would, and a second copy is what the set exists to avoid.
The path is one rule, `references/starting.md`, which orders existing skills.

The document templates were checked against ISO/IEC/IEEE 29148, arc42, C4,
MADR, EARS, OpenSpec, Kubernetes KEPs and ГОСТ 34.602-2020. The layout already
matched what mature projects converge on, so it stayed; the templates gained
what they lacked. Russian standards contribute what the others do not: every
quality category named even when nothing is required, and acceptance as a
programme agreed in advance. A ТЗ is exported from the living documents on
request, never kept beside them. Diagrams are Mermaid, the one text format
repository hosts render without setup.

## 18. How the product's code is shaped (0.53)

The protocol said how checks run and how failures are seen, but nothing about
the code the checks guard, so each agent brought its own habits, and an agent's
habit is to write a fresh copy beside what exists. The owner asked for test,
logging and architecture principles. Two of his proposals were narrowed in the
conversation: mocks everywhere contradicted his own rule that a refactoring must
not rewrite tests, so doubles stand only at the outside boundaries; and "any
part replaceable" became replaceable outside dependencies behind interfaces the
logic owns, since an interface per class costs without return. Pages are
composed in shared frames rather than inherited. The owner added the ban on
second surfaces: a capability keeps one way in. The set knows no stack, so
`references/building.md` states principles and each project records their form
once as a decision, turned into lint rules where a machine can check them.

## 19. A report for the team's sync (0.54)

An engineer working with the set still reports to a team at a daily sync: what
was done, what got in the way, questions, and whether the committed work fits
the sprint. `ask-shady2k` gained that report over a period. Daily snapshots were
rejected: nothing takes them on a weekend, and the tracker and the ledger
already carry the times a period needs. Inferring the period from when the owner
was last present was rejected too: the engineer names it anyway, and a guess
fails on the one short Sunday answer. Unnamed, it is the previous working day,
stated in the first line. Story points and writes to an outside tracker stay
out: points are the team's agreed units, and a tracker the set does not own is
written only on a real request. The sprint's end comes in words rather than as
a config setting, which would make every project rerun setup.

## 20. How the work went is kept on the item (0.60)

Time was measured well and kept badly: the run journal lived in one machine's
state directory, so another machine saw only a free-text comment written at a
feature's close, an open task had no record of when work began, and which
session worked on what was known only to the journal that recorded it. A
tracker of the set's own, like beads, was considered and rejected: it would own
sync, merges and branches, and break "any tracker". So was one comment edited
in place: some trackers cannot edit comments, and two writers updating one sum
lose each other's minutes.

The owner decided that nothing about the work is kept on a machine. Every fact
is a record on the item, in one format (`time-format.mjs`), printed by the run
script and posted unchanged: the claim starts a span and carries the forecast
by phase and the promised time; the receipt ends it with the minutes by phase
and by who spent them, measured from the transcript, never typed; events,
the feature's summary, the owner's verdict and recovery grades follow the same
way. Handoff notes for work with no feature became tracker items too.

A review by a second model moved the design in four places. Attribution is the
claim, not a guess from a working directory: a session holds one item at a
time, and its next claim ends the last span. Records are append-only and a
retry is one record, so a span has exactly one receipt. A feature's summary
carries the time the work occupied, parallel sessions counted once, because
summed receipts are session clock and the forecast is of the former. And the
figure every machine shows is the receipts alone; what is open, or on another
machine, is said beside it as incomplete, never added in. Finding what was
never written is the gate's (a span that ended with no receipt, handed-in work
nobody claimed) and the script's (recovery from a local transcript), not an
agent's memory. A span is not split at midnight: a sync does not need exact
time per day, so a stretch counts in the period it ended, once.

A local transcript is not absent merely because its recorded cwd is outside Git. An existing non-Git cwd is attributable only when it is exactly the dedicated project workspace root established by a live checkout or registered worktree; historical hints from a missing clone, an arbitrary child directory, and a foreign Git repository do not establish that ownership. `--repo` names the actual project checkout, not an unrelated clone's directory name. A present but unplaced transcript is refused as `TRANSCRIPT_UNMAPPED`; unreadable local identity is refused as `TRANSCRIPT_UNREADABLE` rather than treated as absence. Neither may be closed with `--unknown` or dated from another claim's basis. Only an actually absent transcript follows the unknown-time policy. No transcript or its timestamps are rewritten to obtain a receipt.

A record cannot be removed. Some trackers keep comments append-only, and the
gate's own fix once said "delete the damaged one": a worker's hand-typed claim
then refused every commit under `block-new`, because the violation could age
into the baseline only through the commit it refused. A wrong value in a
well-formed receipt deadlocked the same way, through the conflict a corrected
receipt makes. So a record is retired, not removed: a `void` record names its
comment id, and readers act as if the record were not there. A correction is a
void and then the right record. A void cannot be voided, so voids cannot undo
each other in a loop; a mistaken one is undone by posting the record again,
which is a new comment. A void that is damaged or names nothing retires
nothing and is only a warning, so a broken void cannot block in turn. Voiding a
receipt reopens its span, and the gate asks for its receipt again, so a void
cannot make time vanish quietly. A damaged record stays an error: the fix is
now one command the agent runs itself.

## 21. The product's own documents, owned by the set (0.88)

The owner started a product wiki in a separate project, which reads a
product's documents from one product repository and shows them linked. Its
first contract had the wiki define the forms and check them. The owner moved
that to the set on 2026-10-09: the set owns every product document's form, its
template, its examples and its check, and installs the check as a commit gate,
so the forms hold with or without the wiki; the wiki reads them and runs the
installed check on a change it accepts. A rule kept in two places drifts, and
the set is where the agents that write the documents already take their rules
from.

This reverses one stance of §17. A requirements document beside the vision and
the specs was refused there as a second copy. It is a second copy only when it
says the same thing at the same level. The product's documents are a level
above the specs, after ISO/IEC/IEEE 29148 and Wiegers: a product requirement
says what a user can observe and names no part of the system, a capability
requirement says how one part behaves and references the product requirement
it serves. The check enforces what can be computed: a product requirement
with code in it is refused, and every id named under `docs/` must resolve.

The kinds and their fields follow the research the wiki's project gathered
from standards and practice: Cohn's user story, Cockburn's use case fields
(Wiegers' variant is incompatible with them, and only Cockburn's has goal
levels and extensions bound to steps; the set adds the link to an architecture
model's scenario), 29148's verification methods, Savoia's "X % of Y will do Z"
for a prototype's prediction, and Spec Kit's "mark, don't guess", which here
becomes an open question rather than a placeholder. Identity lives in the
text (`# FR-012 — title`) so a reader and a wiki see the same thing; status is
computed from links, never written; a document is superseded, not edited into
another. A quote names its lines or times in a kept source and is verified
there, so a requirement can be followed up to the words a person said.

## 22. Practices, and the retrospective over a series of features (0.101)

The owner had one objection to the verdict 0.60 put in the tracker. `close-out`
asked four questions after a feature closed — was the result taken as it was,
was there a question the agent could have answered itself, was there a decision
it should have asked about, was a correction needed — and he never once
answered them. A single feature is the wrong moment to judge: the engineer does
not yet know how the work turned out. The questions and the `verdict` record
they produced are gone; the run's own record, the forecast against what was
spent by phase, stays as the data a later reading uses. A project that already
posted a verdict keeps it readable, because the record kind is still read:
nothing writes it, and no record already in a tracker turns into a damaged one.

What replaces it is the retrospective over a series of features, a skill of its
own, `refine-practices`. It gathers signals without judging them — the record
of each run, findings and their lanes, reopened items, review findings, the
owner's corrections, loops repeated in transcripts — and reviews the project's
active practices before proposing anything. A class of error needs occurrences
in two different features, is told with its mechanism rather than as its cases,
and keeps its cases as evidence. The strongest fix that can hold it wins: the
cause removed, a check that catches the class, or a written practice. Its
destination is a new document kind outside the product chain:
`docs/practices/PRA-NNN-…`, with `Status: active|retired`, `Since` and
`Evidence`, and the sections Class, Mechanism, Practice and How we will know;
its template stands beside the product ones, and one reader,
`check-product.mjs`, checks it — a second kind table, with a written status
allowed only where a kind declares it, so the product documents still refuse
one. Retiring is as available as adding: a practice whose cause is gone is
retired in the same change that removed the cause, and a proposal that would
put a project over its soft budget of practices carries a candidate to retire.
Setup version 0.44.0: setup installs the new template and the changed check.

The rule itself is the protocol's, not the skill's: `keeping.md` gains one rule,
**a repeated failure is fixed as its class, not as its cases**, which
reconciles the one-line lesson the agent doc already carried with the practice
record instead of leaving two rules telling the same story at different scales.

Two things were declined. A second check for the new kind, so that its form is
enforced independently: the set has one reader for a Markdown document under
`docs/`, and a second would be a second place for a document's form to drift.
And the name `PR-` for the kind: an id travels through branch names, commit
subjects and tracker titles, where it reads as "pull request"; `PRA-` names the
kind and collides with nothing already there.
