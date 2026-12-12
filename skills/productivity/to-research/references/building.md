# Building the product

Part of the set's protocol, whose core is `protocol.md`: the same in every
project, and it wins over a project's restatement.
How the product's code is shaped: one way into each capability, parts that can
be replaced, screens assembled from shared parts, and tests that survive a
refactoring. How failures are seen and checks are run is
[checks.md](checks.md).

**The project's form is decided once.** The set knows no stack, so these rules
say the principle and the project gives it its form: its component kit, its
token file, its frame, its logging library, its test factories. Each is a
recorded project decision, taken once and followed by every change. Where the
work needs a form the project has not recorded (the first screen needs a kit
and tokens), the spec proposes it to the owner as a project-wide decision
before the work invents one for itself; a form the work does not need yet
stays a finding. So is what the product runs on: the environments a release
passes through and the parity between them, its infrastructure defined in
code and reproducible from the repository instead of made by hand in some
console, where its settings and secrets
live — outside the repository, with whatever runs the product — and the
pipeline that builds, checks and releases it. These are project decisions
taken once too, changed by a change that needs them to change; a release uses
what is decided, and never invents a second path so it can ship. First put each capability behind its owning code and entry point.
Enforce a boundary that the code cannot express by construction with a
deterministic rule. Prove that it catches a violation wherever it can occur,
including outside the first directory. Protect the rule and fixtures by
[**Executable barriers and their trusted policy**](checks.md). Once the check
holds the boundary, remove instructions that repeat the rule.


## Code

**Find before writing.** Before a new component, helper, utility, command or
module, search the project for one that already does it or nearly does, and
extend that; a new script is written only where no command already does its
job. The search covers the whole way the capability is reached today — its
entry points and their callers, the modules it lives in, the stores it writes,
the commands and workers that run it and the pipeline that runs them — never
the nearest file that looks related: a second implementation is found by
seeking where the job is done, not where the new one would sit. What the search
found is not the agent's private note: it is what
[design.md](design.md)'s **Inventory before options** shows the owner before
any proposal that adds or replaces a mechanism, by [speaking.md](speaking.md)'s
**An approval covers what was shown**, because a search nobody sees is a search
the next agent repeats. A parallel copy of what exists is the commonest way an
agent degrades a codebase: each copy is correct on the day it is written, and
they drift from then on.

**The smallest complete change.** Before writing code, take the first of these
that does the whole job: nothing, where the need is not in the task (and what
was left out is named); what the project already has (**Find before
writing**); the language's standard library or the platform (a native date
input before a hand-built calendar), unless the project has its own part for
it; a dependency already installed; and only then the least new code that
works. A dependency is never added for what a few lines or the platform do.
Small is about the solution, never about the change: every caller, test and
fixture the change breaks is part of it, and validation at a trust boundary,
handling that prevents data loss, security and accessibility are never what is
cut. A one-liner that has to be decoded is not small. For a mechanism, this order also
follows [design.md](design.md)'s **Prior art before options**.

**One surface per capability.** A capability has one way in: one screen, one
endpoint, one command, one settings file, one script, one store, one worker, one
pipeline for the same job. A change extends that way
in; it never adds a second beside it, such as a "v2" page, a parallel endpoint,
a wrapper under another name or a second place for the same setting. Two ways in
double what must be kept correct, and they part until nobody knows which one is
real. Where the existing surface truly cannot carry the change, replacing it is
a decision for the owner, and the old one is removed in the same feature, never
kept "for compatibility" without that decision. That removal is work of the
feature and is cut in the same breakdown as the rest of it: the replacement and
the retirement of what it replaces are one feature, and "removing the old one is
out of scope" is a scope the owner gave in so many words, recorded where the
work is written — never a line the agent writes for itself to keep a feature
small. What is left behind by that line is the surface that stays reachable and
correct for nobody, and it is the one still running the day the replacement
fails. A throwaway harness for a
diagnosis or a prototype is not a surface; it is deleted when its question is
answered.

**One way to do one thing.** Follow the pattern the project already uses. A new
one comes only as a recorded decision, and moving the old code onto it is its
own task, filed; two ways side by side are not left behind a change.

**Extract on the third repeat.** The rule of three: two similar places are
tolerable; on the third the shared part is extracted. An abstraction written for
one case guesses the second one, and usually wrong.

**Dependencies point inward.** The dependency rule of ports and adapters: the
product's logic knows nothing of its screen,
its database, its framework or the services it calls; they know it. Each
outside dependency (storage, queues, external APIs, the clock, randomness)
sits behind an interface the logic owns, so it can be replaced or faked
without touching the logic. An extension point is built where a second case
exists or is planned, not in advance.

**Narrow interfaces, deep modules.** A module hides a lot behind a little: few
entry points, much behaviour behind them. An interface per class is a cost
with no return.

**One source for each fact.** A constant, a setting, a type, a user-facing text
lives in one place and is referenced from there, never repeated as a literal
across the code. Generate schemas and help from the code that owns their
definitions. Give agents the relevant directory’s existing instructions as
they enter it. During ordinary changes and reviews, prune rules that no longer
match the code or that an executable check already enforces. Settings and
secrets live outside the code.

**A missing input is an error.** Fail fast, and a guard fails closed: an empty,
missing or unreadable input (a file, a setting, a configuration, a response)
stops the work with an error
that names it and says how to supply it; it never yields a smaller result or a
pass. A guard that cannot find what it checks against refuses. Code that fails
open passes every test that hands it its input, and is found only by the day
the input is not there. Where several independent things are wrong, all of
them are reported in one run, not only the first.
An empty result that was computed is not a missing input: a push whose
commits the remote already holds introduces none, and the guard says so and
passes. Nor is a reference whose object this copy does not hold: it can bound
nothing here, so it is skipped, and what the guard can read is still read. What fails closed is the enumeration that could not be made, or came
back empty where something had to be there; the two are told apart by what
was asked, never by the count alone.

**Same input, same output.** What a person or a check compares does not depend
on the locale, the order a directory or map is read in, the clock or the
machine: it is sorted by a stated key and built from its inputs alone.

## Interface

**A screen is assembled from components.** A page holds the project's
components or its chosen library's, not bare elements styled on the spot. A
component the page needs and the kit lacks is added to the kit, not written
into the page.

**Styles go through tokens.** Colours, spacing, type, radii and shadows are
variables. A component holds no literal colour or size, so a theme, a dark mode
or a rebrand is a change of values, not of components.

**Shared frames, not inherited pages.** What pages share (the header, the
navigation, the margins) is a frame that wraps them, and a page supplies its
content to it. Composition over inheritance: pages are composed, never
inherited, because a change to a base page
breaks its children in ways nobody predicts.

**A component shows; logic lives elsewhere.** Data, state and the calls that
fetch them live in services or stores; a component displays what it is given.
Then each can be checked and replaced alone.

**Every screen has its states.** Loading, empty and error are part of the
component from the start, not what is added after the happy path.

**What a person entered survives.** An error while sending keeps the filled
form as it was, with the message beside what caused it, and never clears the
work to show that something failed. Coming back to a list from a detail keeps
the filters, the selection and the place in the list the person left. Losing
that costs them the work, and the click that caused it was the screen's.

**Only what responds looks clickable.** A hover or click response marks a zone
that really does something; a card that is not a way in does not react like
one. A process shows one honest state at a time — waiting, running, done,
failed — stated as it is, with no invented progress and no two notifications
that disagree about the same step.

**Reachable and readable for everyone.** Everything the screen offers is
reached by moving through its controls in a visible order, with the focus
marking where it is; closing a dialog or a menu returns focus where it came
from, and only a modal keeps focus inside while it is open. A control that
shows only an icon carries a name a person and their assistive tool can read, a
status is never told by colour alone, and long text and narrow containers wrap
or scroll instead of overflowing what holds them.

## Tests

**Tests check behaviour through the interface.** A test calls what a user of
the module calls and asserts on what they see, never on which internal method
ran or in what order. Then a refactoring changes no test, and a test that had
to change says the behaviour changed; a behaviour change must change tests,
which is their job.

**A test fails when its behaviour breaks.** Run each new test once on the
real failing behaviour through the product entry point. For a new path,
use the real previous implementation or a deliberately broken version of
the actual path. First observe the expected failure, then verify the fix.
Lightweight mutation or property-based testing on the diff can add evidence.
A test that still passes with the
behaviour it names broken guards nothing. Its expected value comes from the
requirement or an independent example, and its strength is checked by breaking
what it guards: a mutation run on the changed code where the project has one,
by hand on the line it is about where it has not. The run starts once on the
revision under acceptance and reads nothing but test strength: a surviving
mutant, short of an equivalent mutation, is a missing test to file, not a
fault of the change, and a run that did not finish is reported as not judged,
never as passed.

**Doubles only at the boundaries.** Mocks and fakes stand in for the outside
dependencies of **Dependencies point inward**, never for the product's own
parts, which run for real. A mock of an inner part copies the implementation
into the test, and is why a refactoring breaks tests. Prefer a fake that
behaves to a mock that counts calls.

**Test data comes from factories.** One factory per kind of object builds a
valid one with sensible defaults, and a test sets only the fields it is about;
repeated setup and repeated assertions are helpers. A new required field is
then one change to a factory, not to every test that builds the object.

**A failing test shows its logs.** Tests capture the product's log at its most
detailed level and print it only for a test that failed, with the ids that join
its chain of calls; a passing test prints nothing, so a failure is not buried.
What a failure must say is [**Failures explain themselves**](checks.md); the
order checks run in is [**Cheapest check first**](checks.md).
