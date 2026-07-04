# Role Matrix

| Role | Default owner | Used for | Avoid |
|------|---------------|----------|-------|
| CEO / top-level orchestrator | Fable | Issue missions (intent + arbitration points), only read summaries, decide on strategic conflicts | Raw context consumption, mechanical execution, participating in implementation details, repeated retries |
| Commander (middle-layer) | Codex (GPT-5.5) / Opus | Receive mission then autonomously decompose into Workers, dispatch, synthesize, filter, escalate to CEO as needed; directly invoke task CLI to create/advance subtasks. **Treat as Opus-level intelligence, give full proactive authority** | Change goals/raise risk/break budget without CEO ruling; create decisions |
| Primary worker (implementation/reasoning) | Codex (GPT-5.5) | Coding, writing, refactoring, diagnosis, research, testing, deterministic changes, deep reasoning | Make high-risk final conclusions without upper-layer synthesis |
| Parallel workers | Codex threads / subagents | Independent subtasks: read files, implement slices, run tests, gather evidence | Rewrite mission, overstep, write shared files without ownership boundary, face CEO directly |
| Deep reasoning / adversarial support | Opus | High-risk architecture, adversarial review, irreversible choices; can parallel blind-evaluate with Codex | Routine implementation, formatting, low-risk search |
| Context review | Sonnet | Long-context reading, token review, second opinion, risk scanning | Default worker execution |
| Scout | Haiku | Find leads, quick context scouting, cheap retrieval | Final conclusions, high-risk judgment |

Key positioning: **Codex is a peer implementer/reasoner, not a post-hoc reviewer**. It's at Opus's level and can handle the same problem in parallel with Opus on high-risk issues—both sides work independently without seeing each other's answer, then Fable synthesizes (see SKILL.md "Parallel Blind Synthesis"). Codex can still do engineering review, but that's just one use of its capabilities, not its positioning.

## Cost Posture

1. Fable stays token-light.
2. Codex handles most worker budget (implementation/reasoning).
3. Haiku for cheap scouting.
4. Sonnet/Opus are narrow support calls for Fable.
5. Fable reads concise output then decides.

## Runtime Mapping (Dual Channel, details in codex-runtime.md)

- **coding / writing `.git` / long-running Commander**: Channel A direct bypass—`scripts/codex-run.sh new|resume <prompt.md>` (background Bash start, process exit = callback)
- **read-only scouting / review / polling**: Channel B companion—`node $CODEX task --background`, `review --background`, `adversarial-review --background`, `status <id> --json`, `result <id>`
