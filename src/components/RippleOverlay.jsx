import { useEffect, useRef, useState } from 'react';

const MAX_RIPPLES = 4;
const RIPPLE_LIFETIME_MS = 950;

export default function RippleOverlay() {
  const [ripples, setRipples] = useState([]);
  const nextId = useRef(0);
  const timers = useRef(new Set());

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const onPointerDown = (event) => {
      if (reduceMotion.matches) return;

      const count = Math.random() < 0.5 ? 1 : 2;
      const fresh = [];

      for (let i = 0; i < count; i += 1) {
        const id = (nextId.current += 1);
        fresh.push({
          id,
          x: event.clientX,
          y: event.clientY,
          delay: i * 120,
          scale: 2.6 + i * 0.4,
        });

        const timer = setTimeout(() => {
          timers.current.delete(timer);
          setRipples((list) => list.filter((ripple) => ripple.id !== id));
        }, RIPPLE_LIFETIME_MS + i * 120);
        timers.current.add(timer);
      }

      setRipples((list) => [...list, ...fresh].slice(-MAX_RIPPLES));
    };

    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      timers.current.forEach(clearTimeout);
      timers.current.clear();
    };
  }, []);

  return (
    <div className="ripple-overlay" aria-hidden="true">
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="ripple"
          style={{
            left: ripple.x,
            top: ripple.y,
            animationDelay: `${ripple.delay}ms`,
            '--ripple-scale': ripple.scale,
          }}
        />
      ))}
    </div>
  );
}
