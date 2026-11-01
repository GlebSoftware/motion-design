/**
 * The GA monogram as pure data: the sample mark of this piece (Gleb's own public mark). Swap these
 * paths for any mark whose outline fits a regular hexagon or its circumcircle; the loader's morph
 * targets come from `hexCorners`, so a different outline only needs its own corner list.
 *
 * A regular hexagon, pointy top, in viewBox 0 0 100 100: circumradius R = 44 about (50, 50), y down.
 * The G is the hexagon's perimeter opened along the upper half of its right edge; the A is two legs
 * from the top vertex to the two lower corners; one bar on the center line is the A's crossbar inside
 * the A and the G's spur outside it. Fixed: the eight points, stroke 0.09 R, the opening on the upper
 * half of the right edge, the bar on the center line from B0 to M.
 *
 * Pure data: the server, the client, an OG card renderer and an icon script all read the same numbers.
 */

export type MarkPt = readonly [number, number];

export const MARK_VIEWBOX = "0 0 100 100";
export const MARK_C = 50;
export const MARK_R = 44;

/** The eight points. */
export const MARK_PTS = {
  /** Top vertex, the A's apex. */
  V0: [50, 6],
  /** Upper left. */
  V1: [11.895, 28],
  /** Lower left, the A's left foot. */
  V2: [11.895, 72],
  /** Bottom. */
  V3: [50, 94],
  /** Lower right, the A's right foot. */
  V4: [88.105, 72],
  /** Upper right, the G's top terminal. */
  V5: [88.105, 28],
  /** Midpoint of the right edge, the G's spur corner. */
  M: [88.105, 50],
  /** The A's left leg at the center line, where the bar starts. */
  B0: [24.596, 50],
} as const satisfies Record<string, MarkPt>;

/** The G and its bar as one path, so the spur corner at M is a true miter: V5 round to M, then in to B0. */
export const MARK_G = "M88.105 28 L50 6 L11.895 28 L11.895 72 L50 94 L88.105 72 L88.105 50 L24.596 50";
/** The A: V2 up to V0, down to V4 (no base). */
export const MARK_A = "M11.895 72 L50 6 L88.105 72";
/** Construction (poster and large uses only): the circle r 44 and the chord V2 to V4. */
export const MARK_CHORD = "M11.895 72 L88.105 72";

/** Stroke 0.09 R in viewBox units (3.96 rounded to 4). */
export const MARK_STROKE = 4;
/** Miter limit 1.5: bevels only the 60 degree A apex, which would otherwise spike past the circumcircle. */
export const MARK_MITER = 1.5;
/** Construction line width (viewBox units) and opacity. */
export const MARK_CONSTRUCTION = { width: 0.35, opacity: 0.22 } as const;

/**
 * Stroke width by rendered size of the viewBox square: 10 at 16 px and under, 8 at 32 px and under,
 * 4 above. Small sizes drop the construction.
 */
export function markStrokeFor(px: number): number {
  if (px <= 16) return 10;
  if (px <= 32) return 8;
  return MARK_STROKE;
}

/** Colors: ink on the navy theater ground, an accent, ink on a light ground, the ground, the construction tone. */
export const MARK_COLORS = {
  theater: "#E8EEF4",
  accent: "#5AA3D6",
  snow: "#1B4F7E",
  navy: "#0B1B2E",
  /** Glow #2E86C1 at 45 percent over #0B1B2E. */
  construction: "#1B4B70",
} as const;

/** The hexagon's six corners for circumradius R about the origin (y down), V0 to V5. */
export function hexCorners(R: number): MarkPt[] {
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
