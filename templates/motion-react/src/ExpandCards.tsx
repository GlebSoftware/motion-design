'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { DURATION, EASE, SPRING } from './tokens';

export type CardItem = { id: string; title: string; body: string };

// Shared-element expand: the card and its title morph into the detail view (layoutId).
// The scrim fades (it never springs). Escape or a click on the scrim closes it.
export function ExpandCards({ items }: { items: CardItem[] }) {
  const [open, setOpen] = useState<CardItem | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <>
      <div className="cards">
        {items.map((it) => (
          <motion.button key={it.id} layoutId={`card-${it.id}`} className="card" onClick={() => setOpen(it)} transition={SPRING.premium}>
            <motion.b layoutId={`title-${it.id}`} transition={SPRING.premium}>{it.title}</motion.b>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            key="scrim" className="scrim" onClick={() => setOpen(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: DURATION.ui } }}
            exit={{ opacity: 0, transition: { duration: DURATION.exit, ease: EASE.exit } }}
          />
        )}
        {open && (
          <motion.div key="detail" layoutId={`card-${open.id}`} className="detail" transition={SPRING.premium} role="dialog" aria-modal="true">
            <motion.b layoutId={`title-${open.id}`} transition={SPRING.premium}>{open.title}</motion.b>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.15, duration: DURATION.ui, ease: EASE.enter } }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
            >
              {open.body}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
