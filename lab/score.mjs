// score.mjs: synthesize a piece's soundtrack from its window.MOTION_SCORE cue data.
// Everything is generated in code (Web Audio, offline, seeded): no downloads. Licensed samples
// can be added as cues with { file } and are aligned by their measured peak.
//
//   node score.mjs <piece.html> [--query k=v] [--out dir] [--offset-frames 1]
//   then: node render.mjs <piece.html> --audio <out dir>/score.wav   (streams the MP4 with the score muxed)
//   or:   node encode.mjs <out dir> --audio <out dir>/score.wav       (adds it to an existing anim.mp4)
//
// --query passes URL params to the piece, so an ad cut scores on its own: --query "cut=15" writes
// <out>/cut-15/score.wav (or <--out>/score.wav).
//
// Loops are rendered twice and the second pass kept, so tails cross the seam cleanly.
// The WAV peaks at -1.5 dBFS; encode.mjs normalizes the mux to -14 LUFS, -1 dBTP.
import { join, resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import { parseArgs, launchBrowser, openPiece, ensureDir, defaultOutDir, LIBRARY_DIR } from './lib/common.mjs';

const args = parseArgs();
const file = args._[0];
if (!file) { console.log('usage: node score.mjs <piece.html> [--query k=v] [--out dir] [--offset-frames 1]'); process.exit(1); }

const browser = await launchBrowser();
try {
  const { page } = await openPiece(browser, file, { query: args.query });
  const has = await page.evaluate(() => !!window.MOTION_SCORE);
  if (!has) throw new Error('the piece declares no window.MOTION_SCORE (see kit/score.js for the format)');
  await page.addScriptTag({ path: join(LIBRARY_DIR, 'kit', 'score.js') });
  const res = await page.evaluate(async (offsetFrames) => {
    const score = { ...window.MOTION_SCORE };
    if (offsetFrames !== null) score.offsetFrames = offsetFrames;
    const r = await window.MotionScore.render(score, window.MOTION);
    let bin = ''; const bytes = new Uint8Array(r.wav);
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return { b64: btoa(bin), peakDb: r.peakDb, seconds: r.seconds, cues: (score.cues || []).length };
  }, args['offset-frames'] !== undefined ? Number(args['offset-frames']) : null);
  const tag = args.query ? String(args.query).replace(/[^\w.-]+/g, '-') : '';
  const dir = ensureDir(resolve(args.out || (tag ? join(defaultOutDir(file), tag) : defaultOutDir(file))));
  const out = join(dir, 'score.wav');
  const wavBuf = Buffer.from(res.b64, 'base64');
  writeFileSync(out, wavBuf);
  console.log(`  ${res.cues} cues, ${res.seconds.toFixed(3)} s, pre-normalize peak ${res.peakDb.toFixed(1)} dBFS\n  -> ${out}`);

  // Sync check (measure, don't listen): where does each hit actually peak in the WAV?
  const { score, motion } = await page.evaluate(() => ({ score: window.MOTION_SCORE, motion: window.MOTION }));
  const sr = wavBuf.readUInt32LE(24), ch = wavBuf.readUInt16LE(22), data = 44, n = (wavBuf.length - data) / (2 * ch);
  const amp = (i) => { let m = 0; for (let c = 0; c < ch; c++) m = Math.max(m, Math.abs(wavBuf.readInt16LE(data + (i * ch + c) * 2))); return m; };
  const off = (args['offset-frames'] !== undefined ? Number(args['offset-frames']) : score.offsetFrames ?? 1) / motion.fps;
  const swells = new Set(['whoosh', 'swish', 'riser']);
  console.log('  sync (hit peak vs target = cue + offset):');
  for (const cue of score.cues || []) {
    if (cue.file || swells.has(cue.sound)) continue;
    const target = (cue.t + off) % motion.duration;
    const a = Math.max(0, Math.round((target - 0.03) * sr)), b = Math.min(n - 1, Math.round((target + 0.06) * sr));
    let best = a, bv = -1;
    for (let i = a; i <= b; i++) { const v = amp(i); if (v > bv) { bv = v; best = i; } }
    const delta = (best / sr - target) * 1000;
    console.log(`    ${cue.sound.padEnd(7)} t=${cue.t.toFixed(3)}s  peak ${delta >= 0 ? '+' : ''}${delta.toFixed(2)} ms${Math.abs(delta) > 2 ? '   <- off by more than 2 ms' : ''}`);
  }
} finally {
  await browser.close();
}
