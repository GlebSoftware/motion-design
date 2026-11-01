// onion.mjs: stack a frame range on one image, the way animators check spacing.
// Even spacing between poses = robotic motion. Spacing that tightens near the keys = easing works.
//
//   node onion.mjs <piece.html> --range 24-47              every frame, 25% opacity
//   node onion.mjs <piece.html> --range 24-47 --step 2 --mode darken   (light backgrounds)
//   node onion.mjs <piece.html> --range 24-47 --mode lighten           (dark backgrounds)
//   options: --opacity 0.25 --size WxH --fps N --query k=v --gpu --out dir
import { join, resolve } from 'node:path';
import { parseArgs, parseSize, launchBrowser, openPiece, captureAt, pickFrames, ensureDir, pad, defaultOutDir } from './lib/common.mjs';
import { onion } from './lib/compose.mjs';

const args = parseArgs();
const file = args._[0];
if (!file || !args.range) { console.log('usage: node onion.mjs <piece.html> --range 24-47 [--step 2] [--mode normal|darken|lighten] [--opacity 0.25]'); process.exit(1); }

const browser = await launchBrowser({ gpu: !!args.gpu });
try {
  const { page, spec } = await openPiece(browser, file, { size: parseSize(args.size), fps: args.fps, query: args.query });
  const picks = pickFrames(args, spec);
  const items = [];
  for (const p of picks) items.push({ png: await captureAt(page, p.t), label: `f${pad(p.frame)}` });
  const out = join(ensureDir(resolve(args.out || defaultOutDir(file))), `onion_${args.range}.png`);
  await onion(browser, items, {
    width: Math.min(spec.width, 1400), opacity: Number(args.opacity || 0.25), mode: args.mode || 'normal',
    title: `onion skin ${args.range}${args.step ? ` step ${args.step}` : ''} <span>${items.length} frames</span>`, out,
  });
  console.log(`  onion -> ${out}`);
} finally {
  await browser.close();
}
