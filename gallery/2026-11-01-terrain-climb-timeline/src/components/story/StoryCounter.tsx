"use client";

import { motion } from "motion/react";
import { motionSpring } from "@/lib/motion";
import { useReducedMotion } from "@/hooks/useMedia";

/**
 * The header counter beside the story: "0N / 06", where N is the number of nodes the climb has
 * passed (TerrainTrack's onReach). A digit strip rolls on SPRING.ui (zeta 0.85, 3 Hz), one rem
 * per node. Decorative (aria-hidden): the list itself carries the order. Nine nodes at most, since
 * the leading zero is fixed.
 *
 * Back-saved from alikhver.com (2026-11-01; it lived inside StoryTimeline.tsx).
 */
export default function StoryCounter({ value, total }: { value: number; total: number }) {
  const reduced = useReducedMotion();
  const digits = Array.from({ length: total + 1 }, (_, i) => i);
  return (
    <span aria-hidden="true" className="flex items-center gap-1.5 font-mono text-label tabular text-muted">
      <span className="text-ink">0</span>
      <span className="relative -ml-1.5 block h-4 w-[1ch] overflow-hidden text-ink">
        <motion.span
          className="absolute left-0 top-0 flex flex-col"
          initial={false}
          animate={{ y: `${-value}rem` }}
          transition={reduced ? { duration: 0 } : motionSpring("ui")}
        >
          {digits.map((d) => (
            <span key={d} className="block h-4 leading-4">
              {d}
            </span>
          ))}
        </motion.span>
      </span>
      <span>/</span>
      <span>{String(total).padStart(2, "0")}</span>
    </span>
  );
}
