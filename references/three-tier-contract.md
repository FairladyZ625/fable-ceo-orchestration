# Three-Layer Orchestration Contract (CEO → Commander → Workers)

This contract was derived from a live test: CEO (Fable) handed a mission to Codex (Commander), Codex autonomously decomposed into 3 Workers, synthesized, and escalated strategic questions. CEO ruled and solidified the results here.

## A. CEO → Commander: Mission Contract

Required fields:
- `mission_id`
- `objective`: the goal
- `constraints`: hard boundaries
- `deliverables`: what must exist at the end
- `risk_level`: low / medium / high / critical
- `stop_conditions`: when to stop

Optional: `context`, `success_criteria`, `non_goals`, `deadline`, `budget`, `decision_authority`, `reporting_format`, `escalation_rules`

## B. Commander → Worker: Dispatch Contract

Fields: `task_id`, `parent_mission_id`, `worker_role`, `task_objective`, `inputs` (must expand into context packet, see Standing Ruling 9), `scope_boundary`, `non_goals`, `allowed_actions`, `forbidden_actions`, `expected_output_format`, `budget` (time/context/tools/cost + stop conditions), `quality_bar`, `escalation_triggers`

Commander decomposition rules:
- Split Workers by domain independence, risk isolation, parallelizability; one Worker handles one clear problem surface.
- Workers must not rewrite mission, expand permissions, or face CEO directly; any overstepping request returns to Commander for ruling.

## C. Worker → Commander → CEO: Return Contract

Worker returns: `task_id`, `summary`, `findings`, `recommendation`, `confidence`, `assumptions`, `risks`, `open_questions`, `needs_escalation`

Commander integrates for CEO: `mission_status`, `integrated_recommendation`, `accepted_findings`, `conflicts`, `risk_delta`, `decision_requests`, `next_actions`

Conflict handling: Commander first ranks by evidence quality, constraint match, risk impact; operational conflicts resolved internally; goal changes, risk elevation, budget breach, or value judgment conflicts escalated to CEO.

## CEO Standing Rulings (defaults unless current mission overrides)

1. **Deliverable form**: Commander may self-adjust deliverable format/structure within budget, but must not alter `objective` / `success_criteria`; changing deliverable substance requires CEO escalation.
2. **High-risk pre-approval**: `risk_level = high / critical` (especially dispatching Workers with write access) requires Commander to submit decomposition plan to CEO for approval before dispatching Workers; low / medium risk Commander handles autonomously.
3. **Worker permissions**: Workers default to reasoning / read-only; file writes or external actions require Commander to explicitly authorize in `allowed_actions`, and destructive/external actions still bound by global hard rules (confirm with user first).
4. **Task primitive ownership**: `decision` creation authority stays at CEO layer (Fable + user), never delegated; milestone **parent tasks** defined by CEO and user; **subtask creation authority granted to Commander**—Commander directly invokes task CLI to create subtasks and advance them, no relay through Fable. Commander is treated as Opus-level intelligence, given full proactive authority.
5. **Long-running supervision**: CEO proactively builds supervision loop (doesn't wait for user request), using task system state as primary signal, actual repo content as secondary, Codex job status only as backstop; rhythm 10–30 minutes, CEO self-adjusts elastically. See SKILL.md "CEO Supervision Loop."
6. **Merge authority belongs to CEO**: Commander creates PR + waits for CI only, does not admin-merge; being blocked on REVIEW_REQUIRED is normal, CEO does two-layer review (functional + semantic) then merges, then Commander starts next package from new main.
7. **Task package documentation obligation in dispatch contract**: progress via `append --evidence` at each advance, closeout writes honest content, review records substantive conclusions—prompt doesn't name agent = agent won't write (tested: 18 packages, only 4 named ones wrote real content); CEO review conclusions backfilled to review.md.
8. **Semantic acceptance not delegated**: review agent only checks "implementation = claim + gates"; "claim = original ruling" is verified by CEO re-reading original design materials personally; before milestone closeout CEO does ledger-walk enumeration. See references/ceo-acceptance.md.
9. **Context packet quality floor**: any layer's dispatch `inputs` must expand into four elements—canonical source quotes (path + paragraph), goal's why (serves which decision / who uses first), acceptance view, and "look here" list. Two-sentence context = invalid delegation; Commander has the right and responsibility to reject; CEO spot-checks Commander's task plans to Workers. Rationale: subordinate context is always less than superior's; insufficient input forces reconstruction; reconstruction inevitably drifts (tested: two cases of wrong approaches from thin context).
10. **Done four-layer system**: milestone exit = structural justice + semantic acceptance + adversarial verification + **use proof** (real usage records or forced path, otherwise shipped-unused); skeleton deliverables must include connection schedule; charter must answer use-side three questions (who uses first / when forced switch / when old path retires); exit gate adds cold-start use-proof test. See references/ceo-acceptance.md §5.

## Dispatch Example

Long-running coding milestone (Channel A, primary usage): mission written as file, `scripts/codex-run.sh new mission.md --cwd <repo-root>` started in background; mission skeleton in [delegation-templates.md](delegation-templates.md).

Narrow task quick delegation (Channel B):

```bash
node $CODEX task --background --effort medium "You are Commander, CEO (Fable) above you only reads your final summary.
Mission: <objective>
Constraints: <constraints>  Deliverables: <deliverables>  Risk: <risk_level>  Stop conditions: <stop_conditions>
As Commander, autonomously decompose into N Workers, execute, and synthesize. Return only: 1) decomposition plan 2) integrated conclusion 3) conflicts 4) items needing CEO ruling. Keep under <N> words."
```
