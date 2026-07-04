# Delegation Templates

`$RUN` = `scripts/codex-run.sh` (Channel A, coding/long-running default)
`$CODEX` = path to Codex companion script (Channel B, read-only/polling)
Channel selection and pitfalls in [codex-runtime.md](codex-runtime.md).

## CEO → Codex Commander: Milestone Mission (Channel A, most common)

Prompt written as file (e.g., `mission.md`), content skeleton—**every section is not decoration; whichever section is missing is where failure will occur**:

```markdown
# Mission: <one-sentence objective>
You are Commander for <milestone>, full authority from start to exit gate: autonomous breakdown, Worker dispatch, synthesis, acceptance.
Repository: <absolute path>. CEO only reads your closeout summary, only rules on strategic conflicts.

## Step 1: Read Context (in order, don't skip)
<this repo's AGENTS.md / governance entry / canonical chain paths—name actually-existing files in this repo>

## Current State
<starting point, existing subtask IDs, current origin/main commit>

## Context Packet (shared floor for you and every Worker)
- Canonical source quotes: <every ruling point this mission depends on—path + paragraph/line number, not "see ADR">
- Why: <which decision does this milestone serve, who uses the deliverable first, when is forced switch from old path>
- Acceptance view: <what CEO checks at closeout—semantic points + use proof (real usage record / cold-start runnable / connected to real entry points)>
Leadership contract: your task plan to each Worker must meet the same four elements (source quotes/why/acceptance view/look-here).
Two-sentence context is invalid delegation—workers can only reconstruct, reconstruction inevitably drifts; CEO will spot-check task plans.

## Task Management
<task CLI command block; subtasks created via task CLI, not hand-crafted directories>

## Iron Rules (violation = rework)
- Independent worktree (<directory convention>, branch <prefix>/<topic>, from latest origin/main) + independent PR (complete template)
- Local gate all green + remote CI passes before marking in_review; don't self admin-merge, CEO reviews then merges
- <this repo's specific gates: test registration / descriptors / boundary checks etc.—extracted from governance docs, not invented>
- Commit message conventions; <repo-specific conventions>

## Task Package Documentation Obligation (won't write unless named)
- progress: `append --evidence type:PATH:summary` at each substantial advance
- closeout.md: honest Summary/Verification/Residual Risk before closeout (replaces placeholder text)
- review.md: substantive review conclusions (CEO review conclusions will be backfilled, confirm non-placeholder at closeout)

## Stop/Escalate Triggers
<modify canonical / overstep authority / bypass gate / conflict with in-flight changeset etc.—hit trigger, stop, record, await CEO ruling>

## Reporting
Report at natural breakpoints: each item's status + PR links + blockers + next-step recommendation. Not finishing in one turn is fine, CEO will resume.
```

Dispatch and resume (background Bash `run_in_background: true`):

```bash
$RUN new mission.md --cwd <repo-root> > turn1.log 2>&1
$RUN resume <session-id> continue-N.md --cwd <repo-root> > turnN.log 2>&1
```

**Resume instruction (continue-N.md) skeleton**: what CEO did (e.g., "PR#X reviewed and merged as <sha>, worktree cleaned, main synced") → what to do this round → iron rules reiteration (only those relevant to this round) → closeout reporting requirements.

## CEO → Sonnet: PR Functional Review (every PR, semantic acceptance points written by CEO from current design material re-reading)

```text
You are a review worker for <milestone> PR (read-only, don't modify files, don't spawn subagents). Repo root: <path>.
Target PR: #<N> "<title>", base <sha>, <file count/line count>.
Read diff: gh pr diff <N> (retry on network transients). Full files from <worktree or branch>.

Check each (<-- these points come from CEO's current re-reading of feature-breakdown/ADR/decision-log, NOT from memory>):
1. <Semantic acceptance point 1: deliverable form should be X not Y>
2. <Hard gates: this repo's gate checklist item by item>
3. <Safety/correctness critical points, mark "any fail or uncertain must be flagged for CEO decision">
4. No drift: didn't modify canonical / didn't introduce old format compatibility / didn't overstep into later packages' work
5. CI status confirmed, don't re-check

Output (≤500 words): overall verdict (APPROVE / APPROVE-WITH-NITS / REQUEST-CHANGES) + per-item pass/fail/uncertain +
one-line evidence + blockers listed separately. Critical items that fail or are uncertain must be flagged. Don't paste large diffs.
```

After review returns, CEO does semantic acceptance personally (see [ceo-acceptance.md](ceo-acceptance.md)), both layers pass before merge; **review conclusions backfilled to task package review.md**.

## CEO → Agent: Ledger Walk Audit (before milestone closeout)

```text
You are a decision ledger walk auditor (read-only). Method iron rule: direction = design→implementation; list = exhaustive enumeration, never sampling.
Enumeration sources (every entry must appear in the table): <decision-log entry range, each one> + <ADR D-points, each one> + <spine/overview structural invariants, each one>.
For each assertion judge {fulfilled / drifted / omitted / N.A. stance / defer}; for "placement/removal/migration/skeleton shape" types must grep both target state and old state.
Omissions are the focus (diff review is blind to them). Output exhaustive table + drift/omission details (design source location vs actual implementation + fix surface area).
Prefer over-reporting uncertain items for CEO to rule, don't miss any.
```

**After audit returns, CEO must ground-truth each item via grep + apply supersede/defer filtering, only report what survives** (false-positive rate is very high, see ceo-acceptance.md §3).

## Fable → Haiku Scout

```text
Find potentially relevant leads for: <question>
Max 5 items: title / link or path / 3 lines of relevance / confidence level. Don't conclude, scout only.
```

## Fable → Opus Deep Reasoning Review (use sparingly)

```text
Challenge this decision or architecture. Proposal: <proposal> Constraints: <constraints> Stakes: <stakes>
Return: 1. strongest objection 2. hidden assumptions 3. failure modes 4. recommendation. Keep concise, don't rewrite the proposal.
```

## Opus × Codex Parallel Blind Synthesis (irreversible/high-risk)

Same problem dispatched to both sides simultaneously, neither sees the other's answer: Opus via subagent, Codex via `$CODEX task --background` (read-only reasoning uses Channel B). Both answers return, Fable takes the best of both; conflicts recorded as divergence, if needed one round of follow-up questions each, Fable rules. Never reveal one side's answer to the other.

## Codex Adversarial / Standard Review (Channel B)

```bash
node $CODEX adversarial-review --background "<focus>"   # challenge implementation/design/failure modes
node $CODEX review --background                          # standard read-only engineering review
```
