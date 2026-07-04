#!/usr/bin/env node
// orch-pulse.mjs — Fable (CEO) orchestration supervision one-screen pulse (read-only, zero side-effects)
// Usage: node orch-pulse.mjs [--root <repo>] [--module <key>] [--search <text>] [--state <state>] [--tail <n>] [--jobs]
//   --root   repo root (default cwd), needs task CLI installed and repo using task management
//   --module only show tasks under a specific module (milestone grouping)
//   --tail   append last n lines of each open task's progress.md (default 0 = don't append)
//   --jobs   append Codex background job status (reads job state files directly)
// Design goal: CEO runs this single command each loop wake, output controlled to one screen.

import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";

const args = process.argv.slice(2);
const opt = (name, def = null) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
const flag = (name) => args.includes(`--${name}`);

const root = opt("root", process.cwd());
const tailN = parseInt(opt("tail", "0"), 10);

// Adapt this to your task CLI command name (e.g., "ha", "task", etc.)
const TASK_CLI = process.env.TASK_CLI || "ha";

const listArgs = ["task", "list", "--json"];
for (const k of ["module", "search", "state"]) {
  const v = opt(k);
  if (v) listArgs.push(`--${k}`, v);
}

let payload;
try {
  payload = JSON.parse(
    execFileSync(TASK_CLI, listArgs, { cwd: root, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 })
  );
} catch (e) {
  console.error(`[orch-pulse] ${TASK_CLI} task list failed: ${e.message?.slice(0, 200)}`);
  process.exit(1);
}

const tasks = payload.tasks ?? [];
const open = tasks.filter((t) => t.coordinationStatus === "open");
const byStatus = {};
for (const t of tasks) byStatus[t.canonicalStatus] = (byStatus[t.canonicalStatus] ?? 0) + 1;

const rel = (iso) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
};

console.log(`# Orchestration Pulse @ ${root}`);
console.log(`Total tasks ${tasks.length} | Status: ${Object.entries(byStatus).map(([k, v]) => `${k}=${v}`).join(" ")}`);
console.log(`\n## Open Tasks (${open.length})`);
for (const t of open.sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))) {
  console.log(`- ${t.taskId.slice(-6)} [${t.canonicalStatus}] ${t.title} (updated ${rel(t.updatedAt)})`);
  if (tailN > 0 && t.sourcePath) {
    const prog = join(root, dirname(t.sourcePath), "progress.md");
    if (existsSync(prog)) {
      const lines = readFileSync(prog, "utf8").trimEnd().split("\n").slice(-tailN);
      for (const l of lines) console.log(`    │ ${l.slice(0, 160)}`);
    }
  }
}

if (flag("jobs")) {
  // Read job state files directly rather than calling companion status:
  // 1) No PATH dependency on node/companion; 2) Can detect "status=running but process dead" silent crashes (zombie jobs).
  console.log(`\n## Codex Background Jobs`);
  try {
    const { readdirSync } = await import("node:fs");
    const { resolve } = await import("node:path");
    const { homedir } = await import("node:os");
    const stateRoot = join(homedir(), ".claude/plugins/data/codex-inline/state");
    const rootAbs = resolve(root);
    const alive = (pid) => {
      if (!pid) return false;
      try { process.kill(pid, 0); return true; } catch { return false; }
    };
    const jobs = [];
    for (const ws of existsSync(stateRoot) ? readdirSync(stateRoot) : []) {
      const jobsDir = join(stateRoot, ws, "jobs");
      if (!existsSync(jobsDir)) continue;
      for (const f of readdirSync(jobsDir).filter((f) => f.endsWith(".json"))) {
        try {
          const j = JSON.parse(readFileSync(join(jobsDir, f), "utf8"));
          if (resolve(j.workspaceRoot ?? "") === rootAbs) jobs.push(j);
        } catch { /* skip corrupted records */ }
      }
    }
    const ts = (j) => j.updatedAt ?? j.startedAt ?? j.createdAt ?? "";
    jobs.sort((a, b) => ts(b).localeCompare(ts(a)));
    let zombies = 0;
    for (const j of jobs.slice(0, 10)) {
      const zombie = j.status === "running" && !alive(j.pid);
      if (zombie) zombies++;
      const mark = zombie ? " ⚠️ZOMBIE(status=running but process dead, need cancel+redispatch)" : "";
      console.log(`- ${j.id} [${j.status}${j.phase ? `/${j.phase}` : ""}] updated ${ts(j) ? rel(ts(j)) : "?"}${mark}`);
    }
    if (!jobs.length) console.log("(no job records for this repo)");
    if (zombies) console.log(`⚠️ ${zombies} zombie job(s): output not produced, scene is in worktree uncommitted diff; cancel then redispatch using diff as handoff material.`);
  } catch (e) {
    console.log(`(job status read failed: ${e.message?.slice(0, 120)})`);
  }
}
