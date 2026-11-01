// inline-kit.mjs: refresh the inline motion-kit player inside one or more pieces.
// Pieces stay single self-contained files; this keeps their player block in sync with
// kit/player.js. The block is everything between the two marker comments:
//   <!-- motion-kit:player -->  ...  <!-- /motion-kit:player -->
//
//   node inline-kit.mjs <piece.html> [more.html ...]
//   node inline-kit.mjs --all            every templates/*/*.html and gallery/*/*.html
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs, LIBRARY_DIR } from './lib/common.mjs';

const args = parseArgs();
const CRLF = String.fromCharCode(13, 10), LF = String.fromCharCode(10);
const player = readFileSync(join(LIBRARY_DIR, 'kit', 'player.js'), 'utf8').trim().split(CRLF).join(LF);
const block = `<!-- motion-kit:player -->\n<script>\n${player}\n</script>\n<!-- /motion-kit:player -->`;
const re = /<!--\s*motion-kit:player\s*-->[\s\S]*<!--\s*\/motion-kit:player\s*-->/;   // one block per file: first open marker to last close marker

let files = args._;
if (args.all) {
  files = [];
  for (const root of ['templates', 'gallery']) {
    const dir = join(LIBRARY_DIR, root);
    if (!existsSync(dir)) continue;
    for (const d of readdirSync(dir)) {
      const sub = join(dir, d);
      if (!statSync(sub).isDirectory()) continue;
      for (const f of readdirSync(sub)) if (f.endsWith('.html')) files.push(join(sub, f));
    }
  }
}
if (!files.length) { console.log('usage: node inline-kit.mjs <piece.html ...> | --all'); process.exit(1); }

for (const f of files) {
  const src = readFileSync(f, 'utf8');
  if (!re.test(src)) { console.log(`  skip (no player markers): ${f}`); continue; }
  // The block takes the file's own line endings, and a function replacement keeps any $ in the player literal.
  const eol = src.slice(0, src.search(re)).includes(CRLF) ? CRLF : LF;   // judged outside the old block
  const next = src.replace(re, () => block.split(LF).join(eol));
  if (next !== src) { writeFileSync(f, next); console.log(`  updated: ${f}`); } else console.log(`  current: ${f}`);
}
