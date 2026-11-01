// graph.mjs: plot what an element actually does, frame by frame (an animator's graph editor).
// Reads the live DOM at every frame: the element's center x/y, its rendered scale, rotation
// and opacity, plus any number you expose yourself.
//
//   node graph.mjs <piece.html> --track "#hero"                       x, y, scale, opacity of #hero
//   node graph.mjs <piece.html> --track "#hero,.card:nth-child(2)" --props x,scale
//   node graph.mjs <piece.html> --expr "window.debug.blobRadius"      any JS expression, per frame
//   options: --range 0-120 --marks 60,84 (dashed lines at frames) --size WxH --fps N --query k=v --gpu --out dir
//
// Writes graph.png and graph.csv. Straight lines in a curve = linear motion; sharp corners =
// dead starts and stops; the velocity line should rise and fall smoothly through every move.
import { join, resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import { parseArgs, parseSize, launchBrowser, openPiece, seek, pickFrames, ensureDir, defaultOutDir } from './lib/common.mjs';
import { chart } from './lib/compose.mjs';

const args = parseArgs();
const file = args._[0];
if (!file || !(args.track || args.expr)) { console.log('usage: node graph.mjs <piece.html> --track "#hero" [--props x,y,scale,rotate,opacity] | --expr "window.debug.value"'); process.exit(1); }

const selectors = args.track ? String(args.track).split(',').map((s) => s.trim()) : [];
const props = String(args.props || 'x,y,scale,opacity').split(',');
const exprs = args.expr ? String(args.expr).split(';;') : [];

const browser = await launchBrowser({ gpu: !!args.gpu });
try {
  const { page, spec } = await openPiece(browser, file, { size: parseSize(args.size), fps: args.fps, query: args.query });
  const N = Math.round(spec.duration * spec.fps);
  const picks = args.range ? pickFrames(args, spec) : Array.from({ length: N }, (_, f) => ({ frame: f, t: f / spec.fps }));
  const series = {};
  const rows = [];
  for (const p of picks) {
    await seek(page, p.t);
    const sample = await page.evaluate(({ selectors, props, exprs }) => {
      const out = {};
      for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (!el) { out[`${sel} missing`] = 0; continue; }
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const m = new DOMMatrixReadOnly(cs.transform === 'none' ? undefined : cs.transform);
        // scale and rotate come from the element's own transform (exact, excludes parents);
        // x/y/w/h are the rendered box (includes parents, e.g. a camera wrapper).
        const v = {
          x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height,
          scale: Math.hypot(m.a, m.b), rotate: (Math.atan2(m.b, m.a) * 180) / Math.PI, opacity: Number(cs.opacity),
        };
        for (const k of props) out[`${sel} ${k}`] = v[k];
      }
      for (const e of exprs) { try { out[e] = Number((0, eval)(e)); } catch { out[e] = NaN; } }
      return out;
    }, { selectors, props, exprs });
    rows.push({ frame: p.frame, ...sample });
    for (const [k, v] of Object.entries(sample)) (series[k] ||= []).push(v);
  }
  const dir = ensureDir(resolve(args.out || defaultOutDir(file)));
  const keys = Object.keys(series);
  writeFileSync(join(dir, 'graph.csv'), ['frame,' + keys.map((k) => JSON.stringify(k)).join(','), ...rows.map((r) => [r.frame, ...keys.map((k) => r[k])].join(','))].join('\n'));
  const marks = args.marks ? String(args.marks).split(',').map(Number).map((f) => f - (picks[0]?.frame || 0)) : [];
  await chart(browser, series, { fps: spec.fps, title: `motion graph <span>${file.split(/[\\/]/).pop()}</span>`, out: join(dir, 'graph.png'), marks, start: picks[0]?.frame || 0 });
  console.log(`  -> ${join(dir, 'graph.png')}\n  -> ${join(dir, 'graph.csv')}`);
} finally {
  await browser.close();
}
