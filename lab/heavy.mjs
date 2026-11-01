// heavy.mjs: run one heavy command (a production build, a dev server, a long WebGL job) under the guard.
//
//   node heavy.mjs [--label "alikhver next build"] -- <command ...>
//   node heavy.mjs --label build -- npx next build
//
// 1. Preflight for the heavy class: disk >= 12 GB, RAM >= 2 GB free, commit headroom >= 5 GB, pagefile
//    <= 14 GB. A refusal names the biggest memory users, is logged to out/guard.log, and exits 3.
// 2. Takes the machine-wide lab lock, so the command never overlaps a lab browser or another heavy job
//    (it queues). Lab tools the command starts inherit the lock, so they never wait on their own parent.
// 3. Runs the command with inherited stdio; Ctrl+C reaches the command, and heavy.mjs waits for it to stop
//    (a second Ctrl+C kills the command's process tree).
// 4. Releases the lock and prints the duration with disk, RAM and commit headroom before and after.
// Exit code: the command's own; 3 when the guard refuses; 4 when the lock wait times out.
import { spawn, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { assertPreflight, acquireLock, snapshot, fmtGB, LOCK_ENV } from './lib/guard.mjs';

const USAGE = 'usage: node heavy.mjs [--label name] -- <command ...>';

// Windows needs cmd.exe for npm, npx and other .cmd shims. Each argument is quoted for the program's own
// parser, then cmd.exe's metacharacters get a caret (twice when the target is a .cmd/.bat shim, because
// the shim runs through cmd.exe again). This is the cross-spawn recipe.
const META = /([()\][%!^"`<>&|;, *?])/g;
function isBatch(cmd0) {
  if (/\.(cmd|bat)$/i.test(cmd0)) return true;
  if (/[\\/]/.test(cmd0) || /\.\w+$/.test(cmd0)) return false;
  const exts = (process.env.PATHEXT || '.COM;.EXE;.BAT;.CMD').split(';').filter(Boolean);
  const here = process.env.NoDefaultCurrentDirectoryInExePath ? [] : [process.cwd()];
  for (const dir of [...here, ...(process.env.PATH || '').split(';').filter(Boolean)]) {
    for (const ext of exts) if (existsSync(join(dir, cmd0 + ext))) return /\.(cmd|bat)$/i.test(ext);
  }
  return false;
}
function winCommandLine(cmd) {
  const twice = isBatch(cmd[0]);
  const arg = (a) => {
    let q = `"${String(a).replace(/(\\*)"/g, '$1$1\\"').replace(/(\\*)$/, '$1$1')}"`.replace(META, '^$1');
    if (twice) q = q.replace(META, '^$1');
    return q;
  };
  return [cmd[0].replace(META, '^$1'), ...cmd.slice(1).map(arg)].join(' ');
}

// Runs cmd (an argv array) with inherited stdio and resolves with its exit code. Exported for tests.
export function runCommand(cmd, { env = process.env } = {}) {
  return new Promise((resolveRun) => {
    const win = process.platform === 'win32';
    const child = win
      ? spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `"${winCommandLine(cmd)}"`], { windowsVerbatimArguments: true, stdio: 'inherit', env })
      : spawn(cmd[0], cmd.slice(1), { stdio: 'inherit', env });
    let stops = 0;
    const onSignal = () => {
      stops++;
      if (stops === 1) { console.warn('\n  [heavy] waiting for the command to stop (Ctrl+C again kills it)'); return; }
      if (win) spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
      else child.kill('SIGKILL');
    };
    const sigs = ['SIGINT', 'SIGTERM', 'SIGBREAK'];
    for (const s of sigs) process.on(s, onSignal);
    const done = (code) => { for (const s of sigs) process.off(s, onSignal); resolveRun(code); };
    child.on('error', (e) => { console.error(`  [heavy] could not start the command: ${e.message}`); done(127); });
    child.on('close', (code, signal) => done(code ?? (signal ? 130 : 1)));
  });
}

const fmtDur = (s) => (s < 60 ? `${s.toFixed(1)} s` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`);
const delta = (a, b) => { if (!Number.isFinite(a) || !Number.isFinite(b)) return ''; const d = Math.round((b - a) * 10) / 10; return ` (${d >= 0 ? '+' : ''}${d.toFixed(1)})`; };

async function main() {
  const argv = process.argv.slice(2);
  const sep = argv.indexOf('--');
  const own = sep === -1 ? argv : argv.slice(0, sep);
  const cmd = sep === -1 ? [] : argv.slice(sep + 1);
  if (!cmd.length) { console.log(USAGE); process.exit(1); }
  let label = cmd.join(' ').slice(0, 60);
  for (let i = 0; i < own.length; i++) {
    if (own[i] === '--label' && own[i + 1]) label = own[++i];
    else if (own[i].startsWith('--label=')) label = own[i].slice(8);
  }
  const force = own.includes('--force');

  const pre = assertPreflight({ cls: 'heavy', label, force });
  const release = await acquireLock(`heavy: ${label}`, { signals: false });
  const before = release.waited ? assertPreflight({ cls: 'heavy', label, force }).snap : pre.snap;

  console.log(`heavy: ${label}`);
  console.log(`  before: disk ${fmtGB(before.disk)} GB free, RAM ${fmtGB(before.ram)} GB free, commit headroom ${fmtGB(before.commit)} GB`);
  const t0 = Date.now();
  const code = await runCommand(cmd, { env: { ...process.env, [LOCK_ENV]: String(process.pid) } });
  const secs = (Date.now() - t0) / 1000;
  release();

  const after = snapshot({ heavy: true });
  console.log(`  [heavy] ${label}: exit ${code} after ${fmtDur(secs)}`);
  console.log(`  [heavy] disk ${fmtGB(before.disk)} -> ${fmtGB(after.disk)} GB free${delta(before.disk, after.disk)}; RAM ${fmtGB(before.ram)} -> ${fmtGB(after.ram)} GB free${delta(before.ram, after.ram)}; commit headroom ${fmtGB(before.commit)} -> ${fmtGB(after.commit)} GB${delta(before.commit, after.commit)}`);
  process.exit(code);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
