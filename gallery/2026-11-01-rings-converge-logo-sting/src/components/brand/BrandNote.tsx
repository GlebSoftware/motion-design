"use client";

import { useId, useMemo, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow, useReducedMotion } from "@/hooks/useMedia";
import { contourRings } from "@/components/exhibit/contours";
import "@/lib/gsapDraw";
import "@/lib/gsapMorph";

/** Sample mark: a plain peak, one closed path in a 0 0 32 32 box. Swap in any single closed path drawn in that box. */
export const SAMPLE_MARK = "M5 26 L16 7 L27 26 Z";

export interface Swatch {
  name: string;
  hex: string;
}

/** Sample palette: the site's own color tokens (globals.css), with generic names. */
export const SAMPLE_SWATCHES: readonly Swatch[] = [
  { name: "Paper", hex: "#F7F9FB" },
  { name: "Ink", hex: "#16283B" },
  { name: "Deep blue", hex: "#1B4F7E" },
  { name: "Teal", hex: "#0F766E" },
  { name: "Navy", hex: "#0B1B2E" },
  { name: "Glow", hex: "#2E86C1" },
];

export interface BrandNoteProps {
  /** One closed path in a 0 0 32 32 box (the outline draws, the rings converge on it, the fill rises inside it). */
  mark?: string;
  /** Accessible name of the mark. */
  markLabel?: string;
  /** Where the inner rings lean, in box units from (16, 19): point it at the mark's summit. */
  summit?: [number, number];
  /** The sentence beside the mark. */
  note?: string;
  swatches?: readonly Swatch[];
  swatchesLabel?: string;
}

/*
  The sting, 2.39 s, once, when the block's top crosses 70 percent of the viewport height (ScrollTrigger "top 70%"):
  0.00  five survey rings draw around the mark, innermost first, 70 ms apart, 0.9 s site.quart
  0.20  the mark's outline draws itself, DrawSVG 0 to 100 percent, 1.1 s site.quart
  0.40  the swatches clip in from the left, 50 ms apart, 0.5 s site.quint
  1.30  the rings converge into the outline, MorphSVG, innermost first, 30 ms apart, 0.45 s site.quart
  1.50  the rings fade as they land, 30 ms apart, 0.3 s site.inExpo
  1.65  the fill rises from the mark's base to its top, 0.5 s site.expo
  2.15  one pop, scale 1.0 to 1.04 to 1.0 (0.12 s each way), site.back
  Reduced motion: no timeline; the rings stay hidden and the mark shows filled.
  No JavaScript: the markup is the finished mark (rect over the whole box, clipped by the mark), rings visible.
*/
export default function BrandNote({
  mark = SAMPLE_MARK,
  markLabel = "Sample mark",
  summit = [0, -2.2],
  note = "Sample Studio drew its identity in-house: the name, the mark and six color tokens.",
  swatches = SAMPLE_SWATCHES,
  swatchesLabel = "Design tokens",
}: BrandNoteProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  // One clip path per instance (useId output carries characters a url(#...) reference cannot hold).
  const clipId = `brand-mark-clip-${useId().replace(/[^\w-]/g, "")}`;
  const [sx, sy] = summit;
  const rings = useMemo(
    () => contourRings({ cx: 16, cy: 19, count: 5, rMin: 5, rMax: 15.5, seed: 0x5a11, peak: [sx, sy], squash: 0.8 }),
    [sx, sy],
  );

  useGSAP(
    () => {
      const el = ref.current;
      const outline = el?.querySelector<SVGPathElement>("[data-peak]");
      if (!el || !outline) return;
      const q = gsap.utils.selector(el);
      // The fill box comes from the mark itself, so any path fills from its own base to its own top.
      const bb = outline.getBBox();
      const full = { y: bb.y - 1, height: bb.height + 2 };
      if (reduced || prefersReducedNow()) {
        gsap.set(q("[data-ring]"), { opacity: 0 });
        gsap.set(q("[data-fill-rect]"), { attr: full });
        return;
      }
      gsap.set(q("[data-fill-rect]"), { attr: { y: bb.y + bb.height, height: 0 } });
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 70%", once: true } });
      tl.from(q("[data-ring]"), { drawSVG: "0%", duration: 0.9, ease: "site.quart", stagger: 0.07 }, 0);
      tl.from(q("[data-peak]"), { drawSVG: "0%", duration: 1.1, ease: "site.quart" }, 0.2);
      tl.to(q("[data-ring]"), { morphSVG: mark, duration: 0.45, ease: "site.quart", stagger: 0.03 }, 1.3);
      tl.to(q("[data-ring]"), { opacity: 0, duration: 0.3, ease: "site.inExpo", stagger: 0.03 }, 1.5);
      tl.to(q("[data-fill-rect]"), { attr: full, duration: 0.5, ease: "site.expo" }, 1.65);
      tl.to(q("[data-mark]"), { scale: 1.04, duration: 0.12, ease: "site.back", transformOrigin: "50% 60%", yoyo: true, repeat: 1 }, 2.15);
      tl.from(q("[data-token]"), { clipPath: "inset(0% 100% 0% 0%)", duration: 0.5, ease: "site.quint", stagger: 0.05 }, 0.4);
    },
    { dependencies: [reduced, mark, sx, sy], scope: ref, revertOnUpdate: true },
  );

  return (
    <div ref={ref} className="grid grid-cols-1 items-center gap-8 md:grid-cols-[160px_1fr] md:gap-10">
      <div className="theater relative grid aspect-square w-40 place-items-center rounded-card border border-line bg-bg">
        <svg viewBox="0 0 32 32" role="img" aria-label={markLabel} className="h-[120px] w-[120px] overflow-visible">
          <defs>
            <clipPath id={clipId}>
              <path d={mark} />
            </clipPath>
          </defs>
          {rings.map((d, i) => (
            <path
              key={i}
              data-ring
              d={d}
              fill="none"
              stroke="var(--color-glow)"
              strokeOpacity={0.35 - i * 0.05}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <g data-mark>
            <g clipPath={`url(#${clipId})`}>
              <rect data-fill-rect x={0} y={0} width={32} height={32} fill="var(--color-glow)" />
            </g>
            <path data-peak d={mark} fill="none" stroke="var(--color-glow)" strokeWidth={1.25} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>
      </div>
      <div>
        <p className="text-[1.1875rem] leading-[1.75rem] text-ink md:text-lead">{note}</p>
        <ul aria-label={swatchesLabel} className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
          {swatches.map((t) => (
            <li key={t.hex} data-token className="flex items-center gap-3">
              <span aria-hidden="true" className="h-8 w-8 shrink-0 rounded-chip border border-line" style={{ background: t.hex }} />
              <span className="min-w-0">
                <span className="block text-small text-ink">{t.name}</span>
                <span className="block font-mono text-[0.6875rem] leading-4 text-muted">{t.hex}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
