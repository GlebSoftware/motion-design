// save-piece.mjs: copy a finished piece from any project into the library gallery so it is never lost:
// the code, the director prompt that produced it (with its Part C build log), and a PROCESS.md another
// agent can follow to rebuild or adapt it. Renders a poster and a contact sheet when the piece is a
// standalone HTML file, writes piece.json + README.md, rebuilds the catalog, and with --push commits and
// pushes the piece to GitHub (github.com/GlebSoftware/motion-design, a PUBLIC repo).
//
//   node save-piece.mjs <piece.html | folder | file> --title "Liquid Chrome" --kind video|web|both
//        [--prompt x.director.md]        the director prompt as built (saved as prompt.md). Without it, a
//                                        sibling *.director.md is used, else prompts/directed/*-<slug>.director.md
//        [--process PROCESS.md]          how it was made (saved as PROCESS.md; a stub is written if missing)
//        [--project "C:\path\to\project"] [--engine seek|css|canvas|three|motion|motion-react|r3f|gsap|remotion]
//        [--tags "loop,3d"] [--notes "why it is worth keeping"]
//        [--also file1,file2]             extra files (components, tokens, data, score.wav)
//        [--poster shot.png]              use an existing image as the poster (pieces that need their app to run)
//        [--stills sheet.jpg]             the named-stills review sheet (saved as stills-sheet.jpg)
//        [--perf perf.json]               perf.mjs results (web and both)
//        [--update] [--no-render] [--push] [--big] [--allow-pii]
//
// Single HTML files keep their relative assets: any src/href that is not http(s)/data is copied too.
//
// Because the repo is public, every save is checked before anything is pushed:
//   PII and secrets  emails, phone numbers, tokens (github_pat_, ghp_, sk-, AKIA, AIza, xox), private keys,
//                    contact files (.vcf, resume/CV, .env, .pem). Hits are listed (masked); --push is refused
//                    while any remain, unless Gleb confirms they are public with --allow-pii.
//   size             code and data over 1 MB warn; over 10 MB is refused without --big (the HTML is the
//                    master: no MP4/GIF masters, no frame folders).
//   fonts            .ttf/.otf/.woff/.woff2 without a license file next to them warn (swap to Geist).
//   build log        a stub PROCESS.md or an empty Part C in the prompt warns.
// --push stages only this piece's folder, the catalog, its library prompt and the skills mirror.
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync, copyFileSync, readdirSync } from 'node:fs';
import { join, resolve, basename, dirname, extname, relative, normalize, isAbsolute, sep } from 'node:path';
import { parseArgs, launchBrowser, openPiece, captureAt, pickFrames, LIBRARY_DIR, pad, fmtT } from './lib/common.mjs';
import { grid } from './lib/compose.mjs';
import { buildCatalog, parseDirectorHeader } from './catalog.mjs';
import { syncLibrary } from './lib/git.mjs';

const args = parseArgs();
const KINDS = ['video', 'web', 'both'];
const USAGE = 'usage: node save-piece.mjs <piece.html|folder|file> --title "Name" --kind video|web|both [--prompt x.director.md] [--process PROCESS.md] [--project path] [--engine x] [--tags a,b] [--notes "..."] [--also f1,f2] [--poster img] [--stills sheet.jpg] [--perf perf.json] [--update] [--no-render] [--push] [--big] [--allow-pii]';
const src = args._[0] && resolve(args._[0]);
if (!src || !existsSync(src) || !args.title || !KINDS.includes(String(args.kind))) {
  console.log(USAGE);
  if (src && existsSync(src) && args.title) console.log('  --kind is required: video, web or both');
  process.exit(1);
}

const MB = 1024 * 1024;
const fmtMB = (b) => (b / MB).toFixed(b < 10 * MB ? 2 : 1);
const warnings = [];
const warn = (m) => { warnings.push(m); console.warn(`  warn: ${m}`); };

const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 60);
// The local date, so the folder matches the director prompt's <yyyy-mm-dd>-<slug> after 8 pm too.
const now = new Date();
const date = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const slug = slugify(args.slug || args.title);
let dest = join(LIBRARY_DIR, 'gallery', `${date}-${slug}`);
if (existsSync(dest) && !args.update) { let i = 2; while (existsSync(`${dest}-${i}`)) i++; dest = `${dest}-${i}`; }
const folder = basename(dest);
const rel = (p) => relative(LIBRARY_DIR, p).split(sep).join('/');

// ---- plan the copy; nothing is written until the size guard passes ---------------------------------
const SKIP = new Set(['node_modules', '.git', 'out', 'dist', '.next', '.cache', 'frames', '_gifframes', '_sub']);
const plan = [];   // { from, to (relative to dest), review (images that do not count toward the size cap) }
const files = [];  // file groups listed in piece.json
const walk = (dir, toPrefix) => {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, `${toPrefix}${name}/`);
    else plan.push({ from: p, to: `${toPrefix}${name}` });
  }
};
const isDir = statSync(src).isDirectory();
let entry = null;
if (isDir) {
  walk(src, 'code/');
  const htmls = readdirSync(src).filter((f) => /\.html?$/i.test(f) && statSync(join(src, f)).isFile());
  const html = htmls.find((f) => f === 'index.html') || htmls[0];
  entry = html ? `code/${html}` : null;
  files.push('code/');
} else if (/\.html?$/i.test(src)) {
  entry = 'index.html';
  plan.push({ from: src, to: entry });
  files.push(entry);
  const html = readFileSync(src, 'utf8');
  const refs = [...html.matchAll(/(?:src|href)\s*=\s*["']([^"'#?]+)["']/g)].map((m) => m[1]).filter((r) => !/^(https?:|data:|mailto:|tel:|\/\/|#)/.test(r));
  for (const r of new Set(refs)) {
    const from = resolve(dirname(src), r);
    const to = normalize(r).split(sep).join('/');
    if (!existsSync(from) || statSync(from).isDirectory() || to.startsWith('..') || isAbsolute(to)) continue;
    plan.push({ from, to });
    files.push(to);
  }
} else {
  plan.push({ from: src, to: `code/${basename(src)}` });
  files.push(`code/${basename(src)}`);
}
for (const extra of String(args.also || '').split(',').map((s) => s.trim()).filter(Boolean)) {
  const from = resolve(extra);
  if (!existsSync(from)) { warn(`missing --also file: ${extra}`); continue; }
  const to = entry === 'index.html' ? basename(from) : `code/${basename(from)}`;
  if (statSync(from).isDirectory()) walk(from, `${to}/`); else plan.push({ from, to });
  files.push(to);
}

// The director prompt: --prompt, else a sibling *.director.md, else the library prompt with this slug.
function findPrompt() {
  const near = isDir ? src : dirname(src);
  const sib = readdirSync(near).filter((f) => f.endsWith('.director.md'));
  if (sib.length === 1) return { path: join(near, sib[0]), how: 'found next to the piece' };
  if (sib.length > 1) {
    const m = sib.find((f) => f.includes(slug));
    if (m) return { path: join(near, m), how: 'found next to the piece (slug match)' };
    warn(`several *.director.md next to the piece (${sib.join(', ')}); pass --prompt to choose one`);
    return null;
  }
  const lib = join(LIBRARY_DIR, 'prompts', 'directed');
  const hits = existsSync(lib) ? readdirSync(lib).filter((f) => f.endsWith(`-${slug}.director.md`)).sort().reverse() : [];
  return hits.length ? { path: join(lib, hits[0]), how: 'found in prompts/directed by slug' } : null;
}
let prompt = null;
if (args.prompt) {
  if (existsSync(resolve(args.prompt))) prompt = { path: resolve(args.prompt), how: '--prompt' };
  else warn(`missing --prompt file: ${args.prompt}`);
} else prompt = findPrompt();
if (prompt) { plan.push({ from: prompt.path, to: 'prompt.md' }); console.log(`  prompt: ${prompt.path} (${prompt.how})`); }
else warn('no director prompt saved (pass --prompt <file>.director.md); the gallery keeps the prompt as the receipts');

const optional = [
  ['process', () => 'PROCESS.md', false],
  ['stills', (p) => `stills-sheet${extname(p).toLowerCase()}`, true],
  ['perf', () => 'perf.json', false],
  ['poster', (p) => `poster${extname(p).toLowerCase()}`, true],
];
for (const [flag, name, review] of optional) {
  if (!args[flag]) continue;
  const p = resolve(String(args[flag]));
  if (!existsSync(p)) { warn(`missing --${flag} file: ${args[flag]}`); continue; }
  plan.push({ from: p, to: name(p), review });
}

// ---- size guard ------------------------------------------------------------------------------------
const sized = plan.filter((x) => !x.review).map((x) => ({ ...x, bytes: statSync(x.from).size }));
const total = sized.reduce((a, x) => a + x.bytes, 0);
const biggest = (n) => [...sized].sort((a, b) => b.bytes - a.bytes).slice(0, n).map((x) => `${x.to} ${fmtMB(x.bytes)} MB`).join(', ');
if (total > 10 * MB && !args.big) {
  console.error(`  refused: code and data come to ${fmtMB(total)} MB (cap 10 MB without --big; aim for about 1 MB). Biggest: ${biggest(5)}`);
  console.error('  The HTML is the master: leave MP4/GIF masters, frame folders and large media out and re-render from code. Gleb can approve a big piece with --big.');
  process.exit(1);
}
if (total > 1 * MB) warn(`code and data come to ${fmtMB(total)} MB (over 1 MB needs Gleb's OK). Biggest: ${biggest(3)}`);

// ---- write --------------------------------------------------------------------------------------------
mkdirSync(dest, { recursive: true });
// A library prompt records where its piece went: STATUS saved, GALLERY <folder> (director-prompt.md section 3).
if (prompt && dirname(prompt.path) === join(LIBRARY_DIR, 'prompts', 'directed')) {
  const lines = readFileSync(prompt.path, 'utf8').split('\n');
  let changed = false;
  for (let i = 0; i < Math.min(lines.length, 25); i++) {
    if (!lines[i].startsWith('>')) continue;
    const before = lines[i];
    lines[i] = lines[i].replace(/(STATUS:\s*)[a-z]+/, '$1saved')
      .replace(/(GALLERY:)[^·\r\n]*/, (m, a, off, str) => `${a} gallery/${folder}${str[off + m.length] === '·' ? '  ' : ''}`);
    if (lines[i] !== before) changed = true;
  }
  if (changed) { writeFileSync(prompt.path, lines.join('\n')); console.log(`  prompt header: STATUS saved, GALLERY gallery/${folder}`); }
}
for (const x of plan) {
  const to = join(dest, x.to);
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(x.from, to);
}
if (!existsSync(join(dest, 'PROCESS.md'))) {
  writeFileSync(join(dest, 'PROCESS.md'), [
    `# How "${args.title}" was made`, '',
    '_Fill in the bare minimum another agent needs to rebuild or adapt this piece._', '',
    '## Start point', '- Template or earlier piece it started from:', '- Engine and pinned versions:', '',
    '## Build steps', '1. ', '',
    '## Review rounds (frame numbers and what changed)', '- ', '',
    '## Render / ship', '```bash', '', '```', '',
    '## To adapt it', '- Change copy/colors in: ', '- Retime in: ', '- Watch out for: ', '',
    '## Resources', '- Disk and RAM before and after; heaviest step:', '',
  ].join('\n'));
}

// ---- poster + contact sheet ----------------------------------------------------------------------------
let spec = {};
if (entry && !args.poster && !args['no-render']) {
  const browser = await launchBrowser({ gpu: args.engine === 'three' || args.engine === 'r3f' || !!args.gpu, label: `save-piece ${args.title}` });
  try {
    const { page, spec: s } = await openPiece(browser, join(dest, entry));
    spec = s;
    const posterT = typeof s.poster === 'number' ? s.poster : s.duration * 0.5;
    writeFileSync(join(dest, 'poster.png'), await captureAt(page, posterT));
    const items = [];
    for (const p of pickFrames({}, s, 12)) items.push({ png: await captureAt(page, p.t), label: `f ${pad(p.frame)}`, sub: fmtT(p.t) });
    await grid(browser, items, { cols: 4, cellWidth: 360, title: `${args.title} <span>${s.width}x${s.height} · ${s.fps} fps · ${s.duration}s</span>`, out: join(dest, 'contact.png') });
  } catch (e) {
    warn(`could not render poster/contact: ${e.message}`);
  } finally {
    await browser.close();
  }
}

// ---- walk what landed in the folder ---------------------------------------------------------------------
const listDest = (dir = dest, out = []) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) listDest(p, out); else out.push(p);
  }
  return out;
};

// fonts without a license file next to them (or anywhere above them inside the piece)
const LICENSE = /^(licen[cs]e|ofl|copying|font[-_ ]?licen[cs]e)/i;
for (const f of listDest().filter((p) => /\.(ttf|otf|woff2?)$/i.test(p))) {
  let dir = dirname(f), found = false;
  while (!found && dir.startsWith(dest)) {
    found = readdirSync(dir).some((n) => LICENSE.test(n));
    if (dir === dest) break;
    dir = dirname(dir);
  }
  if (!found) warn(`font ${rel(f).replace(`gallery/${folder}/`, '')} has no license file: swap it to Geist (and note it in PROCESS.md), or add its license; the gallery is public`);
}

// the prompt: director {type, genre, scope, modules, status} and an empty Part C
let director = null;
if (existsSync(join(dest, 'prompt.md'))) {
  const text = readFileSync(join(dest, 'prompt.md'), 'utf8');
  const h = parseDirectorHeader(text);
  director = { type: h.type, genre: h.genre, scope: h.scope, modules: h.modules, status: h.status };
  if (h.type && h.type !== args.kind) warn(`--kind ${args.kind} differs from the prompt's TYPE ${h.type}`);
  const m = text.match(/^# Part C\. Build log[^\n]*\n([\s\S]*?)(?=^# (?!#)|$(?![\s\S]))/m);
  const body = m ? m[1].split('\n').map((l) => l.trim()).filter((l) => l && !/^<[^>]*>?$/.test(l) && !/^<!--/.test(l) && !/^_.*_$/.test(l)) : [];
  if (!m) warn('prompt.md has no "# Part C. Build log": motion-design writes it before saving (director-prompt.md section 8)');
  else if (!body.length) warn('Part C (the build log) is empty: fill C1 to C8 in the library prompt and save again with --update');
}
const processText = readFileSync(join(dest, 'PROCESS.md'), 'utf8');
if (processText.includes('_Fill in the bare minimum') || processText.replace(/\s+/g, ' ').length < 300) warn('PROCESS.md is a stub: fill in the start point, build steps, review rounds, render commands and how to adapt it');

const poster = readdirSync(dest).find((f) => /^poster\.(png|jpe?g|webp)$/.test(f)) || null;
const stills = readdirSync(dest).find((f) => /^stills-sheet\./.test(f)) || null;
let perfSummary;
if (existsSync(join(dest, 'perf.json'))) { try { perfSummary = JSON.parse(readFileSync(join(dest, 'perf.json'), 'utf8')).summary; } catch { warn('perf.json is not valid JSON'); } }

const meta = {
  title: args.title, slug, date, kind: args.kind,
  engine: args.engine || (entry ? 'html' : extname(src).slice(1)),
  tags: String(args.tags || '').split(',').map((s) => s.trim()).filter(Boolean),
  // The repo is public: the project's folder name only, never an absolute path with the Windows user in it.
  source: { project: basename(resolve(args.project || (isDir ? src : dirname(src)))) },
  entry, files, poster, contact: existsSync(join(dest, 'contact.png')) ? 'contact.png' : null,
  stills, perf: existsSync(join(dest, 'perf.json')) ? 'perf.json' : null, perfSummary,
  prompt: existsSync(join(dest, 'prompt.md')) ? 'prompt.md' : null, process: 'PROCESS.md', director,
  width: spec.width, height: spec.height, fps: spec.fps, duration: spec.duration, loop: spec.loop,
  notes: args.notes || '',
};

writeFileSync(join(dest, 'README.md'), [
  `# ${args.title}`, '',
  meta.notes || '', '',
  `- **Kind:** ${meta.kind}${director?.genre ? ` (${director.genre})` : ''} · **Engine:** ${meta.engine}${spec.width ? ` · ${spec.width}x${spec.height} · ${spec.fps} fps · ${spec.duration}s${spec.loop ? ' · loop' : ''}` : ''}`,
  `- **Saved:** ${date} from \`${meta.source.project}\``,
  meta.tags.length ? `- **Tags:** ${meta.tags.join(', ')}` : null,
  `- **Director prompt:** ${meta.prompt ? '[prompt.md](prompt.md)' : 'none saved'} · **How it was made:** [PROCESS.md](PROCESS.md)${meta.perf ? ' · **Perf:** [perf.json](perf.json)' : ''}`,
  '',
  poster ? `![poster](${poster})` : null,
  entry ? `\nPreview: open \`${entry}\` in Chrome (Space play/pause, arrows step frames; \`?t=2.5\` freezes a frame). Render: \`node ../../lab/render.mjs ${entry}\` from this folder.` : `\nFiles: ${files.map((f) => `\`${f}\``).join(', ')}`,
  meta.contact ? '\n![contact sheet](contact.png)' : null,
  stills ? `\n![named stills](${stills})` : null,
  '',
].filter((l) => l !== null).join('\n'));

// ---- PII and secrets scan (the repo is public) -------------------------------------------------------------
const BINARY = /\.(png|jpe?g|webp|gif|avif|ico|bmp|mp4|mov|webm|mp3|wav|ogg|m4a|flac|ttf|otf|woff2?|glb|bin|ktx2|hdr|exr|zip|gz|7z|pdf)$/i;
const NOT_EMAIL_TLD = /^(png|jpe?g|webp|gif|svg|avif|js|mjs|cjs|ts|tsx|jsx|css|json|html?|md|wasm|glb|gltf|hdr|woff2?|ttf|otf)$/i;
const PUBLIC_EMAIL = /(^|[.@])(example\.(com|org|net)|users\.noreply\.github\.com|anthropic\.com)$|^(no-?reply|noreply)@/i;
const RULES = [
  { kind: 'email', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.([A-Za-z]{2,})/g, ok: (m) => NOT_EMAIL_TLD.test(m[1]) || PUBLIC_EMAIL.test(m[0]) || /@\d+x\./.test(m[0]) },
  // Phone shapes only (+country code, "(555) 123-4567", "555-123-4567" with one repeated separator), so SVG
  // path data and number lists stay quiet.
  { kind: 'phone', re: /(?<![\w.+\/-])\+\d{1,3}[ .-]?(?:\(\d{1,4}\)[ .-]?)?\d{1,4}(?:[ .-]\d{2,4}){1,4}(?![\w.%])/g, ok: (m) => { const d = m[0].replace(/\D/g, '').length; return d < 9 || d > 15; } },
  { kind: 'phone', re: /(?<![\w.])\(\d{3}\) ?\d{3}[ .-]\d{4}(?![\w.])|(?<![\w.-])\d{3}([.-])\d{3}\1\d{4}(?![\w.-])/g },
  { kind: 'tel link', re: /\btel:\+?[\d ().-]{6,}/g },
  { kind: 'GitHub token', re: /\b(?:github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{30,})/g },
  { kind: 'API key (sk-)', re: /(?<![A-Za-z0-9])sk-[A-Za-z0-9_-]{20,}/g, ok: (m) => !/\d/.test(m[0]) || !/[A-Za-z]/.test(m[0].slice(3)) },
  { kind: 'AWS key', re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { kind: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { kind: 'Slack token', re: /\bxox[abprs]-[A-Za-z0-9-]{10,}/g },
  { kind: 'private key', re: /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/g },
  { kind: 'secret assignment', re: /\b(?:api[_-]?key|apikey|secret[_-]?key|client[_-]?secret|access[_-]?token|auth[_-]?token|password|passwd)\s*[:=]\s*["'][^"'\s]{12,}["']/gi },
];
const FILE_RULES = [
  { kind: 'contact card', re: /\.vcf$/i },
  { kind: 'resume or CV', re: /(^|[\\/_. -])(resume|r[eé]sum[eé]|cv)([\\/_. -][^\\/]*)?\.(pdf|docx?|html?|md)$/i },
  { kind: 'secrets file', re: /(^|[\\/])\.env(\.[\w-]+)?$|\.(pem|key|p12|pfx)$/i },
];
const mask = (s) => (s.length <= 6 ? '***' : `${s.slice(0, 3)}***${s.slice(-2)}`);
const hits = [];
for (const f of listDest()) {
  const name = rel(f).replace(`gallery/${folder}/`, '');
  for (const r of FILE_RULES) if (r.re.test(f)) hits.push({ file: name, line: 0, kind: r.kind, sample: basename(f) });
  if (BINARY.test(f) || statSync(f).size > 5 * MB) continue;
  const buf = readFileSync(f);
  if (buf.subarray(0, 8000).includes(0)) continue;
  const lines = buf.toString('utf8').split('\n');
  for (let i = 0; i < lines.length; i++) {
    for (const r of RULES) {
      for (const m of lines[i].matchAll(r.re)) {
        if (r.ok && r.ok(m)) continue;
        hits.push({ file: name, line: i + 1, kind: r.kind, sample: mask(m[0]) });
      }
    }
  }
}
meta.scan = { at: new Date().toISOString(), hits: hits.length };
writeFileSync(join(dest, 'piece.json'), JSON.stringify(meta, null, 2));
if (hits.length) {
  console.warn(`  PII/secret scan: ${hits.length} hit(s) (masked):`);
  for (const h of hits.slice(0, 40)) console.warn(`    ${h.file}${h.line ? `:${h.line}` : ''}  ${h.kind}  ${h.sample}`);
  if (hits.length > 40) console.warn(`    ... and ${hits.length - 40} more`);
} else console.log('  PII/secret scan: clean');

const { gallery } = buildCatalog();
console.log(`  saved -> ${dest}\n  ${files.length} file group(s), ${fmtMB(total)} MB of code and data${poster ? `, ${poster}` : ''}${meta.contact ? ', contact.png' : ''}${stills ? `, ${stills}` : ''}${meta.prompt ? ', prompt.md' : ''}${meta.perf ? ', perf.json' : ''}; gallery now has ${gallery.length} piece(s)`);
if (warnings.length) console.warn(`  ${warnings.length} warning(s) above`);

if (args.push) {
  if (hits.length && !args['allow-pii']) {
    console.error(`  not pushed: the scan found ${hits.length} hit(s) and the repo is public. The piece is saved locally only.`);
    console.error('  Remove or replace them (sample data, [contact]) and run again with --update --push. If Gleb confirms every hit is public on purpose, add --allow-pii.');
    console.error(`  Until then, keep gallery/${folder} out of any \`git add -A\`.`);
    process.exit(2);
  }
  const paths = [`gallery/${folder}`, 'CATALOG.md', 'catalog.js', 'skills'];
  if (prompt && prompt.path.startsWith(LIBRARY_DIR + sep)) paths.push(rel(prompt.path));
  await syncLibrary(`gallery: ${args.update ? 'update' : 'add'} ${args.title}`, paths);
} else if (hits.length) {
  console.warn(`  the scan found ${hits.length} hit(s): fix them before this piece is pushed`);
}
