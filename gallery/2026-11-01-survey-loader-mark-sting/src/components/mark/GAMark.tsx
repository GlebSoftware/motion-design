import type { CSSProperties } from "react";
import { MARK_A, MARK_C, MARK_CHORD, MARK_CONSTRUCTION, MARK_G, MARK_MITER, MARK_R, MARK_STROKE, MARK_VIEWBOX, markStrokeFor } from "@/lib/mark";

/**
 * The GA monogram (src/lib/mark.ts) as an inline SVG. Server safe, no hooks, plain attributes only, so
 * the same element renders in React pages and in next/og (Satori) cards.
 *
 *   <GAMark size={120} color="var(--ink)" title="GA monogram" />
 *   <GAMark size={340} color="#5AA3D6" construction />
 *
 * `size` is the side of the viewBox square (the hexagon is 88 percent of it tall). A numeric size picks
 * the stroke for that size (10 at 16 px, 8 at 32 px, 4 above) unless `strokeWidth` says otherwise.
 * `construction` adds the circle r 44 and the chord V2 to V4 (poster and large uses only).
 * As the loader's landing slot, wrap it in a square element with `data-mark-slot` (see run.ts).
 */
export default function GAMark({
  size,
  color = "currentColor",
  strokeWidth,
  construction = false,
  title,
  className,
  style,
}: {
  size?: number | string;
  color?: string;
  /** Stroke in viewBox units (100 across). */
  strokeWidth?: number;
  construction?: boolean | { color?: string; opacity?: number; width?: number };
  /** Accessible name; without it the mark is decorative (aria-hidden). */
  title?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const sw = strokeWidth ?? (typeof size === "number" ? markStrokeFor(size) : MARK_STROKE);
  const con = construction === true ? {} : construction || null;
  const label = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={MARK_VIEWBOX}
      width={size}
      height={size}
      className={className}
      style={style}
      focusable="false"
      {...label}
    >
      {con ? (
        // Group opacity: Satori (next/og) drops stroke-opacity on a group, and the lines never overlap.
        <g fill="none" stroke={con.color ?? color} opacity={con.opacity ?? MARK_CONSTRUCTION.opacity} strokeWidth={con.width ?? MARK_CONSTRUCTION.width}>
          <circle cx={MARK_C} cy={MARK_C} r={MARK_R} />
          <path d={MARK_CHORD} />
        </g>
      ) : null}
      <g fill="none" stroke={color} strokeWidth={sw} strokeLinejoin="miter" strokeMiterlimit={MARK_MITER} strokeLinecap="butt">
        <path d={MARK_G} />
        <path d={MARK_A} />
      </g>
    </svg>
  );
}
