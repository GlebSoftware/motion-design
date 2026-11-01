// guard.mjs: keep motion work from taking the machine down.
//
// The alikhver.com build ran this 16 GB / small-SSD laptop out of disk: RAM filled up (dev server +
// ~20 Claude processes + Edge + parallel builds + headless Chrome), Windows grew the pagefile from 9 to
// 17 GB onto the SSD, and free space fell to 2.3 GB. So every lab job:
//   1. runs a preflight for its class and refuses below the floor (naming the biggest memory users),
//   2. takes a machine-wide lock, so only ONE lab browser or heavy command runs at a time (others queue),
//   3. releases the lock on exit, even on errors or Ctrl+C.
//
// Job classes (the skills and director-prompt.md section 9 use the same split):
//   heavy  WebGL/three.js renders, stills or audits (--gpu); renders with --blur, --scale 2 or over 30 s of
//          1080p; variants; perf.mjs; WebKit runs; next build and dev servers (through heavy.mjs)
//   light  2D stills, sheets and audits; 2D streamed renders of 30 s or less; encoding; lint; status
//
// | Signal          | light needs | heavy needs              | amber (warn) |
// |-----------------|-------------|--------------------------|--------------|
// | free disk       | >= 8 GB     | >= 12 GB                 | < 20 GB      |
// | free RAM        | >= 1.0 GB   | >= 2.0 GB                | < 4 GB       |
// | commit headroom | not checked | >= 5 GB                  | < 8 GB       |
// | pagefile        | not checked | <= 14 GB (warns over 12) | > 10 GB      |
//
// Commit headroom and the pagefile cost one PowerShell CIM call (about 1 s), so only heavy checks make it.
// Gleb can lower the heavy floors with MOTION_MIN_DISK_GB and MOTION_MIN_RAM_GB, or pass --force; agents
// never do either. Every refusal and every --force is appended to <library>/out/guard.log (one JSON line
// each) so the floors can be recalibrated from real days.
import { statfsSync, existsSync, readFileSync, writeFileSync, unlinkSync, mkdirSync, appendFileSync } from 'node:fs';
import { freemem, totalmem, tmpdir } from 'node:os';
import { join, parse, resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const envNum = (k, d) => (process.env[k] !== undefined && process.env[k] !== '' && Number.isFinite(Number(process.env[k])) ? Number(process.env[k]) : d);

export const LIMITS = {
  light: { diskGB: 8, ramGB: 1.0 },
  heavy: {
    diskGB: envNum('MOTION_MIN_DISK_GB', 12),
    ramGB: envNum('MOTION_MIN_RAM_GB', 2.0),
    commitGB: 5,          // a build or 3D render adds 3 to 5 GB of commit charge
    pagefileGB: 14,       // above this, stop and reboot
    pagefileWarnGB: 12,   // above this, no new heavy job without Gleb; reboot after the session
  },
  warn: { diskGB: 20, ramGB: 4, commitGB: 8, pagefileGB: 10 },
  frames: { maxKeepGB: 2, minFreeAfterGB: 12 },   // render --frames: frames kept on disk
  lockWaitSec: envNum('MOTION_LOCK_WAIT', 600),     // how long to queue behind another lab job
};

const GB = 1024 ** 3;
export const fmtGB = (n) => (n == null || !Number.isFinite(n) ? '?' : n.toFixed(1));
const win = process.platform === 'win32';
const ps = (cmd, timeout = 20000) => {
  const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', cmd], { encoding: 'utf8', timeout, windowsHide: true });
  return r.status === 0 ? (r.stdout || '').trim() : '';
};

export function diskFreeGB(path = process.cwd()) {
  try {
    const root = parse(path).root || path;
    const s = statfsSync(root);
    return (s.bavail * s.bsize) / GB;
  } catch { return Infinity; }
}

export const ramFreeGB = () => freemem() / GB;
export const ramTotalGB = () => totalmem() / GB;

// Commit headroom (Win32_OperatingSystem.FreeVirtualMemory: commit limit minus commit charge) and the
// pagefile size, in one CIM call with a 20 s timeout. null when it fails or off Windows.
// pagefileGB is what pagefile.sys takes on disk: AllocatedBaseSize under-reads it (2026-11-01: CIM said
// 14.3 GB while the file was 22.4 GB), and Node cannot stat the file (EPERM), so PowerShell reads its length.
export function memoryCounters({ timeout = 20000 } = {}) {
  if (!win) return null;
  try {
    const out = ps('$o = Get-CimInstance Win32_OperatingSystem -Property FreeVirtualMemory,TotalVirtualMemorySize; ' +
      '$p = @(Get-CimInstance Win32_PageFileUsage -Property Name,AllocatedBaseSize,CurrentUsage); ' +
      '$f = ($p | ForEach-Object { try { ([System.IO.FileInfo]::new($_.Name)).Length } catch { 0 } } | Measure-Object -Sum).Sum; ' +
      '[pscustomobject]@{ fv=[double]$o.FreeVirtualMemory; tv=[double]$o.TotalVirtualMemorySize; pf=[double]$f; ' +
      'pa=[double]($p | Measure-Object AllocatedBaseSize -Sum).Sum; pu=[double]($p | Measure-Object CurrentUsage -Sum).Sum } | ConvertTo-Json -Compress', timeout);
    if (!out) return null;
    const j = JSON.parse(out);
    const allocatedGB = j.pa / 1024, onDiskGB = (j.pf || 0) / GB;
    return { commitFreeGB: j.fv / 1024 ** 2, commitLimitGB: j.tv / 1024 ** 2, pagefileGB: Math.max(allocatedGB, onDiskGB), pagefileAllocatedGB: allocatedGB, pagefileUsedGB: j.pu / 1024 };
  } catch { return null; }
}

// The biggest memory users by process name (working set), minus Windows itself: the refusal message names
// them so Gleb can decide what to close.
const SYSTEM = new Set(['svchost', 'system', 'idle', 'registry', 'memory compression', 'msmpeng', 'csrss', 'lsass', 'smss',
  'wininit', 'services', 'dwm', 'fontdrvhost', 'wmiprvse', 'searchindexer', 'secure system', 'lsaiso']);
// by: 'ram' ranks by working set (what is in RAM now); 'commit' ranks by private bytes, which is what fills
// the commit limit and grows the pagefile (a VM like vmmem can commit 4 GB while showing 0.4 GB in RAM).
export function topConsumers(n = 3, { by = 'ram' } = {}) {
  if (!win) return [];
  try {
    const field = by === 'commit' ? 'PrivateMemorySize64' : 'WorkingSet64';
    const out = ps(`Get-Process | Group-Object ProcessName | ForEach-Object { [pscustomobject]@{ n=$_.Name; c=$_.Count; gb=[math]::Round((($_.Group | Measure-Object ${field} -Sum).Sum)/1GB,2) } } | Sort-Object gb -Descending | Select-Object -First 20 | ConvertTo-Json -Compress`);
    const rows = JSON.parse(out || '[]');
    return (Array.isArray(rows) ? rows : [rows]).filter((r) => !SYSTEM.has(String(r.n).toLowerCase())).slice(0, n).map((r) => ({ name: r.n, count: r.c, gb: r.gb }));
  } catch { return []; }
}
export const fmtConsumers = (rows) => rows.map((r) => `${r.name} x${r.count} ${r.gb} GB`).join(', ');

// Disk and RAM come from Node (instant); commit and pagefile only when asked (heavy checks and status).
export function snapshot({ heavy = false } = {}) {
  const s = { disk: diskFreeGB(), ram: ramFreeGB(), ramTotal: ramTotalGB(), commit: null, commitLimit: null, pagefile: null, pagefileUsed: null };
  if (heavy) {
    const m = memoryCounters();
    if (m) Object.assign(s, { commit: m.commitFreeGB, commitLimit: m.commitLimitGB, pagefile: m.pagefileGB, pagefileUsed: m.pagefileUsedGB });
  }
  return s;
}

// Judge a snapshot for one job class. needGB: disk the job writes; keepGB: frames it leaves on disk.
// verdict: red = refuse, amber = run but warn (one job at a time), green = clear.
export function evaluate(cls, s, { needGB = 0, keepGB = 0 } = {}) {
  const heavy = cls === 'heavy';
  const L = heavy ? LIMITS.heavy : LIMITS.light, W = LIMITS.warn;
  const errors = [], warnings = [];
  const after = s.disk - needGB;
  const writes = needGB >= 0.5 ? `, this job writes about ${fmtGB(needGB)} GB` : '';
  if (after < L.diskGB) errors.push(`disk: ${fmtGB(s.disk)} GB free${writes} (${cls} floor ${L.diskGB} GB; the pagefile grows into this space when RAM runs out)`);
  else if (after < W.diskGB) warnings.push(`disk: ${fmtGB(s.disk)} GB free${writes} (amber below ${W.diskGB} GB)`);
  if (s.ram < L.ramGB) errors.push(`RAM: ${fmtGB(s.ram)} GB free (${cls} floor ${L.ramGB.toFixed(1)} GB)`);
  else if (s.ram < W.ramGB) warnings.push(`RAM: ${fmtGB(s.ram)} GB free (amber below ${W.ramGB} GB)`);
  if (heavy) {
    if (s.commit == null) warnings.push('commit headroom and pagefile could not be read (the CIM call failed or timed out); checked disk and RAM only');
    else {
      if (s.commit < L.commitGB) errors.push(`commit headroom: ${fmtGB(s.commit)} GB (heavy floor ${L.commitGB} GB; a build or 3D render adds 3 to 5 GB)`);
      else if (s.commit < W.commitGB) warnings.push(`commit headroom: ${fmtGB(s.commit)} GB (amber below ${W.commitGB} GB)`);
      if (s.pagefile > L.pagefileGB) errors.push(`pagefile: ${fmtGB(s.pagefile)} GB allocated (heavy ceiling ${L.pagefileGB} GB); a reboot returns the space`);
      else if (s.pagefile > L.pagefileWarnGB) warnings.push(`pagefile: ${fmtGB(s.pagefile)} GB allocated (over ${L.pagefileWarnGB} GB): reboot after this session`);
      else if (s.pagefile > W.pagefileGB) warnings.push(`pagefile: ${fmtGB(s.pagefile)} GB allocated (amber above ${W.pagefileGB} GB)`);
    }
  }
  if (keepGB > 0) {
    const F = LIMITS.frames;
    if (keepGB > F.maxKeepGB) errors.push(`frames: this job keeps about ${fmtGB(keepGB)} GB on disk (cap ${F.maxKeepGB} GB); stream an MP4, or keep a shorter --from/--to range as --jpeg`);
    if (s.disk - keepGB < F.minFreeAfterGB) errors.push(`frames: keeping ${fmtGB(keepGB)} GB would leave ${fmtGB(s.disk - keepGB)} GB free (needs ${F.minFreeAfterGB} GB left)`);
  }
  return { cls, verdict: errors.length ? 'red' : warnings.length ? 'amber' : 'green', errors, warnings };
}

// ---- the log: every refusal and every --force -------------------------------------------------
export const GUARD_LOG = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'out', 'guard.log');
export function guardLog(entry) {
  try {
    mkdirSync(dirname(GUARD_LOG), { recursive: true });
    appendFileSync(GUARD_LOG, JSON.stringify({ at: new Date().toISOString(), pid: process.pid, cwd: process.cwd(), ...entry }) + '\n');
  } catch { /* logging never blocks a job */ }
}

const round = (s) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 100) / 100 : v]));

export function defaultLabel() {
  const script = basename(process.argv[1] || 'lab');
  const first = process.argv.slice(2).find((a) => !a.startsWith('--'));
  return first ? `${script} ${basename(first)}` : script;
}

// Reasons this process went past with --force (render.mjs writes them into render.json as FORCED).
export const forcedPast = [];
const isMemoryError = (e) => /^(RAM|commit|pagefile)/.test(e);

// Preflight: returns { ok, cls, verdict, warnings[], errors[], forced[], top[], snap }.
// cls ('light' | 'heavy'; `class` is accepted too), needGB = disk this job writes, keepGB = frames it keeps.
export function preflight({ cls, class: klass, needGB = 0, keepGB = 0, label = defaultLabel(), force = false } = {}) {
  const c = (cls || klass) === 'heavy' ? 'heavy' : 'light';
  const snap = snapshot({ heavy: c === 'heavy' });
  const r = evaluate(c, snap, { needGB, keepGB });
  const out = { ok: r.errors.length === 0, cls: c, verdict: r.verdict, warnings: [...r.warnings], errors: [...r.errors], forced: [], top: [], snap, disk: snap.disk, ram: snap.ram };
  if (force) {
    out.forced = [...r.errors];
    forcedPast.push(...r.errors);
    out.warnings.push(...r.errors.map((e) => `FORCED past: ${e}`));
    out.errors = []; out.ok = true;
    guardLog({ event: 'FORCED', cls: c, label, overridden: r.errors, snap: round(snap) });
  } else if (!out.ok) {
    if (r.errors.some(isMemoryError)) out.top = topConsumers(3, { by: r.errors.some((e) => /^(commit|pagefile)/.test(e)) ? 'commit' : 'ram' });
    guardLog({ event: 'REFUSED', cls: c, label, reasons: r.errors, top: out.top, snap: round(snap) });
  }
  return out;
}

export function assertPreflight(opts = {}) {
  const r = preflight(opts);
  for (const w of r.warnings) console.warn(`  [guard] ${w}`);
  if (!r.ok) {
    console.error(`  [guard] refused ${r.cls} job "${opts.label || defaultLabel()}":`);
    for (const e of r.errors) console.error(`  [guard]   ${e}`);
    if (r.top.length) console.error(`  [guard] biggest memory users: ${fmtConsumers(r.top)}`);
    if (r.errors.some((e) => e.startsWith('disk'))) console.error('  [guard] disk: `node lab/clean.mjs` lists disposable render output (it deletes only with --yes, after Gleb approves the list)');
    if (r.errors.some(isMemoryError)) console.error(`  [guard] ask Gleb what to close (agents never close his apps), then recheck with \`node lab/status.mjs --class ${r.cls}\`.`);
    else if (r.errors.every((e) => e.startsWith('frames'))) console.error('  [guard] change the job: stream an MP4, or keep a shorter --from/--to range with --jpeg.');
    console.error(`  [guard] logged to ${GUARD_LOG}. --force exists for Gleb alone.`);
    process.exit(3);
  }
  return r;
}

// ---- one lab job at a time, machine-wide -------------------------------------------------------
// Pinned (os.tmpdir() differs between shells and sandboxes) so every agent and shell sees one lock.
const LOCK_DIR = process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'motion-design-lab') : join(tmpdir(), 'motion-design-lab');
const LOCK = join(LOCK_DIR, 'heavy.lock');
export const LOCK_PATH = LOCK;
// heavy.mjs sets this for its command, so lab tools it starts run under its lock (otherwise they would wait
// for heavy.mjs to finish, which waits for them).
export const LOCK_ENV = 'MOTION_LAB_LOCK';

function alive(pid) {
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}

export function lockHolder() {
  if (!existsSync(LOCK)) return null;
  try {
    const info = JSON.parse(readFileSync(LOCK, 'utf8'));
    return alive(info.pid) ? info : null;   // a dead PID is a stale lock: free
  } catch { return null; }
}

let held = false;
// Returns release(); release.waited is true when another job held the lock first (callers re-run the
// preflight then, since the machine changed while they queued). signals: false leaves Ctrl+C handling
// to the caller (heavy.mjs waits for its command to stop before releasing).
export async function acquireLock(label = defaultLabel(), { signals = true } = {}) {
  const inherited = Number(process.env[LOCK_ENV] || 0);
  if (inherited) {
    const h = lockHolder();
    if (h && h.pid === inherited) { const noop = () => {}; noop.waited = false; noop.inherited = true; return noop; }
  }
  mkdirSync(LOCK_DIR, { recursive: true });
  const start = Date.now();
  let told = false;
  for (;;) {
    const holder = lockHolder();
    if (!holder) {
      try {
        writeFileSync(LOCK, JSON.stringify({ pid: process.pid, label, cwd: process.cwd(), since: new Date().toISOString() }), { flag: existsSync(LOCK) ? 'w' : 'wx' });
        const check = JSON.parse(readFileSync(LOCK, 'utf8'));
        if (check.pid === process.pid) { held = true; break; }
      } catch { /* raced; loop */ }
    } else {
      if (!told) { console.warn(`  [guard] another lab job is running (${holder.label}, pid ${holder.pid}, since ${holder.since}); queueing so only one runs at a time`); told = true; }
      if ((Date.now() - start) / 1000 > LIMITS.lockWaitSec) {
        console.error(`  [guard] still locked after ${LIMITS.lockWaitSec}s; giving up. If no lab job is running, delete ${LOCK}`);
        process.exit(4);
      }
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  const release = () => { if (held) { try { const i = JSON.parse(readFileSync(LOCK, 'utf8')); if (i.pid === process.pid) unlinkSync(LOCK); } catch {} held = false; } };
  release.waited = told;
  process.on('exit', release);
  if (signals) for (const sig of ['SIGINT', 'SIGTERM', 'SIGBREAK']) process.on(sig, () => { release(); process.exit(130); });
  return release;
}

// Disk estimate for a render job (GB). Streaming to ffmpeg writes only the encoded file.
// PNG assumes about 2.9 MB per 1080p frame until measured per template (measured on this machine).
export function estimateRenderGB({ width, height, frames, blur = 1, stream = true, format = 'png' }) {
  const perFrameMB = format === 'png' ? (width * height * 4) / 1e6 * 0.35 : (width * height * 3) / 1e6 * 0.06;
  if (stream) return Math.max(0.05, (frames / 30) * 0.004);             // ~4 MB per 30 frames of H.264 at CRF 18
  return (frames * blur * perFrameMB) / 1024 + (frames / 30) * 0.004;
}
