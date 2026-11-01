'use client';
import { AnimatePresence, motion } from 'motion/react';
import { DURATION, EASE, SPRING, fade } from './tokens';

export type Toast = { id: number; text: string };

// A toast stack: new toasts spring in from below, the stack re-flows with `layout`, and
// leaving toasts ease out faster than they came. Position springs; opacity tweens.
export function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <ol className="toasts" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.li
            key={t.id}
            layout
            className="toast"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, transition: { duration: DURATION.exit, ease: EASE.exit } }}
            transition={{ ...SPRING.snappy, opacity: fade }}
          >
            {t.text}
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
  );
}
