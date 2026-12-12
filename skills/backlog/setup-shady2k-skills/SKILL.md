---
name: setup-shady2k-skills
description: "Install or recheck the set in a project, or connect a new clone of it: tracker, queue, working settings and checks. Use when the user asks to set up, update or connect, or agrees to it after a skill reported the installation out of date; never start it unprompted."
---

# Setup shady2k-skills

Every run is a **full reconciliation**, also for an existing installation: a
matching version does not prove the tracker, commands, hooks or settings still
work. Keep valid earlier choices, inspect the real state, repair drift and
prove the result. Never reduce an update to copying one script.

Find technical facts yourself; never ask the user for commands or config keys.
Everything the user reads, and the role it is pitched at, follows the
protocol's [**Speaking to the owner**](references/speaking.md).

The set owns [the protocol](protocol.md) and the supplied templates.
The project owns its config, tracker adapter, check commands and wiring.

## Show progress

The user always knows how long this takes and when they are needed. After
reading the project, before changing anything, size the announcement to the run:

- **A short run**, typically a rerun after an update, where the user is needed
  only for the settings and the landing: say it in one or two sentences: what
  changes for their work, roughly how long, and at which moments they are
  needed. Not what changed inside the set. No
  step list: a table where most rows say "not needed, a few minutes" is noise.
- **A long run**, such as a first setup or a large cleanup: show the plan as the
  six steps below, each with what it does, whether the user is needed, and a
  rough duration with its basis ("about 900 open issues: the cleanup is the
  long part, likely more than one session").

Durations are estimates; say so once, revise them when they turn out wrong, and
answer a doubt by the protocol's **A time told to the owner is measured, and a
dispute is answered with its basis**.

1. **Look around**: read the project, tracker and existing installation. Agent
only. 2. **Tidy the queue**: agree with the user what is current, what waits
and what was abandoned, then clean up reversibly. Needs the user; the long
step for a large backlog, short for an empty one. 3. **Agree the settings**:
one recommended profile. Needs the user once. 4. **Connect the product checks** to their local and CI entry points. Agent only. 5. **Prove it works**: plant
violations, watch them rejected, undo. Agent only. 6. **Finish**: bring the
installation into the main line, by this project's way of landing, by the
protocol's **How this project lands is recorded, and no skill assumes one
way**. May need the user's approval to merge.

Give a progress line only where it tells the user something: when a step that
takes a while finishes or runs long, and when they are needed now. One line:
what finished, what comes next, whether they are needed. When a session has to end, say which step is next, so a later run
resumes there. Where the harness shows a task or plan list, keep these steps
in it. Progress lines follow the same plain-words rule as everything else.

## 1. Get a working tracker and a usable queue

Read the agent docs and their tracker references, any existing installation,
hooks, CI, runtime, current work and worktrees. An installation left on another
branch is reconciled and landed by this run, not duplicated, and not handed
back to the session that left it, by the protocol's **Read the record, not the
memory**.

**Run `node product.mjs where` before a tracker is chosen.** It says what this
folder is, and setup differs by the answer:

- **A product repository**: this repository holds the product's knowledge and
  none of its code, so its document places are the layout's and are asked
  about nowhere: they are the ones [documents.md](documents.md) gives a
  product repository. The kinds registry is written here, and only here: run
  this skill's `kinds-registry.mjs` with `--root` set to the product's root —
  it writes `docs/kinds.yaml` where the product holds none ([the kinds
  registry](references/product.md): every kind's id prefix, folder, stage and
  next-step hint) and verifies one that stands, never resetting it. When it
  refuses the one that stands, tell the user in plain words what it named,
  leave the file as it is and go on with setup: the wiki serves its plain
  pages until the registry is fixed. The tracker lives here.
- **A code repository of a product** (a git repository under the product's
  `repos/`): use the product repository's tracker and integration at
  `../..` for its tasks. Keep the code repository's own product checks.
- **Neither**: an ordinary project, as the rest of this skill says.

**An existing tracker:** verify reading, export and writing through its own
documentation. **No tracker:** recommend one, weighing portability, offline
use, collaboration, history, ownership and dependencies, with its costs, and
get the user's choice before installing it unless that was already authorized.
This may be the one decision needed before the rest of the profile. A tracker
stored in the repository is a valid choice for a small project; no product is
required. Check it can represent the protocol, natively or through documented
adapter metadata. Where the store lives in the repository, an existing one
included, its layout is part of the choice, by the protocol's [**State every
branch shares is not versioned inside one**](protocol.md). For a product
repository the store lives outside the branches by default: one copy per
machine, on a dedicated ref no code branch contains, with every checkout and
worktree of that machine pointed at it, and no code branch carrying a tracker
record at all. A store a branch commits is chosen only by the owner, and setup
says its cost first, in the owner's terms: records on an item two branches
work on collide by construction, and the merge that follows is not the code's.
Before recommending either, verify the tool can be pointed at such a store
from every checkout of the machine and can export and merge there; where it
cannot, say so and what is instead. Record the choice in the integration,
whose field this is. Never treat an unreachable tracker as absent or replace
one without a decision.

**Where the store lives outside the branches**, retain the store, its ref,
and its history. Use the project's explicit connect and synchronization
commands or its tracker service. The set's [tracker synchronization utility](tracker-sync.mjs)
can keep the store synchronized independently of Git hooks and CI. Follow the
protocol's **The tracker stays in step across machines**. Keep valid storage
choices when updating. A storage move or a new supervised process needs its
own authorization.

**The setup task comes first.** Before any repository change, find or create
the setup task in the tracker; it owns installation, cleanup and their commits
from the outset. An interrupted run leaves its work on its branch and task.
If tracker access fails, report what is unavailable and preserve the existing
installation.

**A repository already installed at this setup version** can connect a new
clone using the integration's connect command and verify any local check
entry points. An explicit setup rerun also looks for remaining legacy wiring.

**Clean the queue with the owner.** Inventory statuses, labels, milestones,
dependencies and holders. Save a snapshot **before any cleanup**. Hand
`groom-backlog` the verified tracker operations, the snapshot location and a
proposed config as its bootstrap context. With the owner: keep the active slice
and work that is really running, release abandoned holds, fix invalid
dependencies, defer unrelated work, and keep implemented work that awaits
acceptance. No bulk deletion; write a field-level rollback that does not
overwrite later work. If the queue is already usable, prove it and leave it.
Cleanup is independent of commits and CI.

## 2. Agree the settings

Read earlier answers, charters and decision history, and compare them with the
real state. Keep valid choices, including limits written in prose; a missing
config key is not an unanswered product decision. Never silently reset a
setting or add a reserve to an agreed budget.

Present **one recommended profile**, not a series of questions. Open with what
the update means for the user's work now, including what waits until it
finishes. Then a compact table of only the entries that change or need a
decision: a plain name, the current and recommended value, what it controls,
and what accepting or changing it means in behaviour, time, cost and risk.
Retained settings take one line, detailed on request, saying what they mean in
plain words ("new backlog problems block a commit, old ones do not"), never
their values or labels. Cleanup lists tasks by
title, grouped by what will happen to them.

The user accepts the profile or names the entries to change. Approval settles
all its choices at once; do not confirm rows again. "Use the recommended
values" means: choose defaults from evidence, say what you chose and continue;
it authorizes only that, by the protocol's **A decision belongs to whoever
made it**.
Base capacity and budgets on real resources, review capacity, observed test
times and the project's risk policy, not invented numbers.

Ask separately only about unresolved scope, a material cost or risk,
conflicting decisions or missing authority, put as the protocol's [**How an
open question is put**](references/speaking.md) gives, with a recommendation,
real alternatives and their consequences. Approval of the
profile does not permit undisclosed bulk cleanup, publication, weaker
acceptance or wider scope. Reuse approval already given; leave settings unrelated to this setup for later.

The profile covers the following. It is the agent's checklist, **not a
questionnaire**.

- **Who works this way:** only the person running setup, or everyone who works
  in the repository. Always a question on first setup, asked before the rest,
  because it decides what binds other people; show who else committed recently.
  **Personal:** the plugin for this person only, the hooks active only in their
  clone, no CI enforcement; the shared files are committed but bind nobody
  else, and the tracker changes stay visible to all. **Team:** the plugin also
  offered at the project level where the harness has one (in Claude Code the
  plugin's source becomes known to anyone who trusts the folder; each person
  still installs it once), the install line in the agent doc for every other
  harness, written from [agents.md](references/agents.md), the set's one list
  of install and connect commands, hooks connected in every clone, and CI
  enforcing the checks on everyone's commits. Team is a decision for the
  team, not only for this person: say so. A rerun keeps the recorded answer.
  Where the project needs owner approval for changes to executable
  barriers, agree on the owner account, protected paths and branch using the
  [host rules](references/codeowners.md).
  Check the plugin's own
  installation scope where the harness shows it: every checkout and worktree of
  this repository should see the skills at one version, so the install is made
  at the scope that covers them all (in Claude Code, `project` from the main
  checkout, or `user` for everywhere; in omp, `user`, since its `project` is
  kept per checkout; in Pi and Prime Agent, a personal package install covers
  every project and worktree). An install that reaches only some
  checkouts is drift: recommend removing it by the harness's own instructions,
  leaving the shared settings as they were, and restarting sessions after
  installing or updating.
- **Artifact language:** the language of documents, tasks, commit messages
  and code comments. Always a question on first setup, even inside an accepted
  profile: recommend English and show which language the existing files and
  commits use. A rerun keeps the recorded answer. Conversation always follows
  the user's own language, whatever this is.
- **How open questions are put:** whether the questions the owner must answer
  arrive one at a time (recommended) or as one batch. Say what changes in
  their words: how many questions one message carries, and nothing else — the
  same questions are worked and asked either way, and a summary they accept
  whole or correct by item stays one message. A rerun keeps the recorded
  value, and an existing project that has none is asked once, by the
  protocol's [**How an open question is put**](references/speaking.md).
- **Scope and horizon:** labels, areas and the current milestone. Compare
  entries with the tracker and retain the agreed scope. Establish the current
  slice during cleanup if needed. A missing charter is written through
  `/to-milestone`.
- **Development:** test-first (`tdd`) or `test-after`, whatever the size of the
  work. Both need related worker tests and final stage acceptance. For
  non-code work name equivalent checks; never force a disruptive live drill.
- **How work runs:** inline in the owner's session, subagents of that session,
  separate worker sessions (a terminal multiplexer or similar), or a cloud
  session, as the harness offers, and how a stopped run reaches the owner.
  Explain what each means for leaving: inline and subagents end with the
  session; separate sessions survive while the machine runs; a cloud session
  needs no machine of theirs. The preflight of each feature run confirms it.
- **How the owner is told when away:** the channel that carries a run's
  messages when the owner is not at the screen. Its values: none; the
  harness's own notification where it has one; or a command the owner
  already uses — a push service, a messenger bot, a webhook, any command
  that takes a short text — named exactly as they invoke it. Setup looks for
  what this machine already has (an installed notification command or skill)
  before asking, and recommends that; recommend none where it finds nothing
  and the owner does not name one. Say in plain words what the channel is
  for: the run's progress digest, a point the run could not settle by
  itself, a decision waiting on the owner. What the push carries is the same
  summary the protocol's **Summarize; never assign reading** already holds
  every message the owner reads to, sent on the measure the protocol's
  **Waiting is quiet** gives, while the protocol's **The owner's time is the
  scarce one** governs what a run does in their absence: the channel carries
  no second format of report and none of the kitchen. The channel is the
  person's, not the project's: the command is kept outside the repository,
  per machine, in the set's per-user config folder, in a file beside the one
  `jev.json` already defines, which the run script's `notify` command reads;
  tokens and keys are never written into the repository or the extension —
  they stay where the owner's command already reads them, its own config or
  an environment variable. The project's config records only that pushes
  are on, in `notifyPushes`, which turns on only with the owner's yes at
  setup, together with the channel being proved (proof 4). A rerun keeps
  the recorded answer.
- **How work reaches the main line:** one question, in every repository, empty
  ones included, by the protocol's **How this project lands is recorded, and no
  skill assumes one way** and the sections of
  [landing.md](references/landing.md). It is one entry in the profile, never a
  questionnaire of its own: the practice, one recommendation, the facts the
  recommendation rests on, what the project's rules make of it, and the values
  it derives shown as retained or proposed. The owner accepts the profile or
  changes this entry by naming another practice. Read the four facts first, and
  say which were read and which were assumed:

  | fact | what it is read from |
  | --- | --- |
  | who is there | commit authors, and whether anyone else reviews |
  | whether a review gates the main line | protection rules on the main line, a merge queue |
  | how the project releases | deploy workflow, tags, release branches, the project's own release rule |
  | what the checks cost | the last twenty runs' duration |

  An empty repository has none of them: say plainly that you assume one person
  deciding, no approval required and a release on every merge, that the owner
  may correct any of them, and that a correction can move the recommendation.
  Recommend **a branch per change, merged as soon as its checks pass** there,
  and say what the recommendation rests on: with one person deciding and
  no approval to wait for, a change landing the day it is made is the cheapest
  thing to review, and its review is the one this set already runs before a
  change lands, while trunk-based asks for checks the project already trusts
  and a habit of reverting first, which is grown into rather than started with.
  Recommend the retained practice where the owner wants to read each whole
  change before any of it is visible. In an existing repository recommend what
  the facts fit, name the fact that differs where none fits cleanly, and mark
  the entry as what it does today where the config holds no value yet.

  Settle three things separately from the practice, and say what the chosen
  practice becomes under each: may a run push, must a change arrive as a pull
  request, must a person approve. Only where the rules leave the practice
  nothing does setup say so: it names the rule, offers the nearest practice the
  rule allows, records the answer with that constraint named, and offers to
  prepare the rule's own change as a task with the owner's agreement. Setup
  never edits protection rules, hooks or queue settings to make a practice
  possible.

  A rerun keeps the recorded value and does not ask again; it re-reads the four
  facts, because a rule can change under a recorded answer, and says in one
  line when one of them now contradicts it. Setup that ends unanswered keeps
  the retained practice in effect — the config records no practice, which is the
  retained one — and says so: nothing is written from a default the owner never
  saw, since silence is not consent and a profile nobody accepted is not a
  profile.

  Where CI runs product checks on changes that cannot touch the product
  (documents, the tracker, the set's own hooks and scripts), or gives
  unfinished work no way to skip a full run, recommend fixing it as a task
  filed with the setup task, by the protocol's **Only what the milestone chose
  is intake**, by the protocol's **Cheapest check first** and **Know what a
  push starts, and push once**.
- **Diagnosability:** whether the project has recorded conventions for log
  levels, request and trace ids and error causes, and whether its CI shows a
  failure's cause on the first screen and keeps logs and artifacts. Where not,
  recommend recording them, as separate tasks.
- **How long a branch may live:** read the project's own rule where its docs
  state one (many prefer merging into the main line often); otherwise take the
  default the chosen practice gives — a day for trunk-based, two for a branch
  per change, and a day or two for the retained practice. Any bound the project
  already set survives a change of practice, and the entry shows the bound as
  retained or proposed with the practice rather than as a question of its own.
  Feature runs are sized to it, and a stage to it where the practice closes a
  branch at each stage's landing.
- **Execution:** which agents and models may do which work (for example, a
  light model only for low-risk tasks, a strong one for security, data or
  concurrency), how many agents work at once, atomic claims or one-at-a-time
  assignment, how an agent's claim names that agent instead of the person, separate checkouts, who merges, and how the tracker stores
  `submitted` and `implemented` work. No artificial chains between features,
  stages or tasks; record only real conflicts and prerequisites.
- **Verification:** commands for static checks, related tests and full checks;
  mutation testing of changed logic, its time budget and what to do with a
  meaningful survivor. Without tooling, agree an explicit alternative and its
  budget at setup; where none is agreed and none exists, a mutation check that
  cannot run is reported as never made, never used as "passed", and holds
  nothing up.
  Required checks follow what a change can touch, by **Cheapest check first**.
  Show the cost of each long check, so the owner sees what it buys.
- **Jev:** whether this project's text may be sent to Jev, a fast decision
  model the agent can hand a batch of judgements to, and where its key is, by
  the protocol's [**A project's text goes to Jev only with that project's
  consent**](references/judging.md). Always a question on first setup and
  whenever the config has no answer, asked of each project on its own; a rerun
  keeps the recorded answer. Say what it buys (long logs, transcripts and many
  items sorted in seconds for cents, the agent reading only what Jev is unsure
  of), what it costs (a key, cents per batch), and where the text goes: through
  OpenRouter to TypeSafe, or to TypeSafe directly, and TypeSafe keeps what it
  receives unless the project has a zero-retention agreement with it. Say what
  is masked before sending and that masking goes by shape and misses what has
  none. Recommend no where the code is not the owner's to send out; otherwise
  the owner's call. Find where the key is and ask only if it cannot be found;
  never read the key into the conversation. Where it is, is this machine's, not
  the project's, and a project cannot name its own: with the owner's agreement,
  write it to the file [`jev.mjs`](jev.mjs) reads it from,
  `$XDG_CONFIG_HOME/shady2k-skills/jev.json`
  (`~/.config/shady2k-skills/jev.json` by default), which wins whenever it
  exists and holds the key's place in one of three forms:
  `{"key": {"env": "MY_JEV_KEY"}}` (a variable's name),
  `{"key": {"file": "/path/to/key"}}`, or
  `{"key": {"command": ["program", "args"]}}`. A file that is there but
  broken is an error that names it, and a config with a `key` is refused. When
  there is no file, the key is the variable `JEV_API_KEY`, which must reach the
  process that runs the Jev MCP server (the harness that starts it, not only
  the owner's shell), and the MCP connection is restarted after that
  environment changes (in Claude Code, `/mcp`). Where the
  tracker's item ids have one shape, record it so ids are masked. In team
  scope each person keeps their own key's place, and a person without one
  simply works without Jev. Where the project agrees, also how sure Jev must
  be for its answer to be used, and which Jev, by the protocol's [**Its answer
  is taken only where it is sure**](references/judging.md): recommend 0.9 on
  jev-1.13, the set's own measure, and say it is a trade-off the owner may
  move (higher: fewer wrong answers get through, less reading is saved) and
  that a replay on this project's history gives the numbers to move it on.
  A config without them keeps those values, so a rerun asks only where the
  owner wants to change them.
- **Review:** decide whether independent review is required for acceptance.
  Apply [**A reviewer on another model**](references/agents.md#a-reviewer-on-another-model)
  for reviewer selection, the setup proof and recording, and repair/fallback.
- **Documents:** map vision, charters, current capabilities, changes,
  decisions and evidence onto the project's existing documents. Read
  [documents.md](documents.md) for templates and roles. Keep the project's
  layout and existing workflow owner.
- **The target architecture.** The architecture document the present documents
  already name — the layout's `docs/system/architecture.md` where the project
  names none — keeps the project's architecture principles in a `Solution
  strategy` section, by the protocol's
  [**The strategy is the target, and the views are the present**](references/design.md),
  each entry written the way that rule says one reads. No setting names it: the
  brief reads the list from that section for every brief, so the list
  is copied nowhere and the place is named once, with the documents that
  describe the present. Where the document has no such section,
  the section still holds the template's placeholders, or the project has no
  architecture document, draft the principles from what the project already
  holds — its decision records, its vision, the code — and
  bring them to the owner as **one list, each with its consequence**, for one
  acceptance: they confirm it, correct it by name, or answer that there are no
  principles, which is recorded in the section in one line starting `None:`.
  Setup does not finish until one of those is recorded. Say what the list is
  for in their terms: every piece of work, and the review of it, is judged
  against it, and where the code has drifted from it the code is fixed, never
  the principle. Do not make them word a principle: the wording is the agent's
  draft, the consequence is what they confirm.

## 3. Write or repair the integration

Where other agents share a checkout, install on a separate branch or worktree,
by the protocol's **An agent commits only what it wrote**. Never delete
branches, worktrees or files this run did not create, even merged ones; list
them and propose it instead.

**Config:** one project JSON file holds the changing choices. A starting shape:

```json
{
  "currentMilestone": "<label>",
  "milestoneLabels": ["<labels>"],
  "areaLabels": ["<areas>"],
  "roadmapLabels": [], "triageLabels": [],
  "ideaLabels": ["idea"], "ideaTitlePrefixes": [],
  "findingLabels": ["finding"],
  "presentDocuments": ["<the agent doc, glossary, architecture, current specs>"],
  "execution": {
    "development": "<tdd | test-after>",
    "runMode": "<inline | subagents | worker-sessions | cloud>",
    "maxBranchDays": 2,
    "landing": "<push | pull-request>",
    "wayOfWorking": "<feature-branch-pr | github-flow | trunk-based>",
    "maxWorkers": 1,
    "mutationBudgetMinutes": 10,
    "mutationFallback": "<agreed alternative or escalate>",
    "reviewPreference": "different-model",
    "reviewFallback": "<same-model independent reviewer | disclosed self-review | escalate>"
  },
  "jev": {
    "consent": false,
    "route": "<openrouter | typesafe>",
    "idPattern": "<the tracker's item id shape, as a regular expression>",
    "maskPatterns": [],
    "sure": 0.9,
    "model": "jev-1.13"
  },
  "notifyPushes": false,
  "scope": "<personal | team>",
  "artifactLanguage": "en",
  "openQuestions": "one-at-a-time",
  "projectWords": ["<project names>"],
  "trackerWords": ["<tracker names>"]
}
```

`maskPatterns` adds the project's own `{name, pattern}` to what is masked
and can only add; a pattern that could hang on a long text is refused. With
`consent` false the rest may be absent.
The execution numbers are examples. Leave `currentMilestone` unset when the
project has no active slice.
`presentDocuments` is also where the target architecture is read: the purpose
command takes the documents it names and reads the `Solution strategy` section
of the one that holds it, so a project names the place once. A project that
names no present documents is read at the layout's place,
`docs/system/architecture.md`; a project with neither has no target architecture
recorded, and its briefs say so.

`notifyPushes` is the project's only note about the owner's channel: the
channel itself — the command and wherever it keeps its token — is the
person's, kept in the set's per-user config folder, beside `jev.json`, and
the key stays out of the repository. It turns on only with the owner's yes
at setup, together with the channel being proved.

**Adapter:** use [model.md](model.md) for tracker operations and exports.
Keep real dependency edges, holders, merge evidence and raw work record
comments. Verify writes in scratch state and use atomic claims or a single
coordinator. The current tracker read and any historical lookup serve
planning and reporting independently of the delivery checks.

**Update existing wiring before reconnecting.** Run
`node migrate-setup.mjs --root <project-root> --config <project-config>`
from the plugin. Review the proposed changes and warnings. Rerun with
`--apply` and review the diff. Resolve or report named ambiguous wiring
using the integration and history. Check configured hook locations, connect
scripts and CI dependencies. Where connect uses an older distributed
`tracker-sync.mjs` that installs hooks, update that verified copy in place
before using it. Refresh its recorded version and keep its store, recipe
settings and ref. Inspect any custom
connect command for calls that reinstall retired wiring. Report and preserve
ambiguous commands, and keep any command that would recreate the retired
hooks out of the migration run. Prove the resulting connect command on a
scratch clone.

In GitHub or Gitea, list the required status checks on every protected branch affected by the migration. Record the exact
names supplied by the checks being retired. With the project's authorization,
remove those names from the required list as part of the migration and read
the policy back from the forge. Verify that a test PR is no longer waiting
for a removed status and still requires the executable product checks.
Keep other statuses, tracker data and snapshots. Run the migration again
and verify an empty diff.

**Checks:** use **Executable barriers and their trusted policy** in
[checks.md](references/checks.md) and the [host template](references/codeowners.md).
Use the project's existing CI and matching local check commands. Record
the trusted policy source and the commands in the integration.

**Connecting a clone** uses the integration's established connect command
for the project's local product checks, where applicable. Run any tracker
connect or sync independently. On rerun, inspect an existing working
connection and leave it in place. Verify idempotence across migration and
connection checks.

**New projects:** conversation may come before setup with no files or issues,
by the protocol's [**Starting from nothing**](references/starting.md). In a
folder that is not yet a repository, create it with the owner's agreement,
saying where its remote will be or that there is none yet. An empty repository
has no CI to prove against: prove the local hooks, and record the CI checks as
wired by the walking skeleton, the first feature. Once work is to be kept,
create the setup task first, then seed only the agreed
vision, current slice and resource locations. The charter comes from
`/to-milestone` when the user runs it. Setup may finish with no active work or current capabilities. Prove supported product checks
on recoverable fixtures.

**Tracker doc:** update the project's own tracker doc from
[integration.md](integration.md), without a rival table of tracker commands.
Run every read operation, including ready, holds and children of every status.
Test writes in reversible scratch state or read their documented behaviour.
Verify claim concurrency: rereading a field anyone can overwrite is not a lock.
In a code repository of a product the agent doc points at the product's
integration, by the relative path `../..`.
Point every harness's loaded agent doc at the integration with:

> Keep retained work in the tracker. File discoveries through
> `to-backlog`; implement through `take-task`; close only after stage acceptance
> through `close-out`. Read Backlog integration in <path> before writes. When a
> skill reports the installation is out of date, run `setup-shady2k-skills`.

In team scope add one line for people who do not have the skills yet, in their
harness's syntax: this repository works through the shady2k-skills plugin, and
how to install it. Take that install command for each agent from
[agents.md](references/agents.md), the set's one list of install and connect
commands; it is the one command the pointer carries.

Use the real path and invocation syntax. Do not copy settings, milestone values
or commands into the pointer.

Put the pointer near the top of the agent doc, where it is read first, not at
the end of a long file. Then look through the agent doc for instructions that
compete with the skills, such as creating issues or committing directly with
the tracker's or version control's commands ("no issue? just create one"). An
always-loaded project doc beats a skill's description, so such a line quietly
bypasses the skill. Propose replacing each with a pointer to the skill that
does it, and change them with the owner's agreement.

## 4. Prove the whole installation, every time

An existing setup verifies the entry points it uses. In a product’s code
repository, verify its own product checks and use the product repository for
tracker operations.

1. **Tracker:** verify representative reads, claims and authorized writes in
   scratch state. For a shared store, prove synchronization separately and
   verify that its data and history survived an update.
2. **Delivery:** on a recoverable fixture, exercise the real local and CI
   check entry points. Confirm a valid change passes quietly and a violation
   reports its fix. Prove the base policy, independent required status and
   owner change path as described in **Executable barriers and their trusted
   policy**. Where the host cannot prove one of these, report the limitation.
3. **Migration:** verify that missing claims and incomplete documents no
   longer block Git or CI, that existing executable checks still run, and
   that a second setup changes no files.

4. **Execution commands:** each configured command exists and starts in the
   declared environment, proved the cheapest way that shows it works. Run a
   full suite only when that command has never been proved here, or it or its
   environment changed since; otherwise the earlier proof stands. Before any
   run longer than a few minutes, say what it proves and how long it takes.
   Never run anything only "for completeness". Check a bounded mutation sample
   and the reviewer or its fallback. Where `notifyPushes` is on, prove the
   channel the way the reviewer is proved, with one real call: the run
   script's `notify` command sends one real test message, and the owner's
   word that it arrived is the proof — nothing sent and nothing confirmed is
   a channel not proved, and pushes stay off until it is. A channel that
   stops working later is said plainly the moment it is found: the `notify`
   command reports a failure rather than pretending, and the run falls back
   to the conversation until the channel is repaired or retired with the
   owner's agreement, never silently dropped.
   Report every proof not performed. A failure needs a repair or an agreed,
   supported change of settings, not a success stamp.
5. **Jev**, where the project consented: from this skill's directory,
   `node jev.mjs status --config <project-config>` says it is available, and
   says which source it used — the machine's file, with its path, or
   `JEV_API_KEY` — proved by one call about a fixed sentence that carries no
   project text (its refusal names what is missing: consent, the key, or the
   route; for the `typesafe` route this is the first proof it works at all).
   With neither source, its refusal names both ways to give the key, with the
   file's path and its JSON; a file that is there but broken is refused by its
   own path. This is also the proof that reaches the agent: a key only in the
   owner's shell, not in the server's own environment, leaves the tool
   unavailable, and nothing is fixed until the file is written or the variable
   reaches that process. The connection is restarted after that environment
   changes, where a changed file is read on the next call. Run `jev.mjs mask` over a
   real sample holding an item id and a name, and see both replaced. A failed
   proof leaves consent recorded and says Jev is unavailable until it is fixed.
   Without consent, see `status` refuse. Where the owner runs Claude Code,
   Jev's tool server (the rule `mcp__plugin_shady2k-skills_jev`) needs an allow rule
   in the machine's own Claude Code settings, never the project's: without
   it every call waits for approval, a worker stalls on it and a headless one
   is refused. Propose adding it, with the owner's agreement, and say why it
   is safe: the tool sends nothing where a project has not agreed. Codex lets
   it through as read-only and omp approves tools by default. In Pi, check
   `/mcp` for the bundled `jev` server; its registration lasts only for the
   session. Pi does not use Claude Code's allow rule. Prime Agent 0.9.8 loads
   the same skills but cannot register Jev through the package: with the owner's
   agreement, connect it once through Prime's personal `mcp add`, then verify
   the tool. A host without native MCP registration needs its own MCP support;
   installing skills alone is not proof Jev is connected.

## 5. Land and record the verified version

Land through the project's authorized workflow after the applicable proofs.
Verify the integration's tracker operations and project checks from the
landed revision. Write the literal setup version from [protocol.md](protocol.md)
in the integration's `Setup version: <version>` line as part of that landing.
For a new clone, verify the project checks it can run and any separately
configured tracker connection. Ask only for landing steps not already
authorized.

Report first whether work can continue and through which skill; then what
changed for the user, what was cleaned (tasks by title), and each limitation
with its practical consequence. What was retained and the proof details go to
the setup task, summarized in one line. On failure leave the main line as it
was, keep the work on its branch and task, say what failed and never report the
project as reverified.

## Updating

Run this skill again when a skill reports the repository's installation is out
of date, that is, when the plugin's setup version is newer than the integration's. When the plugin's is older, the person updates their plugin instead.
A plugin update that leaves the setup version alone needs no setup. Matching versions never skip a setup the user asked for, and
a rerun redoes only what the new setup version needs plus the proofs.

An update reconciles config, adapter statuses, commands, hooks and documents
like any other run. Keep earlier answers; put new settings into the recommended
profile instead of restarting an interview.

This update removes delivery checks on tracker state and document structure.
The project's executable product checks still govern delivery. Report any
legacy wiring that requires project-specific review.
