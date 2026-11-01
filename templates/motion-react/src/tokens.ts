// Motion tokens for React projects: import these, never inline numbers in components.
// Values from easings.net and the motion-design skill's numbers reference.

export const EASE = {
  enter: [0.22, 1, 0.36, 1], // ease-out-quint: things arriving
  exit: [0.7, 0, 0.84, 0], // ease-in-expo: things leaving (and 40% shorter)
  move: [0.76, 0, 0.24, 1], // ease-in-out-quart: things crossing the screen
} as const;

export const DURATION = { feedback: 0.15, ui: 0.3, enter: 0.6, hero: 0.8, exit: 0.24 } as const;
export const STAGGER = { letter: 0.03, item: 0.06, word: 0.09 } as const;

// Springs as feel names, time-bounded (visualDuration + bounce). bounce 0 never overshoots.
// visualDuration only takes effect together with bounce (or duration), so always pass both.
export const SPRING = {
  touch: { type: 'spring', visualDuration: 0.25, bounce: 0.2 }, // press, hover, drag release
  snappy: { type: 'spring', visualDuration: 0.35, bounce: 0.15 },
  premium: { type: 'spring', visualDuration: 0.5, bounce: 0.1 }, // layout, shared elements
  playful: { type: 'spring', visualDuration: 0.5, bounce: 0.35 },
} as const;

// Opacity and color never bounce: pair a spring on position with a tween on opacity.
export const fade = { duration: DURATION.feedback, ease: 'easeOut' } as const;
