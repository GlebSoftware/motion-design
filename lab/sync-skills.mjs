// sync-skills.mjs: keep the repo's copy of the two skills in step with the installed ones.
// The installed skills in ~/.claude/skills are the source of truth (Claude Code loads them from
// there); the library repo keeps a mirror in skills/ so they are versioned and pushed to GitHub.
//
//   node sync-skills.mjs              installed -> library (runs automatically before every push)
//   node sync-skills.mjs --install    library -> installed (set up a new machine; lists what it replaces)
import { cpSync, existsSync, rmSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { parseArgs, LIBRARY_DIR } from './lib/common.mjs';

export const SKILLS = ['motion-design', 'motion-director'];
const INSTALLED = join(homedir(), '.claude', 'skills');
const MIRROR = join(LIBRARY_DIR, 'skills');

const count = (d) => { let n = 0; for (const e of readdirSync(d)) { const p = join(d, e); n += statSync(p).isDirectory() ? count(p) : 1; } return n; };

export function syncSkills({ install = false, quiet = false } = {}) {
  const [from, to] = install ? [MIRROR, INSTALLED] : [INSTALLED, MIRROR];
  mkdirSync(to, { recursive: true });
  for (const s of SKILLS) {
    const src = join(from, s), dst = join(to, s);
    if (!existsSync(src)) { if (!quiet) console.warn(`  skip ${s}: not found in ${from}`); continue; }
    if (existsSync(dst)) rmSync(dst, { recursive: true, force: true });
    cpSync(src, dst, { recursive: true });
    if (!quiet) console.log(`  ${s}: ${count(dst)} files -> ${dst}`);
  }
}

if (process.argv[1] && process.argv[1].endsWith('sync-skills.mjs')) {
  const args = parseArgs();
  syncSkills({ install: !!args.install });
}
