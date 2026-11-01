// Types for pack.mjs (plain JS so Node runs the same code in scripts/build-facets.mjs --check).

export const N: number;
export const BANDS: number;
export const RELEASE_SHARES: readonly number[];

export interface FacetsSource {
  meta: { nS: number; nT: number; K: number; tEvent: number };
  ring: [number, number][];
  monitored: [number, number][];
  planned: [number, number][];
  surface: { S: Float64Array; t: Float64Array; V: Float64Array[]; K: number; tEvent: number };
  boundary: { t: Float64Array; S: Float64Array };
}
export function decodeSource(buffer: ArrayBuffer): FacetsSource;

export interface OrderBounds {
  axis: [number, number, number];
  min: number;
  max: number;
}
export type Vec3 = [number, number, number];
export interface MathTags {
  spot50: Vec3;
  strike: Vec3;
  spot150: Vec3;
  today: Vec3;
  announce: Vec3;
  expiry: Vec3;
  boundary: Vec3;
}
export type FormPayload =
  | { q: Int16Array; seed: Uint8Array; aux: Uint8Array; R: number; perm: Uint16Array }
  | { q: Int16Array; order: OrderBounds }
  | { q: Int16Array; order: OrderBounds; tags: MathTags; iStep: number };
export function buildForms(src: FacetsSource, emit: (name: "mark" | "law" | "map" | "math", payload: FormPayload) => void): void;

export function permutation(): Uint16Array;
export function seedBytes(): Uint8Array;
export function releaseJitter(): Float32Array;
export function pairSource(math: Int16Array, n: number): number[];

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface ReleaseRects {
  cards: { box: Box; cover: Box | null }[];
  tabs: Box[];
  rule: Box | null;
  clipY: number;
}
export interface ReleaseBounds {
  yMin: number;
  yR: number;
  xMin: number;
  xR: number;
}
export function releaseTargets(
  n: number,
  m: ReleaseRects,
  jit: Float32Array,
  pairSrc: number[],
): { rel: Float32Array; bounds: ReleaseBounds; pitch: number; sites: number; counts: number[] };
