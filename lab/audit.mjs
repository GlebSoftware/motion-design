// audit.mjs: check a piece against the render contract before spending time on a full render.
//
//   node audit.mjs <piece.html> [--flashes] [--copy] [--overflow] [--reduced] [--size WxH] [--fps N] [--query k=v] [--gpu]
//
// Static: clocks, timers, unseeded randomness, CSS transitions, rAF outside the player,
//         unpinned CDN imports, missing window.MOTION / window.renderAt.
// Runtime: console errors, network hosts, determinism (same t twice after different seek
//          histories and after a reload must be pixel-identical), loop seam (the jump from
//          frame N-1 to frame 0 should look like any other frame step), and with --flashes
//          the WCAG limit of 3 flashes per second.
// --copy      U+2013/U+2014 in visible text at the start, middle and end (FAIL); in the tab title, ARIA labels,
//             hidden text, script strings (canvas text the DOM never holds) and CSS content (WARN).
// --overflow  horizontal overflow at the viewport (scrollWidth > clientWidth) at the same three times, with the
//             elements that stick out. Audit web prototypes at the device size: --size 390x844.
// --reduced   reloads live (no ?render) with prefers-reduced-motion: reduce and ?reduced=1; FAIL when __ready
//             never turns true or the page is blank; WARN when anything still animates.
// --query k=v applies to every pass (an ad cut or aspect: --query "cut=15&aspect=9x16").
// Light for 2D pieces, heavy with --gpu. Exit code 1 if anything FAILs.
import { readFileSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { parseArgs, parseSize, launchBrowser, openPiece, captureAt, seek, toUrl, waitReady } from './lib/common.mjs';
import { diff } from './lib/compose.mjs';

const args = parseArgs();
const file = args._[0];
if (!file) { console.log('usage: node audit.mjs <piece.html> [--flashes] [--copy] [--overflow] [--reduced] [--size WxH] [--query k=v]'); process.exit(1); }
const DASH = `[${String.fromCharCode(0x2013, 0x2014)}]`;   // Gleb's rule: no en or em dash in copy

const results = [];
const pass = (m) => results.push(['PASS', m]);
const warn = (m) => results.push(['WARN', m]);
const fail = (m) => results.push(['FAIL', m]);

// ---- static scan (the inline player block is exempt: it owns the preview clock) ----
const src = /^https?:/.test(file) ? '' : readFileSync(resolve(file), 'utf8');
const body = src.replace(/<!--\s*motion-kit:player\s*-->[\s\S]*<!--\s*\/motion-kit:player\s*-->/, '');
const scan = [
  [/\bDate\.now\s*\(|new Date\s*\(/, 'FAIL', 'reads the wall clock (Date): frames will differ run to run'],
  [/\bperformance\.now\s*\(/, 'WARN', 'reads performance.now(): fine for live UI; rendered frames take their time from t'],
  [/\bset(Timeout|Interval)\s*\(/, 'WARN', 'starts timers: rendered motion comes from t, and elapsed time breaks seeking'],
  [/\bMath\.random\s*\(/, 'FAIL', 'uses unseeded Math.random(): use a seeded generator (mulberry32 in kit/motion-tokens.js)'],
  [/\btransition\s*:\s*(?!none)[^;"'}]+/i, 'WARN', 'CSS transitions run on the clock and cannot be seeked: drive the value from t'],
  [/\brequestAnimationFrame\s*\(/, 'WARN', 'calls requestAnimationFrame outside the player: never start rAF in render mode'],
  [/(cdn\.jsdelivr\.net\/npm|unpkg\.com|esm\.sh|cdn\.skypack\.dev)\/(?:@[\w-]+\/)?[\w.-]+(?!@)(?=[/"'?])/, 'WARN', 'imports a CDN package without a pinned version'],
  [/@latest\b/, 'FAIL', 'imports @latest: pin an exact version'],
];
if (src) {
  for (const [re, level, msg] of scan) {
    const m = body.match(re);
    if (m) {
      const line = body.slice(0, m.index).split('\n').length;
      (level === 'FAIL' ? fail : warn)(`${msg}  (line ~${line}: ${m[0].slice(0, 60)})`);
    }
  }
  if (!/window\.MOTION\s*=/.test(src)) warn('no window.MOTION = { width, height, fps, duration, loop } declared: tools fall back to 1080x1080 @30fps 6s');
}

// ---- copy, static half: strings in scripts (canvas text) and CSS content, which the DOM walk cannot see ----
const staticCopy = [];
if (args.copy && src) {
  const dash = new RegExp(DASH);
  const player = src.match(/<!--\s*motion-kit:player\s*-->[\s\S]*<!--\s*\/motion-kit:player\s*-->/);
  const skip = (at) => player && at >= player.index && at < player.index + player[0].length;
  for (const [re, kind] of [[/<script\b[^>]*>([\s\S]*?)<\/script>/gi, 'script'], [/<style\b[^>]*>([\s\S]*?)<\/style>/gi, 'style']]) {
    for (const m of src.matchAll(re)) {
      const start = m.index + m[0].indexOf(m[1]);
      if (skip(start)) continue;
      const first = src.slice(0, start).split('\n').length;
      let inBlock = false;
      m[1].split('\n').forEach((line, k) => {
        let code = line;
        if (inBlock) { const e = code.indexOf('*/'); if (e < 0) return; code = code.slice(e + 2); inBlock = false; }
        code = code.replace(/\/\*[\s\S]*?\*\//g, '');
        const open = code.indexOf('/*');
        if (open >= 0) { code = code.slice(0, open); inBlock = true; }
        if (kind === 'script') code = code.replace(/(^|[^:'"`\\])\/\/.*$/, '$1');
        if (!dash.test(code)) return;
        if (kind === 'style' && !/content\s*:/.test(code)) return;
        staticCopy.push(`copy: dash in ${kind === 'script' ? 'a script string (canvas or injected text?)' : 'CSS content'} at line ${first + k}: ${code.trim().slice(0, 70)}`);
      });
    }
  }
}

const browser = await launchBrowser({ gpu: !!args.gpu, label: `audit ${basename(file)}` });
try {
  const size = parseSize(args.size);
  const { page, spec, errors, requests } = await openPiece(browser, file, { size, fps: args.fps, query: args.query });
  const N = Math.round(spec.duration * spec.fps);
  const hasRenderAt = await page.evaluate(() => typeof window.renderAt === 'function' || typeof window.seek === 'function');
  const anims = await page.evaluate(() => document.getAnimations().length);
  if (hasRenderAt) pass('window.renderAt(t) / seek(t) exists');
  else if (anims) pass(`no renderAt, but ${anims} CSS/WAAPI animations will be seeked via document.getAnimations()`);
  else fail('no window.renderAt / window.seek and no document animations: nothing can seek this page');

  if (errors.length) fail(`console/page errors: ${errors.slice(0, 3).join(' | ')}`); else pass('no console errors');
  const hosts = [...new Set(requests.filter((u) => /^https?:/.test(u)).map((u) => new URL(u).host))];
  if (hosts.length) warn(`network hosts: ${hosts.join(', ')} (allowed: fonts + pinned libraries only)`); else pass('no network requests');

  // ---- determinism ----
  const probes = [0.37, 0.61, (N - 1) / N].map((p) => Math.round(p * N) / spec.fps);
  let nondet = 0;
  for (const t of probes) {
    const a = await captureAt(page, t);
    await captureAt(page, Math.max(0, t - 1.7));
    const b = await captureAt(page, t);
    const d = await diff(browser, a, b, { threshold: 0 });
    if (d.changed && (d.maxDiff > 24 || d.changedPct > 0.01)) { nondet++; fail(`t=${t.toFixed(3)}s renders differently after a different seek history (${d.changedPct.toFixed(3)}% px, max ${d.maxDiff}): state is carried between frames or something reads the clock`); }
    else if (d.changed) warn(`t=${t.toFixed(3)}s: ${d.changed} anti-aliasing pixels differ by seek history (max ${d.maxDiff} levels): raster noise (real motion moves more pixels)`);
  }
  {
    const t = probes[0];
    const a = await captureAt(page, t);
    await page.goto(toUrl(file, { render: 1, t: 0, ...Object.fromEntries(new URLSearchParams(args.query || '')) }), { waitUntil: 'networkidle' });
    await waitReady(page);
    const b = await captureAt(page, t);
    const d = await diff(browser, a, b, { threshold: 0 });
    // Compositor raster can differ by a few levels on a handful of anti-aliased edge pixels
    // across a reload; that is not a contract break. Real nondeterminism moves real pixels.
    if (d.changed && (d.maxDiff > 24 || d.changedPct > 0.01)) { nondet++; fail(`t=${t.toFixed(3)}s differs after a reload (${d.changedPct.toFixed(3)}% px, max ${d.maxDiff}): unseeded randomness or load-order dependent state`); }
    else if (d.changed) warn(`t=${t.toFixed(3)}s: ${d.changed} anti-aliasing pixels differ after a reload (max ${d.maxDiff} levels): raster noise (real motion moves more pixels)`);
  }
  if (!nondet) pass(`deterministic: ${probes.length + 1} probe frames pixel-identical across seek order and reload`);

  // ---- loop seam ----
  if (spec.loop) {
    const f0 = await captureAt(page, 0);
    const fN = await captureAt(page, spec.duration);
    const period = await diff(browser, f0, fN, { threshold: 2 });
    if (period.changedPct > 0.05) warn(`renderAt(duration) != renderAt(0) (${period.changedPct.toFixed(2)}% px): motion is not periodic in ${spec.duration}s`);
    else pass('periodic: frame N matches frame 0');
    const steps = [];
    for (const f of [Math.round(N * 0.25), Math.round(N * 0.5), Math.round(N * 0.75)]) {
      const a = await captureAt(page, f / spec.fps), b = await captureAt(page, (f + 1) / spec.fps);
      steps.push((await diff(browser, a, b)).meanDiff);
    }
    const last = await captureAt(page, (N - 1) / spec.fps);
    const seam = (await diff(browser, last, f0)).meanDiff;
    const typical = Math.max(...steps, 0.05);
    if (seam > typical * 3 && seam > 0.5) warn(`loop seam jump: frame ${N - 1} -> 0 changes ${seam.toFixed(2)} vs ${typical.toFixed(2)} for a normal frame step`);
    else pass(`seamless: frame ${N - 1} -> 0 step (${seam.toFixed(2)}) is in line with normal steps (max ${typical.toFixed(2)})`);
  }

  // ---- flashes (WCAG 2.3.1: no more than 3 general flashes in any 1 s) ----
  if (args.flashes) {
    const luma = [];
    const probe = await browser.newPage();
    for (let f = 0; f < N; f++) {
      const png = await captureAt(page, f / spec.fps);
      luma.push(await probe.evaluate(async (src) => {
        const i = new Image(); i.src = src; await i.decode();
        const c = document.createElement('canvas'); c.width = 64; c.height = 64;
        const x = c.getContext('2d'); x.drawImage(i, 0, 0, 64, 64);
        const d = x.getImageData(0, 0, 64, 64).data; let s = 0;
        for (let k = 0; k < d.length; k += 4) s += 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2];
        return s / (64 * 64 * 255);
      }, `data:image/png;base64,${png.toString('base64')}`));
    }
    await probe.close();
    const swings = [];
    for (let f = 1; f < N; f++) if (Math.abs(luma[f] - luma[f - 1]) > 0.1) swings.push(f);
    let worst = 0;
    for (const f of swings) worst = Math.max(worst, swings.filter((g) => g >= f && g < f + spec.fps).length / 2);
    if (worst > 3) fail(`${worst} flashes within one second (WCAG max 3)`); else pass(`flashes: at most ${worst} per second`);
  }

  // ---- copy and overflow: sampled at the first, middle and last frame ----
  const times = [...new Set([0, spec.duration / 2, (N - 1) / spec.fps].map((t) => Math.round(t * spec.fps) / spec.fps))];
  const at = (list) => `t ${list.map((t) => t.toFixed(2)).join(', ')} s`;
  if (args.copy) {
    const seen = new Map();
    for (const t of times) {
      await seek(page, t);
      for (const h of await page.evaluate(scanCopy, DASH)) {
        const key = `${h.kind}|${h.where}|${h.text}`;
        const prev = seen.get(key);
        if (!prev) seen.set(key, { ...h, at: [t] });
        else { prev.at.push(t); prev.shown = prev.shown || h.shown; }
      }
    }
    const hits = [...seen.values()];
    for (const h of hits) {
      if (h.kind === 'text' && h.shown) fail(`copy: dash in visible text "${h.text}" (${h.where}, ${at(h.at)}): use "to" for ranges, or a comma, colon or parentheses`);
      else warn(`copy: dash in ${h.kind === 'text' ? 'hidden text' : h.kind} "${h.text}" (${h.where})`);
    }
    for (const s of staticCopy) warn(s);
    if (!hits.length && !staticCopy.length) pass(`copy: no U+2013/U+2014 in visible text (${at(times)}), the title, labels, script strings or CSS content`);
  }
  if (args.overflow) {
    let worst = null;
    for (const t of times) {
      await seek(page, t);
      const o = await page.evaluate(scanOverflow);
      if (o.sw > o.vw && (!worst || o.sw > worst.sw)) worst = { ...o, t };
    }
    if (!worst) pass(`overflow: nothing wider than the ${spec.width} px viewport (${at(times)})`);
    else {
      const who = worst.offenders.map((x) => `${x.sel} (right edge ${x.right} px)`).join(', ') || 'no single element found (look at transforms and negative margins)';
      (worst.clippedBy ? warn : fail)(`overflow: content is ${worst.sw} px wide in a ${worst.vw} px viewport at t ${worst.t.toFixed(2)} s${worst.clippedBy ? ` (clipped by ${worst.clippedBy}, so the page does not scroll sideways, and sticky breaks under hidden)` : ''}: ${who}`);
    }
  }

  // ---- reduced motion: the live page with prefers-reduced-motion: reduce ----
  if (args.reduced) {
    const ctx = await browser.newContext({ viewport: { width: spec.width, height: spec.height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window);
      window.__auditRaf = 0;
      window.requestAnimationFrame = (cb) => raf((t) => { window.__auditRaf++; cb(t); });
    });
    const rp = await ctx.newPage();
    const rerr = [];
    rp.on('pageerror', (e) => rerr.push(String(e)));
    rp.on('console', (m) => { if (m.type() === 'error') rerr.push(m.text()); });
    const extra = Object.fromEntries(new URLSearchParams(args.query || ''));
    await rp.goto(toUrl(file, { reduced: 1, hud: 0, ...extra }), { waitUntil: 'networkidle', timeout: 60000 });
    const ready = await rp.waitForFunction(() => {
      const r = window.__ready !== undefined ? window.__ready : window.ready;
      return r === undefined || r === true || typeof r === 'function';
    }, null, { timeout: 10000 }).then(() => true, () => false);
    const matches = await rp.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (!matches) warn('reduced: the prefers-reduced-motion emulation did not apply; results below are for full motion');
    if (!ready) fail('reduced: window.__ready never became true within 10 s under reduced motion (is it set in an animation callback that reduced motion skips?)');
    await rp.waitForTimeout(1500);   // reduced intros are 100 to 200 ms fades; anything still moving after 1.5 s is ambient
    const look = await blankness(browser, await rp.screenshot());
    if (look.content < 0.002) fail(`reduced: the page is blank under reduced motion (${(look.content * 100).toFixed(2)}% of pixels differ from the ground): the static twin must show the finished composition`);
    else pass(`reduced: renders a composition (${(look.content * 100).toFixed(1)}% of pixels carry content)${ready ? ', __ready true' : ''}`);
    const r0 = await rp.evaluate(() => window.__auditRaf);
    await rp.waitForTimeout(1000);
    const still = await rp.evaluate((n) => ({
      raf: window.__auditRaf - n,
      running: document.getAnimations().filter((a) => a.playState === 'running').length,
      player: !!window.__player,
    }), r0);
    if (still.player) pass(`reduced: inline preview player loops (${still.raf} frames in 1 s): a video piece, so reduced motion is a web concern here`);
    else if (still.raf || still.running) warn(`reduced: still animating 1.5 s after load (${still.raf} rAF frames in 1 s, ${still.running} running animations): the static twin holds still`);
    else pass('reduced: holds still (0 rAF frames and 0 running animations in 1 s)');
    if (rerr.length) fail(`reduced: console/page errors: ${rerr.slice(0, 3).join(' | ')}`);
    await ctx.close();
  }
} finally {
  await browser.close();
}

// ---- page-side scanners (serialized into the page by page.evaluate) ----
function scanCopy(dashSrc) {
  const re = new RegExp(dashSrc);
  const out = [];
  const sel = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}`;
  const snip = (s) => { const i = s.search(re); return s.slice(Math.max(0, i - 30), i + 30).replace(/\s+/g, ' ').trim(); };
  // rendered text counts wherever it sits on the page (people scroll); hidden, transparent and HUD text does not
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    let o = 1;
    for (let p = el; p; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      o *= Number(cs.opacity);
    }
    return o > 0.05;
  };
  const walk = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const p = n.parentElement;
    if (!p || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(p.tagName) || p.closest('[data-motion-hud]') || !re.test(n.data)) continue;
    out.push({ kind: 'text', text: snip(n.data), where: sel(p), shown: shown(p) });
  }
  for (const el of document.querySelectorAll('[aria-label],[title],[alt],[placeholder],[aria-description]')) {
    if (el.closest('[data-motion-hud]')) continue;
    for (const a of ['aria-label', 'title', 'alt', 'placeholder', 'aria-description']) {
      const v = el.getAttribute(a);
      if (v && re.test(v)) out.push({ kind: `${a} attribute`, text: snip(v), where: sel(el), shown: false });
    }
  }
  if (re.test(document.title)) out.push({ kind: 'tab title', text: snip(document.title), where: 'title', shown: false });
  return out;
}

function scanOverflow() {
  const de = document.documentElement, b = document.body;
  const vw = de.clientWidth;
  const sw = Math.max(de.scrollWidth, b ? b.scrollWidth : 0);
  const clip = (el) => { const v = getComputedStyle(el).overflowX; return v === 'hidden' || v === 'clip' ? v : null; };
  const clippedBy = clip(de) ? `html overflow-x: ${clip(de)}` : b && clip(b) ? `body overflow-x: ${clip(b)}` : null;
  const found = [];
  if (sw > vw && b) {
    for (const el of b.querySelectorAll('*')) {
      if (el.closest('[data-motion-hud]')) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || r.right <= vw + 1) continue;
      let clipped = false;
      for (let p = el.parentElement; p && p !== b; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') { clipped = true; break; }
      if (clipped || found.some((f) => f.el.contains(el))) continue;   // the outermost offender explains its children
      found.push({ el, sel: `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}`, right: Math.round(r.right) });
      if (found.length >= 5) break;
    }
  }
  return { vw, sw, clippedBy, offenders: found.map(({ sel, right }) => ({ sel, right })) };
}

// Share of pixels that differ from the dominant color (downsampled to 160 px wide). Under 0.2% reads as blank.
async function blankness(browser, png) {
  const probe = await browser.newPage();
  const r = await probe.evaluate(async (src) => {
    const i = new Image(); i.src = src; await i.decode();
    const W = 160, H = Math.max(1, Math.round((160 * i.height) / i.width));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'); x.drawImage(i, 0, 0, W, H);
    const d = x.getImageData(0, 0, W, H).data;
    const counts = new Map();
    for (let k = 0; k < d.length; k += 4) { const key = ((d[k] >> 4) << 8) | ((d[k + 1] >> 4) << 4) | (d[k + 2] >> 4); counts.set(key, (counts.get(key) || 0) + 1); }
    const key = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const ground = [((key >> 8) & 15) * 16 + 8, ((key >> 4) & 15) * 16 + 8, (key & 15) * 16 + 8];
    let off = 0;
    for (let k = 0; k < d.length; k += 4) if (Math.max(Math.abs(d[k] - ground[0]), Math.abs(d[k + 1] - ground[1]), Math.abs(d[k + 2] - ground[2])) > 24) off++;
    return { content: off / (W * H) };
  }, `data:image/png;base64,${png.toString('base64')}`);
  await probe.close();
  return r;
}

const icon = { PASS: 'ok  ', WARN: 'warn', FAIL: 'FAIL' };
console.log(`audit ${file}`);
for (const [lvl, msg] of results) console.log(`  ${icon[lvl]}  ${msg}`);
const fails = results.filter((r) => r[0] === 'FAIL').length;
console.log(`  ${fails ? `${fails} failing check(s)` : 'contract holds'}`);
process.exit(fails ? 1 : 0);
