// stills.mjs: exact frames as PNGs, for review before a full render.
//
//   node stills.mjs <piece.html> --t 0,1.25,2.9          times in seconds
//   node stills.mjs <piece.html> --frames 0,24,48,72      frame numbers at the piece's fps
//   node stills.mjs <piece.html> --count 6 --sheet        6 evenly spaced frames + one labeled sheet
//   node stills.mjs <piece.html> --named stills.json      the director prompt's B9 table, one still per row
//   node stills.mjs <piece.html> --named page             the rows the piece exposes itself (window.AD.named() in
//                                                         ad-scenes, or window.MOTION_NAMED), so B9 is not hand-copied
//   options: --sheet --png (PNG sheet) --sheet-only (no single files) --webp 78 (singles as WebP at that quality,
//            for posters and plates) --size WxH --fps N --scale 2 --query k=v --gpu --out dir
//
// stills.json is B9 one to one: [{ "id": "H01", "t": 1.25, "should": "the headline fully up" }]; a row may
// give "f" (a frame number) in place of "t". Named stills always get a sheet, captioned
// "H01 · 1.250 s" with the "should see ..." line under it, so the review reads still against intent.
//
// Writes <out>/stills/f0084_t1.400.png per frame (named: H01_t1.250.png). Runs with --named, --size or --query
// go to their own folder, <out>/stills/<json>_<WxH>_<query>/, so the desk, phone and reduced passes of one
// stills.json sit side by side. Sheets are JPEG (quality 85, at most 1600 px wide) unless --png. A full-size PNG
// per still runs about 1.2 MB at 1080x1920: use --sheet-only when the sheet is all the review needs.
import { join, resolve, basename } from 'node:path';
import { writeFileSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { parseArgs, parseSize, launchBrowser, openPiece, captureAt, pickFrames, ensureDir, pad, fmtT, defaultOutDir, ffmpegPath } from './lib/common.mjs';
import { grid } from './lib/compose.mjs';

const args = parseArgs();
const file = args._[0];
if (!file) { console.log('usage: node stills.mjs <piece.html> (--t 0,1.5 | --frames 0,24 | --count 6 | --named stills.json | --named page) [--sheet] [--sheet-only] [--png] [--webp 78]'); process.exit(1); }

// Named stills: validate before a browser opens, so a typo costs nothing (a page's own rows are checked once it is open).
const checkNamed = (rows, from) => {
  if (!Array.isArray(rows) || !rows.length) { console.error(`  ${from} must be a JSON array like [{"id":"H01","t":1.25,"should":"..."}]`); process.exit(1); }
  const bad = rows.map((r, k) => (r && r.id && (Number.isFinite(Number(r.t)) || Number.isFinite(Number(r.f))) ? null : `row ${k + 1}: ${JSON.stringify(r)}`)).filter(Boolean);
  if (bad.length) { console.error(`  every row needs "id" and "t" (seconds) or "f" (frame):\n    ${bad.join('\n    ')}`); process.exit(1); }
  const noShould = rows.filter((r) => !r.should).map((r) => r.id);
  if (noShould.length) console.warn(`  no "should" line for ${noShould.join(', ')}: those captions carry no intent to check against`);
  return rows;
};
const fromPage = String(args.named) === 'page';
let named = null;
if (args.named && !fromPage) {
  try { named = JSON.parse(readFileSync(resolve(String(args.named)), 'utf8')); }
  catch (e) { console.error(`  cannot read ${args.named}: ${e.message}`); process.exit(1); }
  checkNamed(named, args.named);
}
const webpQ = args.webp === undefined ? null : Math.max(1, Math.min(100, Number(args.webp === true ? 78 : args.webp) || 78));

const browser = await launchBrowser({ gpu: !!args.gpu, label: `stills ${basename(file)}` });
try {
  const { page, spec, errors } = await openPiece(browser, file, { query: args.query, size: parseSize(args.size), fps: args.fps, scale: args.scale });
  if (fromPage) {
    const rows = await page.evaluate(() => (window.AD && typeof window.AD.named === 'function' ? window.AD.named() : window.MOTION_NAMED) || null);
    if (!rows) { console.error('  --named page: the piece exposes no window.AD.named() or window.MOTION_NAMED'); process.exit(1); }
    named = checkNamed(rows, 'the page\'s named rows');
  }
  const namedTag = named ? (fromPage ? 'named' : basename(String(args.named)).replace(/\.json$/i, '')) : '';
  const tag = [namedTag, args.size ? `${spec.width}x${spec.height}` : '', args.query ? String(args.query).replace(/[^\w.-]+/g, '-') : '']
    .filter(Boolean).join('_');
  const dir = ensureDir(join(resolve(args.out || defaultOutDir(file)), 'stills', tag));
  const picks = named
    ? named.map((r) => { const t = Number.isFinite(Number(r.t)) ? Number(r.t) : Number(r.f) / spec.fps; return { id: String(r.id), should: r.should, t, frame: Math.round(t * spec.fps) }; })
    : pickFrames(args, spec, 6);
  const items = [];
  for (const p of picks) {
    const png = await captureAt(page, p.t);
    if (!args['sheet-only']) {
      const stem = join(dir, p.id ? `${p.id.replace(/[^\w.-]+/g, '-')}_t${p.t.toFixed(3)}` : `f${pad(p.frame)}_t${p.t.toFixed(3)}`);
      if (webpQ) {
        const res = spawnSync(ffmpegPath, ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'png_pipe', '-i', '-', '-c:v', 'libwebp', '-quality', String(webpQ), `${stem}.webp`], { input: png });
        if (res.status !== 0) throw new Error(`ffmpeg could not write ${stem}.webp`);
        console.log(`  ${stem}.webp`);
      } else { writeFileSync(`${stem}.png`, png); console.log(`  ${stem}.png`); }
    }
    items.push(p.id
      ? { png, label: `${p.id} · ${fmtT(p.t)}`, sub: `f ${pad(p.frame)}`, should: p.should }
      : { png, label: `f ${pad(p.frame)}`, sub: fmtT(p.t) });
  }
  if (args.sheet || args['sheet-only'] || named) {
    const out = join(dir, args.png ? 'sheet.png' : 'sheet.jpg');
    const what = [`${spec.width}x${spec.height} @${spec.fps}fps`, named ? (fromPage ? 'named rows from the page' : basename(String(args.named))) : '', args.query ? `?${args.query}` : ''].filter(Boolean).join(' · ');
    await grid(browser, items, { cols: Math.min(4, items.length), title: `${basename(file)} <span>${what}</span>`, out });
    console.log(`  sheet -> ${out}`);
  }
  if (errors.length) console.warn(`  page errors:\n    ${errors.join('\n    ')}`);
} finally {
  await browser.close();
}
