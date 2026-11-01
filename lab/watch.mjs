// watch.mjs: the 10-minute ping.
//
// Long runs die quietly: a Bash call hangs, RAM or disk runs out, a headless Chrome wedges, and nobody looks
// for hours. This checks every running worker on a timer, logs what it saw, and wakes the agent only when
// something needs a look. While things are healthy it costs nothing: one small node process asleep between
// pings, no tokens.
//
//   node watch.mjs                         one ping now: machine vitals plus every worker, printed and logged
//   node watch.mjs --every 10              ping every 10 min (start it with run_in_background). It exits, which
//                                          wakes the agent that started it, when a worker has been quiet for
//                                          --stall minutes (default 10), the machine runs low, a lab job died
//                                          mid-run, or everything finished. --max 240 caps the run (minutes).
//                                          It watches every Claude session on the machine (they share the RAM);
//                                          --only <text> keeps agents whose transcript path holds it (a wf_ run
//                                          ID or a session ID) when other sessions are busy.
//   node watch.mjs beat <name> "<doing>" [--next "<then>"] [--done]
//                                          a worker reports in (subagents call this at each step)
//
// Workers it sees without being told:
//   Claude subagents  their transcripts in ~/.claude/projects/*/*/subagents/ (last write, last tool call)
//   the lab lock      which lab job holds it, and since when
//   beats             anything that called `watch.mjs beat` or beat()/beater() (render.mjs beats its frames)
// Every ping is appended to <library>/out/pings.log.
import { readdirSync, statSync, openSync, readSync, closeSync, readFileSync, writeFileSync, mkdirSync, appendFileSync, unlinkSync, existsSync } from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { homedir, cpus, tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { snapshot, topConsumers, fmtConsumers, fmtGB, lockHolder, LIMITS } from './lib/guard.mjs';

const LIB = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOG = join(LIB, 'out', 'pings.log');
const BEATS = join(process.env.LOCALAPPDATA || tmpdir(), 'motion-design-lab', 'beats');
const PROJECTS = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'projects');
const MIN = 60_000;
const PAGEFILE_GROWTH_GB = 2;   // the storage incident's signature: Windows growing the pagefile onto the SSD
const DISK_DROP_GB = 3;         // free disk falling this much during one watch

const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const ago = (ms) => (ms < MIN ? `${Math.round(ms / 1000)}s` : ms < 60 * MIN ? `${Math.round(ms / MIN)}m` : `${(ms / 60 / MIN).toFixed(1)}h`);
const clock = (t = Date.now()) => new Date(t).toTimeString().slice(0, 5);
const oneLine = (s, n = 90) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- beats: a worker reports in --------------------------------------------------------------------
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'worker';
export function beat(name, doing, { next = null, done = false, pid = null } = {}) {
  try {
    mkdirSync(BEATS, { recursive: true });
    writeFileSync(join(BEATS, `${slug(name)}.json`), JSON.stringify({ name, doing, next, done, pid, at: Date.now() }));
  } catch { /* a beat never breaks a job */ }
}
// For loops: beats at most every everyMs, always on done. Lab jobs pass their own PID, so a crash shows as DEAD.
export function beater(name, everyMs = 15000) {
  let last = 0;
  return (doing, opts = {}) => {
    if (!opts.done && Date.now() - last < everyMs) return;
    last = Date.now();
    beat(name, doing, { pid: process.pid, ...opts });
  };
}

function readBeats(now) {
  if (!existsSync(BEATS)) return [];
  const out = [];
  for (const f of readdirSync(BEATS)) {
    const p = join(BEATS, f);
    try {
      const b = JSON.parse(readFileSync(p, 'utf8'));
      if (now - b.at > (b.done ? 60 : 24 * 60) * MIN) { unlinkSync(p); continue; }   // done beats show for an hour
      out.push({ ...b, quiet: now - b.at, alive: b.pid ? alive(b.pid) : null });
    } catch { /* half-written; next ping reads it */ }
  }
  return out;
}

// ---- Claude subagents, read from their transcripts ---------------------------------------------------
function agentFiles(cutoff) {
  const files = [];
  const walk = (dir, depth) => {
    let ents; try { ents = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      const p = join(dir, e.name);
      if (e.isDirectory() && depth > 0) walk(p, depth - 1);
      else if (e.isFile() && /^agent-.*\.jsonl$/.test(e.name)) {
        try { const m = statSync(p).mtimeMs; if (m >= cutoff) files.push({ path: p, mtime: m }); } catch { /* gone */ }
      }
    }
  };
  let projects; try { projects = readdirSync(PROJECTS); } catch { return files; }
  for (const proj of projects) {
    let sessions; try { sessions = readdirSync(join(PROJECTS, proj), { withFileTypes: true }); } catch { continue; }
    for (const s of sessions) if (s.isDirectory()) walk(join(PROJECTS, proj, s.name, 'subagents'), 2);   // subagents/ and subagents/workflows/wf_*/
  }
  return files;
}

function tailRecords(path, bytes) {
  const size = statSync(path).size, len = Math.min(size, bytes), buf = Buffer.alloc(len);
  const fd = openSync(path, 'r');
  try { readSync(fd, buf, 0, len, size - len); } finally { closeSync(fd); }
  const lines = buf.toString('utf8').split('\n');
  if (len < size) lines.shift();   // the first line is cut
  const recs = [];
  for (const l of lines) if (l.trim()) try { recs.push(JSON.parse(l)); } catch { /* partial write */ }
  return recs;
}

const toolUses = (r) => (Array.isArray(r?.message?.content) ? r.message.content.filter((c) => c.type === 'tool_use') : []);
const describe = (t) => `${t.name}: ${oneLine(t.input?.command || t.input?.description || t.input?.file_path || t.input?.pattern || t.input?.prompt || '', 80)}`;

function agentState(file, now) {
  let recs = tailRecords(file.path, 256 * 1024);
  if (!recs.some((r) => r.type === 'assistant')) recs = tailRecords(file.path, 4 * 1024 * 1024);
  const turns = recs.filter((r) => r.type === 'assistant' || r.type === 'user');
  const last = turns.at(-1);
  const lastA = turns.findLast((r) => r.type === 'assistant');
  const tool = lastA ? toolUses(lastA).at(-1) : null;
  let state = 'thinking', doing = tool ? `after ${describe(tool)}` : '';
  if (lastA && !tool && lastA.message?.stop_reason === 'end_turn') { state = 'done'; doing = ''; }
  else if (tool?.name === 'StructuredOutput' && last?.type === 'user') { state = 'done'; doing = ''; }   // a workflow agent returned
  else if (tool && last === lastA) { state = 'in-tool'; doing = describe(tool); }
  let meta = {};
  try { meta = JSON.parse(readFileSync(file.path.replace(/\.jsonl$/, '.meta.json'), 'utf8')); } catch { /* older agents have none */ }
  const parent = basename(dirname(file.path));
  return {
    kind: 'agent', id: basename(file.path, '.jsonl').replace(/^agent-/, ''),
    name: meta.description || basename(file.path, '.jsonl'),
    group: parent.startsWith('wf_') ? parent.slice(0, 11) : basename(dirname(dirname(file.path))).slice(0, 8),
    state, doing, quiet: now - file.mtime, toolSince: tool && lastA?.timestamp ? Date.parse(lastA.timestamp) : null, tool: tool?.name,
  };
}

// ---- the machine ---------------------------------------------------------------------------------------
async function cpuPercent(ms = 500) {
  const t = () => cpus().reduce((a, c) => { a.idle += c.times.idle; a.total += Object.values(c.times).reduce((x, y) => x + y, 0); return a; }, { idle: 0, total: 0 });
  const a = t(); await sleep(ms); const b = t();
  return Math.round(100 * (1 - (b.idle - a.idle) / Math.max(1, b.total - a.total)));
}

function judgeMachine(s, baselinePagefile, baselineDisk) {
  const red = [], amber = [], H = LIMITS.heavy, W = LIMITS.warn;
  if (s.disk < LIMITS.light.diskGB) red.push(`disk ${fmtGB(s.disk)} GB free (floor ${LIMITS.light.diskGB})`);
  else if (baselineDisk != null && baselineDisk - s.disk >= DISK_DROP_GB) red.push(`disk fell ${fmtGB(baselineDisk - s.disk)} GB since the first ping (${fmtGB(s.disk)} GB free): something is writing fast`);
  else if (s.disk < W.diskGB) amber.push(`disk ${fmtGB(s.disk)} GB`);
  if (s.ram < LIMITS.light.ramGB) red.push(`RAM ${fmtGB(s.ram)} GB free (floor ${LIMITS.light.ramGB.toFixed(1)})`);
  else if (s.ram < W.ramGB) amber.push(`RAM ${fmtGB(s.ram)} GB`);
  if (s.commit != null) {
    if (s.commit < H.commitGB) red.push(`commit headroom ${fmtGB(s.commit)} GB (floor ${H.commitGB}; Windows grows the pagefile next)`);
    else if (s.commit < W.commitGB) amber.push(`commit ${fmtGB(s.commit)} GB`);
    if (s.pagefile > H.pagefileGB) red.push(`pagefile ${fmtGB(s.pagefile)} GB (ceiling ${H.pagefileGB}; reboot returns it)`);
    else if (baselinePagefile != null && s.pagefile - baselinePagefile >= PAGEFILE_GROWTH_GB) red.push(`pagefile grew ${fmtGB(s.pagefile - baselinePagefile)} GB since the first ping (RAM is spilling onto the SSD)`);
    else if (s.pagefile > W.pagefileGB) amber.push(`pagefile ${fmtGB(s.pagefile)} GB`);
  }
  return { red, amber };
}

// Long-running processes worth killing when something hangs: lab and dev-server node, ffmpeg, headless browsers.
function suspectProcesses(minAgeMin) {
  if (process.platform !== 'win32') return [];
  const cmd = "Get-CimInstance Win32_Process -Filter \"Name='node.exe' or Name='ffmpeg.exe' or Name='chrome.exe' or Name='msedge.exe' or Name='chrome-headless-shell.exe'\" | " +
    "Where-Object { $_.CommandLine -notmatch '--type=' } | " +
    "Select-Object ProcessId,Name,@{n='age';e={[int]((Get-Date)-$_.CreationDate).TotalMinutes}},@{n='gb';e={[math]::Round($_.WorkingSetSize/1GB,2)}},CommandLine | ConvertTo-Json -Compress";
  const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', cmd], { encoding: 'utf8', timeout: 20000, windowsHide: true });
  try {
    const rows = JSON.parse(r.stdout || '[]');
    return (Array.isArray(rows) ? rows : [rows])
      .filter((p) => p.ProcessId !== process.pid && p.age >= minAgeMin)
      .filter((p) => !/mcp|npx-cli|[\\/]_npx[\\/]/i.test(p.CommandLine || ''))   // MCP servers live all session
      .filter((p) => (p.Name === 'node.exe' ? /motion-design|[\\/]lab[\\/]|next|vite|playwright|remotion/i.test(p.CommandLine || '') : p.Name === 'ffmpeg.exe' || /--headless/.test(p.CommandLine || '')))
      .map((p) => `${p.Name.replace('.exe', '')} ${p.ProcessId}, ${p.age}m, ${p.gb} GB: ${oneLine(p.CommandLine, 100)}`);
  } catch { return []; }
}

// ---- one ping ------------------------------------------------------------------------------------------
async function ping(ctx) {
  const now = Date.now();
  const s = snapshot({ heavy: true });
  const cpu = await cpuPercent();
  if (ctx.baselinePagefile == null && s.pagefile != null) ctx.baselinePagefile = s.pagefile;
  if (ctx.baselineDisk == null) ctx.baselineDisk = s.disk;
  const m = judgeMachine(s, ctx.baselinePagefile, ctx.baselineDisk);
  // In --every mode a problem that was already there at the first ping is logged, not re-alarmed every ping
  // (the agent saw it when it started the watcher); a new or worsening one wakes it.
  const key = (r) => r.split(' ')[0];
  if (ctx.every && ctx.n === 1) ctx.baseRed = new Set(m.red.map(key));
  const known = m.red.filter((r) => ctx.baseRed?.has(key(r)));
  const fresh = m.red.filter((r) => !ctx.baseRed?.has(key(r)));
  const stallMs = ctx.stall * MIN;

  const beats = readBeats(now);
  const lock = lockHolder();
  const agents = agentFiles(ctx.cutoff ?? now - ctx.since * MIN)
    .filter((f) => !ctx.only || f.path.toLowerCase().includes(ctx.only.toLowerCase()))
    .map((f) => agentState(f, now));
  const beatMoving = beats.some((b) => !b.done && b.quiet < stallMs);

  const alarms = [], lines = [];
  for (const a of agents.filter((x) => x.state !== 'done').sort((x, y) => y.quiet - x.quiet)) {
    const where = a.state === 'in-tool' ? `in ${a.doing}${a.toolSince ? ` (since ${clock(a.toolSince)})` : ''}` : a.state === 'thinking' ? `thinking${a.doing ? `, ${a.doing}` : ''}` : a.state;
    let flag = 'ok';
    if (a.quiet >= stallMs) flag = a.state === 'in-tool' && /^(Bash|PowerShell)$/.test(a.tool) && beatMoving ? 'waiting' : 'STALLED';
    const line = `${flag.padEnd(8)} ${a.name} [${a.group}]  last write ${ago(a.quiet)} ago, ${where}`;
    lines.push(line);
    if (flag === 'STALLED') alarms.push(line);
  }
  const done = agents.filter((x) => x.state === 'done');
  if (done.length) lines.push(`done     ${done.length} agent(s): ${oneLine(done.map((a) => a.name).join(', '), 140)}`);
  for (const b of beats) {
    let flag = b.done ? 'done' : 'ok';
    if (!b.done && b.pid && !b.alive) flag = 'DEAD';
    else if (!b.done && b.quiet >= stallMs && (b.pid ? b.alive : true)) flag = b.pid ? 'STALLED' : 'quiet';
    const line = `${flag.padEnd(8)} ${b.name}  beat ${ago(b.quiet)} ago: ${oneLine(b.doing, 70)}${b.next ? `; next: ${oneLine(b.next, 50)}` : ''}`;
    lines.push(line);
    if (flag === 'DEAD' || flag === 'STALLED') alarms.push(line);
  }
  if (lock) lines.push(`lock     ${lock.label || 'lab job'} (PID ${lock.pid})${lock.at || lock.since ? `, held ${ago(now - Date.parse(lock.at || lock.since))}` : ''}`);
  for (const r of fresh) alarms.push(`LOW      ${r}`);
  for (const r of known) lines.push(`low      ${r} (already low at the first ping)`);

  const active = agents.length - done.length + beats.filter((b) => !b.done && (b.pid ? b.alive : b.quiet < stallMs)).length + (lock ? 1 : 0);
  const pf = s.pagefile != null ? `pagefile ${fmtGB(s.pagefile)} GB${ctx.baselinePagefile != null ? ` (${s.pagefile >= ctx.baselinePagefile ? '+' : ''}${fmtGB(s.pagefile - ctx.baselinePagefile)})` : ''}` : 'pagefile ?';
  const top = alarms.length || ctx.n === 1 ? topConsumers(5, { by: 'commit' }) : [];   // commit is what grows the pagefile
  const vitals = `disk ${fmtGB(s.disk)} GB, RAM ${fmtGB(s.ram)}/${fmtGB(s.ramTotal)} GB, commit ${fmtGB(s.commit)} GB, ${pf}, CPU ${cpu}%`;
  const verdict = alarms.length ? 'NEEDS A LOOK' : m.amber.length ? `ok (amber: ${m.amber.join(', ')})` : 'ok';
  const head = `== ${new Date(now).toISOString().slice(0, 10)} ${clock(now)}  ping ${ctx.n}  ${verdict}`;
  const block = [head, `   ${vitals}${top.length ? `\n   top commit: ${fmtConsumers(top)}` : ''}`, ...(lines.length ? lines : ['(no running workers seen)']).map((l) => `   ${l}`)].join('\n');

  try {
    mkdirSync(dirname(LOG), { recursive: true });
    if (existsSync(LOG) && statSync(LOG).size > 1024 * 1024) writeFileSync(LOG, readFileSync(LOG, 'utf8').slice(-512 * 1024));   // keep it small
    appendFileSync(LOG, block + '\n');
  } catch { /* the ping still prints */ }
  return { block, lines, alarms, active, vitals, top };
}

function report(r, ctx) {
  const procs = suspectProcesses(ctx.stall);
  return [
    `[watch] NEEDS A LOOK at ${clock()} (ping ${ctx.n}${ctx.every ? `, every ${ctx.every} min` : ''})`,
    ...r.alarms.map((a) => `  ${a}`),
    `  machine  ${r.vitals}`,
    r.top.length ? `  commit   ${fmtConsumers(r.top)}  (memory each app has reserved; RAM shows less)` : null,
    ...procs.map((p) => `  process  ${p}`),
    '  board',
    ...(r.lines.length ? r.lines : ['(no running workers seen)']).map((l) => `    ${l}`),
    '  next     1) read the stalled worker\'s last output and the process list: a hung tool call is usually one PID here',
    '           2) LOW: node lab/status.mjs names what to close; node lab/clean.mjs lists scratch to delete (with Gleb\'s OK)',
    '           3) kill or restart only the stuck piece (Stop-Process -Id <PID>, TaskStop, or re-run that agent), then',
    `           4) restart the watcher: node lab/watch.mjs --every ${ctx.every || 10}   (log: ${LOG})`,
  ].filter(Boolean).join('\n');
}

// ---- CLI ----------------------------------------------------------------------------------------------
async function main() {
  const argv = process.argv.slice(2);
  const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
  if (argv[0] === 'beat') {
    const [name, doing = ''] = argv.slice(1).filter((a, i, all) => !a.startsWith('--') && !(i > 0 && all[i - 1] === '--next'));
    if (!name) { console.error('usage: node watch.mjs beat <name> "<doing>" [--next "<then>"] [--done]'); process.exit(1); }
    beat(name, doing, { next: opt('next', null), done: argv.includes('--done') });
    return;
  }
  const ctx = { n: 0, every: Number(opt('every', 0)), stall: Number(opt('stall', 10)), since: Number(opt('since', 30)), max: Number(opt('max', 240)), only: opt('only', null), baselinePagefile: null };
  if (!ctx.every) {
    ctx.n = 1;
    const r = await ping(ctx);
    console.log(r.alarms.length ? report(r, ctx) : r.block);
    process.exit(r.alarms.length ? 2 : 0);
  }
  const start = Date.now();
  ctx.cutoff = start - ctx.since * MIN;   // agents active up to --since minutes before the watcher started, and every one after
  let idle = 0;
  for (;;) {
    ctx.n++;
    const r = await ping(ctx);
    console.log(r.block);
    if (r.alarms.length) { console.log(report(r, ctx)); process.exit(2); }
    idle = r.active ? 0 : idle + 1;
    if (idle >= 2) { console.log(`[watch] nothing running for two pings: everything finished. Stopped at ${clock()}.`); process.exit(0); }
    if (Date.now() - start + ctx.every * MIN > ctx.max * MIN) { console.log(`[watch] reached --max ${ctx.max} min at ${clock()}; restart it if work is still running.`); process.exit(0); }
    await sleep(ctx.every * MIN);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
