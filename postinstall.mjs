#!/usr/bin/env node
// postinstall.mjs — copies SKILL.md into ~/.claude/skills/ for auto-discovery
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const skillName = "fable-ceo-orchestration";
const targetDir = path.join(os.homedir(), ".claude", "skills", skillName);

// Only run on explicit install, not during npx dry-run or CI
if (process.env.npm_config_global === "true" || process.env.FABLE_SKIP_POSTINSTALL === "1") {
  process.exit(0);
}

try {
  fs.mkdirSync(targetDir, { recursive: true });

  // Copy SKILL.md
  fs.copyFileSync(path.join(root, "SKILL.md"), path.join(targetDir, "SKILL.md"));

  // Copy references/
  const refsDir = path.join(root, "references");
  const targetRefs = path.join(targetDir, "references");
  fs.mkdirSync(targetRefs, { recursive: true });
  for (const f of fs.readdirSync(refsDir)) {
    fs.copyFileSync(path.join(refsDir, f), path.join(targetRefs, f));
  }

  // Copy scripts/
  const scriptsDir = path.join(root, "scripts");
  const targetScripts = path.join(targetDir, "scripts");
  fs.mkdirSync(targetScripts, { recursive: true });
  for (const f of fs.readdirSync(scriptsDir)) {
    const src = path.join(scriptsDir, f);
    const dst = path.join(targetScripts, f);
    fs.copyFileSync(src, dst);
    // Preserve executable bit
    const stat = fs.statSync(src);
    if (stat.mode & 0o111) fs.chmodSync(dst, stat.mode);
  }

  console.log(`✅ fable-ceo-orchestration skill installed to ${targetDir}`);
  console.log(`   Claude Code will auto-discover it via SKILL.md frontmatter.`);
} catch (err) {
  // Non-fatal: skill still usable from node_modules, just not auto-discovered
  console.warn(`⚠️  Could not copy skill to ${targetDir}: ${err.message}`);
  console.warn(`   You can manually copy the skill directory to ~/.claude/skills/`);
}
