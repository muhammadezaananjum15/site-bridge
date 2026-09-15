import React, { useEffect, useRef, useState } from 'react';

/**
 * A small, accessible viewport reveal wrapper for editorial sections.
 * It avoids replaying when users scroll back and honours reduced-motion.
 */
export default function MotionReveal({ children, className = '', delay = 0, style = {} }) {
  const elementRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={elementRef}
      className={`motion-reveal ${isVisible ? 'is-visible' : ''} ${className}`.trim()}
      style={{ '--motion-delay': `${delay}ms`, ...style }}
    >
      {children}
    </div>
  );
}
