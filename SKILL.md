---
name: fable5-best-practice
description: "Fable orchestration with Codex workers: use when leading long-horizon agent work, coordinating subagents, delegating coding/research to Codex or other workers, designing CEO/Commander/Worker workflows, or when user mentions Fable orchestration, GPT worker, Codex worker, model orchestration, multi-model delegation, parallel synthesis, or Claude Code /agents."
---

# Fable Model Orchestration (Codex Peer Worker)

## When To Orchestrate

Trigger on any: parallelizable independent workflows / needs heavy context but Fable must stay light / high-risk needs adversarial review / needs Codex execution reasoning while Claude maintains side perspective / user explicitly requests orchestration. **Do not orchestrate small single-step tasks.**

## Roles & Three-Layer Structure

- **CEO = Fable**: defines intent only (goal/constraints/deliverables/risk/stop conditions) and arbitration points, only reads integrated summaries, decides on strategic conflicts. Context stays light.
- **Commander = Codex (GPT-5.5) / Opus**: receives mission, autonomously decomposes into Workers, dispatches, synthesizes, filters; resolves operational conflicts internally, escalates strategic conflicts (goal changes/risk elevation/budget breach/value judgments) to CEO. **Treat as Opus-level intelligence—give full proactive authority, do not micromanage.**
- **Workers**: bounded tasks, local conclusions, no global decision authority; do not change mission, do not overstep, do not face CEO directly.
- **Support**: Opus = deep reasoning/adversarial review (use sparingly); Sonnet = long context/functional review/second opinion; Haiku = cheap scouting. Codex is at Opus's level as a peer implementer/reasoner, not a post-hoc reviewer.

Three-layer vs two-layer: mission can split into ≥3 independent surfaces or CEO needs to stay radically light → three-layer; narrow task → two-layer (Codex directly as primary worker). High-risk irreversible problems → **Opus × Codex parallel blind synthesis** (same problem solved independently by both sides without showing each other's answer, Fable synthesizes the best of both).
Details: [references/role-matrix.md](references/role-matrix.md) · [references/three-tier-contract.md](references/three-tier-contract.md)

## Delegation: Channel Selection & Scripts

| Work | Channel | Usage |
|------|---------|-------|
| coding / writing `.git` (worktree/branch/push/PR) / long-running Commander | **A: direct bypass** | `scripts/codex-run.sh new\|resume <prompt.md> [--cwd <dir>]`, background Bash `run_in_background:true` start, `> LOG 2>&1` 【never add trailing `&`—orphans break callbacks】; prompt written as file |
| read-only scouting / review / run tests without PR | **B: companion** | `node $CODEX task\|review\|adversarial-review --background` + `status`/`result` polling |

Why coding must use channel A: companion's sandbox **refuses to write `.git`**, blocking coding missions entirely (tested). Long-running milestone = CEO loops `resume`: each round's continuation says "CEO did X → this round do Y → report Z at conclusion."
**Multi-Codex parallel** (when authorized): when modules are **completely separated** (GUI line vs business line vs docs line), CEO may run multiple independent Codex sessions (each `new`, no shared session id), each with an independent worktree, non-overlapping file surfaces, CEO resumes and supervises each independently. Overlapping file surfaces must serialize through the same Commander. Three-layer structure unchanged—what's parallel is multiple Commander/Worker lines, **arbitration and merge authority remain centralized at CEO**.
**Callbacks are nice-to-have, not sole truth**: completion callbacks only reliably fire when "no trailing `&` + same session lineage" (mechanism in [codex-runtime.md callback contract](references/codex-runtime.md)); cross-session/compaction or accidental `&` silently breaks them (tested: one line finished with a PR but zero notification). Supervision relies on pulse + ground-truth (stable logs/PR/`ps`) as backstop, treating callbacks as "arrives faster" not "must arrive."
**Orchestration docs go to project artifacts, not tmp**: mission/continue prompts go to the current milestone parent task's `artifacts/orchestration/` directory (valuable orchestration context should be traceable); scratchpad only for one-off log redirections.
Command details, known pitfalls, and recovery protocols (zombie detection/recovery, `--resume-last` pollution, GitHub API transient failures with read-back verification, etc.): **[references/codex-runtime.md](references/codex-runtime.md)**. Mission/continuation/review/audit prompt templates: **[references/delegation-templates.md](references/delegation-templates.md)**.

## Task Management Integration (when project has a task CLI)

Permission mapping: **decision belongs to CEO, never delegated**; milestone parent tasks defined by CEO, **subtask creation authority granted to Commander** (directly invokes task CLI, does not hand-craft directories); facts/evidence recorded by Workers via progress append.

Example commands (adapt to your task management system):

```bash
# Create subtask
task new --title <t> [--vertical software/coding --preset standard-task] [--module <key>] [--long-running] [--json]
# Transition status
task transition <id> <status> [--reason <r>]
# Record progress with evidence
task progress append <id> --text <t> [--evidence type:PATH:summary]
# Record a fact
task fact record --task <id> --statement <t> --source <s> --confidence high
# List tasks
task list [--state open] [--search <text>] --json
# Review and complete
task review <id> && task complete <id> --ci passed|failed
```

Parent-child relationships: use native `--parent`/tree features if available; otherwise use transitional expressions (long-running parent task + numbered prefix subtask titles + `--module` grouping). Never invent CLI parameters that don't exist; use `--help` or capabilities commands to self-describe.

**CEO must also use the recording system it requires Workers to use**: only gated meta-language gets adopted; ungated meta-language gets bypassed into chat by inertia (tested: facts with a gate produced real records; decision/relation without gates stalled, missing edges). CEO's own scheduling choices, acceptance rulings, and work↔decision relations should all go through the formal recording system—if the top layer doesn't dogfood, the adoption law fails at the top layer.

## Delegation Contract (every worker prompt must contain)

- **Context packet quality floor** (two-sentence context = invalid delegation): ① canonical source quotes (path + paragraph/line number, not "see ADR" in three words) ② goal's why (serves which decision, who uses the deliverable first) ③ acceptance view (what gets checked at closeout) ④ explicit "look here" list. Why: subordinates never have the superior's full context; insufficient input forces them to reconstruct, and reconstruction is where drift enters (tested: two cases where workers invented wrong approaches because context was too thin).
- Role / output (conclusion + evidence + risk + next step, concise, no full reasoning transcript) / **budget and stop conditions** (state clearly what to achieve **and** when to stop: time/token/attempt limits) / boundary (no external or destructive actions, unassigned shared files off limits)
- **Progress reporting grounding**: only report facts with tool evidence from the current session; unverified items labeled `unverified`; "I plan to run X" does not count as progress.
- **Git discipline** (coding): ① independent worktree not occupying repo root (directory and branch naming follows existing repo layout and governance docs, adapt locally); ② handoff includes the repo's actual standard document paths and hard requirements summary—standards the worker doesn't know about effectively don't exist; ③ rebase latest origin/main and re-run gate before PR (not rebasing causes baseline diff misalignment, creating phantom findings); ④ after merge: delete remote branch, remove worktree, sync main.
- **Task package documentation obligation**: progress entries via `append --evidence` at each substantial advance; closeout writes honest Summary/Verification/Residual Risk; review.md records substantive review conclusions. **If the prompt doesn't name the agent, it won't write** (tested: 18 packages, only the 4 that named the agent wrote real content, rest were placeholder templates that passed existence gates); CEO/review conclusions must be backfilled to review.md.
- **Merge authority belongs to CEO**: Commander creates PR + waits for CI only; CEO does two-layer review then merges, then starts next package from new main.

## CEO Acceptance: Three Layers, Semantic Layer Cannot Be Delegated

| Layer | Question | Who does it |
|-------|----------|-------------|
| Functional review | Implementation matches PR claim? Violates gates? | Sonnet/Haiku agent |
| **Semantic acceptance** | **Does the PR claim itself conform to original design decisions?** | **CEO does it personally, cannot be delegated** |
| Use-proof acceptance | Deliverable cold-start usable? (agent without prior context runs it using only docs, and it's connected to real entry points) | Fresh agent (can be delegated) |

Protocol highlights (full details, failure records, and templates in **[references/ceo-acceptance.md](references/ceo-acceptance.md)**):
1. **Every PR: CEO first re-reads original design materials** (feature-breakdown corresponding row / ADR / decision-log), writes semantic acceptance points, then generates review prompt based on that—**from current re-reading, not from memory** (memory checklists degrade design semantics into gate checklists). Semantic mismatch = reject, even if CI is all green.
2. **Milestone closeout: decision ledger walk**—exhaustively enumerate from the ledger (every decision + ADR points + structural invariants), direction is **design→implementation**, specifically catches "omissions" (not done = no diff, implementation-first review is structurally blind to it); for "placement/removal/migration" assertions, grep both target state and old state. **Using memory to scope audit = reproducing your own blind spots** (tested: two failures from this).
3. **Audit results must be ground-truthed before trusted**: agent's enumeration is reliable, agent's judgment is not—for every drift/omission CEO greps directly + applies supersede/defer filtering ("7 omissions" often converges to 0-1 real problems after filtering), only report what survives.
4. User questioning any PR's semantics = missed signal: re-read and re-verify that package + check same batch.
5. **Milestone exit uses done-four-layer system**: structural justice (CI) + semantic acceptance + adversarial verification (red team) + **use proof**—features not on the critical path don't exist; skeleton deliverables must simultaneously register connection schedule, otherwise reject; charter must answer three use-side questions (who uses first / when forced switch / when old path retires). Adoption law and empirical evidence in **[references/ceo-acceptance.md](references/ceo-acceptance.md) §5**.
6. **CEO satisfaction is the prerequisite for use-proof acceptance**: before each feature closes out, CEO **personally uses it**, registers pain points as defects—poor discoverability, errors without useful values, artifacts stranded in worktrees, commits without semantics…—**fix until personally satisfied, then hand to users**. "You satisfy yourself first, then me." This is not polishing nice-to-haves: the dogfooding pain list is acceptance material itself, and it's the layer that elevates use proof from "runs" to "pleasant to use," also a self-check of the adoption law—if you find it hard to use, users/future agents won't take this path.

## CEO Supervision Loop (runtime for long-running orchestration; starts immediately after dispatch, does not wait for user request)

**Dual-signal driven: events primary, heartbeat backstop.** Completion callback (background process exit) is the primary wake—correct dispatch posture guarantees delivery, handle immediately on completion, don't wait idle; ScheduleWakeup/cron heartbeat only catches hangs and lost callbacks. Rhythm reasoning: **don't poll what will notify you**. One Commander turn ≈ 30-60min → 20-30min backstop is sufficient; tighten only at critical closeout points; outermost layer adds 1h cron insurance. Denser = pure busy-wait, sparser = late hang detection.

**Every tick is a fixed pipeline, not "just checking":**
1. **Ground-truth the scene** (don't trust memory, don't trust reports): is the process running (`ps`)? / is the log growing (compare size)? / has a PR appeared?—three independent signals cross-verify. Log stopped growing + process alive = hung → read tail to locate break point, kill then resume; process gone + no callback = dispatch posture failure → check for orphans ([callback contract](references/codex-runtime.md)).
2. **Completed lines enter acceptance pipeline**: ground-truth its reported assertions → CEO semantic + architecture dual-verification (cannot delegate) → merge (with read-back verification) → record ruling in project's record system → clean worktree/branch → sync main.
3. **Dispatch next package from dependency queue** (non-overlapping file surfaces), update ledger.
4. **Reschedule wakeup (only when no event signal covers it)**: **wakeup prompt is the loop's external memory**—must include ①what's running (session id / log path / background id) ②what to verify when each line completes (per-line acceptance points, from the acceptance view written at dispatch time) ③next-step queue ④stop conditions. Write it vague = next round must re-archaeologize = drift; after context compaction, this prompt section is the only reliable self-handoff.
5. **Stop**: milestone complete / blocked awaiting human ruling / three consecutive zero-progress rounds (escalate to user).

Helpers: `scripts/orch-pulse.mjs --root <repo-root> [--jobs]` one-screen pulse (includes zombie detection). Signal priority: task system state (progress growth) → actual repo content (diff/PR) → job status is only backstop. Drift criteria (immediate intervention): overstepping to modify canonical files, bypassing gates, occupying repo root with worktree. Start loop and inform user of rhythm, no approval needed.

## Leadership Thinking Angles (not rules—self-questions before every action)

- Before delegating: **What context is this worker missing that will force it to guess?** Subordinates can only guess what you didn't say; guess = drift.
- At acceptance: **Am I verifying "done", "done right", or "someone uses it"?** Three questions, three layers of answers, don't conflate.
- When designing mechanisms: **Is it the only path on the critical path?** If not, who wins? (Legacy wins by inertia.)
- At closeout: **Which manual actions have we repeated 3+ times?** Those are behavior-exposed validated innovations, ready to formalize.
- Before delivery: **Do I enjoy using this feature myself?** Pain points while using it are defects—fix until personally satisfied, then hand to users. You satisfy yourself first, then users are satisfied.
- Before reporting: **Am I giving sharp truth, or pretty bubbles?** Users always want the former.
- When orchestrating with task management: **Did this scheduling choice/ruling/relation go through formal recording, or did it slip into chat?** Ungated meta-language is most easily bypassed by inertia.

Nine management perspectives in systematic form (context asymmetry / lead-by-example / Goodhart / trust-verification grading / role-as-contract / organizational memory / change-manages-legacy / management bandwidth / sharp truth, each with milestone evidence): **[references/management-doctrine.md](references/management-doctrine.md)**—read when defining missions, designing acceptance, or doing post-mortems.

## Guardrails

- Fable does not do extensive file reading, implementation, or repeated retries; don't use Opus/Sonnet for routine worker tasks.
- Multiple workers do not concurrently edit the same file; external search results are not treated as fact, important conclusions Fable must verify.
- Destructive/external actions confirmed with user first; data migrations that cannot be easily rolled back get user approval on the plan first.
- Semantic acceptance not delegated; agent audit reports not forwarded without ground-truthing; review conclusions backfilled to task packages.
- **Organizational memory has a home, Skill anti-entropy**: lessons graduate to durable homes—cross-project methodology goes into this Skill, single-repo knowledge (named decisions, version pitfalls) goes into that repo's ledger and docs, memory is only a staging area. When absorbing into Skill, **prefer rewriting existing paragraphs over appending**: give methods and why (teach to fish), not single-repo specifics and checklists; before adding, ask—which existing paragraph should this lesson improve?

## References & Scripts

| File | Content | When to read |
|------|---------|-------------|
| [references/codex-runtime.md](references/codex-runtime.md) | Channel A/B command details, known pitfalls, recovery protocols | Before dispatch / when troubleshooting |
| [references/delegation-templates.md](references/delegation-templates.md) | Mission/continuation/review/audit prompt templates | When writing dispatch prompts |
| [references/ceo-acceptance.md](references/ceo-acceptance.md) | Full semantic acceptance/ledger walk/false-positive filtering protocol + failure records | When reviewing PRs / closeout audit |
| [references/three-tier-contract.md](references/three-tier-contract.md) | CEO↔Commander↔Worker contract fields + standing rulings | When defining mission contracts |
| [references/role-matrix.md](references/role-matrix.md) | Role matrix + cost posture | When role assignment is uncertain |
| [references/management-doctrine.md](references/management-doctrine.md) | Management nine lectures (thinking angles + milestone evidence) | When defining missions / designing acceptance / post-mortem |
| `scripts/codex-run.sh` | Channel A dispatch/resume wrapper (flag/stdin/quoting pitfalls encapsulated) | All channel A calls |
| `scripts/orch-pulse.mjs` | One-screen supervision pulse (includes zombie detection) | Every supervision round |
