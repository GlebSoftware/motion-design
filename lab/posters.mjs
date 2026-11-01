// posters.mjs: (re)render poster.png and contact.png for every video or dual-mode template, so index.html
// and CATALOG.md can show them. Gallery pieces get theirs from save-piece.mjs.
//
//   node posters.mjs [slug ...]
//
// The browser gets hardware WebGL (a heavy job) only when a picked template's engine is three; a run over
// 2D templates alone stays light, so it still runs on a day when heavy jobs are refused.
import { readdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launchBrowser, openPiece, captureAt, pickFrames, LIBRARY_DIR, pad, fmtT, parseArgs } from './lib/common.mjs';
import { grid } from './lib/compose.mjs';
import { buildCatalog } from './catalog.mjs';

const only = parseArgs()._;
const root = join(LIBRARY_DIR, 'templates');
const picks = [];
for (const slug of readdirSync(root)) {
  if (only.length && !only.includes(slug)) continue;
  const metaPath = join(root, slug, 'template.json');
  if (!existsSync(metaPath)) continue;
  const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
  if (meta.kind !== 'video' && meta.kind !== 'both') continue;
  picks.push({ slug, meta });
}
if (!picks.length) { console.log('  no video or dual-mode templates matched'); process.exit(0); }
const gpu = picks.some((p) => p.meta.engine === 'three');
const browser = await launchBrowser({ gpu, label: `posters ${picks.map((p) => p.slug).join(' ')}` });
try {
  for (const { slug, meta } of picks) {
    const { page, spec, context } = await openPiece(browser, join(root, slug, meta.entry || 'index.html'));
    writeFileSync(join(root, slug, 'poster.png'), await captureAt(page, typeof spec.poster === 'number' ? spec.poster : spec.duration / 2));
    const items = [];
    for (const p of pickFrames({}, spec, 12)) items.push({ png: await captureAt(page, p.t), label: `f ${pad(p.frame)}`, sub: fmtT(p.t) });
    await grid(browser, items, { cols: 4, cellWidth: 360, title: `${meta.title} <span>${spec.width}x${spec.height} · ${spec.fps} fps · ${spec.duration}s</span>`, out: join(root, slug, 'contact.png') });
    await context.close();
    console.log(`  ${slug}: poster.png, contact.png`);
  }
} finally {
  await browser.close();
}
buildCatalog();
