#!/bin/bash
# codex-run.sh — Channel A direct dispatch/resume wrapper (sandbox-bypass, coding/git orchestration default)
#
# Encapsulates three tested pitfalls:
#   1. Flag ordering: --dangerously-bypass-approvals-and-sandbox must come after `exec`, before `resume`
#   2. Effort quoting: -c model_reasoning_effort value must be TOML string ('"high"')
#   3. Prompt passing: always stdin (- < file), avoids long arguments and shell escaping
#
# Usage (called by Claude's Bash tool with run_in_background: true):
#   codex-run.sh new    <prompt-file> [--cwd <dir>] [--effort high|medium|low]
#   codex-run.sh resume <session-id> <prompt-file> [--cwd <dir>] [--effort high|medium|low]
#
#   .../codex-run.sh resume 019f... continue.md > turnN.log 2>&1
#   Session id is in the log tail's `codex resume <id>` line; use it for next round.
#
# ⚠️ Callback Contract (most failure-prone point, must comply):
#   * The only reliable "finished, wake CEO" notification = harness tracking the exit of the real foreground
#     process started by run_in_background:true.
#   * 【Never add trailing `&` (also no nohup/disown/setsid)】: that causes the tracked wrapper subshell to
#     exit instantly, marked completed by harness, while the real Codex process gets reparented to PID 1 (orphan),
#     whose true exit triggers no callback.
#     Tested: one line added trailing `&`, finished and produced a PR but zero notification;
#     symptom = `ps -o ppid` shows codex/timeout process PPID=1.
#     Correct approach: Bash tool run_in_background:true directly calls `codex-run.sh ... > LOG 2>&1` (【no trailing &】).
#   * Callbacks only route to the session that initiated them. After session rotation/compaction changes id,
#     old callbacks don't route to new session—so supervision loop never assumes "someone will wake me",
#     every round proactively ground-truths: stable logs (see below) / PR/branch / `ps` check process.
set -euo pipefail

MODE="${1:?usage: codex-run.sh new|resume ...}"; shift
EFFORT="high"; CWD=""; SESSION=""; PROMPT=""

if [ "$MODE" = "resume" ]; then SESSION="${1:?resume requires session-id}"; shift; fi
PROMPT="${1:?prompt file path required}"; shift
[ -f "$PROMPT" ] || { echo "prompt file not found: $PROMPT" >&2; exit 1; }

while [ $# -gt 0 ]; do
  case "$1" in
    --cwd) CWD="$2"; shift 2 ;;
    --effort) EFFORT="$2"; shift 2 ;;
    *) echo "unknown argument: $1" >&2; exit 1 ;;
  esac
done

ARGS=(exec --dangerously-bypass-approvals-and-sandbox -c "model_reasoning_effort=\"$EFFORT\"")
[ -n "$CWD" ] && ARGS+=(--cd "$CWD")
if [ "$MODE" = "resume" ]; then ARGS+=(resume "$SESSION"); fi
ARGS+=(-)

# Stable log (findable across session/compaction): caller typically redirects stdout to session-level scratchpad,
# but scratchpad paths contain session-uuid; after rotation the new session's supervision can't find them.
# So this script additionally tees to a project-level stable directory (no session-uuid)—supervision always checks here first.
STABLE_DIR="${CODEX_ORCH_LOG_DIR:-/private/tmp/codex-orchestration}"
mkdir -p "$STABLE_DIR" 2>/dev/null || true
STABLE_LOG="$STABLE_DIR/${MODE}${SESSION:+-$SESSION}-$(date +%Y%m%d-%H%M%S).log"
echo "[codex-run] stable-log: $STABLE_LOG" >&2

# Hard timeout backstop: each Codex turn runs at most CODEX_TURN_TIMEOUT seconds (default 3600=1h),
# force-killed on timeout → process exits → triggers completion callback to wake CEO,
# preventing zombie idle-spinning (tested: one turn idle-spun for 5h).
# Uses OS-level timeout, not session-internal cron (cron is session-only, dies if session sleeps overnight).
TURN_TIMEOUT="${CODEX_TURN_TIMEOUT:-3600}"
run() {
  if command -v timeout >/dev/null 2>&1; then
    timeout -k 30 "$TURN_TIMEOUT" codex "${ARGS[@]}" < "$PROMPT"
  elif command -v gtimeout >/dev/null 2>&1; then
    gtimeout -k 30 "$TURN_TIMEOUT" codex "${ARGS[@]}" < "$PROMPT"
  else
    echo "warn: no timeout/gtimeout, this round has no hard timeout backstop (recommend: brew install coreutils)" >&2
    codex "${ARGS[@]}" < "$PROMPT"
  fi
}

# Note: 【cannot】 use `exec` here (exec can't take a pipe), also 【cannot】 add trailing `&` (see "Callback Contract" above).
# tee gives both the stable log and the caller's redirection a copy; PIPESTATUS[0] passes through codex/timeout's
# real exit code to the harness (callback uses this to determine outcome).
run 2>&1 | tee "$STABLE_LOG"
exit "${PIPESTATUS[0]}"
