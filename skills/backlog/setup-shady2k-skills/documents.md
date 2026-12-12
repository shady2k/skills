# Living documents

Use these resources through the project integration.

## Intent, accepted state, change, evidence

- **Vision:** audience, problem, desired outcome, deliberate exclusions and
  constraints. A direction, not a promise to build every idea.
- **Roadmap:** intended outcomes and sequencing rationale. Near work is concrete;
  distant work stays hypothetical. A short section of vision is sufficient.
  Query task status from the tracker or generate the status view; do not keep a
  second editable task list. Roadmap order does not create dependencies.
- **Milestone charter:** agreed outcomes, observable criteria, exclusions and
  scope decisions. The current milestone lives in project config.
- **Current specifications:** accepted behaviour by capability, stable requirement
  identifiers, observable scenarios, constraints and errors. Current means the
  accepted mainline revision, not whichever deployment happens to be live.
- **Changes:** proposals/deltas against current requirements, linked to tracked
  leaves. A feature may affect several capabilities; a capability outlives a feature.
- **Architecture and decisions:** current system boundaries/ownership and the
  rationale behind consequential decisions. Add design, glossary or decision
  records only when they clarify real uncertainty or durable trade-offs.
- **Evidence:** checks and their results for exact inputs, separate from authored
  assertions of success. A generated wiki/index is a view, not another authority.
- **Exploration:** optional retained questions, hypotheses and observations, never
  automatically approved requirements. A conversation may leave no artifact.

Suggested new-project paths (defaults, not mandatory names). Everything lives in
`docs/` beside the code, so a behaviour change and its spec travel in one pull
request:

```text
docs/vision.md                      # audience, problem, key journeys, success signal, exclusions
docs/roadmap.md                     # or a section of vision
docs/glossary.md                    # domain terms and the names of the system's own parts
docs/milestones/<milestone>.md      # the first one is the MVP
docs/system/index.md                # coverage and known unknowns
docs/system/architecture.md         # arc42 sections as needed, C4 diagrams in Mermaid
docs/system/capabilities/<name>.md  # by capability, named from the glossary, not by feature
docs/changes/<change>/change.md
docs/changes/<change>/design.md     # when needed
docs/decisions/NNNN-<slug>.md       # MADR-style decision records, never renumbered
docs/explorations/                  # only when retention is requested
docs/sources/S-NNN-<slug>.md        # product documents, when the product keeps them:
docs/hypotheses/H-NNN-<slug>.md     #   forms in the protocol's product.md
docs/stories/US-NNN-<slug>.md
docs/use-cases/UC-NNN-<slug>.md
docs/requirements/FR-NNN-<slug>.md
docs/questions/Q-NNN-<slug>.md
docs/prototypes/P-NNN-<slug>.md     # its code in prototypes/<folder>/
docs/results/R-NNN-<slug>.md
docs/practices/PRA-NNN-<slug>.md    # a practice record: the protocol's keeping.md
```

In a product repository these places are the layout's and none is asked: the
vision is `docs/vision.md`; the roadmap, charters, glossary, architecture,
current capabilities and change records sit under `docs/` at the paths above;
the product's own documents are `docs/` by their kinds ([the product's
documents](references/product.md)); and the code repositories the product
spans are `repos/`. A capability is still the unit a spec is kept by.

Specs are kept **by capability**, not by feature: a capability spec is the
current truth, and a feature is a change record whose requirement deltas are
merged into the capabilities it touches at acceptance. Kept by feature, specs
stop saying what the system does now.

**Diagrams are Mermaid** blocks in the Markdown, the format repository hosts
render natively; never diagrams drawn with characters. Architecture views follow
the C4 levels, drawn as Mermaid flowcharts (Mermaid's own C4 syntax is still
experimental); sequence, state and entity diagrams use Mermaid's own kinds.

Do not scaffold empty documents for every path. Start with vision, the first
charter and one useful change. Current capabilities may be empty before the first
accepted implementation. Discussion needs neither setup nor these documents;
only retained work and implementation cross those boundaries.

## Adopt, do not forcibly migrate

Inventory existing specifications, plans, commands, hooks and open work before
writing. Recommend one workflow owner and one canonical source for each role.
Keep existing paths and formats when usable. Existing plans describe intent;
do not relabel them as verified current state without code/test evidence.
Add only missing current-state coverage and checks. Do not disable another
plugin, delete documents, move active work or duplicate its task list as a setup
side effect. A full migration requires a separately authorized plan and recovery.

For a legacy system, baseline the capability being changed from evidence. Mark
unknown coverage explicitly; do not invent a full system specification. Keep changes scoped to the behaviour in question.
Multiple changes stay independent unless they consume the same result or compete
for the same resource. Pin the old content of each changed requirement, not a
single global spec revision that invalidates every parallel change.

## Templates

Use the shipped templates as editorial seeds where an equivalent project
document does not already exist. A small change may live in its task body.
Record observed results with the work. Update current specifications when
the corresponding behaviour is accepted. Keep proposals and evidence
reachable for readers through the project's integration.
