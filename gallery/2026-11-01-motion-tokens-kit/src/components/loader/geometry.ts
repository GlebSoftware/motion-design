/**
 * Loader geometry (MOTION_SCRIPT.md section 1), in loader units u around the viewport center
 * (u = 1 vmin, 1.18 vmin on portrait screens). Pure and seeded: the server and the client
 * compute the same strings.
 *
 * The survey is a stacked topographic model: 9 contour plates, each lifted by its elevation.
 * The payoff turns the stack square on and flattens it, and the contours converge on a mark's
 * hexagon (on the source site, the GA monogram's hexagon), the base contour on its construction
 * circle. The mark's size and slot are measured at the exit, so the morph targets are built there
 * from `markTargets`.
 *
 * Gallery copy (motion-tokens-kit): `hexCorners` is inlined from the site's mark module, so this file
 * needs only `@/lib/motion`.
 */
import { seeded } from "@/lib/motion";

export type Pt = [number, number];

/** A regular hexagon's six corners for circumradius R about the origin (y down, pointy top), V0 to V5. */
export function hexCorners(R: number): Pt[] {
  const c = Math.cos(Math.PI / 6);
  return [
    [0, -R],
    [-c * R, -R / 2],
    [-c * R, R / 2],
    [0, R],
    [c * R, R / 2],
    [c * R, -R / 2],
  ];
}

export const RING_COUNT = 9;
/** Vertices per ring: the chord sagitta stays under 0.4 px on the outer ring of a 900 px viewport. */
const N = 72;
const R_IN = 6;
const R_OUT = 34;
/** Seeded polar noise: amplitude 9 percent of the radius, 5 harmonics weighted 1/k. */
const AMP = 0.09;
const HARMONICS = 5;
/** Every ring starts on the west horizon and draws clockwise, so the 9 draws read as one sweep. */
const START = Math.PI;
const angle = (j: number) => START + (2 * Math.PI * j) / N;

/** Elevation step between plates: the summit plate stands 8 x 2.7 = 21.6 u above the base plate. */
export const DZ = 2.7;
/** Survey camera: perspective distance in u (about a 40 mm lens on the model). */
export const PERSPECTIVE = 220;
/** Camera tilt over the model while surveying, in degrees. The exit turns it to 0: square on to the mark. */
export const TILT_FROM = 16;
export const TILT = 58;
/** Camera orbit over the 1.4 s load (rotateZ of the model): 32 degrees, never a full turn. */
export const ORBIT = { from: -26, to: 6 } as const;

const f2 = (n: number) => +n.toFixed(2);
/** Path data at 0.1 u (under 0.5 px at 900 px tall): the overlay ships 27 ring paths in the server HTML. */
export const toPath = (pts: Pt[]) => `M${pts.map(([x, y]) => `${+x.toFixed(1)} ${+y.toFixed(1)}`).join("L")}Z`;
/** Path data at 0.01 u for the morph, which lands on the mark's pixels. */
export const toPathFine = (pts: Pt[]) => `M${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;

/**
 * The morph targets for a mark of circumradius R (in u) centered on the model's origin: the hexagon
 * resampled at the rings' 72 angles, so ring vertex j travels radially to hexagon vertex j (no twist).
 * The six corners sit on the 5 degree grid (j 6, 18, 30, 42, 54, 66), so they land exact. The circle
 * is the construction circle, r = R.
 */
export function markTargets(R: number): { hex: Pt[]; circle: Pt[] } {
  const H = hexCorners(R);
  const hex = Array.from({ length: N }, (_, j): Pt => {
    const d: Pt = [Math.cos(angle(j)), Math.sin(angle(j))];
    let best = R;
    H.forEach((a, k) => {
      const b = H[(k + 1) % H.length] as Pt;
      const e: Pt = [b[0] - a[0], b[1] - a[1]];
      const den = d[0] * e[1] - d[1] * e[0];
      if (Math.abs(den) < 1e-9) return;
      const t = (a[0] * e[1] - a[1] * e[0]) / den;
      const s = (a[0] * d[1] - a[1] * d[0]) / den;
      if (t > 0 && s >= -1e-9 && s <= 1 + 1e-9) best = Math.min(best, t);
    });
    return [d[0] * best, d[1] * best];
  });
  const circle = Array.from({ length: N }, (_, j): Pt => [R * Math.cos(angle(j)), R * Math.sin(angle(j))]);
  return { hex, circle };
}

/** Plate thickness: each contour plate carries a riser this far below it, so the stack reads as cut sheets. */
export const RISER = 1.1;
/** The plate boxes also hold a mark this large (in u), so every shape of the morph paints inside its layer. */
const R_BOX = 32;

function bbox(pts: Pt[]): [number, number, number, number] {
  const xs = pts.map(([x]) => x);
  const ys = pts.map(([, y]) => y);
  const x = Math.floor(Math.min(...xs) - 1.5);
  const y = Math.floor(Math.min(...ys) - 1.5);
  return [x, y, Math.ceil(Math.max(...xs) + 1.5) - x, Math.ceil(Math.max(...ys) + 1.5) - y];
}
const BOX_MARK = markTargets(R_BOX).circle;

const rnd = seeded(20261024);
const basePhase = Array.from({ length: HARMONICS }, () => rnd() * 2 * Math.PI);

/** Ring 0 is the summit (innermost, highest, brightest); ring 8 is the base. */
export const RINGS = Array.from({ length: RING_COUNT }, (_, i) => {
  const r = R_IN + ((R_OUT - R_IN) * i) / (RING_COUNT - 1);
  // A shared phase plus a small per-ring drift keeps the rings nested like contours of one hill.
  const phase = basePhase.map((p) => p + (rnd() - 0.5) * 0.8);
  const f = Array.from({ length: N }, (_, j) => phase.reduce((s, p, k) => s + Math.sin((k + 1) * angle(j) + p) / (k + 1), 0));
  const peak = Math.max(...f.map(Math.abs));
  // The rings' centers drift 0.8 u per ring: the slope is steeper on one side, as on real terrain.
  // Ring 6 sits on the center, so the model's mass (its wide lower rings) stays centered on a phone.
  const cx = (i - 6) * 0.8;
  const cy = (6 - i) * 0.4;
  const pts = f.map((v, j): Pt => {
    const rr = r * (1 + (AMP * v) / peak);
    return [f2(cx + rr * Math.cos(angle(j))), f2(cy + rr * Math.sin(angle(j)))];
  });
  const len = pts.reduce((s, p, j) => {
    const q = pts[(j + 1) % N] as Pt;
    return s + Math.hypot(q[0] - p[0], q[1] - p[1]);
  }, 0);
  const t = i / (RING_COUNT - 1);
  return {
    i,
    pts,
    d: toPath(pts),
    len: Math.ceil(len + 1),
    /** Elevation in u. */
    z: f2((RING_COUNT - 1 - i) * DZ),
    /** The plate's box, [x, y, w, h] in u: holds the ring, the mark it morphs into, and every shape between. */
    box: bbox([...pts, ...BOX_MARK]),
    /** Hypsometric tint, percent of glow mixed into navy: 46 at the summit to 8 at the base. */
    fill: Math.round(46 - 38 * t),
    /** Edge: full glow at the summit, 60 percent at the base. */
    edge: f2(1 - 0.4 * t),
    /** Index contours (every fourth, as on a survey sheet) draw at 2.25 px; the rest at 1.5 px. */
    w: i % 4 === 0 ? 2.25 : 1.5,
  };
});

/** The base contour (ring 8) lands on the construction circle; every other contour on the hexagon. */
export const CIRCLE_RING = RING_COUNT - 1;
