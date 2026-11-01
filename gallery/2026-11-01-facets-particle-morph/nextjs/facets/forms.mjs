// forms.mjs: the approved Facets prototype's form builders (qa/facets-proto/forms.mjs, 2026-10-26), so the site
// draws the approved forms (BRIEF sections 4 and 5): MARK, LAW and MAP as approved, MATH revised to rev 2 on
// 2026-10-27 (buildMath below: shaded, colored by value, meshed, with floor contours). Pure: no DOM, no I/O.
// pack.mjs runs it in the Facets worker (facets.worker.ts) and in scripts/build-facets.mjs --check.
// Every builder fills exactly n particles in world units with role (0..15), a sub ink (0 or 1) and two channels:
// c1 = ramp position (0..1), c2 = brightness multiplier (0..1), aux = intro arrival (s).

export const N_FULL = 32768;
export const SEED = 20261026;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- small math
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
function norm3(x, y, z) { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }
function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t, sy = (t) => ((ay * t + by) * t + cy) * t;
  return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, t = x; for (let i = 0; i < 40; i++) { const v = sx(t); if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; } return sy(t); };
}
const easeExpo = cubicBezier(0.16, 1, 0.3, 1);
const inOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
// time at which an eased head reaches fraction f
function invert(fn, f) { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (fn(m) < f) lo = m; else hi = m; } return (lo + hi) / 2; }

// largest-remainder split of total by weights
export function alloc(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  const raw = weights.map((w) => (w / sum) * total);
  const out = raw.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; k < left; k++) out[order[k % order.length][1]]++;
  return out;
}

// sub: a second ink inside a role (MATH rev 2: the mesh lines in role 8, the floor contours in role 11), packed in
// bit 10 of w. pref: the particle's place in the phone's prefix (pack.mjs placePrefix): +1 drawn there, -1 never
// drawn there, 2 free to trade places with them (the fill), 0 wherever the permutation puts it.
class Buf {
  constructor(n) { this.n = n; this.k = 0; this.pos = new Float32Array(n * 3); this.role = new Uint8Array(n); this.c1 = new Float32Array(n); this.c2 = new Float32Array(n); this.aux = new Float32Array(n); this.sub = new Uint8Array(n); this.pref = null; }
  push(x, y, z, role, c1 = 1, c2 = 1, aux = 0, sub = 0, pref = 0) {
    const k = this.k++;
    if (k >= this.n) throw new Error('form overflow');
    this.pos[k * 3] = x; this.pos[k * 3 + 1] = y; this.pos[k * 3 + 2] = z;
    this.role[k] = role; this.c1[k] = clamp(c1); this.c2[k] = clamp(c2); this.aux[k] = aux; this.sub[k] = sub;
    if (pref) (this.pref ??= new Int8Array(this.n))[k] = pref;
  }
  done(name) { if (this.k !== this.n) throw new Error(`${name}: ${this.k} of ${this.n}`); return this; }
}

// ---------------------------------------------------------------- 4. MARK
// The GA monogram as a cube seen down its body diagonal, written so the lock camera
// (on +z at r_lock) sees the 2D mark exactly (BRIEF 4.2).
export const MARK = { R: 2.0, w: 0.18, rLock: 16, h: 0.353553, c: 0.866025 };

export function buildMark(n, rng) {
  const { R, w, rLock } = MARK;
  const hw = w / 2, h = MARK.h * R, c = MARK.c * R;
  const P = { V0: [0, R, -h], V1: [-c, R / 2, h], V2: [-c, -R / 2, -h], V3: [0, -R, h], V4: [c, -R / 2, -h], V5: [c, R / 2, h], M: [c, 0, 0], B0: [-0.57735 * R, 0, -h] };
  const e60 = hw * Math.tan(Math.PI / 6), e90 = hw;   // miter extension for a 60 and a 90 degree turn
  const strokes = {
    G: [['V5', 'V0', 0, e60], ['V0', 'V1', e60, e60], ['V1', 'V2', e60, e60], ['V2', 'V3', e60, e60], ['V3', 'V4', e60, e60], ['V4', 'M', e60, e90]],
    A: [['V2', 'V0', 0, 0], ['V0', 'V4', 0, 0]],
    bar: [['B0', 'M', 0, e90]],
  };
  const counts = alloc(n, [15586, 9816, 4089, 2621, 656]);
  const out = new Buf(n);
  const lock = (x, y, z) => { const k = (rLock - z) / rLock; return [x * k, y * k, z]; };
  const write = (segs, total, timeOf) => {
    const lens = segs.map(([a, b, ea, eb]) => Math.hypot(P[b][0] - P[a][0], P[b][1] - P[a][1]) + ea + eb);
    const per = alloc(total, lens);
    const core = segs.map(([a, b]) => Math.hypot(P[b][0] - P[a][0], P[b][1] - P[a][1]));
    const coreSum = core.reduce((x, y) => x + y, 0);
    let before = 0;
    segs.forEach(([a, b, ea, eb], si) => {
      const A = P[a], B = P[b], L = core[si];
      const dx = (B[0] - A[0]) / L, dy = (B[1] - A[1]) / L, nx = -dy, ny = dx;
      for (let k = 0; k < per[si]; k++) {
        const s = -ea + rng() * (L + ea + eb);
        const sc = clamp(s / L);
        const cx = A[0] + dx * s, cy = A[1] + dy * s, zc = lerp(A[2], B[2], sc);
        const f = rng();
        let off, dz, br;
        if (f < 0.34) { off = (rng() - 0.5) * w; dz = hw; br = 1.0; }
        else if (f < 0.56) { off = (rng() - 0.5) * w; dz = -hw; br = 0.4; }
        else { off = f < 0.78 ? -hw : hw; dz = (rng() - 0.5) * w; br = 0.62; }
        const [x, y, z] = lock(cx + nx * off, cy + ny * off, zc + dz);
        const frac = (before + sc * L) / coreSum;
        out.push(x, y, z, 0, 1, br, timeOf(frac));
      }
      before += L;
    });
  };
  // intro write order (BRIEF 6.3): G 0.10 to 0.80 s from V5 around to M; A 0.55 to 1.00 s; bar 0.90 to 1.15 s
  write(strokes.G, counts[0], (f) => 0.10 + 0.70 * invert(inOutCubic, f));
  write(strokes.A, counts[1], (f) => 0.55 + 0.45 * invert(inOutCubic, f));
  write(strokes.bar, counts[2], (f) => 0.90 + 0.25 * invert(easeExpo, f));
  // construction circle r = R in the z = 0 plane, clockwise from the top, 0.05 to 0.70 s (linear)
  for (let k = 0; k < counts[3]; k++) {
    const f = (k + rng()) / counts[3];
    const a = Math.PI / 2 - TAU * f, r = R + (rng() - 0.5) * 0.012;
    out.push(r * Math.cos(a), r * Math.sin(a), 0, 1, 1, 1, 0.05 + 0.65 * f);
  }
  // construction chord V2 to V4 at z = -h
  for (let k = 0; k < counts[4]; k++) {
    const f = (k + rng()) / counts[4];
    const [x, y, z] = lock(lerp(-c, c, f), -R / 2 + (rng() - 0.5) * 0.008, -h);
    out.push(x, y, z, 1, 1, 1, 0.30 + 0.40 * f);
  }
  return out.done('mark');
}

// ---------------------------------------------------------------- 5.3 LAW: hexastyle Doric colonnade
// Engraving light (rev 1): a raking key from the upper left, about 70 degrees off the LAW camera
// (az -22, el 12), so every shaft shows a lit flank and a terminator. Tone is carried by DENSITY
// as in an engraving: lit faces take dense bright dots, shadow faces keep about 3 percent of them.
const LAW_L = norm3(-0.78, 0.52, 0.34);
const lit = (nx, ny, nz, L = LAW_L) => Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
function stippleArea(out, parts, count, rng, L = LAW_L, role = 2) {
  const areas = parts.map((p) => p.area), tot = areas.reduce((a, b) => a + b, 0);
  const cdf = []; let acc = 0; for (const a of areas) { acc += a / tot; cdf.push(acc); }
  let k = 0, guard = 0;
  while (k < count) {
    if (++guard > count * 400) throw new Error('stipple stuck');
    const r = rng(); let i = 0; while (i < cdf.length - 1 && r > cdf[i]) i++;
    const s = parts[i].s(rng); if (!s) continue;
    const [x, y, z, nx, ny, nz] = s;
    const nl = lit(nx, ny, nz, L);
    if (rng() > 0.03 + 0.97 * Math.pow(nl, 1.6)) continue;
    out.push(x, y, z, role, Math.pow(nl, 0.85), 1); k++;
  }
}
// br: brightness per segment, a number or (segIndex) => number. Role 3 scales c2; role 2 (the stipple ramp,
// #1F3A5A to #E8EEF4) takes it as c1, so a dim line fades into the line color instead of toward black.
function lines(out, segs, count, rng, role = 3, jitter = 0.003, br = 1) {
  const lens = segs.map((s) => Math.hypot(s[3] - s[0], s[4] - s[1], s[5] - s[2]));
  const per = alloc(count, lens);
  segs.forEach((s, i) => {
    const b = typeof br === 'function' ? br(i) : br;
    for (let k = 0; k < per[i]; k++) {
      const t = (k + rng()) / per[i];
      out.push(lerp(s[0], s[3], t) + (rng() - 0.5) * jitter, lerp(s[1], s[4], t) + (rng() - 0.5) * jitter, lerp(s[2], s[5], t) + (rng() - 0.5) * jitter, role, role === 2 ? b : 1, role === 2 ? 1 : b);
    }
  });
}
// axis-aligned quad: fixed axis 'x'|'y'|'z' at value v, spans on the other two axes, outward sign
function aaQuad(axis, v, a0, a1, b0, b1, sign) {
  const area = Math.abs((a1 - a0) * (b1 - b0));
  return { area, s: (rng) => {
    const a = lerp(a0, a1, rng()), b = lerp(b0, b1, rng());
    if (axis === 'x') return [v, a, b, sign, 0, 0];      // a = y, b = z
    if (axis === 'y') return [a, v, b, 0, sign, 0];      // a = x, b = z
    return [a, b, v, 0, 0, sign];                         // a = x, b = y
  } };
}

export const LAW = { D: 0.4, colX: [-2.25, -1.35, -0.45, 0.45, 1.35, 2.25], rowZ: [0.45, -0.45], yMin: -1.95, yMax: 1.874 };

export function buildLaw(n, rng) {
  if (n !== N_FULL) throw new Error('law is authored at 32,768 (phones draw a prefix)');
  const out = new Buf(n);
  const yS = -1.65, Hs = 1.96, R0 = 0.2, R1 = 0.156;
  const entasis = (x) => 0.0048 * (x < 0.4 ? Math.sin((Math.PI / 2) * (x / 0.4)) : Math.cos((Math.PI / 2) * ((x - 0.4) / 0.6)));
  const rBase = (hh) => R0 + (R1 - R0) * (hh / Hs) + entasis(hh / Hs);
  const column = (cx, cz, shaftArea, arris, echinus, abacus) => {
    // shaft with 20 flutes
    stippleArea(out, [{ area: 1, s: (r) => {
      const th = TAU * r(), hh = Hs * r(), rb = rBase(hh);
      const cc = Math.cos(10 * th), fl = 1 - 0.035 * (1 - Math.abs(cc)), rr = rb * fl;
      const drdth = rb * 0.035 * (-10 * Math.sin(10 * th) * Math.sign(cc || 1));
      const ct = Math.cos(th), st = Math.sin(th);
      const [nx, , nz] = norm3(rr * ct + drdth * st, 0, rr * st - drdth * ct);
      return [cx + rr * ct, yS + hh, cz + rr * st, nx, 0.02, nz];
    } }], shaftArea, rng);
    // 10 arrises (every second flute ridge) drawn as continuous lines: the engraver's hatching, bright on
    // the lit flank, fading through the terminator (c2 0.12 to 1 by the arris normal)
    const segs = [], segBr = [];
    for (let k = 0; k < 10; k++) {
      const th = (k * Math.PI) / 5, ct = Math.cos(th), st = Math.sin(th);
      const b = 0.08 + 0.92 * Math.pow(lit(ct, 0, st), 0.6);
      for (let j = 0; j < 4; j++) {   // 4 pieces per arris so the taper follows
        const h0 = (Hs * j) / 4, h1 = (Hs * (j + 1)) / 4;
        segs.push([cx + rBase(h0) * ct, yS + h0, cz + rBase(h0) * st, cx + rBase(h1) * ct, yS + h1, cz + rBase(h1) * st]);
        segBr.push(b);
      }
    }
    lines(out, segs, arris, rng, 2, 0.002, (i) => segBr[i]);
    // echinus: quarter-ellipse cushion, r 0.156 to 0.248 over y 0.31 to 0.45
    const e0 = 0.31, eh = 0.14, er0 = 0.156, edr = 0.092;
    stippleArea(out, [{ area: 1, s: (r) => {
      const ph = (Math.PI / 2) * r();
      const rr = er0 + edr * Math.sin(ph);
      const wgt = (rr * Math.hypot(edr * Math.cos(ph), eh * Math.sin(ph))) / (0.248 * 0.14);
      if (r() > wgt) return null;
      const th = TAU * r(), y = e0 + eh - eh * Math.cos(ph);
      const [a, b] = (() => { const l = Math.hypot(Math.sin(ph) / edr, Math.cos(ph) / eh) || 1; return [Math.sin(ph) / edr / l, -Math.cos(ph) / eh / l]; })();
      return [cx + rr * Math.cos(th), y, cz + rr * Math.sin(th), a * Math.cos(th), b, a * Math.sin(th)];
    } }], echinus, rng);
    // abacus: 1.24 D square, 0.25 D tall
    const ha = 0.248, a0 = 0.45, a1 = 0.55;
    stippleArea(out, [
      aaQuad('z', cz + ha, cx - ha, cx + ha, a0, a1, 1), aaQuad('z', cz - ha, cx - ha, cx + ha, a0, a1, -1),
      aaQuad('x', cx + ha, a0, a1, cz - ha, cz + ha, 1), aaQuad('x', cx - ha, a0, a1, cz - ha, cz + ha, -1),
    ], abacus, rng);
  };
  for (const cx of LAW.colX) column(cx, LAW.rowZ[0], 260, 1100, 140, 100);   // front row: 6 x 1,600 (rev 1: shafts drawn mostly by 10 arrises, the hatching)
  for (const cx of LAW.colX) column(cx, LAW.rowZ[1], 180, 760, 96, 64);       // back row: 6 x 1,100

  // steps (crepidoma): 3,800 = 2,660 surfaces + 1,140 tread nosings
  const stepParts = [], nosings = [];
  for (let i = 0; i < 3; i++) {
    const hw = 2.85 - 0.14 * i, hd = 1.05 - 0.14 * i, y0 = -1.95 + 0.1 * i, y1 = y0 + 0.1;
    stepParts.push(aaQuad('z', hd, -hw, hw, y0, y1, 1), aaQuad('z', -hd, -hw, hw, y0, y1, -1), aaQuad('x', hw, y0, y1, -hd, hd, 1), aaQuad('x', -hw, y0, y1, -hd, hd, -1));
    const ihw = hw - 0.14, ihd = hd - 0.14, inner = i < 2;
    stepParts.push({ area: 4 * hw * hd - (inner ? 4 * ihw * ihd : 0), s: (r) => {
      const x = lerp(-hw, hw, r()), z = lerp(-hd, hd, r());
      if (inner && Math.abs(x) < ihw && Math.abs(z) < ihd) return null;
      return [x, y1, z, 0, 1, 0];
    } });
    nosings.push([-hw, y1, hd, hw, y1, hd], [-hw, y1, -hd, hw, y1, -hd], [-hw, y1, -hd, -hw, y1, hd], [hw, y1, -hd, hw, y1, hd]);
  }
  stippleArea(out, stepParts, 2660, rng);
  lines(out, nosings, 1140, rng);

  // entablature: 7,200
  const zA = 0.7, zC = 0.8, xA = 2.5, xC = 2.6;
  stippleArea(out, [aaQuad('z', zA, -xA, xA, 0.55, 0.85, 1), aaQuad('z', zA, -xA, xA, 0.85, 1.15, 1), aaQuad('z', zC, -xC, xC, 1.15, 1.25, 1), aaQuad('y', 1.15, -xC, xC, zA, zC, -1)], 2000, rng);
  const tri = [];
  for (let k = 0; k < 11; k++) { const x0 = -2.25 + 0.45 * k; for (const dx of [-0.06, 0, 0.06]) tri.push([x0 + dx, 0.85, zA + 0.004, x0 + dx, 1.15, zA + 0.004]); }
  lines(out, tri, 900, rng, 3, 0.002);
  lines(out, [[-xA, 0.85, zA, xA, 0.85, zA], [-xC, 1.15, zC, xC, 1.15, zC], [-xC, 1.25, zC, xC, 1.25, zC]], 700, rng);
  stippleArea(out, [aaQuad('x', xA, 0.55, 1.15, -zA, zA, 1), aaQuad('x', -xA, 0.55, 1.15, -zA, zA, -1), aaQuad('x', xC, 1.15, 1.25, -zC, zC, 1), aaQuad('x', -xC, 1.15, 1.25, -zC, zC, -1)], 1200, rng);
  lines(out, [[xA, 0.55, zA, xA, 1.15, zA], [-xA, 0.55, zA, -xA, 1.15, zA], [xA, 0.55, -zA, xA, 1.15, -zA], [-xA, 0.55, -zA, -xA, 1.15, -zA],
    [xC, 1.25, -zC, xC, 1.25, zC], [-xC, 1.25, -zC, -xC, 1.25, zC]], 400, rng);
  lines(out, [[-xA, 0.55, zA, xA, 0.55, zA], [-xA, 0.55, -zA, xA, 0.55, -zA], [xA, 0.55, -zA, xA, 0.55, zA], [-xA, 0.55, -zA, -xA, 0.55, zA]], 800, rng);
  stippleArea(out, [aaQuad('z', -zA, -xA, xA, 0.55, 1.15, -1), aaQuad('z', -zC, -xC, xC, 1.15, 1.25, -1)], 1000, rng);
  lines(out, [[-xC, 1.15, -zC, xC, 1.15, -zC], [-xC, 1.25, -zC, xC, 1.25, -zC]], 200, rng, 3, 0.003, 0.4);   // back edges recede

  // pediment: 5,568 (slope 13.5 degrees, apex y 1.874)
  const tn = Math.tan((13.5 * Math.PI) / 180), th = 0.1 / Math.cos((13.5 * Math.PI) / 180);
  const yTop = (x) => 1.25 + (xC - Math.abs(x)) * tn;
  const tympanum = (z, sign) => ({ area: 1.2, s: (r) => {
    const x = lerp(-xC, xC, r()), y = lerp(1.25, 1.874, r());
    if (y > yTop(x) - th) return null;
    return [x, y, z, 0, 0, sign];
  } });
  const rakeFace = (z, sign) => ({ area: 0.55, s: (r) => {
    const x = lerp(-xC, xC, r()), y = yTop(x) - th * r();
    return [x, y, z, 0, 0, sign];
  } });
  stippleArea(out, [tympanum(zA - 0.04, 1)], 2200, rng);
  stippleArea(out, [rakeFace(zC, 1)], 800, rng);
  lines(out, [[-xC, 1.25, zC, 0, 1.874, zC], [0, 1.874, zC, xC, 1.25, zC], [-xC + 0.43, 1.25, zC, 0, 1.874 - th, zC], [0, 1.874 - th, zC, xC - 0.43, 1.25, zC]], 600, rng);
  stippleArea(out, [tympanum(-zA + 0.04, -1), rakeFace(-zC, -1)], 900, rng);
  lines(out, [[-xC, 1.25, -zC, 0, 1.874, -zC], [0, 1.874, -zC, xC, 1.25, -zC]], 300, rng, 3, 0.003, 0.4);
  lines(out, [[0, 1.874, -zC, 0, 1.874, zC]], 768, rng);
  return out.done('law');
}

// ---------------------------------------------------------------- 5.4 SYSTEMS: a map outline (ring) with two sets of points
export function pointInPoly(x, z, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export function buildMap(n, rng, ring, monitored, planned) {
  const out = new Buf(n);
  const CL = 96, CORE = 56;
  const rest = n - (monitored.length + planned.length) * CL;
  const [nOutline, nLand] = alloc(rest, [9600, 7616]);
  // outline by arc length, jitter 0.004 across the line
  const segs = ring.map((p, i) => [p, ring[(i + 1) % ring.length]]);
  const lens = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
  const per = alloc(nOutline, lens);
  segs.forEach(([a, b], i) => {
    const L = lens[i] || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
    for (let k = 0; k < per[i]; k++) {
      const t = (k + rng()) / per[i], j = (rng() - 0.5) * 0.004;
      out.push(lerp(a[0], b[0], t) + nx * j, 0, lerp(a[1], b[1], t) + nz * j, 4, 1, 1);
    }
  });
  // land: uniform inside the ring, none within 0.06 of a point cluster
  let xMin = Infinity, xMax = -Infinity, zMin = Infinity, zMax = -Infinity;
  for (const [x, z] of ring) { xMin = Math.min(xMin, x); xMax = Math.max(xMax, x); zMin = Math.min(zMin, z); zMax = Math.max(zMax, z); }
  const centers = [...monitored, ...planned];
  let k = 0;
  while (k < nLand) {
    const x = lerp(xMin, xMax, rng()), z = lerp(zMin, zMax, rng());
    if (!pointInPoly(x, z, ring)) continue;
    let near = false;
    for (const c of centers) if ((c[0] - x) ** 2 + (c[1] - z) ** 2 < 0.0036) { near = true; break; }
    if (near) continue;
    out.push(x, 0, z, 5, 1, 1); k++;
  }
  // clusters: 56 in a core disc r 0.022, 40 on a ring r 0.040 to 0.055 (c1 = 1 core, 0 ring)
  const cluster = (c, role) => {
    for (let i = 0; i < CL; i++) {
      const a = TAU * rng();
      const r = i < CORE ? 0.02 * Math.sqrt(rng()) : 0.042 + 0.01 * rng();
      out.push(c[0] + r * Math.cos(a), 0.004, c[1] + r * Math.sin(a), role, i < CORE ? 1 : 0, 1);
    }
  };
  for (const c of monitored) cluster(c, 6);
  for (const c of planned) cluster(c, 7);
  return out.done('map');
}

// ---------------------------------------------------------------- 5.5 MATH: a value surface from a sampled grid (MATH_PLOT stations match the site's grid: set them from yours)
export function surfaceAxes(sd) {
  const { S, t } = sd;
  const T = t[t.length - 1], Smin = S[0], Smax = S[S.length - 1];
  let Vmax = 0; for (const row of sd.V) for (const v of row) Vmax = Math.max(Vmax, v);
  const W = 6.4 * 0.85, D = 4.4 * 0.85, H = 2.2 * 0.85, y0 = -0.85;
  return {
    T, Smin, Smax, Vmax, W, D, H, y0,
    x: (s) => ((s - Smin) / (Smax - Smin) - 0.5) * W,
    y: (v) => y0 + (v / Vmax) * H,
    z: (tt) => (tt / T - 0.5) * D,
  };
}

/**
 * MATH rev 2 (Gleb, 2026-10-27: "more definite"; rev 1 read as a flat plane). The grid values drawn as
 * a surface plot: the fill shaded by the surface normal and colored by value, a mesh of spot and time lines on
 * the surface, and level sets of the value projected on the floor. Every line follows the source grid
 * (bilinear between its nodes, never across the announcement step):
 *   spot lines   S 50 to 150 by 12.5 (9), each along time and broken at the step, whose stems join the halves
 *   time lines   at eighths 0, 1, 2, 3, 5, 6 and 7 of the time to expiry (days 0 to 7.875 by 1.125; 7): the
 *                announcement slice (4 of 8) is the step and expiry (8 of 8) the payoff edge, so the plot's
 *                time stations run every 1.125 days
 *   floor        the value's level sets at 2.5, 5, 10, 20, 30 and 40, each joined across the step by its jump
 *                at the announcement (the edge of the level set there)
 * Phones draw a prefix of N_PHONE: it holds every second spot line, the time lines at eighths 0, 2 and 6 and the
 * levels 5, 20 and 40 at a phone's own density (pack.mjs placePrefix puts them there), and none of the rest.
 * Counts: fill 16,038 (a 162 x 99 lattice), mesh 6,293 (19 percent), floor contours 2,620 (8 percent), step
 * 3,300, boundary 2,106, floor frame 1,100, payoff edge 1,311. The fill keeps c1 = the value ramp and c2 = the
 * light (LIGHT), the mesh the same at its own points (the shader lifts it toward ice).
 */
export const N_PHONE = 8192;
export const MATH_PLOT = {
  spot: [50, 62.5, 75, 87.5, 100, 112.5, 125, 137.5, 150],
  phoneSpot: [50, 75, 100, 125, 150],
  time: [0, 1, 2, 3, 5, 6, 7],
  phoneTime: [0, 2, 6],
  levels: [2.5, 5, 10, 20, 30, 40],
  phoneLevels: [5, 20, 40],
};
// LIGHT: the MATH hold camera's basis (engine.ts cameraPose at mid hold: azimuth 31, elevation 26 degrees) and a
// key up and to the left of it. Tone (c2) runs 0.35 to 1.0: Lambert from the key, stretched over the surface's
// own range (lo to hi), plus a soft rim where the surface turns away from the camera.
const HOLD_AZ = (31 * Math.PI) / 180, HOLD_EL = (26 * Math.PI) / 180;
const VIEW = [Math.sin(HOLD_AZ) * Math.cos(HOLD_EL), Math.sin(HOLD_EL), Math.cos(HOLD_AZ) * Math.cos(HOLD_EL)];
const RIGHT = [Math.cos(HOLD_AZ), 0, -Math.sin(HOLD_AZ)];
const UP = [-Math.sin(HOLD_EL) * Math.sin(HOLD_AZ), Math.cos(HOLD_EL), -Math.sin(HOLD_EL) * Math.cos(HOLD_AZ)];
const KEY = norm3(...[0, 1, 2].map((i) => VIEW[i] + 0.7 * UP[i] - 0.45 * RIGHT[i]));
const LIGHT = { lo: 0.3, hi: 0.88, rim: 0.3 };
const MESH_PHONE = 1300, CONTOUR_PHONE = 560;

// A polyline's particles by arc length (stratified, seeded jitter across it), c1 and c2 interpolated from its
// vertices [x, y, z, c1, c2]. keep > 0: every particle on an evenly spaced keep fraction goes to the phone's
// prefix (+1), the rest never (-1); keep 0: none of them.
function along(out, pts, count, rng, role, sub, keep, jitter) {
  const segL = [];
  for (let i = 0; i + 1 < pts.length; i++) segL.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]));
  const per = alloc(count, segL);
  let g = 0;
  for (let i = 0; i < segL.length; i++) {
    const a = pts[i], b = pts[i + 1];
    for (let k = 0; k < per[i]; k++, g++) {
      const f = (k + rng()) / per[i];
      const pref = keep > 0 && Math.floor((g + 1) * keep) > Math.floor(g * keep) ? 1 : -1;
      out.push(lerp(a[0], b[0], f) + (rng() - 0.5) * jitter, lerp(a[1], b[1], f) + (rng() - 0.5) * jitter, lerp(a[2], b[2], f) + (rng() - 0.5) * jitter,
        role, lerp(a[3], b[3], f), lerp(a[4], b[4], f), 0, sub, pref);
    }
  }
}
// A set of polylines sharing `total` by length; the majors share `phone` of them in the phone's prefix.
function lineSet(out, polys, total, phone, rng, role, sub, jitter) {
  const lens = polys.map(({ pts }) => { let L = 0; for (let i = 0; i + 1 < pts.length; i++) L += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); return L; });
  const counts = alloc(total, lens);
  const major = counts.reduce((a, c, i) => a + (polys[i].major ? c : 0), 0);
  const keep = Math.min(1, phone / Math.max(1, major));
  polys.forEach((p, i) => along(out, p.pts, counts[i], rng, role, sub, p.major ? keep : 0, jitter));
}

export function buildMath(n, rng, sd, bd) {
  if (n !== N_FULL) throw new Error('math is authored at 32,768 (phones draw a prefix)');
  const out = new Buf(n);
  const ax = surfaceAxes(sd);
  const { S, t, V, K } = sd;
  const nS = S.length, nT = t.length;
  // the step: the two consecutive rows with the largest summed drop
  let iStep = 0, best = -Infinity;
  for (let j = 0; j + 1 < nT; j++) { let d = 0; for (let i = 0; i < nS; i++) d += V[j][i] - V[j + 1][i]; if (d > best) { best = d; iStep = j; } }
  const tA = t[iStep], tB = t[iStep + 1], tMid = (tA + tB) / 2;
  const rowAt = (s) => { const f = clamp((s - S[0]) / (S[nS - 1] - S[0])) * (nS - 1); const i = Math.min(nS - 2, Math.floor(f)); return [i, f - i]; };
  // V(S, t) bilinear, never across the step: side -1 = before (t <= tA), +1 = after (t >= tB)
  const Vat = (s, tt, side = tt <= tMid ? -1 : 1) => {
    if (side < 0) tt = Math.min(tt, tA); else tt = Math.max(tt, tB);
    let j0 = -1;
    for (let j = 0; j + 1 < nT; j++) {
      if (j === iStep || t[j + 1] - t[j] <= 1e-12) continue;   // never interpolate across the step or a repeated row
      if (tt >= t[j] && tt <= t[j + 1]) { j0 = j; break; }
    }
    if (j0 < 0) j0 = tt <= t[0] ? 0 : nT - 2;
    const j1 = j0 + 1;
    const ft = t[j1] - t[j0] > 1e-12 ? clamp((tt - t[j0]) / (t[j1] - t[j0])) : 0;
    const [i, fs] = rowAt(s);
    const v0 = lerp(V[j0][i], V[j0][i + 1], fs), v1 = lerp(V[j1][i], V[j1][i + 1], fs);
    return lerp(v0, v1, ft);
  };
  // the normal by central differences one grid node either way, on the same side of the step, and its tone
  const hs = (ax.Smax - ax.Smin) / (nS - 1), ht = ax.T / (nT - 2);
  const toneAt = (s, tt, side = tt <= tMid ? -1 : 1) => {
    const tLo = side < 0 ? 0 : tB, tHi = side < 0 ? tA : ax.T;
    const sa = clamp(s - hs, ax.Smin, ax.Smax), sb = clamp(s + hs, ax.Smin, ax.Smax);
    const ta = clamp(tt - ht, tLo, tHi), tb = clamp(tt + ht, tLo, tHi);
    const dydx = (ax.y(Vat(sb, tt, side)) - ax.y(Vat(sa, tt, side))) / (ax.x(sb) - ax.x(sa));
    const dydz = tb > ta ? (ax.y(Vat(s, tb, side)) - ax.y(Vat(s, ta, side))) / (ax.z(tb) - ax.z(ta)) : 0;
    const [nx, ny, nz] = norm3(-dydx, 1, -dydz);
    const lam = Math.max(0, nx * KEY[0] + ny * KEY[1] + nz * KEY[2]);
    const rim = Math.pow(1 - Math.max(0, nx * VIEW[0] + ny * VIEW[1] + nz * VIEW[2]), 2);
    return 0.35 + 0.65 * clamp((lam - LIGHT.lo) / (LIGHT.hi - LIGHT.lo) + LIGHT.rim * rim);
  };
  // COLOR BY VALUE: c1 is the ramp position (engine.ts role 8: deep surface blue at 0 to ice at 1)
  const ramp = (v) => Math.sqrt(clamp(v / ax.Vmax));
  const GS = 162, GT = 99, nCont = 2620, nStep = 3300, nBound = 2106, nFloor = 1100, nEdge = 1311;
  const nMesh = n - GS * GT - nCont - nStep - nBound - nFloor - nEdge;   // 6,293 (19 percent)
  // fill: lattice 162 (S) x 99 (t), seeded jitter 0.35 cell
  const dS = (ax.Smax - ax.Smin) / GS, dT = ax.T / GT;
  for (let jt = 0; jt < GT; jt++) for (let is = 0; is < GS; is++) {
    const s = ax.Smin + (is + 0.5 + (rng() - 0.5) * 0.7) * dS;
    const tt = clamp((jt + 0.5 + (rng() - 0.5) * 0.7) * dT, 0, ax.T);
    const v = Vat(s, tt);
    out.push(ax.x(s), ax.y(v), ax.z(tt), 8, ramp(v), toneAt(s, tt), 0, 0, 2);
  }
  // MESH: the spot and time lines on the surface (role 8, sub 1), lifted 0.006 over the fill
  const onSurface = (s, tt, side) => { const v = Vat(s, tt, side); return [ax.x(s), ax.y(v) + 0.006, ax.z(tt), ramp(v), toneAt(s, tt, side)]; };
  const mesh = [];
  for (const s of MATH_PLOT.spot) for (const side of [-1, 1]) {
    const t0 = side < 0 ? 0 : tB, t1 = side < 0 ? tA : ax.T, pts = [];
    for (let i = 0; i <= 60; i++) pts.push(onSurface(s, lerp(t0, t1, i / 60), side));
    mesh.push({ pts, major: MATH_PLOT.phoneSpot.includes(s) });
  }
  for (const k of MATH_PLOT.time) {
    const tt = (k / 8) * ax.T, side = tt <= tMid ? -1 : 1, pts = [];
    for (let i = 0; i <= 200; i++) pts.push(onSurface(lerp(ax.Smin, ax.Smax, i / 200), tt, side));
    mesh.push({ pts, major: MATH_PLOT.phoneTime.includes(k) });
  }
  lineSet(out, mesh, nMesh, MESH_PHONE, rng, 8, 1, 0.0025);
  // FLOOR CONTOURS: each level's spot by bisection (V falls with spot), on the floor plane (role 11, sub 1); the
  // after side's samples tighten toward expiry, where a level's spot moves fastest
  const yf = -0.87;
  const spotOf = (c, tt, side) => {
    let lo = ax.Smin, hi = ax.Smax;
    if (Vat(lo, tt, side) < c) return lo;
    if (Vat(hi, tt, side) >= c) return hi;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (Vat(m, tt, side) >= c) lo = m; else hi = m; }
    return (lo + hi) / 2;
  };
  const contours = MATH_PLOT.levels.map((c) => {
    const pts = [], c1 = ramp(c);
    for (const side of [-1, 1]) {
      const t0 = side < 0 ? 0 : tB, t1 = side < 0 ? tA : ax.T;
      for (let i = 0; i <= 72; i++) {
        const f = i / 72, tt = lerp(t0, t1, side < 0 ? f : 1 - (1 - f) * (1 - f));
        pts.push([ax.x(spotOf(c, tt, side)), yf + 0.002, ax.z(tt), c1, 1]);
      }
    }
    return { pts, major: MATH_PLOT.phoneLevels.includes(c) };
  });
  lineSet(out, contours, nCont, CONTOUR_PHONE, rng, 11, 1, 0.002);
  // announcement step: stems at 196 spots from V(row after) up to V(row before), by length
  const stems = [];
  for (let k = 0; k < 196; k++) {
    const s = ax.Smin + ((k + 0.5) / 196) * (ax.Smax - ax.Smin);
    const [i, fs] = rowAt(s);
    const vHi = lerp(V[iStep][i], V[iStep][i + 1], fs), vLo = lerp(V[iStep + 1][i], V[iStep + 1][i + 1], fs);
    stems.push([s, vLo, vHi, ax.y(vHi) - ax.y(vLo)]);
  }
  const zStep = ax.z(tB);
  const stemCounts = alloc(nStep, stems.map((st) => st[3] + 0.004));
  stems.forEach(([s, vLo, vHi], i) => {
    for (let k = 0; k < stemCounts[i]; k++) out.push(ax.x(s) + (rng() - 0.5) * 0.006, lerp(ax.y(vLo), ax.y(vHi), rng()), zStep + (rng() - 0.5) * 0.006, 10, 1, 1);
  });
  // exercise boundary: S* in [Smin, Smax], on the surface at (S*, K - S*, t), lifted 0.012
  const runs = [[], []];
  for (let i = 0; i < bd.t.length; i++) {
    const s = bd.S[i], tt = bd.t[i];
    if (!(s >= ax.Smin && s <= ax.Smax)) continue;
    runs[tt < sd.tEvent - 1e-9 ? 0 : 1].push([ax.x(s), ax.y(K - s) + 0.012, ax.z(tt)]);
  }
  const bsegs = [];
  for (const run of runs) for (let i = 0; i + 1 < run.length; i++) bsegs.push([...run[i], ...run[i + 1]]);
  lines(out, bsegs, nBound, rng, 9, 0.004);
  // floor frame at y -0.87 with ticks at S 50, 100, 150 and day 0, 4.5, 9
  const x0 = ax.x(ax.Smin), x1 = ax.x(ax.Smax), z0 = ax.z(0), z1 = ax.z(ax.T), tk = 0.09;
  const fsegs = [[x0, yf, z0, x1, yf, z0], [x1, yf, z0, x1, yf, z1], [x1, yf, z1, x0, yf, z1], [x0, yf, z1, x0, yf, z0]];
  for (const s of [50, 100, 150]) fsegs.push([ax.x(s), yf, z1, ax.x(s), yf, z1 + tk]);
  for (const tt of [0, sd.tEvent, ax.T]) fsegs.push([x1, yf, ax.z(tt), x1 + tk, yf, ax.z(tt)]);
  lines(out, fsegs, nFloor, rng, 11, 0.003);
  // expiry payoff edge: the front row, V = max(K - S, 0)
  const esegs = [];
  for (let i = 0; i < 100; i++) {
    const sa = ax.Smin + (i / 100) * (ax.Smax - ax.Smin), sb = ax.Smin + ((i + 1) / 100) * (ax.Smax - ax.Smin);
    esegs.push([ax.x(sa), ax.y(Math.max(K - sa, 0)), z1, ax.x(sb), ax.y(Math.max(K - sb, 0)), z1]);
  }
  lines(out, esegs, nEdge, rng, 12, 0.003);
  return Object.assign(out.done('math'), { iStep, tags: {
    spot50: [ax.x(50), yf, z1 + tk], strike: [ax.x(K), yf, z1 + tk], spot150: [ax.x(150), yf, z1 + tk],
    today: [x1 + tk, yf, ax.z(0)], announce: [x1 + tk, yf, ax.z(sd.tEvent)], expiry: [x1 + tk, yf, ax.z(ax.T)],
    boundary: (() => { const r = runs[0][Math.floor(runs[0].length * 0.42)] || runs[1][0]; return r ? [r[0], r[1], r[2]] : [0, 0, 0]; })(),
  } });
}

// ---------------------------------------------------------------- 5.6 RELEASE recipe (targets measured from the DOM at runtime)
// kind 0 = card outlines (A and B, by perimeter), 1 = cover lattices, 2 = the Exhibits rule,
// 3 = the six index tabs A to F (rev 1: the pour lands on the whole index, so it never ends on one card).
// p is evenly spaced inside each kind, so any count subsamples or stacks evenly. index.html rebuilds the
// same split for the drawn count (RELEASE_SHARES), so a phone's 8,192 land on clean lattices too.
export const RELEASE_SHARES = [36, 50, 7, 7];
export function buildReleaseRecipe(n, rng) {
  const [nOut, nCov, nRule, nTabs] = alloc(n, RELEASE_SHARES);
  const kind = new Uint8Array(n), p = new Float32Array(n), jit = new Float32Array(n);
  let k = 0;
  for (const [kd, cnt] of [[0, nOut], [1, nCov], [2, nRule], [3, nTabs]]) for (let i = 0; i < cnt; i++, k++) { kind[k] = kd; p[k] = (i + 0.5) / cnt; jit[k] = rng() - 0.5; }
  return { kind, p, jit, counts: { outline: nOut, cover: nCov, rule: nRule, tabs: nTabs } };
}
