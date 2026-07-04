# Fable CEO Orchestration Skill

Let Fable be CEO. It keeps intent, arbitrates, and accepts. Commanders execute. Workers implement.

## What This Is

A Claude Code skill for running long-horizon, multi-agent projects where:

- **Fable (or your strongest model) acts as CEO**: defines missions, holds context light, does semantic acceptance, never touches implementation.
- **Codex / Opus acts as Commander**: receives missions, autonomously decomposes into Workers, synthesizes results, filters noise, escalates only strategic conflicts.
- **Workers (Sonnet / Haiku / Codex threads / scripts)**: bounded implementation, evidence gathering, and verification with no global decision authority.

This is not a framework or SDK. It's a skill file — a set of contracts, templates, operational protocols, and hard-won failure records that tell Claude Code *how to orchestrate* instead of doing everything in one context window.

## Key Mechanisms

- **Three-layer contract**: CEO → Commander → Worker with explicit fields, escalation rules, and standing rulings
- **Dual-channel Codex delegation**: Channel A (direct bypass for coding/git) vs Channel B (companion for read-only/polling)
- **CEO semantic acceptance**: three-layer verification where functional review is delegatable but semantic acceptance is not
- **Done four-layer system**: structural justice + semantic acceptance + adversarial verification + use proof
- **Supervision loop**: event-driven with heartbeat backstop, ground-truth from artifacts not reports
- **Management doctrine**: nine thinking angles distilled from real milestone failures
- **Callback contract**: tested failure modes and iron rules for reliable completion notification
- **Context packet quality floor**: four-element minimum that prevents reconstruction drift

## Installation

### npx (recommended)

```bash
npx fable-ceo-orchestration
```

This copies the skill into `~/.claude/skills/fable-ceo-orchestration/` where Claude Code auto-discovers it.

### Manual

```bash
cp -r fable-ceo-orchestration ~/.claude/skills/
```

Or symlink:

```bash
ln -s /path/to/fable-ceo-orchestration ~/.claude/skills/fable-ceo-orchestration
```

Claude Code will auto-discover the skill via its `name` and `description` frontmatter.

## Prerequisites

- Claude Code with Codex plugin installed and authenticated (`codex login`)
- For Channel A: `codex` CLI available in PATH
- For `orch-pulse.mjs`: a task management CLI (defaults to `ha`, configurable via `$TASK_CLI`)
- For hard timeout backstop: `timeout` or `gtimeout` (macOS: `brew install coreutils`)

## File Structure

```
fable5-best-practice/
├── SKILL.md                          # Main orchestration protocol
├── README.md                         # This file
├── references/
│   ├── ceo-acceptance.md             # Semantic acceptance protocol + failure records
│   ├── management-doctrine.md        # Nine management thinking angles
│   ├── three-tier-contract.md        # Contract fields + standing rulings
│   ├── role-matrix.md                # Role assignments + cost posture
│   ├── delegation-templates.md       # Mission/review/audit prompt templates
│   └── codex-runtime.md             # Channel details, pitfalls, recovery
└── scripts/
    ├── codex-run.sh                  # Channel A dispatch/resume wrapper
    └── orch-pulse.mjs                # One-screen supervision pulse
```

## Origin

Distilled from running real multi-milestone software projects with Fable + Codex + Claude orchestration. The failure records, standing rulings, and iron rules are all from production incidents, not theory.

## License

MIT
