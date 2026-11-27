/**
 * AnimatedSVGStroke — SVG path that draws itself in on scroll.
 *
 * Wraps any SVG path string and uses an IntersectionObserver +
 * CSS transition to animate stroke-dashoffset from full to zero,
 * creating a "draw-in" effect as the element enters the viewport.
 *
 * prefers-reduced-motion: immediately sets the path to fully drawn,
 * no transition runs.
 *
 * Props:
 *   d          — SVG path data string (required)
 *   viewBox    — SVG viewBox (default '0 0 400 200')
 *   stroke     — stroke color (default 'var(--accent)')
 *   strokeWidth— (default 1.5)
 *   duration   — animation duration in seconds (default 1.6)
 *   delay      — animation delay in seconds (default 0)
 *   className  — extra class on the <svg> element
 *   style      — extra inline style on the <svg> element
 *   fill       — fill for the path (default 'none')
 */
import React, { useRef, useEffect } from 'react';

export default function AnimatedSVGStroke({
  d,
  viewBox = '0 0 400 200',
  stroke = 'var(--accent)',
  strokeWidth = 1.5,
  duration = 1.6,
  delay = 0,
  className = '',
  style = {},
  fill = 'none',
}) {
  const pathRef = useRef(null);

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const len = path.getTotalLength();

    if (reduced) {
      // Immediately show full stroke
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = '0';
      return;
    }

    // Start hidden
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = `${len}`;
    path.style.transition = 'none';

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        // Trigger transition after a microtask so the initial style is applied
        requestAnimationFrame(() => {
          path.style.transition = `stroke-dashoffset ${duration}s cubic-bezier(0.16,1,0.3,1) ${delay}s`;
          path.style.strokeDashoffset = '0';
        });
      },
      { threshold: 0.2 },
    );
    obs.observe(path.closest('svg') ?? path);

    return () => obs.disconnect();
  }, [d, duration, delay]);

  return (
    <svg
      viewBox={viewBox}
      fill={fill}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ overflow: 'visible', ...style }}
      aria-hidden="true"
    >
      <path
        ref={pathRef}
        d={d}
        stroke={stroke}
        strokeWidth={strokeWidth}
        fill={fill}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

