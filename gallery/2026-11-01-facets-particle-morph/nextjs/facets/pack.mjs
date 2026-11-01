// pack.mjs: everything between the site's data and the GPU buffers, as pure functions (no DOM, no I/O).
// The Facets worker runs it in the browser; scripts/build-facets.mjs --check runs it in Node and compares MARK,
// LAW, MAP, the seeds and the ranks byte for byte with the approved prototype's facets-data.bin
// (qa/facets-proto/build-data.mjs), and MATH (rev 2, 2026-10-27) by its tags and its counts per ink.
//
//   decodeSource(buf)       the source binary written by scripts/build-facets.mjs (ring, points, surface, boundary)
//   buildForms(src, emit)   MARK, LAW, MAP, MATH in that order, each packed and posted as soon as it is built
//   pairSource(math, n)     the drawn particles banded by spot then time (layout free, sorted once per count)
//   releaseTargets(...)     the release targets from the measured exhibit rects (BRIEF 5.6), paired in columns
import { N_FULL, N_PHONE, SEED, mulberry32, alloc, buildMark, buildLaw, buildMap, buildMath, MARK } from './forms.mjs';

export const N = N_FULL;
export const BANDS = 128;
/** Release shares: card outlines, cover lattices, the Exhibits rule, the six index tabs (forms.mjs). */
export const RELEASE_SHARES = [36, 50, 7, 7];

// ---------------------------------------------------------------- source binary
// 'FCS1', u32 JSON length, JSON (padded to 8), then 8-aligned sections. Int32 sections hold decimal-scaled
// values (V x 1e4, boundary t x 1e7, boundary S x 1e3): an integer divided by its power of ten is the same
// double JSON.parse gives for the decimal, so the worker sees the site's data to the last bit.
export function decodeSource(buffer) {
  const dv = new DataView(buffer);
  const magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
  if (magic !== 'FCS1') throw new Error('facets: bad source binary');
  const jsonLen = dv.getUint32(4, true);
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, jsonLen)));
  const base = 8 + jsonLen;
  const sec = {};
  for (const s of meta.sections) {
    const T = s.type === 'Float64Array' ? Float64Array : Int32Array;
    sec[s.name] = new T(buffer, base + s.offset, s.length);
  }
  const pairs = (a) => { const out = []; for (let i = 0; i < a.length; i += 2) out.push([a[i], a[i + 1]]); return out; };
  const scaled = (a, k) => { const out = new Float64Array(a.length); for (let i = 0; i < a.length; i++) out[i] = a[i] / k; return out; };
  const V = [];
  const flatV = scaled(sec.V, meta.scale.V);
  for (let j = 0; j < meta.nT; j++) V.push(flatV.subarray(j * meta.nS, (j + 1) * meta.nS));
  return {
    meta,
    ring: pairs(sec.ring),
    monitored: pairs(sec.monitored),
    planned: pairs(sec.planned),
    surface: { S: sec.S, t: sec.t, V, K: meta.K, tEvent: meta.tEvent },
    boundary: { t: scaled(sec.bt, meta.scale.bt), S: scaled(sec.bS, meta.scale.bS) },
  };
}

// ---------------------------------------------------------------- packing (as build-data.mjs)
// Rank keys: neighbours in one form become neighbours in the next. Sort by the primary key into 128 bands of
// 256, then by a secondary key inside each band; the shared shuffle is applied after, so any prefix of the
// buffers is a uniform sample of every form (tiers B and C draw a prefix).
const KEYS = {
  mark: [(x, y) => y, (x) => x],
  law: [(x, y) => y, (x) => x],
  map: [(x) => x, (x, y, z) => z],
  math: [(x, y, z) => -z, (x) => x],
};
const q16 = (v) => Math.max(-32767, Math.min(32767, Math.round((v / 8) * 32767)));

/** One seeded permutation for everything: particle i holds rank perm[i] in every form. */
export function permutation() {
  const r = mulberry32(SEED);
  const a = Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return Uint16Array.from(a);
}

function pack(form, [key1, key2], perm) {
  const n = form.n, k = new Float64Array(n), k2 = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const x = form.pos[i * 3], y = form.pos[i * 3 + 1], z = form.pos[i * 3 + 2];
    k[i] = key1(x, y, z); k2[i] = key2(x, y, z);
  }
  let idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => k[a] - k[b] || a - b);
  const band = n / BANDS;
  if (!Number.isInteger(band)) throw new Error('bands must divide N');
  const banded = [];
  for (let b = 0; b < BANDS; b++) banded.push(...idx.slice(b * band, (b + 1) * band).sort((a, c) => k2[a] - k2[c] || a - c));
  idx = banded;
  if (form.pref) placePrefix(idx, form.pref, perm);
  const q = new Int16Array(n * 4), aux = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const e = idx[perm[i]];
    q[i * 4] = q16(form.pos[e * 3]); q[i * 4 + 1] = q16(form.pos[e * 3 + 1]); q[i * 4 + 2] = q16(form.pos[e * 3 + 2]);
    // w: role * 2048 + sub * 1024 + q(c1) * 32 + q(c2) (sub is MATH rev 2's second ink in a role)
    q[i * 4 + 3] = form.role[e] * 2048 + form.sub[e] * 1024 + Math.round(form.c1[e] * 31) * 32 + Math.round(form.c2[e] * 31);
    aux[i] = form.aux[e];
  }
  return { q, aux };
}

/**
 * PHONE PREFIX (MATH rev 2): a phone draws buffer slots 0 to N_PHONE - 1, the ranks perm puts there. A particle
 * marked +1 (a phone's mesh and contour lines) must sit on one of those ranks and one marked -1 (the lines a phone
 * leaves out) on another; each that does not trades ranks with the nearest fill particle (marked 2) on the other
 * side, a few ranks away inside its band, so the pairing with SYSTEMS and the release barely moves and every other
 * part keeps its uniform share.
 */
function placePrefix(idx, pref, perm) {
  const n = idx.length, onPhone = new Uint8Array(n);
  for (let i = 0; i < N_PHONE; i++) onPhone[perm[i]] = 1;
  for (let r = 0; r < n; r++) {
    const want = pref[idx[r]];
    if (!want || want === 2 || (want > 0) === (onPhone[r] === 1)) continue;
    for (let d = 1; d < n; d++) {
      const a = r - d, b = r + d;
      const q = a >= 0 && onPhone[a] !== onPhone[r] && pref[idx[a]] === 2 ? a : b < n && onPhone[b] !== onPhone[r] && pref[idx[b]] === 2 ? b : -1;
      if (q < 0) {
        if (a < 0 && b >= n) throw new Error('facets: no rank to place');
        continue;
      }
      const e = idx[r];
      idx[r] = idx[q];
      idx[q] = e;
      break;
    }
  }
}

/** Order-rule bounds of one transition: the destination form projected on an axis. */
function bounds(form, axis) {
  const p = form.pos; let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < form.n; i++) { const v = axis[0] * p[i * 3] + axis[1] * p[i * 3 + 1] + axis[2] * p[i * 3 + 2]; lo = Math.min(lo, v); hi = Math.max(hi, v); }
  return { axis, min: lo, max: hi };
}

/** Per-particle seeds: stagger jitter, arc seed, curl phase, size jitter (BRIEF 5.7). */
export function seedBytes() {
  const seed = new Uint8Array(N * 4);
  const r = mulberry32(SEED ^ 0x5eed);
  for (let i = 0; i < seed.length; i++) seed[i] = Math.floor(r() * 256);
  return seed;
}

/** aux: intro arrival (s / 1.6), drift phase, drift period (6 to 10 s), spare. */
function auxBytes(markAux) {
  const aux = new Uint8Array(N * 4);
  const r = mulberry32(SEED ^ 0xa0e);
  for (let i = 0; i < N; i++) {
    aux[i * 4] = Math.round(Math.min(1, markAux[i] / 1.6) * 255);
    aux[i * 4 + 1] = Math.floor(r() * 256); aux[i * 4 + 2] = Math.floor(r() * 256); aux[i * 4 + 3] = 0;
  }
  return aux;
}

/**
 * Builds and packs the four forms in the brief's order (MARK first: procedural and fast), calling
 * emit(name, payload) as each one is ready. One rng stream per form, as build-data.mjs.
 */
export function buildForms(src, emit) {
  const perm = permutation();
  const mark = buildMark(N, mulberry32(SEED + 1));
  const pm = pack(mark, KEYS.mark, perm);
  emit('mark', { q: pm.q, seed: seedBytes(), aux: auxBytes(pm.aux), R: MARK.R, perm });
  const law = buildLaw(N, mulberry32(SEED + 2));
  emit('law', { q: pack(law, KEYS.law, perm).q, order: bounds(law, [0, 1, 0]) });
  const map = buildMap(N, mulberry32(SEED + 3), src.ring, src.monitored, src.planned);
  emit('map', { q: pack(map, KEYS.map, perm).q, order: bounds(map, [1, 0, 0]) });
  const math = buildMath(N, mulberry32(SEED + 4), src.surface, src.boundary);
  emit('math', { q: pack(math, KEYS.math, perm).q, order: bounds(math, [0, 0, -1]), tags: math.tags, iStep: math.iStep });
}

// ---------------------------------------------------------------- release (index.html measureRelease)
/** The release recipe's jitter (forms.mjs buildReleaseRecipe, rng SEED + 5), one value per target slot. */
export function releaseJitter() {
  const r = mulberry32(SEED + 5);
  const jit = new Float32Array(N);
  for (let k = 0; k < N; k++) jit[k] = r() - 0.5;
  return jit;
}

function banded(n, keyA, keyB) {
  const o = Array.from({ length: n }, (_, i) => i).sort((a, b) => keyA(a) - keyA(b) || a - b);
  const band = Math.max(1, Math.round(n / BANDS));
  for (let b0 = 0; b0 < n; b0 += band) {
    const sub = o.slice(b0, b0 + band).sort((a, c) => keyB(a) - keyB(c) || a - c);
    for (let q = 0; q < sub.length; q++) o[b0 + q] = sub[q];
  }
  return o;
}

/** The drawn particles by spot (world x) into the bands, by time inside a band: layout free, sorted once per count. */
export function pairSource(math, n) {
  return banded(n, (i) => math[i * 4], (i) => math[i * 4 + 2]);
}

/**
 * Release targets in CSS px relative to the exhibits section top (BRIEF 5.6). `m` holds the rects measured
 * from the live DOM: cards [{ box, cover }], tabs [box], rule box, clipY (the visible bottom at r = 1).
 * Returns rel (x, y, role per particle, for the first n) and the order bounds the shader reads.
 */
export function releaseTargets(n, m, jit, pairSrc) {
  const clipY = m.clipY;
  const outl = [], covers = [], tabs = [];
  for (const c of m.cards) {
    const b = c.box;
    if (b.y >= clipY) continue;
    const y1 = Math.min(b.y + b.h, clipY);
    outl.push([b.x, b.y, b.x + b.w, b.y], [b.x + b.w, b.y, b.x + b.w, y1], [b.x, b.y, b.x, y1]);
    if (b.y + b.h <= clipY) outl.push([b.x, b.y + b.h, b.x + b.w, b.y + b.h]);
    const cv = c.cover;
    if (cv) {
      const cy1 = Math.min(cv.y + cv.h, clipY);
      if (cy1 - cv.y > 12) covers.push({ x: cv.x, y: cv.y, w: cv.w, h: cy1 - cv.y });
    }
  }
  for (const b of m.tabs) {
    if (b.w < 1) continue;
    tabs.push([b.x, b.y, b.x + b.w, b.y], [b.x + b.w, b.y, b.x + b.w, b.y + b.h], [b.x + b.w, b.y + b.h, b.x, b.y + b.h], [b.x, b.y + b.h, b.x, b.y]);
  }
  const rule = m.rule;
  let [nOut, nCov, nRule, nTabs] = alloc(n, RELEASE_SHARES);
  if (!tabs.length) { nOut += nTabs; nTabs = 0; }
  if (!covers.length) { nOut += nCov; nCov = 0; }
  if (!rule) { nOut += nRule; nRule = 0; }
  if (!outl.length) {
    // nothing of the index is in view at the landing (a very short viewport): everything lands on the rule
    if (rule) { nRule += nOut; nOut = 0; } else throw new Error('facets: no release targets');
  }
  // one pitch for every cover, at least 6 px, raised until the sites fit the share
  let area = 0; for (const c of covers) area += c.w * c.h;
  let pitch = Math.max(6, Math.floor(Math.sqrt(area / Math.max(1, nCov)))), sites = [];
  for (;;) {
    sites = [];
    for (const c of covers) {
      const nx = Math.floor((c.w - 6) / pitch) + 1, ny = Math.floor((c.h - 6) / pitch) + 1;
      const ox = c.x + (c.w - (nx - 1) * pitch) / 2, oy = c.y + 3;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) sites.push(ox + i * pitch, oy + j * pitch);
    }
    if (sites.length / 2 <= nCov || !covers.length) break;
    pitch++;
  }
  const tgt = new Float32Array(n * 3);
  let k = 0;
  const along = (segs, count, role, jw) => {      // evenly by length, seeded jitter across the line
    const lens = segs.map((s) => Math.hypot(s[2] - s[0], s[3] - s[1])), total = lens.reduce((a, b) => a + b, 0);
    for (let i = 0; i < count; i++, k++) {
      let d = ((i + 0.5) / count) * total, q = 0;
      while (q < lens.length - 1 && d > lens[q]) { d -= lens[q]; q++; }
      const s = segs[q], len = lens[q] || 1, f = d / len, j = jit[k] * jw;
      tgt[k * 3] = s[0] + (s[2] - s[0]) * f - ((s[3] - s[1]) / len) * j;
      tgt[k * 3 + 1] = s[1] + (s[3] - s[1]) * f + ((s[2] - s[0]) / len) * j;
      tgt[k * 3 + 2] = role;
    }
  };
  along(outl, nOut, 13, 1.0);
  along(tabs, nTabs, 13, 0.6);
  if (rule) along([[rule.x, rule.y + 0.5, rule.x + rule.w, rule.y + 0.5]], nRule, 15, 0.8);
  const ns = sites.length / 2;
  for (let i = 0; i < nCov; i++, k++) {
    const s = Math.min(ns - 1, Math.floor(((i + 0.5) / nCov) * ns));
    tgt[k * 3] = sites[s * 2]; tgt[k * 3 + 1] = sites[s * 2 + 1]; tgt[k * 3 + 2] = 14;
  }
  // banded pairing in columns: targets by screen x into 128 bands, by y inside a band; each slice of the
  // surface pours into one column of the grid, so the stream stays narrow
  const ti = banded(n, (e) => tgt[e * 3], (e) => tgt[e * 3 + 1]);
  const rel = new Float32Array(n * 3);
  let yMin = Infinity, yMax = -Infinity, xMin = Infinity, xMax = -Infinity;
  for (let q = 0; q < n; q++) {
    const i = pairSrc[q], e = ti[q];
    rel[i * 3] = tgt[e * 3]; rel[i * 3 + 1] = tgt[e * 3 + 1]; rel[i * 3 + 2] = tgt[e * 3 + 2];
    yMin = Math.min(yMin, tgt[e * 3 + 1]); yMax = Math.max(yMax, tgt[e * 3 + 1]); xMin = Math.min(xMin, tgt[e * 3]); xMax = Math.max(xMax, tgt[e * 3]);
  }
  return { rel, bounds: { yMin, yR: 1 / Math.max(1, yMax - yMin), xMin, xR: 1 / Math.max(1, xMax - xMin) }, pitch, sites: ns, counts: [nOut, nCov, nRule, nTabs] };
}
