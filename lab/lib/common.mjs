// Shared helpers for the lab scripts: argument parsing, browser launch,
// page loading under the render contract, and ffmpeg access.
import { chromium } from 'playwright-core';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { existsSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';
import { assertPreflight, acquireLock, defaultLabel } from './guard.mjs';

export const LAB_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const LIBRARY_DIR = resolve(LAB_DIR, '..');
export { ffmpegPath };

// --key value / --flag / positional parsing. Values stay strings.
export function parseArgs(argv = process.argv.slice(2)) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, inline] = a.slice(2).split('=');
      if (inline !== undefined) out[k] = inline;
      else if (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[k] = argv[++i];
      else out[k] = true;
    } else out._.push(a);
  }
  return out;
}

export function parseSize(s) {
  if (!s) return null;
  const m = String(s).match(/^(\d+)\s*[x:]\s*(\d+)$/i);
  if (!m) throw new Error(`Bad --size "${s}", expected WxH like 1080x1080`);
  return { width: Number(m[1]), height: Number(m[2]) };
}

// System Chrome first: it has a real GPU path and matches no Playwright revision.
// Then Edge (always present on Windows), then Playwright's bundled Chromium.
// Every launch goes through the guard: a preflight for the job class, then the machine-wide lock, so lab
// browsers queue one behind another (see lib/guard.mjs for why). cls defaults to heavy for --gpu (WebGL)
// and light otherwise; renders with blur, scale 2 or long 1080p pass 'heavy' themselves. Flags keep the
// headless browser lean: no extensions, no background networking, two renderer processes, a capped JS heap.
export async function launchBrowser({ gpu = false, headed = false, label = defaultLabel(), needGB = 0.2, force = false, cls } = {}) {
  const jobClass = cls || (gpu ? 'heavy' : 'light');
  const forced = force || process.argv.includes('--force');
  assertPreflight({ cls: jobClass, needGB, label, force: forced });
  const release = await acquireLock(`${jobClass}: ${label}`);
  if (release.waited) assertPreflight({ cls: jobClass, needGB, label, force: forced });   // the machine changed while queued
  const args = ['--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none',
    '--disable-extensions', '--disable-background-networking', '--disable-component-update',
    '--no-first-run', '--mute-audio', '--renderer-process-limit=2', '--js-flags=--max-old-space-size=1536'];
  if (gpu) args.push('--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader');
  if (gpu && process.platform === 'win32') args.push('--use-angle=d3d11');
  const attempts = [{ channel: 'chrome' }, { channel: 'msedge' }, {}];
  let lastErr;
  for (const extra of attempts) {
    try {
      return await chromium.launch({ headless: !headed, args, ...extra });
    } catch (e) { lastErr = e; }
  }
  throw new Error(`Could not launch Chrome, Edge or Playwright Chromium.\n${lastErr?.message}`);
}

export function toUrl(file, params = {}) {
  const url = /^https?:\/\//.test(file) ? new URL(file) : pathToFileURL(resolve(file));
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  return url.href;
}

// Opens a piece in render mode (?render=1 tells the inline player to stay idle),
// waits for fonts and window.__ready, and returns the piece's declared MOTION spec
// merged with CLI overrides.
export async function openPiece(browser, file, opts = {}) {
  const probe = opts.size || { width: 1080, height: 1080 };
  const scale = Number(opts.scale || 1);
  const context = await browser.newContext({ viewport: probe, deviceScaleFactor: scale });
  const page = await context.newPage();
  const errors = [];
  const requests = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', (r) => requests.push(r.url()));
  // --query "gif=1&variant=b" -> extra URL params the piece can read (e.g. drop grain for GIFs)
  const extra = Object.fromEntries(new URLSearchParams(opts.query || ''));
  await page.goto(toUrl(file, { render: 1, t: 0, ...extra }), { waitUntil: 'networkidle', timeout: 60000 });
  await waitReady(page, Number(opts.readyTimeout || 30000));
  const declared = await page.evaluate(() => window.MOTION || null);
  const spec = {
    width: declared?.width ?? 1080,
    height: declared?.height ?? 1080,
    fps: declared?.fps ?? 30,
    duration: declared?.duration ?? 6,
    loop: declared?.loop ?? true,
    poster: declared?.poster,
    ...(declared || {}),
  };
  if (opts.size) Object.assign(spec, opts.size);
  if (opts.fps) spec.fps = Number(opts.fps);
  if (opts.secs) spec.duration = Number(opts.secs);
  if (spec.width !== probe.width || spec.height !== probe.height) {
    await page.setViewportSize({ width: spec.width, height: spec.height });
    await seek(page, 0);
  }
  return { page, context, spec, errors, requests };
}

export async function waitReady(page, timeout = 30000) {
  await page.evaluate(async () => { if (document.fonts) await document.fonts.ready; });
  // window.__ready (this kit) or window.ready (the community seek(t) convention); undefined = ready.
  await page.waitForFunction(() => {
    const r = window.__ready !== undefined ? window.__ready : window.ready;
    return r === undefined || r === true || typeof r === 'function';
  }, null, { timeout })
    .catch(() => { throw new Error('window.__ready never became true (assets still loading?)'); });
}

// Seek the page to time t (seconds). renderAt may be async (e.g. waits for a texture).
// Pauses and seeks every document animation too, so CSS/WAAPI motion is frame-exact.
// Two rAFs afterwards let the compositor present the new frame before a screenshot.
export async function seek(page, t) {
  await page.evaluate(async (time) => {
    // renderAt(t) (this kit) or seek(t) (the community convention); either may be async.
    const draw = typeof window.renderAt === 'function' ? window.renderAt : typeof window.seek === 'function' ? window.seek : null;
    if (draw) await draw(time);
    if (!window.MOTION?.skipDocumentAnimations) {
      for (const a of document.getAnimations()) { a.pause(); a.currentTime = time * 1000; }
    }
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }, t);
}

export async function captureAt(page, t) {
  await seek(page, t);
  return page.screenshot();
}

// Which frames to look at, from --t (seconds), --frames (frame numbers), --every N,
// --count N (evenly spaced), or --range a-b. Returns [{ frame, t }].
export function pickFrames(args, spec, fallbackCount = 12) {
  const N = Math.round(spec.duration * spec.fps);
  const list = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean).map(Number);
  if (args.t !== undefined) return list(args.t).map((t) => ({ frame: Math.round(t * spec.fps), t }));
  if (args.frames !== undefined) return list(args.frames).map((f) => ({ frame: f, t: f / spec.fps }));
  if (args.range !== undefined) {
    const [a, b] = String(args.range).split('-').map(Number);
    const step = Number(args.step || 1);
    const out = [];
    for (let f = a; f <= b; f += step) out.push({ frame: f, t: f / spec.fps });
    return out;
  }
  if (args.every !== undefined) {
    const step = Number(args.every);
    const out = [];
    for (let f = 0; f < N; f += step) out.push({ frame: f, t: f / spec.fps });
    return out;
  }
  const count = Number(args.count || fallbackCount);
  return Array.from({ length: count }, (_, i) => {
    const f = Math.round((i * N) / count);
    return { frame: f, t: f / spec.fps };
  });
}

export const fmtT = (t) => `${t.toFixed(3)} s`;

export function freshDir(dir) {
  if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  return dir;
}

export function ensureDir(dir) { mkdirSync(dir, { recursive: true }); return dir; }

export function ffmpeg(args, { quiet = true } = {}) {
  const res = spawnSync(ffmpegPath, ['-y', '-hide_banner', '-loglevel', quiet ? 'error' : 'info', ...args], { stdio: 'inherit' });
  if (res.status !== 0) throw new Error(`ffmpeg failed: ${args.join(' ')}`);
}

export function countPngs(dir) {
  return readdirSync(dir).filter((f) => f.endsWith('.png')).length;
}

export const pad = (n, w = 4) => String(n).padStart(w, '0');

export function defaultOutDir(file) {
  if (/^https?:/.test(file)) return join(process.cwd(), 'out', 'remote');
  const base = file.replace(/\\/g, '/').split('/').pop().replace(/\.html?$/i, '');
  return join(dirname(resolve(file)), 'out', base);
}
