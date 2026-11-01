// compare.mjs: two frames side by side plus a pixel-diff heatmap, with numbers.
// Use it when a fix "did not hold": render the frames either side of the problem and
// read exactly what changed, instead of guessing.
//
//   node compare.mjs <piece.html> --frames 83,85
//   node compare.mjs <piece.html> --t 1.38,1.42
//   node compare.mjs <a.html> --other <b.html> --t 2.5     same time, two versions of a piece
//   options: --threshold 8 --size WxH --fps N --query k=v --gpu --out dir
import { join, resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import { parseArgs, parseSize, launchBrowser, openPiece, captureAt, pickFrames, ensureDir, pad, fmtT, defaultOutDir } from './lib/common.mjs';
import { grid, diff } from './lib/compose.mjs';

const args = parseArgs();
const file = args._[0];
if (!file || !(args.frames || args.t)) { console.log('usage: node compare.mjs <piece.html> --frames 83,85 | --t 1.2,1.3 | --other b.html --t 2.5'); process.exit(1); }

const browser = await launchBrowser({ gpu: !!args.gpu });
try {
  const size = parseSize(args.size);
  const A = await openPiece(browser, file, { size, fps: args.fps, query: args.query });
  const picks = pickFrames(args, A.spec);
  let a, b, la, lb;
  if (args.other) {
    const B = await openPiece(browser, args.other, { size: size || { width: A.spec.width, height: A.spec.height }, fps: args.fps, query: args.query });
    a = await captureAt(A.page, picks[0].t); b = await captureAt(B.page, picks[0].t);
    la = `A f${pad(picks[0].frame)}`; lb = `B f${pad(picks[0].frame)}`;
  } else {
    if (picks.length < 2) throw new Error('give two frames or times');
    a = await captureAt(A.page, picks[0].t); b = await captureAt(A.page, picks[1].t);
    la = `f ${pad(picks[0].frame)}`; lb = `f ${pad(picks[1].frame)}`;
  }
  const d = await diff(browser, a, b, { threshold: Number(args.threshold || 8) });
  const dir = ensureDir(resolve(args.out || defaultOutDir(file)));
  const tag = picks.map((p) => p.frame).join('-');
  const out = join(dir, `compare_${tag}.png`);
  const stats = `${d.changed.toLocaleString()} px changed (${d.changedPct.toFixed(2)}%), mean diff ${d.meanDiff.toFixed(2)}, max ${d.maxDiff}` +
    (d.bbox ? `, change box x${d.bbox.x} y${d.bbox.y} ${d.bbox.w}x${d.bbox.h}` : '');
  await grid(browser, [
    { png: a, label: la, sub: fmtT(picks[0].t) },
    { png: b, label: lb, sub: fmtT((picks[1] || picks[0]).t) },
    { png: d.heatmap, label: 'diff', sub: `${d.changedPct.toFixed(2)}%` },
  ], { cols: 3, cellWidth: 480, title: `compare <span>${stats}</span>`, out });
  writeFileSync(join(dir, `compare_${tag}.json`), JSON.stringify({ ...d, heatmap: undefined }, null, 2));
  console.log(`  ${stats}\n  -> ${out}`);
} finally {
  await browser.close();
}
