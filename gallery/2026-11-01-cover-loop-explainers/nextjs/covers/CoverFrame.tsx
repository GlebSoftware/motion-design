"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useIsMobile, useNear, useReducedMotion } from "./hooks";
import { addCover, COVER_SPEED, LOOP_S, setCoverVisible, type CoverSub } from "./clock";
import { VH, VW } from "./kit";
import styles from "./covers.module.css";

export interface CoverProps {
  /** Card hover or keyboard focus: the loop speeds from 1.0x to 1.6x. */
  hot?: boolean;
  /** Draw only this loop time in seconds and never tick (lab contact sheets). */
  at?: number;
  className?: string;
}

/** Builds a cover's draw(t) from its mounted DOM. Runs once per mount; draw must be pure in t. */
export type CoverSetup = (root: HTMLDivElement) => (t: number) => void;

interface CoverFrameProps extends CoverProps {
  /** Accessible description of the mechanism the cover shows. */
  label: string;
  /** Loop time shown under reduced motion: the cover's key frame. */
  keyT: number;
  setup: CoverSetup;
  /** SVG content in the 320 x 200 cover space. */
  children: ReactNode;
  /** HTML overlay (labels and readouts in px type, positioned in cover-space percent). */
  overlay?: ReactNode;
}

/**
 * The 16:10 cover box shared by all six covers: theater navy, 1 px strokes that stay 1 px at any size
 * (non-scaling-stroke), an aria-hidden drawing, and one role img label. The loop registers with the shared clock and
 * pauses whenever the box is off screen.
 *
 * The drawing renders only as the box approaches the viewport (useNear): six covers came to about 110 KB and 900
 * elements of server HTML on the source site. The server HTML keeps the box itself: same size (its 16:10 aspect
 * ratio), navy, its accessible name, and an empty drawing until then.
 *
 * Needs `.theater` and the SVG color utilities (cover-tokens.css, or the same tokens from a Tailwind theme).
 */
export function CoverFrame({ hot = false, at, className, label, keyT, setup, children, overlay }: CoverFrameProps) {
  const root = useRef<HTMLDivElement>(null);
  // lab contact sheets (at) draw at once; every other cover waits until it is near (useNear)
  const near = useNear(root) || at !== undefined;
  const sub = useRef<CoverSub | null>(null);
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const hotRef = useRef(hot);
  const mobileRef = useRef(mobile);
  const setupRef = useRef(setup);
  setupRef.current = setup;

  const speedFor = (h: boolean, m: boolean) => (h ? COVER_SPEED.hot : COVER_SPEED.rest) * (m ? COVER_SPEED.mobile : 1);

  useEffect(() => {
    const el = root.current;
    if (!el || !near) return;
    const draw = setupRef.current(el);
    if (at !== undefined) {
      draw(((at % LOOP_S) + LOOP_S) % LOOP_S);
      return;
    }
    if (reduced) {
      draw(keyT);
      return;
    }
    const speed = speedFor(hotRef.current, mobileRef.current);
    const s: CoverSub = { draw, t: 0, speed, target: speed, visible: false };
    sub.current = s;
    const off = addCover(s);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) setCoverVisible(s, e.isIntersecting);
      },
      { rootMargin: "60px 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      off();
      sub.current = null;
    };
  }, [at, reduced, keyT, near]);

  useEffect(() => {
    hotRef.current = hot;
    mobileRef.current = mobile;
    if (sub.current) sub.current.target = speedFor(hot, mobile);
  }, [hot, mobile]);

  return (
    <div ref={root} role="img" aria-label={label} className={`theater ${styles.frame} ${className ?? ""}`}>
      <svg
        className={styles.svg}
        viewBox={`0 0 ${VW} ${VH}`}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        focusable="false"
      >
        {near ? children : null}
      </svg>
      {near && overlay ? (
        <div className={styles.overlay} aria-hidden="true">
          {overlay}
        </div>
      ) : null}
    </div>
  );
}
