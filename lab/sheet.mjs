// sheet.mjs: a contact sheet, many frames on one labeled image, read like a storyboard.
//
//   node sheet.mjs <piece.html>                  12 evenly spaced frames, 4 across
//   node sheet.mjs <piece.html> --every 12       every 12th frame
//   node sheet.mjs <piece.html> --range 60-90    a frame range (add --step 2 to thin it)
//   options: --cols 4 --cell 420 --size WxH --fps N --query k=v --gpu --png --out dir
//
// Writes <out>/sheet.jpg (or sheet_<range>.jpg): JPEG at quality 85, at most 1600 px wide (cells shrink to fit),
// small enough to read back into an agent's context. --png writes a lossless sheet.png instead.
import { join, resolve, basename } from 'node:path';
import { parseArgs, parseSize, launchBrowser, openPiece, captureAt, pickFrames, ensureDir, pad, fmtT, defaultOutDir } from './lib/common.mjs';
import { grid } from './lib/compose.mjs';

const args = parseArgs();
const file = args._[0];
if (!file) { console.log('usage: node sheet.mjs <piece.html> [--count 12 | --every 12 | --range 60-90] [--cols 4] [--png]'); process.exit(1); }

const browser = await launchBrowser({ gpu: !!args.gpu, label: `sheet ${basename(file)}` });
try {
  const { page, spec } = await openPiece(browser, file, { query: args.query, size: parseSize(args.size), fps: args.fps });
  const picks = pickFrames(args, spec, 12);
  const items = [];
  for (const p of picks) items.push({ png: await captureAt(page, p.t), label: `f ${pad(p.frame)}`, sub: fmtT(p.t) });
  const dir = ensureDir(resolve(args.out || defaultOutDir(file)));
  const ext = args.png ? 'png' : 'jpg';
  const out = join(dir, args.range ? `sheet_${String(args.range).replace(/[^0-9-]/g, '')}.${ext}` : `sheet.${ext}`);
  const N = Math.round(spec.duration * spec.fps);
  await grid(browser, items, {
    cols: Number(args.cols || 4), cellWidth: Number(args.cell || 420),
    title: `${basename(file)} <span>${spec.width}x${spec.height} · ${spec.fps} fps · ${spec.duration}s · ${N} frames${spec.loop ? ' · loop' : ''}${args.query ? ` · ?${args.query}` : ''}</span>`,
    out,
  });
  console.log(`  sheet -> ${out}`);
} finally {
  await browser.close();
}
