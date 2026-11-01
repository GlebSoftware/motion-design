'use client';
import { motion, useScroll, useSpring } from 'motion/react';

// A page progress bar: scroll progress smoothed by a stiff spring with no bounce, scaled on X.
export function ScrollProgress({ color = '#E8572A', height = 3 }: { color?: string; height?: number }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 400, damping: 40, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX, transformOrigin: '0 50%', position: 'fixed', inset: '0 0 auto 0', height, background: color, zIndex: 50 }}
    />
  );
}
