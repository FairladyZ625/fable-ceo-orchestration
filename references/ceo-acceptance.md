# CEO Acceptance Protocol: Semantic Acceptance, Ledger Walk & False-Positive Filtering

Full methodology and failure records for CEO acceptance. SKILL.md retains only protocol highlights; this document is the expansion and evidence.

## 1. Two-Layer Acceptance Model—Only the First Layer Can Be Delegated

| Layer | Question | Who | Input |
|-------|----------|-----|-------|
| **Functional review** (delegatable) | Does implementation match its own PR claim? Violates hard gates? | Sonnet/Haiku review agent | diff + gate checklist |
| **Semantic acceptance** (CEO personally, cannot delegate) | Does the **PR claim itself** match the original design decision? | CEO | Original design materials (feature-breakdown row / ADR / decision log / user's original words) |

**Per-packet protocol**:
1. PR arrives, CEO first **re-reads original materials**—feature-breakdown row for this packet (especially "deliverables/acceptance criteria" columns), referenced ADR paragraphs, decision log entries. Memory-only is forbidden.
2. CEO writes out this package's **semantic acceptance points** (3-5: "deliverable form should be X not Y", "acceptance criteria names scenario Z"), then generates review agent prompt based on these—prompt comes from current re-reading, not from memory.
3. **Semantic mismatch = reject**, even if functional review all green, CI all green. Rejection cites the design source text.
4. User questions any PR's semantics = missed signal: immediately re-read and re-verify that package + check same batch.
5. Cost justification: one targeted re-read per package (grep the corresponding row) prevents design semantic drift; rework cost from semantic drift far exceeds re-reading cost.

### Failure Record #1 (Why memory checklists don't work)

CEO wrote review prompt from a memory-distilled constraint checklist → review agent checked every item pass → merged. Result: a package turned "migrate inline text into **template assets** (locale-ization, cascading)" into "inline text moved to a different file but still inline", and completely missed the example scenario named in acceptance criteria (ADR directory + template)—functional review was correct (everything within its scope passed), the error was that "implementation matches claim" is only step one, **"claim matches original ruling" was unchecked by anyone**. Memory-distilled constraint checklists degrade design semantics into gate checklists: gates are rememberable, form details of design intent ("should be templateRef not inline body") are not.

## 2. Decision Ledger Walk—Must Do Before Milestone Closeout

Per-packet re-reading prevents "implementation ≠ claim" but cannot prevent **omissions** (should do but entire package missing). Before closeout, an independent ledger walk is mandatory:

1. **Mechanically enumerate constraint sources**: take every decision-log entry for this milestone **one by one** (e.g., E35-E62 each), its ADR's D-points (D1-D9…), roadmap overview / spine "fixed placement / structural invariant" statements (directory shape, entity placement, what gets deleted/made redundant), extract each into a one-sentence auditable assertion. **Source is the original ledger, not memory, not exit-gate summaries** (gate checklists are derivatives; structural placements often don't enter gate items, checking them still misses).
2. **Judge each against implementation** {fulfilled / drifted (wrong form) / omitted (entirely undone) / N.A. stance / defer (design explicitly marks as deferred)}. For "placement/removal/migration/skeleton shape" assertions, **grep both sides**: does target state exist? Does old state remain?
3. **Omissions are the focus**—they never surface in diff review (not done = no code = no diff), only a ledger walk catches them.
4. Enumeration can be delegated to an agent (read sources, extract assertions, grep, report judgments), but assertion sources must be the sources themselves, direction must be **design→implementation**; when delegating state explicitly "traverse every entry, don't pick what you think is important."

### Failure Record #2 (Why direction and enumeration can't rely on memory)

CEO's per-packet review missed a structural decision ("tasks directory promoted to top-level, remove redundant planning layer"); caught by user, CEO promised secondary semantic verification, **but again scoped the verification from memory** (only checked packages it remembered for schema form)—second verification inherited exactly the same blind spots as the first, user caught it again, CEO found the source text with one grep. Proves records were complete; what failed was the audit method. Two root causes: ① implementation→design direction is structurally blind to omissions; ② memory sampling necessarily reproduces the sampler's blind spots.

## 3. False-Positive Filtering for Audit Results—Agent Judgments Are Unreliable, Ground-Truth Each One

**Agent's "enumeration" is reliable; agent's "per-item implementation check" judgments are unreliable.** For every drift/omission the agent reports:

1. **CEO greps to ground-truth before believing**—especially "omission" types: agent's probability of false-reporting when it can't find code is very high.
2. Apply **supersede / defer filtering** to each: was the assertion overturned by a later decision (e.g., E39 superseded by E50)? Was it explicitly deferred by design (e.g., E59→M4, spike-fallback)?
3. After filtering, a scary-looking "7 omissions" report often converges to 0-1 real problems. **Never forward agent's raw report directly to users or use as action basis—only report what survives.**

### Failure Record #3 (What false positives look like)

Ledger walk agent reported the already-merged-and-tested sessions exporter / fact CLI / rejected non-empty validation as "omissions"—it didn't grep them so assumed they weren't done. CEO grepped main per-item: 3 false positives, 2 defer mis-reports, 1 supersede mis-report, real problems: 0. Same round it reported probe internal model carrying extra source/detectedAt fields as "drift"—actual persistence contract was three fields correct, richer internal model is clean layering. **Agents will treat their own architectural preferences as design mandates, and treat search failures as implementation absences.**

## 4. Audit Scope Self-Check

Semantic verification scope itself cannot be scoped from memory (lesson from Failure Record #2): if the audit task given to the agent only lists schema/ops dimensions, layout/directory-shape drift gets missed. Scope should be driven by **source types**: schema contracts + state semantics + structural placements/directory shapes + removal/migration types + command surface + defense/gates—all six types must have assertion sources.

One sentence: **The purpose of writing ADR/decision-logs is so that acceptance doesn't rely on brains. Once you use your brain to decide "what to audit," it's as if you never wrote them. Audit input is always the full ledger, direction is always ledger→implementation, judgments always need ground-truth.**

## 5. Done Four-Layer System & Use Proof

Three-layer acceptance (functional/semantic/red-team) all passing can still be vapor. Red team checks "is it truly implemented," but nobody checks "is it truly used"—because the charter didn't ask that question.

**done = four layers**:
1. Structural justice: tests/CI green.
2. Semantic acceptance: implementation matches design ruling source text (§1).
3. Adversarial verification: load-bearing items get double-blind red team + ledger walk (§2/§3).
4. **Use proof**: after delivery, real usage records appear (not acceptance demo data), or the feature itself is a forced path (CI gate / only legal write path). Not satisfied → label **shipped-unused**, does not count as complete.

**Adoption law** (both sides empirically demonstrated same-day):
Feature gets adopted ⇔ it is the only legal path on the critical path. Task lifecycle (no manual alternative) and bilingual PR enforcement (CI required) got real usage; decision/fact/docmap primitives all lost to more convenient manual alternatives (manual ledger/memory files/relying on human guidance). Corollary: **all evolution must explicitly manage legacy**—old workflow is legacy; without migration, without enforcement, without connection, legacy wins by inertia, regardless of new feature quality.

**Three actions for orchestration**:
- **Charter use-side three questions** (must answer at project start, write into mission's success_criteria): Who uses first? When is forced switch? When does old path retire? Can't answer = haven't thought through why you're building it.
- **Connection schedule is mandatory for skeleton deliverables**: skeleton deliverables (schema/container/skill) must simultaneously register connection/wiring schedule in roadmap; ADR's defer markers are archival, not scheduling.
- **Cold-start use-proof test** (exit gate step, can be delegated): send a fresh agent without prior context, armed only with the deliverable's own documentation, to run through from zero, and confirm it's connected to real entry points (runtime can discover the skill, commands are truly reachable). Require the test agent to be absolutely honest: if it can't run through, record as-is, never modify code to make it pass.

### Failure Record #4 (What missing one layer looks like)

All exit gates passed (including double-blind red team) for a milestone. Same-evening hands-on test revealed: kernel decision had only 2 acceptance demo samples (71 real decisions all in manual ledger), facts: 2 total in repo, event ledger: 0 events with business instrumentation at 0, graph panorama skill not connected to any runtime-discoverable location. Same day a cold-start test of graph-panorama skill exposed "docs first step references a non-existent rebuild command" and "skill is not discoverable in real sessions"—two problems that no unit test, diff review, or red team caught—use-proof acceptance tests dimensions orthogonal to the first three layers.
