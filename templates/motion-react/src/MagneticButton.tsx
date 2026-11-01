'use client';
import { motion, useReducedMotion, useSpring } from 'motion/react';
import type { PointerEvent, ReactNode } from 'react';
import { SPRING } from './tokens';

// Follows the pointer up to `pull` px on a spring, springs home on leave, presses to 0.97.
export function MagneticButton({
  children, pull = 14, onClick, className,
}: { children: ReactNode; pull?: number; onClick?: () => void; className?: string }) {
  const reduce = useReducedMotion();
  const x = useSpring(0, { visualDuration: 0.3, bounce: 0.3 });
  const y = useSpring(0, { visualDuration: 0.3, bounce: 0.3 });
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set(((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * pull);
    y.set(((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * pull * 0.6);
  };
  return (
    <motion.button
      className={className}
      style={{ x, y }}
      onPointerMove={move}
      onPointerLeave={() => { x.set(0); y.set(0); }}
      whileTap={{ scale: 0.97 }}
      transition={SPRING.touch}
      onClick={onClick}
    >
      {children}
    </motion.button>
  );
}
