// perf.mjs: frame timing for pieces and live pages, judged against an empty rAF control loop (budgets from prompts/always-web.md).
//
//   node perf.mjs <piece.html | http(s) url> [--sweep | --scroll | --idle 5] [--device desk1536|desk1920|phone390]
//                 [--throttle 4] [--json out.json]
//   options: --secs N      sweep length (default: one pass of the piece's timeline)
//            --swipes N    swipes down, then the same number back up (default 7)
//            --swipe px    311 on desktop (a trackpad swipe), 750 on phone390 (a flick)
//            --after s     wait after the last input before the idle count (default 6: ambient stops within 5 s)
//            --settle s    wait after load before measuring (default 2 for pages, 0.5 for a sweep)
//            --control-ms  control loop length (default 3000)   --size WxH  viewport override   --query k=v   --no-gpu
//
// Modes. --sweep opens the piece in lab mode (?render=1) and calls renderAt(t) from requestAnimationFrame in real
// time, t stepping at the piece's fps, so every frame of the timeline gets drawn live. --scroll opens the page live
// and scrolls it in 311 px wheel swipes (CDP synthesizeScrollGesture, 0.5 s each, 1 s apart; touch drags on
// phone390) while a probe loop records every frame. --idle N counts the page's own rAF frames over N seconds once
// the ambient window has passed. Modes combine (--scroll --idle 5). With no mode: --sweep for a local file that
// defines renderAt or seek, --scroll otherwise.
//
// Why a control loop: on this machine an empty rAF loop ran an 18 ms median under load, so a fixed 17.5 ms rule
// fails frames the browser dropped on its own. The control runs first on a blank page with the same device and
// throttle, and the frame rule reads p99 <= max(17.5 ms, control p99 + 1 ms). Main-thread milliseconds (JS inside
// rAF callbacks) say whether the effect itself is slow. Injected before any page script: a rAF wrapper (page frames
// and their cost) and PerformanceObservers (paint, LCP, layout shifts, long tasks, long animation frames).
//
// Verdict rows follow $LIB/prompts/always-web.md "Budgets per device". Phone intervals are judged (p75 <= 33.4 ms,
// the 30 fps floor) only when the throttled control is clean; otherwise they are reported. Heavy job: one at a time
// under the lab lock. Exit 1 on any FAIL.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { parseArgs, parseSize, launchBrowser, toUrl, waitReady } from './lib/common.mjs';

const args = parseArgs();
const target = args._[0];
if (!target) { console.log('usage: node perf.mjs <piece.html | url> [--sweep | --scroll | --idle 5] [--device desk1536|desk1920|phone390] [--throttle 4] [--json out.json]'); process.exit(1); }
const isUrl = /^https?:\/\//.test(target);

const DEVICES = {
  desk1536: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25, note: "Gleb's Surface Pro 9 (Iris Xe)" },
  desk1920: { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, note: '1080p desktop' },
  phone390: {
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, note: 'mid-range phone, touch',
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36',
  },
};
const deviceName = String(args.device || 'desk1536');
const device = DEVICES[deviceName];
if (!device) { console.error(`  unknown --device ${deviceName}; use ${Object.keys(DEVICES).join(', ')}`); process.exit(1); }
const viewport = parseSize(args.size) || device.viewport;
const phone = !!device.isMobile;
const throttle = Number(args.throttle || 1);
const controlMs = Number(args['control-ms'] || 3000);

// modes
const src = isUrl ? '' : readFileSync(resolve(target), 'utf8');
let sweep = !!args.sweep, scroll = !!args.scroll;
let idle = args.idle === undefined ? 0 : args.idle === true ? 5 : Number(args.idle);
if (!sweep && !scroll && !idle) {
  if (!isUrl && /window\.(renderAt|seek)\s*=/.test(src)) sweep = true; else scroll = true;
}
const modes = [sweep && 'sweep', scroll && 'scroll', idle && `idle ${idle}`].filter(Boolean);

// ---- small stats ----
const q = (p, a) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))]; };
const stats = (a) => ({ n: a.length, median: q(0.5, a), p75: q(0.75, a), p95: q(0.95, a), p99: q(0.99, a), max: a.length ? Math.max(...a) : NaN });
const f = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : 'n/a');
const round = (o) => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)));

// ---- injected before any page script ----
function instrument() {
  const P = (window.__perf = { fcp: null, lcp: [], cls: 0, shifts: [], long: [], loaf: [], frames: [], cpu: [] });
  const raf = window.requestAnimationFrame.bind(window);
  window.__perfRaf = raf;   // the harness's own loops use the original and stay out of the page's count
  let last = -1;
  window.requestAnimationFrame = function (cb) {
    return raf((ts) => {
      const s = performance.now();
      try { cb(ts); } finally {
        const d = performance.now() - s;
        if (ts !== last) { last = ts; P.frames.push(ts); P.cpu.push(d); } else P.cpu[P.cpu.length - 1] += d;
      }
    });
  };
  const describe = (el) => {
    if (!el) return '?';
    const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/)[0] : '';
    const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${cls}${text ? ` "${text}"` : ''}`;
  };
  const obs = (type, fn) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true }); } catch {} };
  obs('paint', (e) => { if (e.name === 'first-contentful-paint') P.fcp = e.startTime; });
  obs('largest-contentful-paint', (e) => P.lcp.push({ t: e.startTime, size: e.size, el: describe(e.element) }));
  obs('layout-shift', (e) => { if (!e.hadRecentInput) { P.cls += e.value; P.shifts.push({ t: e.startTime, v: e.value }); } });
  obs('longtask', (e) => P.long.push({ t: e.startTime, d: e.duration }));
  obs('long-animation-frame', (e) => P.loaf.push({
    t: e.startTime, d: e.duration, block: e.blockingDuration,
    top: [...(e.scripts || [])].sort((a, b) => b.duration - a.duration).slice(0, 2)
      .map((x) => `${Math.round(x.duration)} ms ${x.invokerType}:${String(x.invoker).slice(0, 40)} ${String(x.sourceURL).split('/').pop()}`).join(' ; '),
  }));
}

// an empty rAF loop: the scheduler's own jitter on this machine, right now
const controlLoop = (ms) => new Promise((res) => {
  const raf = window.__perfRaf || window.requestAnimationFrame.bind(window);
  const iv = []; let prev = null; const s = performance.now();
  const step = (n) => { if (prev !== null) iv.push(n - prev); prev = n; if (n - s < ms) raf(step); else res(iv.slice(2)); };
  raf(step);
});

const result = {
  tool: 'perf', target: isUrl ? target : resolve(target), modes, date: new Date().toISOString(),
  device: { name: deviceName, ...viewport, dpr: device.deviceScaleFactor, touch: phone, note: device.note }, throttle,
  browser: null, gpu: null, control: null, sweep: null, scroll: null, idle: null, vitals: null, errors: [], rows: [], verdict: null,
};

const browser = await launchBrowser({ gpu: !args['no-gpu'], cls: 'heavy', label: `perf ${isUrl ? target : basename(target)}` });
try {
  result.browser = browser.version();
  const context = await browser.newContext({
    viewport, deviceScaleFactor: device.deviceScaleFactor, isMobile: !!device.isMobile, hasTouch: !!device.hasTouch,
    ...(device.userAgent ? { userAgent: device.userAgent } : {}),
  });
  await context.addInitScript(instrument);
  const setThrottle = async (page) => {
    if (throttle <= 1) return null;
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
    return cdp;
  };

  // ---- 1. control, always first: a blank page, same device, same throttle ----
  {
    const page = await context.newPage();
    await page.goto('data:text/html,<!doctype html><title>control</title><body style="margin:0;background:#000">');
    result.gpu = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
      const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
      const name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl ? 'webgl (renderer hidden)' : 'no WebGL';
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      return name;
    });
    await setThrottle(page);
    const iv = await page.evaluate(controlLoop, controlMs);
    const s = stats(iv);
    result.control = { ...s, over2x: iv.filter((v) => v > 2 * s.median).length, ms: controlMs };
    await page.close();
  }
  const ctl = result.control;

  const open = async (mode) => {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('response', (r) => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });
    const extra = Object.fromEntries(new URLSearchParams(args.query || ''));
    const params = mode === 'lab' ? { render: 1, t: 0, ...extra } : { ...(isUrl ? {} : { hud: 0 }), ...extra };
    await page.goto(toUrl(target, params), { waitUntil: 'load', timeout: 120000 });
    await waitReady(page, 30000);
    return { page, errors };
  };
  const vitalsOf = async (page) => page.evaluate(() => {
    const P = window.__perf;
    const marks = performance.getEntriesByType('mark').filter((m) => /first-frame/i.test(m.name));
    return { fcp: P.fcp, lcp: P.lcp.at(-1) || null, cls: P.cls, shifts: P.shifts.length, long: P.long, loaf: P.loaf.filter((l) => l.block > 50),
      firstFrame: marks.length ? marks[0].startTime : P.frames.length ? P.frames[0] : null, firstFrameFrom: marks.length ? `mark ${marks[0].name}` : P.frames.length ? 'first page rAF frame' : null };
  });

  // ---- 2. sweep: renderAt over the timeline, live, at the piece's fps ----
  if (sweep) {
    const { page, errors } = await open('lab');
    const has = await page.evaluate(() => ({ draw: typeof window.renderAt === 'function' || typeof window.seek === 'function', anims: document.getAnimations().length, motion: window.MOTION || null }));
    if (!has.draw && !has.anims) throw new Error('nothing to sweep: no window.renderAt / window.seek and no document animations (use --scroll or --idle for a live page)');
    const fps = Number(has.motion?.fps || 30), duration = Number(has.motion?.duration || 6);
    const secs = Number(args.secs || duration);
    await page.waitForTimeout(Number(args.settle ?? 0.5) * 1000);
    await setThrottle(page);
    const t0 = await page.evaluate(() => performance.now());
    const run = await page.evaluate(({ secs, fps, duration }) => new Promise((res) => {
      const raf = window.__perfRaf || window.requestAnimationFrame.bind(window);
      const draw = typeof window.renderAt === 'function' ? window.renderAt : typeof window.seek === 'function' ? window.seek : null;
      const anims = !(window.MOTION && window.MOTION.skipDocumentAnimations);
      const now = [], cpu = [], ts = []; let start = null, async = 0;
      const step = (n) => {
        if (start === null) start = n;
        const el = (n - start) / 1000;
        const t = (Math.floor(el * fps) / fps) % duration;
        const s = performance.now();
        const r = draw ? draw(t) : null;
        if (anims) for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; }
        cpu.push(performance.now() - s); now.push(n); ts.push(t);
        if (r && typeof r.then === 'function') async++;
        if (el < secs) raf(step); else res({ now, cpu, ts, async });
      };
      raf(step);
    }), { secs, fps, duration });
    const iv = run.now.slice(1).map((n, k) => n - run.now[k]);
    const at = run.ts.slice(0, -1);   // a long interval belongs to the frame drawn just before it
    const steady = iv.slice(10);
    result.sweep = {
      secs, fps, duration, frames: run.now.length, interval: stats(iv.slice(2)), main: stats(run.cpu.slice(2)), async: run.async,
      over2x: steady.filter((v) => v > 2 * ctl.median).length, steadyFrames: steady.length,
      slow: iv.map((v, k) => ({ v, t: at[k] })).filter((x) => x.v > 33.4).map((x) => ({ t: x.t, ms: x.v })),
    };
    const v = await vitalsOf(page);
    result.sweep.longTasks = v.long.filter((l) => l.t >= t0);
    result.sweep.loaf = v.loaf.filter((l) => l.t >= t0);
    result.errors.push(...errors);
    await page.close();
  }

  // ---- 3. scroll and idle: the live page ----
  if (scroll || idle) {
    const { page, errors } = await open('live');
    await page.waitForTimeout(Number(args.settle ?? 2) * 1000);
    const cdp = (await setThrottle(page)) || await context.newCDPSession(page);
    if (scroll) {
      const swipe = Number(args.swipe || (phone ? 750 : 311));
      const swipes = Number(args.swipes || 7);
      const room = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const t0 = await page.evaluate(() => {
        const raf = window.__perfRaf || window.requestAnimationFrame.bind(window);
        const P = (window.__probe = { now: [], y: [], on: true });
        const step = (n) => { P.now.push(n); P.y.push(window.scrollY); if (P.on) raf(step); };
        raf(step);
        return performance.now();
      });
      const frames0 = await page.evaluate(() => window.__perf.frames.length);
      const landings = [];
      const one = async (dir) => {
        const start = Date.now();
        if (phone) {
          // a finger drag: synthesized touch gestures do not scroll headless Chrome, raw touch events do
          const x = Math.round(viewport.width / 2), y0 = dir > 0 ? Math.round(viewport.height * 0.94) : Math.round(viewport.height * 0.04);
          const dist = Math.min(swipe, viewport.height * 0.9), n = 14;
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
          for (let k = 1; k <= n; k++) {
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: Math.round(y0 - dir * (dist * k) / n) }] });
            await page.waitForTimeout(16);
          }
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        } else {
          await cdp.send('Input.synthesizeScrollGesture', { x: Math.round(viewport.width / 2), y: Math.round(viewport.height / 2), yDistance: -dir * swipe, speed: swipe * 2, gestureSourceType: 'mouse', preventFling: true });
        }
        const left = 1000 - (Date.now() - start);
        if (left > 0) await page.waitForTimeout(left);
        landings.push({ dir: dir > 0 ? 'down' : 'up', y: await page.evaluate(() => Math.round(window.scrollY)) });
      };
      for (let k = 0; k < swipes; k++) await one(1);
      for (let k = 0; k < swipes; k++) await one(-1);
      await page.waitForTimeout(500);
      const probe = await page.evaluate(() => { window.__probe.on = false; return window.__probe; });
      const page2 = await page.evaluate((n0) => ({ cpu: window.__perf.cpu.slice(n0), frames: window.__perf.frames.length - n0 }), frames0);
      const iv = probe.now.slice(1).map((n, k) => n - probe.now[k]);
      const steady = iv.slice(10);
      const v = await vitalsOf(page);
      result.scroll = {
        swipe, swipes, input: phone ? 'touch drag' : 'wheel (synthesizeScrollGesture)', room, landings,
        frames: probe.now.length, interval: stats(iv.slice(2)), over2x: steady.filter((x) => x > 2 * ctl.median).length, steadyFrames: steady.length,
        pageFrames: page2.frames, main: stats(page2.cpu),
        slow: iv.map((x, k) => ({ v: x, y: probe.y[k] })).filter((x) => x.v > 33.4).map((x) => ({ scrollY: Math.round(x.y), ms: x.v })),
        longTasks: v.long.filter((l) => l.t >= t0), loaf: v.loaf.filter((l) => l.t >= t0),
      };
    }
    if (idle) {
      const after = Number(args.after ?? 6);
      await page.waitForTimeout(after * 1000);
      const n0 = await page.evaluate(() => window.__perf.frames.length);
      await page.waitForTimeout(idle * 1000);
      const n1 = await page.evaluate((n) => ({ frames: window.__perf.frames.length - n, cpu: window.__perf.cpu.slice(n) }), n0);
      result.idle = { after, secs: idle, frames: n1.frames, main: stats(n1.cpu) };
    }
    result.vitals = await vitalsOf(page);
    result.errors.push(...errors);
    await page.close();
  }
  await context.close();
} finally {
  await browser.close();
}

// ---- verdicts ----
const rows = result.rows;
const row = (id, verdict, msg) => rows.push({ id, verdict, msg });
const ctl = result.control;
const frameLimit = Math.max(17.5, ctl.p99 + 1);
const controlClean = ctl.p99 <= 20;   // the throttled empty loop still holds 60 Hz within jitter
const ctlRate = ctl.n ? ctl.over2x / ctl.n : 0;
const judgeFrames = (name, m, extra = '') => {
  if (phone) {
    const text = `${name}: p75 ${f(m.interval.p75)} ms (30 fps floor: 33.4 ms), p99 ${f(m.interval.p99)} ms${extra}`;
    if (!controlClean) row(`${name} frames`, 'info', `${text}; reported only: the ${throttle}x control loop is not clean (p99 ${f(ctl.p99)} ms)`);
    else row(`${name} frames`, m.interval.p75 <= 33.4 ? 'PASS' : 'FAIL', text);
    return;
  }
  row(`${name} frames`, m.interval.p99 <= frameLimit ? 'PASS' : 'FAIL', `${name}: interval p99 ${f(m.interval.p99)} ms; limit max(17.5, control p99 ${f(ctl.p99)} + 1) = ${f(frameLimit)} ms${extra}`);
  const allowed = Math.ceil(ctlRate * m.steadyFrames);
  row(`${name} drops`, m.over2x <= allowed ? 'PASS' : m.over2x <= allowed + 2 ? 'WARN' : 'FAIL',
    `${name}: ${m.over2x} of ${m.steadyFrames} steady frames over 2x the control median (${f(2 * ctl.median)} ms); the control itself dropped ${ctl.over2x} of ${ctl.n}, so ${allowed} pass`);
};
const judgeMain = (name, main, what) => {
  if (!main.n) return;
  const p95Limit = throttle >= 4 ? 8 : 4;
  const v = main.p95 > p95Limit ? 'FAIL' : main.median > 2 ? 'WARN' : 'PASS';
  row(`${name} main`, v, `${name}: ${what} median ${f(main.median, 2)} ms (budget 2), p95 ${f(main.p95, 2)} ms (budget ${p95Limit}${throttle >= 4 ? ` at ${throttle}x` : ''}), max ${f(main.max, 1)} ms`);
};
const judgeLong = (name, m) => {
  const n = m.longTasks.length;
  const top = m.loaf.slice(0, 2).map((l) => `${f(l.d, 0)} ms (${l.top || 'no script attribution'})`).join('; ');
  row(`${name} long tasks`, n ? 'FAIL' : 'PASS', `${name}: ${n} long task(s) over 50 ms${n ? `, max ${f(Math.max(...m.longTasks.map((l) => l.d)), 0)} ms` : ''}${top ? `; long frames: ${top}` : ''}`);
};

if (result.sweep) {
  const s = result.sweep;
  judgeFrames('sweep', s);
  judgeMain('sweep', s.main, `renderAt${s.async ? ' (async: sync part only)' : ''}`);
  judgeLong('sweep', s);
}
if (result.scroll) {
  const s = result.scroll;
  if (s.room < s.swipe) row('scroll room', 'WARN', `the page scrolls ${s.room} px, less than one ${s.swipe} px swipe: little was exercised`);
  judgeFrames('scroll', s, `; page drew ${s.pageFrames} rAF frames`);
  judgeMain('scroll', s.main, 'page rAF callbacks');
  judgeLong('scroll', s);
}
if (result.idle) {
  const n = result.idle.frames;
  row('idle', n === 0 ? 'PASS' : n <= 2 ? 'WARN' : 'FAIL', `idle: ${n} page frame(s) in ${result.idle.secs} s, counted ${result.idle.after} s after the last input (budget 0)`);
}
if (result.vitals && (result.scroll || result.idle)) {
  const v = result.vitals;
  if (v.lcp) row('LCP', v.lcp.t <= 1800 ? 'PASS' : v.lcp.t <= 2500 ? 'WARN' : 'FAIL', `LCP ${f(v.lcp.t, 0)} ms: ${v.lcp.el} (budget 1800 ms)`);
  else row('LCP', 'WARN', 'no LCP entry (nothing painted large enough, or the browser reported none)');
  row('CLS', v.cls === 0 ? 'PASS' : v.cls <= 0.01 ? 'WARN' : 'FAIL', `CLS ${f(v.cls, 4)} over the visit (${v.shifts} shift(s); 0 from the effect, page-wide 0.05 at most)`);
  if (v.firstFrame !== null && v.fcp !== null) {
    const d = v.firstFrame - v.fcp;
    row('first frame', d <= 600 ? 'PASS' : d <= 1000 ? 'WARN' : 'FAIL', `first effect frame ${d < 0 ? `${f(-d, 0)} ms before` : `${f(d, 0)} ms after`} FCP (${v.firstFrameFrom}; budget 600 ms after, warn to 1000)`);
  }
}
if (result.errors.length) row('errors', 'WARN', `${result.errors.length} console/page error(s): ${result.errors.slice(0, 3).join(' | ')}`);
result.verdict = rows.some((r) => r.verdict === 'FAIL') ? 'FAIL' : rows.some((r) => r.verdict === 'WARN') ? 'WARN' : 'PASS';

// ---- report ----
const iv = (s) => `median ${f(s.median)}  p95 ${f(s.p95)}  p99 ${f(s.p99)}  max ${f(s.max)} ms`;
console.log(`perf  ${isUrl ? target : basename(target)}  ${modes.join(' + ')}  ${deviceName} (${viewport.width}x${viewport.height} @${device.deviceScaleFactor}${phone ? ', touch' : ''})${throttle > 1 ? `  CPU ${throttle}x` : ''}`);
console.log(`  browser ${result.browser} headless; GPU: ${result.gpu}`);
console.log(`  control   empty rAF loop, ${ctl.n} frames   ${iv(ctl)}   over 2x median: ${ctl.over2x}`);
if (result.sweep) {
  const s = result.sweep;
  console.log(`  sweep     ${s.secs} s of the ${s.duration} s timeline at ${s.fps} fps, ${s.frames} frames   ${iv(s.interval)}`);
  console.log(`            renderAt main thread   median ${f(s.main.median, 2)}  p95 ${f(s.main.p95, 2)}  max ${f(s.main.max, 2)} ms`);
  if (s.slow.length) console.log(`            frames over 33.4 ms: ${s.slow.slice(0, 12).map((x) => `t ${x.t.toFixed(3)} s (${f(x.ms, 0)} ms)`).join(', ')}${s.slow.length > 12 ? ` and ${s.slow.length - 12} more` : ''}`);
}
if (result.scroll) {
  const s = result.scroll;
  console.log(`  scroll    ${s.swipes} x ${s.swipe} px down and back up (${s.input}), ${s.frames} frames   ${iv(s.interval)}`);
  console.log(`            landings (scrollY): ${s.landings.map((l) => l.y).join(', ')}   page rAF frames ${s.pageFrames}, main thread median ${f(s.main.median, 2)} p95 ${f(s.main.p95, 2)} ms`);
  if (s.slow.length) console.log(`            frames over 33.4 ms: ${s.slow.slice(0, 12).map((x) => `scrollY ${x.scrollY} (${f(x.ms, 0)} ms)`).join(', ')}${s.slow.length > 12 ? ` and ${s.slow.length - 12} more` : ''}`);
}
if (result.idle) console.log(`  idle      ${result.idle.frames} page frames in ${result.idle.secs} s (after ${result.idle.after} s)`);
if (result.vitals) {
  const v = result.vitals;
  console.log(`  vitals    FCP ${f(v.fcp, 0)} ms, LCP ${v.lcp ? `${f(v.lcp.t, 0)} ms ${v.lcp.el}` : 'n/a'}, CLS ${f(v.cls, 4)}, long tasks over the visit ${v.long.length}`);
}
for (const r of rows) console.log(`  ${r.verdict.padEnd(4)}  ${r.msg}`);
console.log(`  verdict ${result.verdict}${result.gpu && /swiftshader|software/i.test(result.gpu) ? ' (software GL: timings are not the Iris Xe)' : ''}`);
if (args.json) {
  const out = resolve(String(args.json));
  writeFileSync(out, JSON.stringify(round(result), null, 2));
  console.log(`  json -> ${out}`);
}
process.exit(result.verdict === 'FAIL' ? 1 : 0);
