// status.mjs: is the machine fit for motion work right now? Run it before heavy steps
// (WebGL renders, perf runs, production builds) and whenever things feel slow.
//
//   node status.mjs                   one snapshot with a green/amber/red verdict per job class
//   node status.mjs --json            machine-readable
//   node status.mjs --class heavy     same, and the exit code is the verdict for that class:
//                                     0 green, 1 amber (light jobs one at a time), 2 red (do not start it)
//
// Prints free disk, free RAM, commit headroom (what a build or 3D render draws on before Windows grows the
// pagefile), the pagefile (it grows onto the SSD when commit runs out, which is how the alikhver.com build
// lost about 7 GB of disk), the biggest process groups, headless browsers, dev servers listening on common
// ports, and whether a lab job holds the lock. Floors and amber levels live in lib/guard.mjs.
import { spawnSync } from 'node:child_process';
import { diskFreeGB, ramFreeGB, ramTotalGB, memoryCounters, lockHolder, evaluate, LIMITS, fmtGB } from './lib/guard.mjs';
import { parseArgs } from './lib/common.mjs';

const args = parseArgs();
const cls = args.class;
if (cls !== undefined && cls !== 'light' && cls !== 'heavy') {
  console.log('usage: node status.mjs [--json] [--class light|heavy]');
  process.exit(2);
}
const ps = (cmd) => spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', cmd], { encoding: 'utf8', timeout: 20000, windowsHide: true }).stdout || '';
const win = process.platform === 'win32';

const snap = {
  diskFreeGB: diskFreeGB(), ramFreeGB: ramFreeGB(), ramTotalGB: ramTotalGB(),
  commitFreeGB: null, commitLimitGB: null, pagefile: null,
  groups: [], headless: 0, headlessGB: 0, servers: [], lock: lockHolder(), verdicts: {},
};

if (win) {
  const m = memoryCounters();
  if (m) {
    snap.commitFreeGB = m.commitFreeGB; snap.commitLimitGB = m.commitLimitGB;
    snap.pagefile = { allocatedGB: m.pagefileGB, usedGB: m.pagefileUsedGB };
  }
  try {
    const rows = JSON.parse(ps("Get-Process | Group-Object ProcessName | ForEach-Object { [pscustomobject]@{ n=$_.Name; c=$_.Count; gb=[math]::Round((($_.Group | Measure-Object WorkingSet64 -Sum).Sum)/1GB,2) } } | Sort-Object gb -Descending | Select-Object -First 8 | ConvertTo-Json -Compress") || '[]');
    snap.groups = (Array.isArray(rows) ? rows : [rows]).map((r) => ({ name: r.n, count: r.c, gb: r.gb }));
  } catch {}
  try {
    const h = JSON.parse(ps("$p = Get-CimInstance Win32_Process -Filter \"Name='chrome.exe' OR Name='msedge.exe' OR Name='chrome-headless-shell.exe'\" | Where-Object { $_.CommandLine -match '--headless' }; [pscustomobject]@{ c=@($p).Count; gb=[math]::Round((($p | Measure-Object WorkingSetSize -Sum).Sum)/1GB,2) } | ConvertTo-Json -Compress") || '{}');
    snap.headless = h.c || 0; snap.headlessGB = h.gb || 0;
  } catch {}
  try {
    const net = spawnSync('netstat', ['-ano', '-p', 'TCP'], { encoding: 'utf8' }).stdout || '';
    for (const port of [3000, 3001, 3100, 4173, 5173, 6006, 8080]) {
      const m = net.split('\n').find((l) => new RegExp(`:${port}\\s+\\S+\\s+LISTENING`).test(l));
      if (m) snap.servers.push({ port, pid: Number(m.trim().split(/\s+/).pop()) });
    }
  } catch {}
}

const g = { disk: snap.diskFreeGB, ram: snap.ramFreeGB, commit: snap.commitFreeGB, pagefile: snap.pagefile?.allocatedGB ?? null };
for (const c of ['light', 'heavy']) snap.verdicts[c] = evaluate(c, g);
const exitCode = cls ? { green: 0, amber: 1, red: 2 }[snap.verdicts[cls].verdict] : 0;

if (args.json) { console.log(JSON.stringify(snap, null, 2)); process.exit(exitCode); }

// Row flag: STOP = no job of any class; heavy-no = light jobs only; warn = amber; ok.
const H = LIMITS.heavy, Lt = LIMITS.light, W = LIMITS.warn;
const row = (stop, noHeavy, warn) => (stop ? 'STOP    ' : noHeavy ? 'no heavy' : warn ? 'warn    ' : 'ok      ');
console.log('motion lab status');
console.log(`  ${row(g.disk < Lt.diskGB, g.disk < H.diskGB, g.disk < W.diskGB)}  disk      ${fmtGB(g.disk)} GB free (light floor ${Lt.diskGB}, heavy floor ${H.diskGB}, amber below ${W.diskGB})`);
console.log(`  ${row(g.ram < Lt.ramGB, g.ram < H.ramGB, g.ram < W.ramGB)}  RAM       ${fmtGB(g.ram)} of ${snap.ramTotalGB.toFixed(0)} GB free (light floor ${Lt.ramGB.toFixed(1)}, heavy floor ${H.ramGB.toFixed(1)}, amber below ${W.ramGB})`);
if (g.commit != null) console.log(`  ${row(false, g.commit < H.commitGB, g.commit < W.commitGB)}  commit    ${fmtGB(g.commit)} GB headroom of a ${fmtGB(snap.commitLimitGB)} GB limit (heavy floor ${H.commitGB}, amber below ${W.commitGB})`);
else if (win) console.log('  warn      commit    could not be read (CIM call failed or timed out)');
if (snap.pagefile) console.log(`  ${row(false, g.pagefile > H.pagefileGB, g.pagefile > W.pagefileGB)}  pagefile  ${fmtGB(g.pagefile)} GB allocated, ${fmtGB(snap.pagefile.usedGB)} GB used (heavy ceiling ${H.pagefileGB}, warns above ${H.pagefileWarnGB}, amber above ${W.pagefileGB})${g.pagefile > H.pagefileWarnGB ? '; ballooned: a reboot returns the space' : ''}`);
console.log(`  ${row(false, false, snap.headless > 2)}  headless browsers: ${snap.headless} processes, ${snap.headlessGB} GB`);
console.log(`  ${row(false, false, snap.servers.length > 1)}  dev servers: ${snap.servers.length ? snap.servers.map((s) => `:${s.port} (pid ${s.pid})`).join(', ') : 'none'}`);
console.log(`  ${snap.lock ? 'busy    ' : 'ok      '}  lab lock: ${snap.lock ? `${snap.lock.label}, pid ${snap.lock.pid}, since ${snap.lock.since}` : 'free'}`);
if (snap.groups.length) console.log(`  top memory: ${snap.groups.map((x) => `${x.name} x${x.count} ${x.gb} GB`).join(', ')}`);

console.log('verdict');
for (const c of ['light', 'heavy']) {
  const v = snap.verdicts[c];
  const why = v.errors.length ? v.errors : v.warnings;
  console.log(`  ${c.padEnd(5)}  ${v.verdict.toUpperCase().padEnd(5)}${why.length ? `  ${why.join('; ')}` : ''}`);
}

const advice = [];
if (g.disk < W.diskGB) advice.push('free disk: `node lab/clean.mjs` lists disposable render outputs (deletes only with --yes after Gleb approves); see the disk-cleanup notes for caches');
if (snap.verdicts.heavy.verdict === 'red' && (g.ram < H.ramGB || (g.commit != null && g.commit < H.commitGB))) advice.push('heavy jobs will be refused: ask Gleb which of the top memory users to close (agents never close his apps)');
else if (g.ram < W.ramGB) advice.push('free RAM: stop idle dev servers, close idle Claude sessions and browser tabs before rendering');
if (snap.servers.length > 1) advice.push('more than one dev server is running; keep one');
if (snap.pagefile && g.pagefile > H.pagefileWarnGB) advice.push('the pagefile has grown onto the SSD; a reboot returns that space');
if (snap.lock) advice.push('a lab job holds the lock: the next browser job queues behind it');
for (const a of advice) console.log(`  -> ${a}`);
process.exit(exitCode);
