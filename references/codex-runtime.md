# Codex Runtime: Channels, Commands & Known Pitfalls

This skill depends on OpenAI Codex's Claude Code plugin and the `codex` CLI. Readiness check: `node $CODEX setup --json`; if not authenticated, run `codex login`.

`$CODEX` = path to the Codex companion script (typically in your Claude plugins cache, e.g., `~/.claude/plugins/cache/openai-codex/codex/*/scripts/codex-companion.mjs`).

## Channel Selection (read this first)

| Channel | What work | Why |
|---------|-----------|-----|
| **A: direct `codex exec` bypass** | **coding / anything that writes `.git`** (worktree/fetch/branch/push/PR), long-running Commander sessions | Companion's workspace-write sandbox **refuses to write `.git`** (fetch can't write FETCH_HEAD, worktree add can't write refs lock), which blocks coding missions entirely. Bypass runs raw to satisfy "independent worktree + origin/main branch + PR" discipline |
| **B: companion script** | Read-only scouting, review, running tests without PRs, programmable polling | Has status/result polling interface, doesn't block the main loop |

## Channel A: Direct Bypass (use the wrapper script, don't hand-craft commands)

```bash
RUN=scripts/codex-run.sh
# New session dispatch (Claude Bash tool with run_in_background: true — 【never add trailing &】, see "Callback Contract" below):
$RUN new prompt.md --cwd <repo-root> > turn1.log 2>&1
# Resume same session (preserves all Commander context):
$RUN resume <session-id> continue.md > turnN.log 2>&1
```

- session-id is in the log tail's `codex resume <id>` line; grab it for the next round.
- Prompts always written as files via stdin (script handles this), avoiding long arguments and escaping pitfalls.
- Three pitfalls the script encapsulates: flag ordering (bypass must come after `exec` but before `resume`), effort TOML quoting (`'"high"'`), stdin passing method. Hand-crafting commands has failed on each of these.
- One `codex exec` turn is bounded: Commander stops at natural breakpoints. Long-running milestone = CEO loops resume (each round gives "CEO did X, this round do Y, report Z").

### Callback Contract (how completion wakes CEO — most failure-prone point)

**The only reliable completion notification = the harness tracking the exit of the real foreground process started by `run_in_background:true`.** Any action that detaches the real process from tracking **silently swallows notification** — job finishes (even produces a PR), CEO gets zero awareness, only discoverable at next supervision tick. Two iron rules:

1. **Never add trailing `&` to the command (also no `nohup`/`disown`/`setsid`).** `run_in_background:true` already handles backgrounding. Adding `&` causes the tracked wrapper subshell to **exit instantly** and be marked completed by the harness, while the real Codex process gets **reparented to PID 1 (orphan)**, whose true exit triggers no callback.
   - Tested: one line added trailing `&`, finished and produced a PR but zero notification.
   - Self-check: `ps -o pid,ppid,command -p <codex-pid>`, **PPID=1 = orphaned = callback broken** (normally should hang under the tool's persistent shell).

2. **Callbacks only route to the session that initiated them.** After compaction/session rotation changes session-id, old job's callback doesn't route to the new session (tested: dispatch in session A, supervision already in session B, callback goes nowhere).
   - Corollary: **supervision loop never assumes "someone will wake me."** Every round proactively ground-truths three things: ①stable logs (script auto-tees to project-level stable directory without session-uuid, findable across sessions) ②whether PR/branch appeared ③`ps` to check if Codex process is still alive. Any one of these is truth; callback is just "arrives faster" icing, not the sole source.
   - Keep **dispatch and supervision in the same session lineage** when possible; when taking over old jobs cross-session, first reconstruct the scene via the three-check method above, don't wait for notifications.

## Channel B: Companion Script

```bash
node $CODEX task --background [--write] [--cwd <dir>] [--effort low|medium|high] "<prompt>"  # returns job-id
node $CODEX status <job-id> --json [--cwd <dir>]
node $CODEX result <job-id> [--cwd <dir>]
node $CODEX review --background                          # standard engineering review (read-only)
node $CODEX adversarial-review --background "<focus>"    # adversarial challenge review
node $CODEX cancel <job-id>
node $CODEX setup --json
```

- Default `--background`; only omit for tasks small enough to block-wait.
- `--write` enables workspace-write sandbox: can write worktree, **cannot write `.git`**—PR tasks must use Channel A.
- Job records stored by `--cwd` directory; `status`/`result` must use the same `--cwd` to find them.

## Known Pitfalls & Recovery Protocols (from production testing)

1. **Companion background jobs silently crash (zombies)**: process dies but status file stays at `running` forever, no error tail in logs. Polling status alone is insufficient—must also verify PID liveness (script includes ZOMBIE detection; manual check: status=running and `ps -p <pid>` shows no process). Long silence = check for zombies first, don't idle-wait.

2. **Zombie recovery**: `cancel <job-id>` to clear the account → re-dispatch new job using uncommitted diff in worktree as handoff material (prompt states "previous process crashed, first git status/diff to assess scene, preserve correct fixes"). **Don't rely on `--resume-last`**: it resolves to "most recent task thread for this cwd"; any new task (including accidental triggers) pollutes the pointer.

3. **Consecutive silent crashes → switch to Channel A**: same mission crashing twice indicates companion link instability; direct `codex exec` with background Bash (process exit = guaranteed notification) has no zombie state.

4. **`task --help` is a trap**: companion's task subcommand treats `--help` as a prompt and actually starts a job. Check usage via `grep -oE '"--[a-z-]+"' codex-companion.mjs`.

5. **Monitor/cron environment PATH incomplete**: use absolute paths for node/python in monitoring scripts (e.g., `/opt/homebrew/bin/node`), otherwise silently gets empty values.

6. **Job persistence location** (bypass companion to read directly): `~/.claude/plugins/data/codex-inline/state/<repo>-<hash>/jobs/<job-id>.json` (status/phase/pid/workspaceRoot) and same-name `.log`.

7. **GitHub API transients (SSL_ERROR_SYSCALL / EOF)**: gh/git commands occasionally hit transient failures, retry works; **merge commands must read-back verify actually succeeded** (`gh pr view --json state,mergedAt`)—have seen merge command error but needing retry, and checks returning mergeability but not the actual merge state.

8. **Trailing `&`/nohup breaks callbacks (orphan state)**: `run_in_background:true` command with trailing `&` (or nohup/disown/setsid) → wrapper exits instantly marked completed, Codex process reparents to PID 1 → finishes with zero notification (tested: produced a PR with no awareness). Detection: `ps -o ppid -p <pid>` returns 1. Correct approach detailed in "Callback Contract" §1 above. The `codex-run.sh` script internally uses `run | tee` (no exec, no `&`), maintaining foreground trackability.

9. **Logs written to session scratchpad become unreachable after compaction**: redirecting Codex logs to session-level scratchpad (path contains session-uuid) means after session rotation the new session's supervision finds nothing in its own scratchpad (tested: logs in old session, supervision in new session, search finds nothing). The `codex-run.sh` script auto-tees a copy to a project-level stable directory (configurable via `$CODEX_ORCH_LOG_DIR`, no session-uuid); supervision loop always checks there first, doesn't only look in current session's scratchpad.
