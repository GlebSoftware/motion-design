// lint-director.mjs: the auto rows of the director-prompt rubric (motion-director's rubric.md auto rows).
//
//   node lint-director.mjs <file.director.md> [--json] [--all]
//
// Rows: G1 sections for TYPE, G3 adjectives carry numbers, G4 no U+2013/U+2014 (plus hedge and "X, not Y" WARNs),
// G5 one value per token, G10 density (Part A lines, prose words; WARN only), V1 frame math, V2 beats on the grid
// (and every "beat N (f M)" pair in B4 and B6), V4 holds from the landing and words per shot (A4 "labels" exempt
// from the word cap), V6 palette and contrast, W1 component blocks complete. TYPE comes from the header (> TYPE: video | web | both); rows that do not apply print n/a.
// Pointed at prompts/director-prompt.md it lints the blank template inside the ````markdown fence, with line
// numbers from the contract file (the blank template fails G1 on its placeholders, as it should).
// --json prints every finding as JSON; text output lists the first 12 findings per row (--all lists all).
// Light job: no browser, no lock. Exit 1 when any row FAILs.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from './lib/common.mjs';

const args = parseArgs();
const file = args._[0];
if (!file) { console.log('usage: node lint-director.mjs <file.director.md> [--json] [--all]'); process.exit(1); }

const raw = readFileSync(resolve(file), 'utf8');
const allLines = raw.split(/\r?\n/);

// ---- the body to lint: the file itself, or the blank template inside the contract file ---------------------
let lines = allLines, offset = 0, source = 'file';
{
  const isPrompt = (arr) => arr.some((l) => /^#\s+Part A\./.test(l));
  const start = allLines.findIndex((l) => /^````markdown\s*$/.test(l));
  if (start >= 0 && !isPrompt(allLines.slice(0, start))) {
    let end = allLines.findIndex((l, i) => i > start && /^````\s*$/.test(l));
    if (end < 0) end = allLines.length;
    const inner = allLines.slice(start + 1, end);
    if (isPrompt(inner)) { lines = inner; offset = start + 1; source = `template fence, lines ${start + 2} to ${end}`; }
  }
}
const LN = (i) => i + 1 + offset;   // index in `lines` -> line number in the file

// ---- helpers -------------------------------------------------------------------------------------------
const HEX_RE = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
const isRow = (l) => /^\s*\|/.test(l);
const isSep = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
const cells = (l) => l.trim().replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map((c) => c.trim());
const stripCode = (l) => l.replace(/`[^`]*`/g, (m) => ' '.repeat(m.length));
const stripQuotes = (l) => l.replace(/"[^"\n]*"|\u201c[^\u201d\n]*\u201d|'[^'\n]{2,}'(?![a-z])/g, (m) => ' '.repeat(m.length));
const num = (s) => (s === undefined || s === null ? NaN : Number(String(s).replace(/,/g, '')));
const range = (s) => {
  const m = String(s || '').match(/(-?\d+(?:\.\d+)?)\s*(?:to|-)\s*(-?\d+(?:\.\d+)?)/);
  if (m) return [num(m[1]), num(m[2])];
  const one = String(s || '').match(/-?\d+(?:\.\d+)?/);
  return one ? [num(one[0]), num(one[0])] : null;
};
const words = (s) => String(s || '').replace(/^["\u201c']|["\u201d']$/g, '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
// A COMPONENT block field label ("TRIGGER.", "- **MOBILE:**"); W1 reads the fields, G5 reads STATES to its end.
const FIELD_LABEL = /^\s*(?:[-*]\s+)?\**\s*(TRIGGER|FRAME|SCROLL MAP|STATES\s*\/\s*SHOTS|STATES|SHOTS|INPUT|MOBILE|REDUCED|FALLBACK|A11Y|PERF|NEVER|LAB|QA|MODULE)\s*[.:]\**(?:\s+(.*))?$/;
const fmt = (v, d = 2) => (Number.isFinite(v) ? Number(v.toFixed(d)).toString() : 'n/a');

// WCAG 2.x relative luminance and contrast ratio
function rgb(hex) {
  let h = hex.replace('#', '');
  if (h.length <= 4) h = h.slice(0, 3).split('').map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function luminance(hex) {
  const f = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const [r, g, b] = rgb(hex);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// ---- structure: header, regions, sections, fences ------------------------------------------------------
const region = new Array(lines.length).fill('header');
const sections = {};                       // 'A1' -> { title, start, end } (start = heading index)
const inFence = new Array(lines.length).fill(false);
{
  let fence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) { inFence[i] = true; fence = !fence; continue; }
    inFence[i] = fence;
  }
  let cur = 'header', part = '';
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    let m;
    if ((m = l.match(/^#\s+(.*)$/)) && i > 0) {
      const t = m[1];
      if (/^Part A\b/i.test(t)) { part = 'A'; cur = 'partA'; }
      else if (/^Part B\b/i.test(t)) { part = 'B'; cur = 'partB'; }
      else if (/^Part C\b/i.test(t)) { part = 'C'; cur = 'partC'; }
      else if (/^Receipts\b/i.test(t)) { part = 'R'; cur = 'receipts'; }
      else if (/^Archive\b/i.test(t)) { part = 'X'; cur = 'archive'; }
    } else if ((m = l.match(/^##\s+([AB]\d{1,2})\.\s*(.*)$/)) && (part === 'A' || part === 'B' || part === '')) {
      cur = m[1].toUpperCase();
      if (!sections[cur]) sections[cur] = { title: m[2].trim(), start: i, end: lines.length };
    } else if (/^##\s+Revisions\b/i.test(l) && part === '') cur = 'revisions';
    region[i] = cur;
  }
  const starts = Object.values(sections).map((s) => s.start).sort((a, b) => a - b);
  const tops = lines.map((l, i) => (/^#\s+/.test(l) && i > 0 ? i : -1)).filter((i) => i >= 0);
  for (const s of Object.values(sections)) {
    const next = [...starts, ...tops].filter((i) => i > s.start).sort((a, b) => a - b)[0];
    s.end = next ?? lines.length;
  }
}
const inSection = (id) => { const s = sections[id]; return s ? lines.slice(s.start + 1, s.end).map((text, k) => ({ text, i: s.start + 1 + k })) : []; };
const partB = (i) => /^B\d/.test(region[i]);
const partA = (i) => /^A\d/.test(region[i]) || region[i] === 'partA';

// header fields
const headerText = lines.slice(0, Math.min(lines.length, 15)).filter((l) => /^>/.test(l)).join('\n');
const field = (re) => { const m = headerText.match(re); return m ? m[1].trim() : null; };
const typeRaw = field(/TYPE:\s*([^\n\u00b7]+?)(?:\s{2,}|\u00b7|$)/m);
const TYPE = typeRaw && /^(video|web|both)$/i.test(typeRaw) ? typeRaw.toLowerCase() : null;
const genre = field(/GENRE(?:\s*\(video\))?:\s*([^\n\u00b7]+?)(?:\s{2,}|\u00b7|$)/m);
const modulesRaw = field(/MODULES(?:\s*\(web\))?:\s*([^\n]+)$/m);
const scope = field(/SCOPE(?:\s*\(web\))?:\s*([^\n\u00b7]+?)(?:\s{2,}|\u00b7|$)/m);
const status = field(/STATUS:\s*([^\n\u00b7]+?)(?:\s{2,}|\u00b7|$)/m);
const unresolved = (v) => !v || /[<>|]|\{decide\}/.test(v);
const MODULES = modulesRaw && !unresolved(modulesRaw)
  ? modulesRaw.split(/[,;]/).map((s) => s.trim().toLowerCase()).filter((s) => s && s !== 'none') : [];
const isAd = !!genre && /^ad-?(30|60)?\b/i.test(genre);
const wantVideo = TYPE === 'video' || TYPE === 'both';
const wantWeb = TYPE === 'web' || TYPE === 'both';

// ---- rows ------------------------------------------------------------------------------------------------
const rows = [];
function row(id, name, applies = true, why = '') {
  const r = { id, name, verdict: applies ? 'PASS' : 'n/a', why, findings: [], notes: [] };
  r.fail = (i, msg) => r.findings.push({ line: i === null ? null : LN(i), level: 'FAIL', msg });
  r.warn = (i, msg) => r.findings.push({ line: i === null ? null : LN(i), level: 'WARN', msg });
  r.note = (msg) => r.notes.push(msg);
  rows.push(r);
  return r;
}

// ---- tables: B3 tokens, A4 copy, A3 VIDEO, B4 SHOTS --------------------------------------------------------
function tablesIn(id) {
  const out = [];
  const body = inSection(id);
  let t = null;
  for (let k = 0; k < body.length; k++) {
    const { text, i } = body[k];
    if (isRow(text)) {
      if (isSep(text)) continue;
      if (!t) { t = { header: cells(text), headerLine: i, rows: [] }; out.push(t); continue; }
      t.rows.push({ cells: cells(text), i });
    } else t = null;
  }
  return out;
}
const kv = (id, keyRe) => {
  for (const t of tablesIn(id)) {
    for (const r of [{ cells: t.header, i: t.headerLine }, ...t.rows]) if (keyRe.test(r.cells[0] || '')) return { value: r.cells.slice(1).join(' | '), i: r.i };
  }
  return null;
};

const tokens = new Map();   // name -> [{ value, i }]
for (const t of tablesIn('B3')) {
  if (!/token/i.test(t.header[0] || '')) continue;
  for (const r of t.rows) {
    const name = (r.cells[0] || '').replace(/[`*]/g, '').trim();
    if (!name || /^<.*>$/.test(name)) continue;
    if (!tokens.has(name)) tokens.set(name, []);
    tokens.get(name).push({ value: (r.cells[1] || '').trim(), i: r.i });
  }
}
const tokenNames = [...tokens.keys()];
const mentionsToken = (s) => tokenNames.some((n) => new RegExp(`(^|[^\\w-])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\w-]|$)`, 'i').test(s));

const copy = new Map();     // 'L1' -> { text, words, i, label }
for (const t of tablesIn('A4')) {
  const where = t.header.findIndex((h) => /^where\b/i.test(h));
  for (const r of t.rows) {
    const id = (r.cells[0] || '').trim();
    // A Where cell that says "label" (or "in the picture") marks diagram labels: exempt from the 7-word cap, held all the same.
    const label = where >= 0 && /\blabels?\b|in the picture/i.test(r.cells[where] || '');
    if (/^[LD]\d+$/.test(id)) copy.set(id, { text: r.cells[1] || '', words: words(r.cells[1]), i: r.i, label });
  }
}

const video = {
  fpsRow: kv('A3', /^fps$/i),
  durRow: kv('A3', /^duration$/i),
  clockRow: kv('A3', /^clock$/i),
};
video.fps = video.fpsRow ? num((video.fpsRow.value.match(/\d+(?:\.\d+)?/) || [])[0]) : NaN;
if (video.durRow) {
  const m = video.durRow.value.match(/(\d+(?:\.\d+)?)\s*s\s*=\s*(\d+)\s*frames(?:\s*\(\s*(\d+)\s*to\s*(\d+)\s*\))?/i);
  if (m) Object.assign(video, { secs: num(m[1]), frames: num(m[2]), first: m[3] !== undefined ? num(m[3]) : null, last: m[4] !== undefined ? num(m[4]) : null });
}

// SHOTS: the first table in B4 whose header has a Frames column (fenced grammar tables have no separator row)
const shots = { rows: [], col: {} };
{
  const body = inSection('B4');
  for (let k = 0; k < body.length; k++) {
    const { text } = body[k];
    if (!isRow(text) || isSep(text)) continue;
    const h = cells(text).map((c) => c.toLowerCase());
    if (!h.some((c) => /^frames?\b/.test(c))) continue;
    const col = (re) => h.findIndex((c) => re.test(c));
    shots.col = { id: 0, beats: col(/^beats?\b/), secs: col(/^seconds?\b/), frames: col(/^frames?\b/), hero: col(/hero/), screen: col(/on screen|copy|text/), sound: col(/sound|cue/) };
    shots.headerLine = body[k].i;
    for (let j = k + 1; j < body.length && isRow(body[j].text); j++) {
      if (isSep(body[j].text)) continue;
      const c = cells(body[j].text);
      shots.rows.push({ i: body[j].i, c, id: (c[0].match(/S\d+/) || [c[0]])[0], label: c[0], beats: shots.col.beats >= 0 ? range(c[shots.col.beats]) : null, secs: shots.col.secs >= 0 ? range(c[shots.col.secs]) : null, frames: range(c[shots.col.frames]) });
    }
    break;
  }
}

// ---- G1: sections for TYPE ---------------------------------------------------------------------------------
{
  const r = row('G1', 'Sections for TYPE');
  const hdr = lines.findIndex((l) => /TYPE:/.test(l));
  if (!TYPE) r.fail(hdr >= 0 ? hdr : 0, `TYPE is "${typeRaw ?? 'missing'}": pick one of video, web, both`);
  if (wantVideo && unresolved(genre)) r.fail(hdr >= 0 ? hdr : 0, `GENRE is "${genre ?? 'missing'}": pick one genre for the ${TYPE === 'both' ? 'film' : 'video'}`);
  if (wantWeb && modulesRaw && unresolved(modulesRaw)) r.fail(lines.findIndex((l) => /MODULES/.test(l)), 'MODULES still lists the template choices: name the modules this piece uses');
  if (wantWeb && scope && unresolved(scope)) r.warn(lines.findIndex((l) => /SCOPE/.test(l)), `SCOPE is "${scope}": pick effect, section or site`);
  if (!status) r.warn(hdr >= 0 ? hdr : 0, 'no STATUS in the header');

  const required = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10'];
  for (const id of required) {
    const s = sections[id];
    if (!s) { r.fail(null, `missing section "## ${id}."`); continue; }
    const body = inSection(id);
    const content = body.filter(({ text }, k) => {
      if (!text.trim() || /^#/.test(text) || isSep(text) || /^\s*<!--.*-->\s*$/.test(text)) return false;
      if (isRow(text) && body[k + 1] && isSep(body[k + 1].text)) return false;   // a table header row
      return true;
    });
    if (!content.length) {
      if (id === 'A7') r.warn(s.start, 'A7 has no rows: write "none" when nothing is open');
      else r.fail(s.start, `${id} ${s.title} is empty`);
    }
  }
  if (!lines.some((l) => /^#\s+Receipts\b/.test(l))) r.warn(null, 'no "# Receipts" section: the ramble and batch answers belong there verbatim');

  if (TYPE) {
    const a3 = inSection('A3').map((x) => x.text).join('\n');
    if (wantVideo && !(kv('A3', /^canvas$/i) && video.fpsRow && video.durRow)) r.fail(sections.A3?.start ?? null, 'A3 needs the VIDEO table (Canvas, fps, Duration at least)');
    if (wantWeb && !kv('A3', /^placement$/i)) r.fail(sections.A3?.start ?? null, 'A3 needs the WEB table (Placement, Trigger and repeat, Stack, ...)');
    if (TYPE === 'both' && !/primary deliverable/i.test(a3)) r.fail(sections.A3?.start ?? null, 'TYPE both: A3 names the primary deliverable (site or film)');
    const b4 = inSection('B4');
    const comps = b4.filter(({ text }) => /^#{2,4}\s+C\d+\./.test(text));
    if (wantVideo && !shots.rows.length) r.fail(sections.B4?.start ?? null, `B4 needs a ${TYPE === 'both' ? 'FILM ' : ''}SHOTS table with a Frames column`);
    if (wantWeb && !comps.length) r.fail(sections.B4?.start ?? null, 'B4 needs COMPONENT blocks ("## C1. Name (owner: file)")');
    if (TYPE === 'both') {
      if (!b4.some(({ text }) => isRow(text) && /\bcue\b/i.test(text) && /clock/i.test(text))) r.fail(sections.B4?.start ?? null, 'TYPE both: B4 needs the CUES table (cue | site clock | film clock | note)');
      if (!b4.some(({ text }) => /^\s*(OUTPUT|TIME|ARC)\.\s/.test(text))) r.fail(sections.B4?.start ?? null, 'TYPE both: B4 needs the FILM block (OUTPUT, TIME, ARC, ...)');
    }
    const b5 = inSection('B5').filter(({ text }) => text.trim());
    if (TYPE === 'web' && !MODULES.includes('demo') && b5.length > 2) r.warn(sections.B5?.start ?? null, 'web B5 is one line ("none") unless the piece is a demo');
    const b7 = inSection('B7').map((x) => x.text).join('\n');
    if (wantVideo && !/render/i.test(b7)) r.warn(sections.B7?.start ?? null, 'B7 has no render budget line');
    if (wantWeb && !/performance|always-web/i.test(b7)) r.warn(sections.B7?.start ?? null, 'B7 has no performance line (always-web.md budgets and overrides)');
    if (!/BUDGET|machine/i.test(b7)) r.warn(sections.B7?.start ?? null, 'B7 has no BUDGET block (section 9 of the contract)');
    const threeD = (genre && /3d/i.test(genre)) || MODULES.some((m) => /3d/.test(m));
    if (threeD && !/MODEL/.test(inSection('B2').map((x) => x.text).join('\n'))) r.warn(sections.B2?.start ?? null, '3D piece: B2 needs a MODEL line');
    if (threeD && !/CAMERA/.test(inSection('B3').map((x) => x.text).join('\n'))) r.warn(sections.B3?.start ?? null, '3D piece: B3 needs a CAMERA line');
  }

  // placeholders: header, revisions, Part A (A7 excepted) and Part B
  const TAGS = new Set('a abbr b body br button canvas code div em footer h1 h2 h3 h4 h5 h6 head header html i img input label li link main meta nav ol p picture pre script section slot source span strong style svg table tbody td template th thead tr ul video'.split(' '));
  for (let i = 0; i < lines.length; i++) {
    const reg = region[i];
    if (reg === 'A7' || reg === 'partC' || reg === 'receipts' || reg === 'archive') continue;
    const l = stripCode(lines[i]);
    if (/\{decide\}/.test(l)) r.fail(i, '{decide} left in the prompt');
    for (const m of l.matchAll(/<(?![\/!=\s-])([^<>\n]{1,160}?)(?<![\s-])>/g)) {
      const inner = m[1];
      if (/[="]/.test(inner) || TAGS.has(inner.toLowerCase())) continue;
      r.fail(i, `placeholder <${inner.length > 60 ? inner.slice(0, 57) + '...' : inner}> left in ${/^[AB]\d/.test(reg) ? reg : reg === 'header' ? 'the header' : reg}`);
    }
  }
  if (lines.some((l, i) => region[i] === 'receipts' && /^<.*>$/.test(l.trim()))) r.warn(lines.findIndex((l, i) => region[i] === 'receipts' && /^<.*>$/.test(l.trim())), 'Receipts still holds the template line: paste the ramble and batch answers verbatim');
}

// ---- G3: no adjective without a number ------------------------------------------------------------------------
{
  const r = row('G3', 'No adjective without a number');
  const ADJ = ['premium', 'clean', 'modern', 'sleek', 'smooth', 'dynamic', 'fun', 'playful', 'cool', 'cinematic', 'epic', 'bold', 'vibrant', 'punchy', 'snappy', 'elegant', 'minimal', 'polished', 'professional', 'engaging', 'beautiful', 'energetic', 'satisfying', 'subtle', 'dramatic', 'warm'];
  const re = new RegExp(`\\b(${ADJ.join('|')})\\b`, 'gi');
  // Out of scope: A1 and A2 (Gleb's words and the goal), A4 and A5 rows (verbatim copy and claims), B8 (bans name
  // what to avoid), quoted or backticked words (mentions), Part C, Receipts, Archive.
  for (let i = 0; i < lines.length; i++) {
    const reg = region[i];
    if (!(partA(i) || partB(i)) || ['A1', 'A2', 'B8'].includes(reg)) continue;
    if ((reg === 'A4' || reg === 'A5') && isRow(lines[i])) continue;
    // File and tool names are mentions too: "clean.mjs --yes" in the BUDGET block names a command.
    const l = stripQuotes(stripCode(lines[i])).replace(/\b[\w-]+\.(?:mjs|cjs|js|json|md|tsx?|css|html)\b/g, (m) => ' '.repeat(m.length));
    const hits = [...l.matchAll(re)].map((m) => m[1].toLowerCase());
    if (!hits.length) continue;
    if (/\d/.test(l) || HEX_RE.test(l)) { HEX_RE.lastIndex = 0; continue; }
    HEX_RE.lastIndex = 0;
    r.fail(i, `"${[...new Set(hits)].join('", "')}" with no number on the line: say it as an ease, a duration, a spring or a value`);
  }
}

// ---- G4: Gleb's characters ------------------------------------------------------------------------------------
{
  const r = row('G4', 'No U+2013 or U+2014');
  const dash = /[\u2013\u2014]/g;
  allLines.forEach((l, k) => {
    for (const m of l.matchAll(dash)) {
      const at = m.index;
      r.findings.push({ line: k + 1, level: 'FAIL', msg: `${m[0] === '\u2014' ? 'U+2014 em dash' : 'U+2013 en dash'} in "${l.slice(Math.max(0, at - 25), at + 25).trim()}": use "to" for ranges, or a comma, colon or parentheses` });
    }
  });
  // Gleb's writing rules in Parts A and B (A1 quotes him, so it is out of scope): hedges and "X, not Y" WARN.
  const HEDGE = /\b(maybe|probably|perhaps|possibly|might|sort of|kind of|I think|I guess|somewhat)\b/i;
  for (let i = 0; i < lines.length; i++) {
    if (!(partA(i) || partB(i)) || region[i] === 'A1' || inFence[i]) continue;
    const l = stripQuotes(stripCode(lines[i]));
    const h = l.match(HEDGE);
    if (h) r.warn(i, `hedge "${h[1]}": state the decision, or move the doubt to an A7 row with its default`);
    if (/,\s+not\s+(?!only\b|yet\b|even\b)\w/i.test(l)) r.warn(i, '"X, not Y": say what it is');
  }
}

// ---- G10: density (Part A lines, prose words per scope) ---------------------------------------------------------
{
  const r = row('G10', 'Density');
  // Part A: non-blank lines between "# Part A" and "# Part B", headings included.
  const a0 = lines.findIndex((l) => /^#\s+Part A\b/.test(l)), b0 = lines.findIndex((l) => /^#\s+Part B\b/.test(l));
  const isCutAd = isAd && /\b(15|6)\s*s\b|cutdown/i.test(inSection('B6').map((x) => x.text).join(' '));
  const aCap = isCutAd ? 100 : 80;
  if (a0 >= 0 && b0 > a0) {
    const aLines = lines.slice(a0 + 1, b0).filter((l) => l.trim()).length;
    r.note(`Part A: ${aLines} non-blank lines (cap ${aCap})`);
    if (aLines > aCap) r.warn(a0, `Part A runs ${aLines} non-blank lines; ${aCap} at most${isCutAd ? ' for an ad with cutdowns' : ''} (it fits one screen): merge decisions, move detail to Part B`);
  }
  // Prose words in Parts A and B: table rows, fenced blocks (BUDGET, grammars), headings and comments do not count.
  let prose = 0;
  for (let i = 0; i < lines.length; i++) {
    if (!(partA(i) || partB(i)) || inFence[i] || isRow(lines[i]) || /^\s*#/.test(lines[i]) || /^\s*<!--.*-->\s*$/.test(lines[i])) continue;
    prose += words(lines[i]);
  }
  const secs = video.secs;
  const capFor = () => {
    if (TYPE === 'video') return isCutAd || (Number.isFinite(secs) && secs > 30) || /60/.test(genre || '') ? 2500 : 1500;
    if (TYPE === 'web') return /site/i.test(scope || '') ? 3000 : /section/i.test(scope || '') ? 3000 : 2000;
    if (TYPE === 'both') return 3000;
    return Infinity;
  };
  const cap = capFor();
  r.note(`prose words in Parts A and B: ${prose} (cap ${Number.isFinite(cap) ? cap : 'n/a'})`);
  if (prose > cap) r.warn(b0 >= 0 ? b0 : null, `${prose} prose words in Parts A and B; cap ${cap} for this scope (tables and fenced blocks do not count): cut context and repeated rules, cite always-web.md and ban-list.md by path`);
}

// ---- G5: single source for numbers ------------------------------------------------------------------------------
{
  const r = row('G5', 'Single source for numbers');
  if (!sections.B3) r.fail(null, 'no B3 token table to check against');
  for (const [name, defs] of tokens) {
    if (defs.length < 2) continue;
    const vals = [...new Set(defs.map((d) => d.value.replace(/\s+/g, ' ')))];
    if (vals.length > 1) r.fail(defs[1].i, `token "${name}" has ${vals.length} values (${defs.map((d) => `L${LN(d.i)}: ${d.value}`).join('; ')}): keep one row`);
    else r.warn(defs[1].i, `token "${name}" is defined twice with the same value: delete one row`);
  }
  // Curves and springs belong in B3; elsewhere in Part B they are a second copy that drifts.
  for (let i = 0; i < lines.length; i++) {
    if (!partB(i) || region[i] === 'B3' || region[i] === 'B8') continue;
    const l = stripCode(lines[i]);
    if (/cubic-bezier\s*\(/i.test(l)) r.fail(i, 'inline cubic-bezier outside B3: name a token instead');
    else if (/\bzeta\s*\d|\b\d+(?:\.\d+)?\s*Hz\b/i.test(l) && region[i] !== 'B5') r.warn(i, 'inline spring numbers outside B3: name a token instead');
  }
  // Palette roles keep one hex across the prompt.
  const pal = inSection('B2').find(({ text }) => /^\s*\**palette/i.test(text));
  if (pal) {
    const roles = new Map();
    for (const m of pal.text.matchAll(/\b([a-z][\w-]*)\s+(#[0-9a-f]{3,8})\b/gi)) roles.set(m[1].toLowerCase(), m[2].toLowerCase());
    for (let i = 0; i < lines.length; i++) {
      if (i === pal.i || !(partA(i) || partB(i))) continue;
      for (const m of stripCode(lines[i]).matchAll(/\b([a-z][\w-]*)\s+(#[0-9a-f]{3,8})\b/gi)) {
        const role = m[1].toLowerCase(), hex = m[2].toLowerCase();
        if (roles.has(role) && roles.get(role) !== hex) r.fail(i, `"${role}" is ${roles.get(role)} in the B2 palette (L${LN(pal.i)}) and ${hex} here`);
      }
    }
  }
  // Timeline rows name tokens.
  if (tokenNames.length) {
    if (shots.col.hero >= 0) for (const s of shots.rows) if (!mentionsToken(s.c[shots.col.hero] || '')) r.warn(s.i, `${s.id} hero move names no B3 token (${tokenNames.slice(0, 6).join(', ')}${tokenNames.length > 6 ? ', ...' : ''})`);
    for (let i = 0; i < lines.length; i++) {
      if (region[i] !== 'B4') continue;
      const m = lines[i].match(/^\s*(?:[-*]\s+)?\**\s*STATES(?:\s*\/\s*SHOTS)?\s*[.:]\**\s*(.*)$/);
      if (!m || !m[1].trim()) continue;
      // The whole field: every following line up to a blank line, the next field label or a heading.
      let field = m[1];
      for (let j = i + 1; j < lines.length && lines[j].trim() && !FIELD_LABEL.test(lines[j]) && !/^#/.test(lines[j]); j++) field += ' ' + lines[j];
      if (!mentionsToken(field)) r.warn(i, 'STATES field names no B3 token');
    }
  }
}

// ---- V1, V2, V4: the video timeline -------------------------------------------------------------------------------
const videoWhy = !TYPE ? 'TYPE not set' : 'TYPE web';
const v1 = row('V1', 'Frame math', wantVideo, videoWhy);
const v2 = row('V2', 'Beats on the grid', wantVideo, videoWhy);
const v4 = row('V4', 'Holds and words per shot', wantVideo, videoWhy);
if (wantVideo) {
  const fps = video.fps;
  // V1
  if (!Number.isFinite(fps)) v1.fail(video.fpsRow?.i ?? sections.A3?.start ?? null, 'A3 VIDEO table has no fps number');
  if (video.secs === undefined) v1.fail(video.durRow?.i ?? sections.A3?.start ?? null, 'A3 Duration must read "<s> s = <frames> frames (0 to <frames - 1>)"');
  else if (Number.isFinite(fps)) {
    if (!near(video.secs * fps, video.frames, 1e-6)) v1.fail(video.durRow.i, `${video.secs} s x ${fps} fps = ${fmt(video.secs * fps, 3)} frames, the table says ${video.frames}`);
    if (video.first !== null && video.first !== 0) v1.fail(video.durRow.i, `frame range starts at ${video.first}: frames run from 0`);
    if (video.last !== null && video.last !== video.frames - 1) v1.fail(video.durRow.i, `frame range ends at ${video.last}: ${video.frames} frames end at ${video.frames - 1}`);
  }
  if (!shots.rows.length) v1.fail(sections.B4?.start ?? null, 'no SHOTS table (a table in B4 with a Frames column)');
  let prevEnd = -1;
  for (const s of shots.rows) {
    if (!s.frames) { v1.fail(s.i, `${s.id} has no frame range`); continue; }
    const [a, b] = s.frames;
    if (b < a) v1.fail(s.i, `${s.id} frames ${a} to ${b} run backwards`);
    if (a !== prevEnd + 1) v1.fail(s.i, prevEnd < 0 ? `${s.id} starts at frame ${a}: the first shot starts at 0` : `${s.id} starts at frame ${a}; the previous shot ended at ${prevEnd}, so it starts at ${prevEnd + 1} (${a > prevEnd + 1 ? 'gap' : 'overlap'})`);
    if (s.secs && Number.isFinite(fps)) {
      const [x, y] = s.secs;
      if (Math.round(x * fps) !== a) v1.fail(s.i, `${s.id}: ${x} s x ${fps} fps = frame ${Math.round(x * fps)}, the row says ${a}`);
      if (Math.round(y * fps) - 1 !== b) v1.fail(s.i, `${s.id}: ends at ${y} s = frame ${Math.round(y * fps) - 1} (last frame before ${y} s), the row says ${b}`);
    }
    prevEnd = b;
  }
  if (shots.rows.length && Number.isFinite(video.frames) && prevEnd !== video.frames - 1) v1.fail(shots.rows.at(-1).i, `the last shot ends at frame ${prevEnd}; the piece ends at ${video.frames - 1}`);

  // V2: recompute every boundary from its beat index and the BPM
  // Only a line that pairs a number with BPM is a clock: "no BPM" or "no beat clock" leaves bpm NaN.
  const BPM_RE = /(\d+(?:\.\d+)?)\s*BPM/i;
  const clockLine = inSection('B4').find(({ text }) => BPM_RE.test(text)) || (video.clockRow && BPM_RE.test(video.clockRow.value) ? { text: video.clockRow.value, i: video.clockRow.i } : null);
  const bpm = clockLine ? num(clockLine.text.match(BPM_RE)[1]) : NaN;
  if (!Number.isFinite(bpm)) {
    if (isAd || /music/i.test(genre || '')) v2.fail(sections.B4?.start ?? null, `GENRE ${genre} cuts on beats: state the clock ("beats at <n> BPM")`);
    else v2.warn(sections.B4?.start ?? null, 'no BPM stated: beats unchecked (fine for a piece without a beat clock)');
  } else if (Number.isFinite(fps)) {
    const fpb = (fps * 60) / bpm;
    v2.note(`clock ${bpm} BPM at ${fps} fps: 1 beat = ${fmt(fpb, 3)} f`);
    const stated = [clockLine, video.clockRow ? { text: video.clockRow.value, i: video.clockRow.i } : null].filter(Boolean);
    for (const c of stated) {
      const b1 = c.text.match(/1\s*beat\s*=\s*(\d+(?:\.\d+)?)\s*f\b/i);
      if (b1 && !near(num(b1[1]), fpb, 0.01)) v2.fail(c.i, `"1 beat = ${b1[1]} f", but ${fps} x 60 / ${bpm} = ${fmt(fpb, 3)} f`);
      const bx = c.text.match(/=\s*beat\s*[x\u00d7*]\s*(\d+(?:\.\d+)?)/i);
      if (bx && !near(num(bx[1]), fpb, 0.01)) v2.fail(c.i, `"beat x ${bx[1]}", but 1 beat = ${fmt(fpb, 3)} f`);
      const bar = c.text.match(/1\s*bar\s*=\s*(?:(\d+)\s*beats?\s*=\s*)?(\d+(?:\.\d+)?)\s*f\b/i);
      if (bar && !near(num(bar[2]), fpb * (bar[1] ? num(bar[1]) : 4), 0.01)) v2.fail(c.i, `"1 bar = ${bar[2]} f", but ${bar[1] || 4} beats = ${fmt(fpb * (bar[1] ? num(bar[1]) : 4), 3)} f`);
    }
    const withBeats = shots.rows.filter((s) => s.beats);
    if (!withBeats.length && shots.rows.length) v2.fail(shots.headerLine ?? null, 'SHOTS has no Beats column: add one; frames derive from it');
    // A row's end beat is either its last beat index ("0 to 3" then "4 to 7", the contract's form, with a step of
    // 1 or an eighth's 0.5) or the boundary itself ("0 to 4" then "4 to 8"). Either way it meets the next row's
    // start beat, and the last row meets the piece's length in beats. Frames come from start beats only, so one
    // rule covers both forms.
    const totalBeats = Number.isFinite(video.secs) ? (video.secs * bpm) / 60 : NaN;
    const meets = (b, next) => near(b, next) || near(b + 1, next) || near(b + 0.5, next);
    withBeats.forEach((s, k) => {
      const [a, b] = s.beats;
      for (const v of [a, b]) if (!near((v * 2) % 1, 0)) v2.fail(s.i, `${s.id}: beat ${v} is off the grid (beats and eighths only)`);
      if (s.frames) {
        const f0 = Math.round(a * fpb);
        if (f0 !== s.frames[0]) v2.fail(s.i, `${s.id}: beat ${a} = frame ${f0}, the row says ${s.frames[0]}`);
      }
      const next = withBeats[k + 1];
      if (next && !meets(b, next.beats[0])) v2.fail(s.i, `${s.id} ends on beat ${b} and ${next.id} starts on beat ${next.beats[0]}: the beat ranges leave a gap or overlap`);
      if (!next && Number.isFinite(totalBeats)) {
        if (!meets(b, totalBeats)) v2.fail(s.i, `${s.id} ends on beat ${b}; the piece is ${fmt(totalBeats, 3)} beats long (${video.secs} s at ${bpm} BPM)`);
        if (!near((totalBeats * 2) % 1, 0)) v2.warn(s.i, `${video.secs} s at ${bpm} BPM is ${fmt(totalBeats, 3)} beats: the end falls off the grid`);
        if (s.frames && Math.round(totalBeats * fpb) - 1 !== s.frames[1]) v2.fail(s.i, `${s.id}: the last beat boundary is frame ${Math.round(totalBeats * fpb)}, so the last frame is ${Math.round(totalBeats * fpb) - 1}; the row says ${s.frames[1]}`);
      }
    });
    // discrete events named by frame in the hero or sound columns sit on a beat or an eighth
    for (const s of shots.rows) {
      const text = [s.c[shots.col.hero], s.c[shots.col.sound]].filter(Boolean).join(' ');
      for (const m of text.matchAll(/\b(?:f|frame)\s*(\d+)\b/gi)) {
        const f = num(m[1]);
        const k = Math.round(f / (fpb / 2));
        if (Math.round(k * (fpb / 2)) !== f) v2.warn(s.i, `${s.id}: event at f ${f} is off the eighth grid (nearest f ${Math.round(k * (fpb / 2))})`);
      }
      for (const m of text.matchAll(/\bbeat\s*(\d+(?:\.\d+)?)/gi)) if (!near((num(m[1]) * 2) % 1, 0)) v2.fail(s.i, `${s.id}: event on beat ${m[1]} is off the grid`);
    }
    // "beat N (f M)" anywhere in B4 or B6 (SHOTS cells, cut tables, notes): M must equal round(N x 60 / BPM x fps).
    // A mismatched pair is the likeliest hand error, and the builder trusts the frame.
    for (let i = 0; i < lines.length; i++) {
      if (region[i] !== 'B4' && region[i] !== 'B6') continue;
      for (const m of stripCode(lines[i]).matchAll(/\bbeat\s*(\d+(?:\.\d+)?)\s*[(,]?\s*(?:=\s*)?(?:f|frame)\s*(\d+)\b/gi)) {
        const want = Math.round(num(m[1]) * fpb);
        if (want !== num(m[2])) v2.fail(i, `beat ${m[1]} is f ${want} (${m[1]} x ${fmt(fpb, 3)} f); the line says f ${m[2]}`);
      }
    }
  }

  // V4: holds, words per shot, final hold
  if (!Number.isFinite(fps) || !shots.rows.length) v4.warn(sections.B4?.start ?? null, 'nothing to check until A3 has fps and B4 has SHOTS rows (V1)');
  else {
    if (shots.col.screen < 0) v4.fail(shots.headerLine, 'SHOTS has no "On screen (IDs)" column');
    else {
      const dur = (s) => (s.frames ? (s.frames[1] - s.frames[0] + 1) / fps : 0);
      const ids = shots.rows.map((s) => [...new Set([...(s.c[shots.col.screen] || '').matchAll(/\b([LD]\d+)\b/g)].map((m) => m[1]))]);
      shots.rows.forEach((s, k) => {
        let total = 0; const counted = [];
        for (const id of ids[k]) {
          if (!copy.has(id)) { v4.warn(s.i, `${s.id} shows ${id}, which A4 does not define`); continue; }
          if (copy.get(id).label) continue;
          total += copy.get(id).words; counted.push(id);
        }
        if (total > 7) v4.fail(s.i, `${s.id} puts ${total} words on screen (${counted.join(' + ')}); 7 per shot at most (A4 Where "labels" exempts diagram labels)`);
      });
      // Holds run from the landing to the end of the shot run. The landing is the first "f N" or "beat N" written after
      // the ID in its first On screen cell ("D5 on reveal, beat 31 (f 465)"); without one, the shot start.
      const fpbHold = Number.isFinite(bpm) ? (fps * 60) / bpm : NaN;
      const landingIn = (cell, id) => {
        const at = cell.search(new RegExp(`\\b${id}\\b`));
        if (at < 0) return null;
        const rest = cell.slice(at + id.length).split(/\b[LD]\d+\b/)[0];
        const f = rest.match(/\b(?:f|frame)\s*(\d+)\b/i);
        if (f) return num(f[1]);
        const b = rest.match(/\bbeat\s*(\d+(?:\.\d+)?)/i);
        return b && Number.isFinite(fpbHold) ? Math.round(num(b[1]) * fpbHold) : null;
      };
      for (const [id, c] of copy) {
        let k = 0;
        while (k < shots.rows.length) {
          if (!ids[k].includes(id)) { k++; continue; }
          let run = 0; const from = k;
          while (k < shots.rows.length && ids[k].includes(id)) run += dur(shots.rows[k++]);
          const first = shots.rows[from], lastShot = shots.rows[k - 1];
          const land = landingIn(first.c[shots.col.screen] || '', id);
          const end = lastShot.frames ? lastShot.frames[1] + 1 : null;
          const landed = land !== null && first.frames && end !== null && land >= first.frames[0] && land < end;
          const held = landed ? (end - land) / fps : run;
          const need = 0.3 * c.words + 0.5;
          if (held + 1e-9 < need) v4.fail(first.i, landed
            ? `${id} (${c.words} words) lands at f ${land} and needs ${fmt(need)} s; it gets ${fmt(held)} s to the end of ${lastShot.id}`
            : `${id} (${c.words} words) needs ${fmt(need)} s on screen and gets at most ${fmt(held)} s`);
        }
      }
    }
    const last = shots.rows.at(-1);
    const finalNeed = isAd ? 2 : 1.5;
    if (last.frames && (last.frames[1] - last.frames[0] + 1) / fps + 1e-9 < finalNeed) v4.fail(last.i, `final hold ${last.id} is ${fmt((last.frames[1] - last.frames[0] + 1) / fps)} s; ${finalNeed} s at least${isAd ? ' for an ad' : ''}`);
  }
}

// ---- V6: palette and contrast (every TYPE: web prompts need the same pairs) -----------------------------------------
{
  const r = row('V6', 'Palette and contrast');
  const b2 = inSection('B2');
  const pal = b2.find(({ text }) => /^\s*\**palette/i.test(text));
  const roles = new Map();
  if (!sections.B2) r.fail(null, 'no B2 section');
  else if (!pal) r.fail(sections.B2.start, 'B2 has no "Palette ..." line');
  else {
    const hexes = [...new Set((pal.text.match(HEX_RE) || []).map((h) => h.toLowerCase()))];
    if (hexes.length < 3 || hexes.length > 5) r.fail(pal.i, `palette holds ${hexes.length} hex value(s); 3 to 5`);
    for (const m of pal.text.matchAll(/\b([a-z][\w-]*)\s+(#[0-9a-f]{3,8})\b/gi)) roles.set(m[1].toLowerCase(), m[2].toLowerCase());
    const accents = [...pal.text.matchAll(/\baccent\w*\s+#[0-9a-f]{3,8}/gi)];
    if (!accents.length) r.fail(pal.i, 'palette names no accent ("accent #hex (only on: ...)")');
    else if (accents.length > 1) r.fail(pal.i, `palette names ${accents.length} accents; one`);
    const only = pal.text.match(/only on:\s*([^)]*)/i);
    if (accents.length && (!only || !only[1].trim() || /^<.*>$/.test(only[1].trim()))) r.fail(pal.i, 'the accent says where it goes: "(only on: <elements>)"');
    if (!/no other hues/i.test(pal.text)) r.warn(pal.i, 'the palette line ends with "No other hues."');
  }
  // Pairs: segments of B2 lines (and any Part B line that says "contrast") with two colors joined by "on" or "/".
  // A color is a hex literal, a palette role name, or a role name followed by its hex ("ink #141414").
  const colorsIn = (seg) => {
    const names = [...roles.keys()].map((k) => k.replace(/[-]/g, '\\-')).join('|') || '(?!x)x';
    const found = [...seg.matchAll(new RegExp(`(#[0-9a-fA-F]{3,8})\\b|\\b(${names})\\b`, 'gi'))]
      .map((m) => ({ hex: (m[1] || roles.get(m[2].toLowerCase())).toLowerCase(), name: m[1] || m[2], at: m.index }));
    const out = [];
    for (let k = 0; k < found.length; k++) {
      const c = found[k], n = found[k + 1];
      if (c.name[0] !== '#' && n && n.name[0] === '#' && n.at - (c.at + c.name.length) <= 2) { out.push({ hex: n.hex, label: `${c.name} ${n.name}` }); k++; }
      else out.push({ hex: c.hex, label: c.name });
    }
    return out;
  };
  let pairs = 0;
  const candidates = b2.concat(lines.map((text, i) => ({ text, i })).filter(({ text, i }) => partB(i) && region[i] !== 'B2' && /contrast/i.test(text)));
  for (const { text, i } of candidates) {
    if (pal && i === pal.i) continue;
    for (const seg of stripCode(text).split(/\u00b7|;|\||,(?=\s*[a-z#])/i)) {
      if (!/\son\s|\//i.test(seg)) continue;
      // A note about a pair the piece never sets as text ("accent on ground is 2.67:1, so it carries no text") is
      // skipped: write "no text", "unused", "banned" or "fails" in the segment.
      if (/\b(?:no text|never (?:carries |holds |sets )?text|unused|banned|fails)\b/i.test(seg)) continue;
      const merged = colorsIn(seg);
      if (merged.length < 2) continue;
      const [fg, bg] = merged;
      if (fg.hex.length === 9 || bg.hex.length === 9) r.warn(i, `alpha ignored in ${fg.label} / ${bg.label}: give the flattened hex`);
      const ratio = contrast(fg.hex.slice(0, 7), bg.hex.slice(0, 7));
      const large = /large|non-text|\bUI\b|graphic|icon|border|>=?\s*24|\u2265\s*24|display/i.test(seg);
      const floor = large ? 3 : 4.5;
      pairs++;
      const stated = seg.match(/(\d+(?:\.\d+)?)\s*:\s*1\b/);
      if (ratio + 1e-9 < floor) r.fail(i, `${fg.label} on ${bg.label} = ${fmt(ratio)}:1, under ${floor}:1${large ? ' (large or non-text)' : ''}`);
      else r.note(`L${LN(i)} ${fg.label} on ${bg.label} = ${fmt(ratio)}:1 (floor ${floor}:1)`);
      if (stated && Math.abs(num(stated[1]) - ratio) > 0.1) r.warn(i, `stated ${stated[1]}:1 for ${fg.label} on ${bg.label}; computed ${fmt(ratio)}:1`);
    }
  }
  if (!pairs) r.fail(b2.find(({ text }) => /contrast/i.test(text))?.i ?? sections.B2?.start ?? null, 'no text/ground pair to compute: write pairs as "ink #141414 on ground #F4F2ED: 17.1:1"');
}

// ---- W1: component blocks complete -----------------------------------------------------------------------------------
{
  const r = row('W1', 'Component blocks complete', wantWeb, !TYPE ? 'TYPE not set' : 'TYPE video');
  if (wantWeb) {
    const FIELD = FIELD_LABEL;
    const blocks = [];
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/^#{2,4}\s+(C\d+)\.\s*(.*)$/);
      if (!m || !partB(i)) continue;
      const fenced = inFence[i];
      let j = i + 1;
      for (; j < lines.length; j++) {
        const l = lines[j];
        if (/^#{1,4}\s+C\d+\./.test(l) || /^##?\s+/.test(l) && !/^#{2,4}\s+C\d+\./.test(l)) break;
        if (fenced && /^\s*```\s*$/.test(l)) break;
        if (/^(?:#+\s*)?(CUES|FILM SHOTS|FILM)\b/.test(l)) break;
      }
      blocks.push({ id: m[1], name: m[2].trim(), i, end: j });
    }
    if (!blocks.length) r.fail(sections.B4?.start ?? null, 'no component blocks in B4 ("## C1. Name (owner: file)")');
    const INTERACTIVE = /hover|press|drag|pointer|click|tap|focus|keyboard|cursor/i;
    for (const b of blocks) {
      const f = {};
      let lastKey = null;
      for (let j = b.i + 1; j < b.end; j++) {
        const m = lines[j].match(FIELD);
        if (m) { lastKey = m[1].replace(/\s*\/\s*SHOTS/, '').replace(/^SHOTS$/, 'STATES'); f[lastKey] = { value: (m[2] || '').trim(), i: j }; }
        else if (lastKey && /^\s{2,}\S|^\s*\|/.test(lines[j])) f[lastKey].value += ' ' + lines[j].trim();
        else if (!lines[j].trim()) lastKey = null;
      }
      const need = (key, why, hard) => {
        const v = f[key];
        if (!v) (hard ? r.fail : r.warn)(b.i, `${b.id} ${b.name.replace(/\s*\(owner:.*\)$/, '')}: no ${key} line${why ? ` (${why})` : ''}`);
        else if (!v.value) (hard ? r.fail : r.warn)(v.i, `${b.id}: ${key} is empty`);
      };
      for (const k of ['TRIGGER', 'FRAME', 'STATES', 'REDUCED', 'QA']) need(k, '', true);
      if (TYPE === 'both') need('LAB', 'TYPE both: every component maps t to its state', true);
      // modules: "(module: a, b)" in the heading, a MODULE line, the only header module, or inferred from TRIGGER
      const listed = (s) => String(s || '').split(/[,;\s]+/).map((x) => x.trim().toLowerCase()).filter((x) => /^[a-z][\w-]*$/.test(x));
      let mods = listed((b.name.match(/module:\s*([^)]*)/i) || [])[1]);
      if (!mods.length && f.MODULE) mods = listed(f.MODULE.value);
      const explicit = mods.length > 0 || MODULES.length === 1;
      if (!mods.length && MODULES.length === 1) mods = [MODULES[0]];
      const trig = f.TRIGGER?.value || '';
      const HEAVY = ['scroll-scene', '3d-hero', 'loader'];
      // A header that lists a heavy module makes an inferred scroll or load block one of them, so its lines are hard.
      let heavyHard = false;
      if (!mods.length) {
        const inferred = /scroll/i.test(trig) ? 'scroll-scene' : /route/i.test(trig) ? 'transition' : INTERACTIVE.test(trig) ? 'micro' : /load/i.test(trig) ? 'load-intro' : '';
        if (inferred) mods = [inferred];
        heavyHard = (/scroll/i.test(trig) && MODULES.some((m) => m === 'scroll-scene' || m === '3d-hero'))
          || (/load/i.test(trig) && MODULES.some((m) => m === 'loader' || m === '3d-hero') && !MODULES.includes('load-intro'));
      }
      const has = (list) => mods.some((m) => list.includes(m));
      const why = `${mods.join(', ')}${explicit ? '' : heavyHard ? `, inferred from TRIGGER; MODULES lists ${MODULES.filter((m) => HEAVY.includes(m)).join(', ')}` : ', inferred from TRIGGER'}`;
      const hard = explicit || heavyHard;
      if (mods.includes('scroll-scene')) need('SCROLL MAP', why, hard);
      if (has(HEAVY) || heavyHard) for (const k of ['MOBILE', 'PERF', 'FALLBACK']) need(k, why, hard);
      if (has(['transition', 'cursor', 'micro', 'demo'])) need('INPUT', why, explicit);
      if (has(['transition', 'cursor', 'micro', 'demo']) || INTERACTIVE.test(trig)) need('A11Y', INTERACTIVE.test(trig) ? 'interactive trigger' : why, explicit || INTERACTIVE.test(trig));
      else if (has(HEAVY) || heavyHard) need('A11Y', why, hard);
      r.note(`${b.id} ${b.name.replace(/\s*\(owner:.*\)$/, '')}: ${Object.keys(f).join(', ') || 'no fields'}${mods.length ? ` [${why}]` : ''}`);
    }
  }
}

// ---- verdicts and output -------------------------------------------------------------------------------------------------
for (const r of rows) {
  if (r.verdict === 'n/a') continue;
  r.verdict = r.findings.some((f) => f.level === 'FAIL') ? 'FAIL' : r.findings.some((f) => f.level === 'WARN') ? 'WARN' : 'PASS';
}
const count = (v) => rows.filter((r) => r.verdict === v).length;
const summary = { pass: count('PASS'), warn: count('WARN'), fail: count('FAIL'), na: count('n/a') };

if (args.json) {
  console.log(JSON.stringify({
    tool: 'lint-director', file: resolve(file), source, type: TYPE, typeRaw, genre, modules: MODULES, status,
    rows: rows.map(({ id, name, verdict, why, findings, notes }) => ({ id, name, verdict, ...(why && verdict === 'n/a' ? { why } : {}), findings, notes })),
    summary,
  }, null, 2));
} else {
  const cap = args.all ? Infinity : 12;
  console.log(`lint-director  ${file}${source === 'file' ? '' : `  (${source})`}`);
  console.log(`  TYPE ${TYPE ?? `unset ("${typeRaw ?? ''}")`}${wantVideo ? ` \u00b7 GENRE ${genre ?? '?'}` : ''}${wantWeb ? ` \u00b7 MODULES ${MODULES.join(', ') || 'none'}` : ''} \u00b7 STATUS ${status ?? '?'}`);
  for (const r of rows) {
    console.log(`  ${r.verdict.padEnd(4)}  ${r.id.padEnd(3)} ${r.name}${r.verdict === 'n/a' ? ` (${r.why})` : ''}`);
    const fs = [...r.findings].sort((a, b) => (a.level === b.level ? (a.line ?? 0) - (b.line ?? 0) : a.level === 'FAIL' ? -1 : 1));
    for (const f of fs.slice(0, cap)) console.log(`          ${f.level === 'FAIL' ? 'FAIL' : 'warn'} ${f.line ? `L${f.line}`.padEnd(6) : '      '}${f.msg}`);
    if (fs.length > cap) console.log(`          ... and ${fs.length - cap} more (--all or --json lists them)`);
  }
  console.log(`  ${summary.fail} FAIL \u00b7 ${summary.warn} WARN \u00b7 ${summary.pass} PASS${summary.na ? ` \u00b7 ${summary.na} n/a` : ''}`);
}
process.exit(summary.fail ? 1 : 0);
