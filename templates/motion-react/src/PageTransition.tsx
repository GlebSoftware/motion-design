'use client';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { DURATION, EASE } from './tokens';

// Route/page transitions: the old page leaves first (mode="wait"); exits are shorter than entrances.
// Pass a key that changes per page, e.g. the pathname.
export function PageTransition({ pageKey, children }: { pageKey: string; children: ReactNode }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.main
        key={pageKey}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0, transition: { duration: DURATION.enter, ease: EASE.enter } }}
        exit={{ opacity: 0, y: -8, transition: { duration: DURATION.exit, ease: EASE.exit } }}
      >
        {children}
      </motion.main>
    </AnimatePresence>
  );
}
