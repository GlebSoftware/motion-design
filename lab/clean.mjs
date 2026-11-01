// clean.mjs: find disposable motion-work output and (only with --yes) delete it.
// Lists first, always: nothing is removed without a reviewed list.
//
//   node clean.mjs [dir ...]            list render outputs under the library and the given project dirs
//   node clean.mjs [dir ...] --yes      delete exactly what the list shows
//   options: --older 3 (days; default 0 = any age)
//
// Disposable: the render folders inside an out/ (each holds render.json, frames/ or stills/), loose
// PNG, MP4 and GIF files directly in an out/, _sub/, _gifframes/ and *.palette.png. Listed one by one,
// so a standalone prototype kept under out/<slug>/ survives: a folder holding index.html or a .keep
// file is source (its own nested out/ is still checked). Never touched: gallery/, templates/, kit/,
// prompts/, any source file, node_modules (regenerable, but large and project-owned: remove those yourself).
import { readdirSync, statSync, existsSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs, LIBRARY_DIR } from './lib/common.mjs';

const args = parseArgs();
const roots = [LIBRARY_DIR, ...args._.map((d) => resolve(d))];
const olderMs = Number(args.older || 0) * 86400000;
const SKIP = new Set(['node_modules', '.git', 'gallery', 'kit', 'prompts', 'vendor', '.next']);
const found = [];

function size(p) {
  let s = 0;
  try {
    const st = statSync(p);
    if (st.isFile()) return st.size;
    for (const e of readdirSync(p)) s += size(join(p, e));
  } catch {}
  return s;
}

function add(p) {
  if (Date.now() - statSync(p).mtimeMs >= olderMs) found.push({ path: p, bytes: size(p) });
}

// Inside an out/: each render folder is its own entry; a prototype folder (index.html or .keep) is kept.
function walkOut(out, depth) {
  let entries;
  try { entries = readdirSync(out, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const p = join(out, e.name);
    if (!e.isDirectory()) { if (/\.(png|jpe?g|mp4|gif|webm|wav)$/i.test(e.name)) add(p); continue; }
    if (SKIP.has(e.name)) continue;
    const isSource = existsSync(join(p, 'index.html')) || existsSync(join(p, '.keep'));
    const isRender = ['render.json', 'frames', 'stills'].some((k) => existsSync(join(p, k)));
    if (isRender && !isSource) add(p);
    else walk(p, depth + 1);
  }
}

function walk(dir, depth = 0) {
  if (depth > 6) return;
  let entries;
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP.has(e.name)) continue;
      if (e.name === 'out') { walkOut(p, depth); continue; }
      if (['_sub', '_gifframes', '_blend'].includes(e.name)) { add(p); continue; }
      walk(p, depth + 1);
    } else if (/\.palette\.png$/.test(e.name)) found.push({ path: p, bytes: size(p) });
  }
}

for (const r of roots) if (existsSync(r)) walk(r);
const total = found.reduce((s, f) => s + f.bytes, 0);
if (!found.length) { console.log('  nothing disposable found'); process.exit(0); }
console.log(`${args.yes ? 'deleting' : 'would delete'} ${found.length} item(s), ${(total / 1048576).toFixed(1)} MB:`);
for (const f of found.sort((a, b) => b.bytes - a.bytes)) console.log(`  ${(f.bytes / 1048576).toFixed(1).padStart(8)} MB  ${f.path}`);
if (!args.yes) { console.log('  (nothing deleted; re-run with --yes after reviewing the list)'); process.exit(0); }
for (const f of found) rmSync(f.path, { recursive: true, force: true });
console.log('  done');
