#!/usr/bin/env node
// Checks the skills repo. No dependencies; Node 20 or later.
//
//   node scripts/check.mjs                 frontmatter, manifests, evals
//   ROOR_BIN=roor node scripts/check.mjs   also runs every `roor …` line
//                                          in the skills and evals through
//                                          the real CLI, signed out
//
// The CLI reads all flags before it asks for a sign-in, so a command line
// that is right ends with exit 3 ("sign in") and a wrong flag or a missing
// argument ends with exit 2. Nothing reaches a roor server.

import { readFileSync, readdirSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const fail = (where, what) => errors.push(`${where}: ${what}`);
const json = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

// ── skills ────────────────────────────────────────────────────────────
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const skills = readdirSync(join(root, "skills")).filter((d) =>
  statSync(join(root, "skills", d)).isDirectory(),
);
const texts = {};
for (const dir of skills) {
  const path = `skills/${dir}/SKILL.md`;
  if (!existsSync(join(root, path))) {
    fail(path, "missing");
    continue;
  }
  const text = readFileSync(join(root, path), "utf8");
  texts[path] = text;
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!m) {
    fail(path, "no frontmatter");
    continue;
  }
  const fm = m[1];
  const name = /^name:\s*(.+)$/m.exec(fm)?.[1]?.trim();
  if (name !== dir) fail(path, `name "${name}" must equal the folder "${dir}"`);
  if (!name || !NAME.test(name) || name.length > 64)
    fail(path, "name must be lowercase words joined by single hyphens, at most 64 characters");
  const desc = /^description:\s*\|\n((?:  .*\n?|\n)+)/m.exec(fm + "\n")?.[1] ?? /^description:\s*(.+)$/m.exec(fm)?.[1] ?? "";
  const d = desc.replace(/^ {2}/gm, "").trim();
  if (!d) fail(path, "description missing");
  if (d.length > 1024) fail(path, `description is ${d.length} characters; keep it to 1,024`);
  // A word shaped like a skill name must be one (output folders such as
  // ./roor-ad or ./roor-photoshoot are written with ./ and skipped).
  for (const other of text.matchAll(/(?<![./\w-])roor-(?:product|dub|social)-[a-z0-9-]+/g))
    if (!skills.includes(other[0])) fail(path, `names a skill that does not exist: ${other[0]}`);
}

// ── manifests ─────────────────────────────────────────────────────────
const claude = json(".claude-plugin/plugin.json");
const market = json(".claude-plugin/marketplace.json");
const codex = json(".codex-plugin/plugin.json");
const cursor = json(".cursor-plugin/plugin.json");
const codexMarket = json(".agents/plugins/marketplace.json");
for (const [p, m] of [["claude", claude], ["codex", codex], ["cursor", cursor]]) {
  if (m.name !== "roor") fail(`${p} manifest`, `name is "${m.name}", not "roor"`);
  if (m.version !== claude.version) fail(`${p} manifest`, `version ${m.version} differs from ${claude.version}`);
}
if (!market.plugins?.some((p) => p.name === claude.name && p.source === "./"))
  fail(".claude-plugin/marketplace.json", "must list the plugin by its plugin.json name with source ./");
if (!codexMarket.plugins?.some((p) => p.name === codex.name))
  fail(".agents/plugins/marketplace.json", "must list the plugin");
for (const p of [claude.icon, codex.interface?.composerIcon, codex.interface?.logo, cursor.logo, codex.skills, cursor.skills])
  if (p && !existsSync(join(root, p))) fail("manifests", `path does not exist: ${p}`);
const short = codex.interface?.shortDescription ?? "";
if (short.length > 30) fail(".codex-plugin/plugin.json", "interface.shortDescription is over 30 characters");
if ((codex.interface?.displayName ?? "").length > 30) fail(".codex-plugin/plugin.json", "interface.displayName is over 30 characters");
for (const dp of codex.interface?.defaultPrompt ?? []) if (dp.length > 128) fail(".codex-plugin/plugin.json", `defaultPrompt over 128 characters: ${dp}`);
if ((codex.interface?.defaultPrompt ?? []).length > 3) fail(".codex-plugin/plugin.json", "at most three default prompts");

// ── evals ─────────────────────────────────────────────────────────────
for (const dir of skills) {
  const path = `evals/${dir}.md`;
  if (!existsSync(join(root, path))) {
    fail(path, "missing: every skill has five eval prompts");
    continue;
  }
  const text = readFileSync(join(root, path), "utf8");
  texts[path] = text;
  const n = [...text.matchAll(/^## \d+\./gm)].length;
  if (n !== 5) fail(path, `has ${n} prompts, not 5`);
}

// ── model sheet fields named in the text ─────────────────────────────
const FIELDS = json("scripts/model-sheet-fields.json");
for (const [path, text] of Object.entries(texts))
  for (const m of text.matchAll(/`((?:options|audio|custom_size|seconds)(?:\.[a-z_]+)+)/g)) {
    const parts = m[1].split(".");
    const parent = parts.slice(0, -1).join(".");
    if (!FIELDS[parent]?.includes(parts.at(-1)))
      fail(path, `names a model field roor does not have: ${m[1]} (scripts/model-sheet-fields.json)`);
  }

// ── every `roor …` line, through the real CLI ─────────────────────────
function commandLines(text) {
  const out = [];
  for (const block of text.matchAll(/```bash\n([\s\S]*?)```/g)) {
    const joined = block[1].replace(/\\\n\s*/g, " ");
    for (let line of joined.split("\n")) {
      line = line.replace(/\s+#\s.*$/, "").trim();
      if (!line.startsWith("roor ")) continue;
      out.push(line);
    }
  }
  return out;
}

// `roor …` written inline in prose: often a fragment, so only a flag the
// CLI does not have, or flags that cannot go together, fail.
function inlineCommands(text) {
  const prose = text.replace(/```[\s\S]*?```/g, "");
  return [...prose.matchAll(/`(roor [^`]+)`/g)].map((m) => m[1]);
}

function tokens(line) {
  const out = [];
  let cur = "";
  let q = null;
  let has = false;
  for (const ch of line) {
    if (q) {
      if (ch === q) q = null;
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      q = ch;
      has = true;
    } else if (/\s/.test(ch)) {
      if (cur || has) out.push(cur);
      cur = "";
      has = false;
    } else cur += ch;
  }
  if (cur || has) out.push(cur);
  return out;
}

const bin = process.env.ROOR_BIN;
let ran = 0;
if (bin) {
  const work = mkdtempSync(join(tmpdir(), "roor-skills-check-"));
  const config = mkdtempSync(join(tmpdir(), "roor-skills-config-"));
  const jobs = Object.entries(texts).flatMap(([path, text]) => [
    ...commandLines(text).map((line) => ({ path, line, inline: false })),
    ...inlineCommands(text).map((line) => ({ path, line, inline: true })),
  ]);
  {
    for (const { path, line, inline } of jobs) {
      if (/\|\||&&|\s\|\s/.test(line)) continue; // shell plumbing, not one command
      // Placeholders first (they may hold spaces), then optional brackets.
      const plain = line.replace(/<[^>]+>/g, "cmxexample0001").replace(/\[([^\]"]*)\]/g, "$1");
      const args = tokens(plain).slice(1);
      if (args[0] === "login" || args[0] === "logout" || args[0] === "--version") continue;
      // Files a command reads must exist; make empty ones.
      for (const t of args) {
        const v = t.includes("=") && t.startsWith("--") ? t.split("=")[1] : t;
        if (/^(\.{1,2}\/|~\/)/.test(v) && /\.[A-Za-z0-9]{2,5}$/.test(v) && !v.startsWith("~")) {
          mkdirSync(join(work, dirname(v)), { recursive: true });
          writeFileSync(join(work, v), "x");
        }
      }
      const r = spawnSync(bin, args, {
        cwd: work,
        env: { ...process.env, ROOR_CONFIG_DIR: config, ROOR_MCP_URL: "https://127.0.0.1:9/mcp" },
        encoding: "utf8",
        timeout: 15000,
      });
      ran++;
      const why = (r.stderr || r.stdout).trim().split("\n")[0];
      if (inline) {
        if (r.status === 2 && /Unknown option|not both/.test(why)) fail(path, `\`${line}\` -> ${why}`);
        continue;
      }
      if (r.status !== 3)
        fail(path, `\`${line}\` -> exit ${r.status}: ${(r.stderr || r.stdout).trim().split("\n")[0]}`);
    }
  }
}

if (errors.length) {
  for (const e of errors) console.error(`✗ ${e}`);
  console.error(`\n${errors.length} problem(s).`);
  process.exit(1);
}
console.log(`✓ ${skills.length} skills, manifests and evals${bin ? `; ${ran} roor command lines accepted by the CLI` : ""}.`);
