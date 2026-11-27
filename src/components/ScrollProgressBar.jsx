/**
 * ScrollProgressBar — fixed amber line at top tracking scroll depth.
 *
 * Uses a CSS custom property driven by a scroll listener so the bar
 * updates independently of React's render cycle (perf-safe).
 * Hidden entirely when prefers-reduced-motion is set.
 */
import React, { useEffect, useRef } from 'react';

export default function ScrollProgressBar() {
  const barRef = useRef(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    // Skip animation for reduced-motion users — bar stays hidden
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const update = () => {
      const scrollTop = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? (scrollTop / docH) * 100 : 0;
      bar.style.transform = `scaleX(${pct / 100})`;
    };

    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
      top: 'var(--header-height, 76px)',
        left: 0,
        width: '100%',
        height: '2px',
        background: 'var(--amber-primary)',
        transformOrigin: 'left center',
        transform: 'scaleX(0)',
        zIndex: 'calc(var(--z-nav, 1000) - 1)',
        pointerEvents: 'none',
      }}
    />
  );
}

