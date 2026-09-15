import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function TextReveal({
  children,
  as: Component = 'h1',
  className = '',
  delay = 0.1,
  stagger = 0.08,
  duration = 0.8,
  style = {}
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const targets = el.querySelectorAll('.reveal-item');
    if (!targets.length) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      gsap.set(targets, { clearProps: 'all' });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        {
          yPercent: 115,
          rotate: 1.5,
          opacity: 0
        },
        {
          yPercent: 0,
          rotate: 0,
          opacity: 1,
          duration,
          stagger: stagger,
          delay,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        }
      );
    }, el);

    return () => ctx.revert();
  }, [delay, stagger, duration]);

  // Format children lines cleanly
  let lines = [];
  if (typeof children === 'string') {
    lines = children.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) lines = [children];
  } else if (Array.isArray(children)) {
    lines = children;
  } else {
    lines = [children];
  }

  return (
    <Component ref={containerRef} className={className} style={{ ...style, overflow: 'visible' }}>
      {lines.map((line, idx) => (
        <span
          key={idx}
          style={{
            display: 'block',
            overflow: 'hidden',
            paddingBottom: '2px'
          }}
        >
          <span
            className="reveal-item"
            style={{
              display: 'inline-block',
              willChange: 'transform, opacity'
            }}
          >
            {line}
          </span>
        </span>
      ))}
    </Component>
  );
}
