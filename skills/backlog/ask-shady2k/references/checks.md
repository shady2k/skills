# Checks and CI

Part of the set's protocol, whose core is `protocol.md`: the same in every
project, and it wins over a project's restatement.
How a run treats its checks: red checks, refusing gates, diagnostics, the
cheapest check and the loop it waits on, reaching the outcome, and CI.

**A red check is this run's work.** Diagnose every failure on the way to a
landing. The run repairs reproducible failures of required checks even when
their cause predates the change or lies outside its scope, including jobs that
run only for matching paths. Use **An unrelated flaky check goes into quarantine
with a repair task** when its criteria hold and handle red CI after review by
**One review, then approval with comments**. A failure that still blocks the
main line is fixed there by its own small landing, since it blocks everyone,
and the report names it as a fixed earlier failure; where nothing but the
checks stood in front of the breaking landing, the breaking change is reverted
before anything is repaired, by [landing.md](landing.md)'s practice; such fixes
that run the same suite share one landing, not one run apiece. Only a fix that needs an
architectural change or other decision the [**Autonomy**](running.md) rules
reserve for the owner stops for them. What the run fixes to make the check
green is filed as a repair the merge waits on, by the protocol's **Only what
the milestone chose is intake**, never as a finding.

**A check is never rerun to find out why it failed.** A failure is diagnosed by
root-cause analysis, not by repeating the experiment: a rerun answers only
whether it reproduces, which a check that has ever passed has already
answered, and it costs a whole run. A flaky check is a nondeterminism defect,
diagnosed like any other; its usual cause is a race window written into the
check itself (it waits for one thing and asserts another, or waits on the
clock), there on every run, with load deciding only whether a run lands in it.
The first move is to read the assertion that failed, at the file and line the
check names, and the code that moves each value it asserts on. A match with a
known issue is not a cause: it explains nothing and buys no pass.

A broken machine is not a flaky check. A failure belongs to the environment
only when its cause is named, lies outside the change, and the diff bears it
out — the change touched no dependency, environment, build file or CI script
that would produce it: a binary absent from `PATH`, `exit 127`, a `HOME`,
`TMPDIR` or writable path the run does not have, a runner that went away. Such
a check has judged no code, and reading the code answers nothing. The breakage
is repaired where it is found — within **Autonomy**: where the repair is CI
minutes or a quota the run would have to buy, **CI capacity is a budget the
whole run shares** is read first — and the check is started again only once
that cause is gone. A runner that went away is read from what the forge says,
by **A state not yet known is not a good one**, before anything is started.
Mending the run's own ground is not the rerun this rule forbids, which repeats
what already ran to guess at a cause; within **Autonomy** it is no reason to
hold the stage, and no decision is waiting behind it. A failure that comes
back unchanged after the repair is a red check like any other.

**An unrelated flaky check goes into quarantine with a repair task.** In
preflight, read the project's recorded quarantine rules. If the planned work
needs quarantine and there is no recorded mechanism, agree under **Autonomy**
on the smallest path that keeps the check running visibly and lets required CI
verify the change. A missing mechanism gives no permission to switch off CI.

Quarantine only a named check with evidence of nondeterminism independent of
the change. The same failure on the base revision can show the failure
predates the change. Diagnose why it is intermittent and confirm that
quarantining it leaves coverage for the change. File and link the repair task
at once with the cause and evidence, by the protocol's **Only what the milestone
chose is intake**. Keep running the check with its assertion intact and its
result visible, and restore it to required CI when the repair lands. Quarantine
meeting all these conditions is the narrow exception to **A gate that refuses
is not routed around** and **A check changes only with the requirement it
encodes**. Use **CI supplies the pre-merge checks** to land the change without
waiting for the repair. A failure that is caused by the change or still
unexplained follows **A red check is this run's work**.

**A gate that refuses is not routed around.** Reproduce the failure on the
candidate and distinguish a product defect from a defect in the check. Fix
the product when it violates the requirement. Keep required checks and their
coverage in effect. Treat remediation that weakens the check as a defect.

**A check changes only with the requirement it encodes.** Name the
requirement that changed or the check defect that misrepresented it. Prove
that a valid product case passes and a real violation still fails. A verdict
obtained by lowering the expected behaviour does not establish acceptance.

**The gate is the project's code, and an agent wrote it.** Diagnose a faulty
check in the project's executable policy, tests or CI. Prepare the repair as
a separate change, with the valid case it wrongly refused and a violation it
must still catch. For protected checks follow **Executable barriers and
their trusted policy** and obtain the owner's approval for the affected
paths and revisions before landing the repair. Rerun the blocked candidate
after that repair is on its trusted base.

**What a gate will demand is known before the work starts.** Read the project's
required local and CI product checks and their environments during setup or
preflight. Plan the evidence they need and raise any approval needed to
change a protected check before implementation.

**Failures explain themselves.** Time spent collecting diagnostics or rerunning
CI is a defect of the product and its checks. A failing test states what it
expected, what it got and the chain of causes; a failing CI job puts its cause
on the first screen of its log and keeps the logs and artifacts diagnosis
needs. The product is instrumented by ordinary observability practice, to its
nature: every level from debug to error, detailed in development and concise
in operation; each record names its module and carries the ids that join the
chain of calls, a trace id through every component and the request id where
one arrives from outside; errors wrapped in their causes. Secrets and personal
data never reach a log. The project decides
these conventions once, as a recorded decision, and every change follows them.
When a diagnosis stalls for lack of logs, adding them comes first, and the gap
is a finding.

**Cheapest check first.** Checks follow the test pyramid and narrow scope
outward from the failure: reading and static checks, then a unit test, then a
local integration or end-to-end run; the one failing test, then its file or
package, then what the change touches. Each question gets the cheapest check
that can answer it. Use CI for **CI supplies the pre-merge checks** and use a
remote machine for development questions that need it, such as a different
platform. Where the behaviour has no unit test that could catch it, write
one before reaching for an end-to-end run. A failure at any step sends the work back to the cheapest check
that shows it, never to a rerun of the whole. Independent checks run in
parallel, within what the machine carries while other agents share it. A
change that cannot touch product code (documents, process tooling) does not
run the product's suites, and CI is configured to skip them for it. The time a
change waits on its checks is watched while the work goes, and where that
waiting outweighs working on the change, shortening the loop is the next piece
of work, ahead of whatever it holds up — a rerun from a saved state instead of
from the beginning, the narrowest check that answers the question in hand, a
smaller real sample of the real input, a measurement of where the time goes
taken before anything else is changed. The supervising session hears it
without asking, by running.md's **A cost of the process is the owner's
information**, because that wait is the owner's money and the run's calendar.
And no work on real input is tried at full size first: the smallest real
sample that can answer the question runs first, the whole run's expected
duration is projected from what that sample showed, by **Estimates are agent
time**, and a stop bound is set before it starts — past the bound it stops,
what took the time is measured, and the cause is found before it is started
again, by **Silence is not progress**. A bound raised because the run was
nearly done is the defect this rule names, not a way to finish the run.

**A passing result holds while what it covers is unchanged.** Evidence is
tied to the tree it judged, not to the commit that carried it: a rebase, a
merge or an amend that leaves a check's inputs as they were leaves its result
standing, and a new commit id alone invalidates nothing. What does invalidate
it is a change to those inputs: the code and tests it runs, the dependencies
and configuration it reads, a conflict resolved inside them, base commits that
touch the behaviour or the tests in question. When preparing a push, decide
which results still cover the change and run the targeted development checks
needed for the changed inputs. The final pre-merge check follows the rule
below. "It is a new
head, so run everything" spends a run on a known answer, and "nothing
conflicted, so it all still holds" keeps a green that no longer describes the
code; the decision is made every time, the rerun only where it is owed.

**CI supplies the pre-merge checks.** Use green required CI on the exact
revision the project's landing workflow will merge as the test evidence for
that merge. The project's review, permissions and branch protections still
apply. Use targeted checks while developing and diagnosing fixes. Leave the
full pre-merge suite to CI, including after a review fix, an exclusion through
quarantine or a split. Read missing or unfinished checks by **A state not yet
known is not a good one**.

**A stage is accepted once on the assembled result.** After its included work
and fixes are verified, run the stage's DONE WHEN and the walk in **Reached,
not just built** once on the assembled revision the project's landing practice
uses for acceptance. For a product used through an installation, install the
artifact built from that revision and use it for the walk. Record the revision
and what was observed. Individual changes and targeted verification of review
fixes do not call for a stage walk. If a later correction affects evidence the
stage relied on, verify the affected criterion and record which evidence still
holds by **A passing result holds while what it covers is unchanged**.

**Reached, not just built.** Green checks say the code does what its tests
assert. They do not say the new behaviour can be reached: code nothing calls, a
route nobody registered, a switch left off, a command never wired and a screen
with no way into it all pass every test they have. A switch left off is what a
practice that lands unfinished work behind one does on purpose, so the walk is
made with it on, at the place the spec named, and turned off again where the
work is not yet whole ([landing.md](landing.md)). So an outcome is **seen**
before it is accepted. At the place the spec named for it, walk the happy path
once on the revision this project's way of landing makes the accepted one —
the landing's revision once it is there, or the change as it stands where that
practice shows a person the work before it lands, by
[landing.md](landing.md) — the way a person reaches it and not the way a test
does, and record what was seen in the words of the outcome. A spec that
named no place said there is nothing a person can see, and acceptance repeats
that. A walk that needs what this machine has not got is reported as not made,
never as passed, and becomes the first thing the owner is asked to check.
The evidence of a walk, and of any acceptance, is sampled so the failure
looked for could appear in it: a sample taken where capturing is easy — one
viewport, one fixture, one size, the happy path — proves nothing about what
it could not show. Where acceptance is judged on sample input, at least one
sample is input the builders did not work against — a holdout set, kept apart
from what the work was developed on — or the acceptance says it is not
independent: the input the work was tuned on agrees with the work by
construction, and what arrives next is the only test of it. Where the result
follows a reference, the comparison itself is the evidence, by
[deciding.md](deciding.md)'s **A claim reaches only as far as its
evidence**.

A walk goes back as well as forward: after the happy path it leaves a form half
filled and sends it with an error, then comes back from a detail to the list it
came from — a screen that loses the input, the filters or the place is a failed
walk, and it is judged as a first user meets it, not as someone who knows the
code can reach it.

What a walk of a screen can prove is bounded by how it was made. A reading of
the code, a rendered snapshot or a screenshot shows one moment of one state,
so it proves no dynamic behaviour, no keyboard path, no input kept across an
error and no real contrast: where the walk rested on such evidence, the
acceptance report names which of these were not checked, so they are never read
as passed.

For a new user path, UI, CLI or agent workflow, an independent reviewer runs
the built product with a representative real input and observes the outcome.
An LLM evaluation may follow once the deterministic check of that path
passes.

**CI is not where failures are diagnosed.** A CI failure is a clue: read its
log once, then reproduce it here, instrumented, recreating what CI has that
this machine lacks (load, timing, parallelism, environment). A fix is pushed
only when the local reproduction shows it removes the failure. Only a failure
that needs something truly unavailable here (another operating system) may
reach CI unproven: say so, add the instrumentation that makes its next failure
name its cause, and send it with the one push the work needs anyway. Never call
a green run proof that a guess was right.

**Know what a push starts, and push once.** Before the first push of a run,
read this repository's CI configuration, not a remembered habit: its triggers
(branches, pull requests and their draft state, labels, paths, manual starts),
the jobs each runs and how long they take. Then, with what it offers, work in
progress starts no expensive run, and a run starts once, when the local steps
are green and everything meant for it is in, not after each fix: where drafts
skip CI, a draft until ready; where every push runs everything, no push until
ready. A red run returns the work to in progress until the fix is proven
locally. Before starting a run, check that the configuration will run it for
this state of the pull request (open, unmerged, mergeable); a pull request
already merged is closed work and is never edited or reused. That a run started is
reported by [**A claim reaches only as far as its evidence**](deciding.md):
after seeing it start. Where nothing keeps unfinished work from a full run,
say so to the owner once, as a finding.

**CI capacity is a budget the whole run shares.** Runner time is finite and
shared: an account's minutes, a spending limit, a queue other people wait in.
So before the first push, learn what one run costs (its jobs, how long they
take, what each runner is billed at) and what the account has left, and put
the number of runs the plan needs into the forecast. The run that starts work
in parallel holds this count for all of it: every landing and every worker it
started draws on the same capacity, and landings in parallel multiply what a
round of fixes costs. Where the forecast would not fit what is
left, CI is an exclusive resource by the protocol's **Parallelism**: the runs
queue, the work does not stop, and the owner hears the shortfall before it is
spent, not after.

**A state not yet known is not a good one.** A pull request's state is
computed by the forge, lazily and behind every push, so it is read fresh at
the moment it is reported and acted on, never remembered. An empty list of
checks on a fresh head means none has registered yet, not that there is no
CI; that the repository runs none for this change is said only after it is
confirmed from its configuration. Mergeability still being computed is read
again until it resolves; behind or conflicting means the branch is brought up
to date; blocked is reported with what blocks it (a review not given, changes
requested, another protection rule). A draft is never called ready to merge.
Waiting for green is owed only where it was promised, a run's one green pull
request or the owner's request; anywhere else the state is read once and
reported as it was, the unknown parts as unknown. A run whose jobs were
cancelled, skipped or never picked up by a runner has no outcome: it is
neither green nor red, and nothing counts it as passed. Its cause is read from
the run itself (its annotations) and from the account's limits before
anything outside is blamed, and it is not started again until that cause is
gone.

**Executable barriers and their trusted policy.** Put a narrow set of
deterministic product and architecture rules in the project's existing CI.
Choose tools suited to the project. Successful checks are quiet. Each rule
has a passing fixture and a counterexample that fails with the violation
and the remedy. Freeze protected behavioural tests under `invariants/`.
For a thin fork, check the entire accumulated delta from the pinned upstream
revision against the trusted `fork-allowlist`, including deletions and both
paths of every rename.

Require an independent status whose producer and job definition are pinned
by the host. Read rules, fixtures, tests and allowlists from the exact trusted
target SHA. Run them on the candidate merge with the current target branch,
in isolation without secrets or write credentials. Bind the verdict to the
tested merge candidate and base. Use a merge queue or require a rerun whenever
the base or candidate moves. Protect executable policy and CI paths with the
project’s code-owner rules.

Use the same rules early through the environment's existing pre-edit or
local check mechanism where supported. Required CI still runs independently.
Prove a valid candidate, a violation, and attempts to weaken the rule, test
and CI definition on the candidate. Include a target movement and, for a
fork, renamed and deleted paths. If the host cannot bind the status to a
trusted producer and definition, report that protection as unavailable.

A change to the barriers needs explicit owner approval for the affected
paths and SHAs. Run the old checks and record the narrowly authorized
exception if needed, then prove the proposed rules on both fixtures before
they become trusted. A normal PR cannot supply its own exception.
