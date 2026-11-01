'use client';
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useEffect, useRef } from 'react';
import { EASE } from './tokens';

// Counts from 0 to `to` once when 60% visible. The number renders from a motion value,
// so React does not re-render every frame. Tabular numerals keep the width steady.
export function CountUp({ to, duration = 1.4, className }: { to: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const value = useMotionValue(0);
  const rounded = useTransform(value, (v) => Math.round(v).toLocaleString());
  useEffect(() => {
    if (!inView) return;
    const controls = animate(value, to, { duration: reduce ? 0 : duration, ease: EASE.enter });
    return () => controls.stop();
  }, [inView, to, duration, reduce, value]);
  return (
    <motion.span ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {rounded}
    </motion.span>
  );
}
