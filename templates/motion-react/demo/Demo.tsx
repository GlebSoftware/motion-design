import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CountUp, ExpandCards, MagneticButton, PageTransition, Reveal, ScrollProgress, Toasts, type Toast } from '../src';

const CARDS = [
  { id: 'a', title: 'Shared elements', body: 'The card and its title morph into this view with layoutId on a premium spring (visualDuration 0.5, bounce 0.1).' },
  { id: 'b', title: 'Exits are shorter', body: 'Everything that leaves eases in and takes about 40% less time than it took to arrive.' },
  { id: 'c', title: 'Opacity never bounces', body: 'Position and size may spring; opacity and color always tween.' },
];

function App() {
  const [page, setPage] = useState<'one' | 'two'>('one');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = () => {
    const id = Date.now();
    setToasts((t) => [...t, { id, text: `Saved to the gallery (${t.length + 1})` }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  };
  return (
    // reducedMotion="user": transforms become instant when the OS asks for reduced motion
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <nav>
        <button className={page === 'one' ? 'on' : ''} onClick={() => setPage('one')}>Patterns</button>
        <button className={page === 'two' ? 'on' : ''} onClick={() => setPage('two')}>Second page</button>
      </nav>
      <PageTransition pageKey={page}>
        {page === 'one' ? (
          <>
            <header>
              <p className="eyebrow">motion/react · templates</p>
              <h1>Components that move with intent.</h1>
              <MagneticButton className="btn" onClick={push}>Show a toast</MagneticButton>
            </header>
            <section>
              <h2>Shared-element expand</h2>
              <ExpandCards items={CARDS} />
            </section>
            <section>
              <h2>Reveal once, in order</h2>
              <Reveal className="list">
                {['Springs for touch', 'Tweens for arrivals', 'Transform and opacity', 'Respect reduced motion'].map((s) => <span key={s}>{s}</span>)}
              </Reveal>
            </section>
            <section className="stat">
              <CountUp to={248} />
              <small>pieces kept in the library</small>
            </section>
          </>
        ) : (
          <header>
            <p className="eyebrow">second page</p>
            <h1>The old page left first.</h1>
          </header>
        )}
      </PageTransition>
      <Toasts toasts={toasts} />
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
