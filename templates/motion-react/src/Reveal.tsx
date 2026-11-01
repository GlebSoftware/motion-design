'use client';
import { motion, stagger, type Variants } from 'motion/react';
import type { ReactNode } from 'react';
import { DURATION, EASE, STAGGER } from './tokens';

// Children reveal once, in order, when the list is 30% in view.
const list: Variants = {
  hidden: {},
  show: { transition: { delayChildren: stagger(STAGGER.item) } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.enter, ease: EASE.enter } },
};

export function Reveal({ children, className }: { children: ReactNode[]; className?: string }) {
  return (
    <motion.ul className={className} variants={list} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
      {children.map((child, i) => (
        <motion.li key={i} variants={item}>
          {child}
        </motion.li>
      ))}
    </motion.ul>
  );
}
