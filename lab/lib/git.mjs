// git.mjs: keep the library preserved on GitHub (github.com/GlebSoftware/motion-design).
// syncLibrary() stages the given paths (or everything), commits, and pushes. It never force-pushes,
// never rewrites history, and skips quietly when the library is not a git repo or nothing changed.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { LIBRARY_DIR } from './common.mjs';

const git = (...a) => spawnSync('git', ['-C', LIBRARY_DIR, ...a], { encoding: 'utf8' });

export function isRepo() { return existsSync(join(LIBRARY_DIR, '.git')); }

export async function syncLibrary(message, paths = ['-A']) {
  if (!isRepo()) { console.warn('  [git] the library is not a git repo yet; skipped the push'); return false; }
  const { syncSkills } = await import('../sync-skills.mjs');
  syncSkills({ quiet: true });   // mirror the installed skills into skills/ so they are versioned too
  const add = git('add', ...paths);
  if (add.status !== 0) { console.warn(`  [git] add failed: ${add.stderr.trim()}`); return false; }
  const staged = git('diff', '--cached', '--quiet');
  if (staged.status === 0) { console.log('  [git] nothing new to commit'); return true; }
  const body = `${message}\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`;
  const commit = git('commit', '-m', body);
  if (commit.status !== 0) { console.warn(`  [git] commit failed: ${commit.stderr.trim() || commit.stdout.trim()}`); return false; }
  const push = git('push');
  if (push.status !== 0) { console.warn(`  [git] committed locally but push failed (run \`git -C "${LIBRARY_DIR}" push\` later): ${push.stderr.trim()}`); return false; }
  console.log(`  [git] pushed: ${message}`);
  return true;
}
