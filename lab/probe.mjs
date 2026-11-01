// probe.mjs: evaluate a JS expression in a piece, once or at named moments, and keep the answers as JSON.
// The lab's way to read what a piece knows about itself: an ad's beat map, the safe-area extent at each
// named still, a debug value at chosen frames.
//
//   node probe.mjs <piece.html> --expr "AD.beatmap()"                                   once, at t 0
//   node probe.mjs <piece.html> --expr "AD.extent()" --named page                      at each of the page's named rows
//   node probe.mjs <piece.html> --expr "AD.extent()" --named stills.json --query "cut=15&aspect=1x1"
//   node probe.mjs <piece.html> --expr "window.debug.radius" --t 0,1.5,3 | --frames 0,45
//   options: --size WxH --fps N --query k=v --gpu --out dir
//
// The expression may return anything JSON can hold. Prints it and writes <out>/probe_<expr>.json. A light job
// (one browser, no frames on disk) unless --gpu.
import { join, resolve, basename } from 'node:path';
import { writeFileSync, readFileSync } from 'node:fs';
import { parseArgs, parseSize, launchBrowser, openPiece, seek, pickFrames, ensureDir, defaultOutDir } from './lib/common.mjs';

const args = parseArgs();
const file = args._[0];
if (!file || !args.expr) { console.log('usage: node probe.mjs <piece.html> --expr "AD.beatmap()" [--named page|stills.json | --t 0,1.5 | --frames 0,45] [--query k=v] [--size WxH] [--gpu]'); process.exit(1); }
const expr = String(args.expr);

const browser = await launchBrowser({ gpu: !!args.gpu, label: `probe ${basename(file)}` });
try {
  const { page, spec, errors } = await openPiece(browser, file, { query: args.query, size: parseSize(args.size), fps: args.fps });
  const evalAt = async (t) => { await seek(page, t); return page.evaluate((e) => { try { return { ok: true, value: (0, eval)(e) }; } catch (err) { return { ok: false, error: String(err) }; } }, expr); };
  let picks = null;
  if (String(args.named) === 'page') {
    picks = await page.evaluate(() => (window.AD && typeof window.AD.named === 'function' ? window.AD.named() : window.MOTION_NAMED) || null);
    if (!picks) throw new Error('--named page: the piece exposes no window.AD.named() or window.MOTION_NAMED');
  } else if (args.named) picks = JSON.parse(readFileSync(resolve(String(args.named)), 'utf8'));
  else if (args.t !== undefined || args.frames !== undefined || args.range !== undefined) picks = pickFrames(args, spec).map((p) => ({ id: `f${p.frame}`, t: p.t }));
  const results = [];
  for (const p of picks || [{ id: 't0', t: 0 }]) {
    const t = Number.isFinite(Number(p.t)) ? Number(p.t) : Number(p.f) / spec.fps;
    const r = await evalAt(t);
    results.push({ id: p.id, t: +t.toFixed(3), frame: Math.round(t * spec.fps), ...(p.should ? { should: p.should } : {}), ...(r.ok ? { value: r.value } : { error: r.error }) });
  }
  const dir = ensureDir(resolve(args.out || defaultOutDir(file)));
  const name = `probe_${expr.replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)}${args.query ? `_${String(args.query).replace(/[^\w.-]+/g, '-')}` : ''}.json`;
  writeFileSync(join(dir, name), JSON.stringify({ file, query: args.query || null, expr, results }, null, 2));
  for (const r of results) console.log(`  ${r.id.padEnd(6)} t ${r.t.toFixed(3)}  ${r.error ? `ERROR ${r.error}` : JSON.stringify(r.value)}`);
  console.log(`  -> ${join(dir, name)}`);
  if (errors.length) console.warn(`  page errors:\n    ${errors.join('\n    ')}`);
} finally {
  await browser.close();
}
