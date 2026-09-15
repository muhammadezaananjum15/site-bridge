import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';

export default function MagneticButton({
  children,
  className = '',
  variant = 'primary', // primary | amber | outline
  onClick,
  href,
  target,
  icon,
  cursorText = 'CLICK',
  type = 'button',
  style = {}
}) {
  const btnRef = useRef(null);

  useEffect(() => {
    const btn = btnRef.current;
    if (!btn || typeof window === 'undefined') return;
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;

    try {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.25, ease: 'power2.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.25, ease: 'power2.out' });

      const handleMouseMove = (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - (rect.left + rect.width / 2);
        const y = e.clientY - (rect.top + rect.height / 2);
        xTo(x * 0.22);
        yTo(y * 0.22);
      };

      const handleMouseLeave = () => {
        xTo(0);
        yTo(0);
      };

      btn.addEventListener('mousemove', handleMouseMove);
      btn.addEventListener('mouseleave', handleMouseLeave);

      return () => {
        btn.removeEventListener('mousemove', handleMouseMove);
        btn.removeEventListener('mouseleave', handleMouseLeave);
      };
    } catch (err) {
      // Fallback gracefully
    }
  }, []);

  const variantClass = variant === 'amber' ? 'btn-amber' : variant === 'outline' ? 'btn-outline' : 'btn-primary';

  if (href) {
    return (
      <a
        ref={btnRef}
        href={href}
        target={target}
        onClick={onClick}
        className={`${variantClass} ${className}`}
        data-cursor="pointer"
        data-cursor-text={cursorText}
        style={style}
      >
        <span>{children}</span>
        {icon && <span style={{ display: 'inline-flex' }}>{icon}</span>}
      </a>
    );
  }

  return (
    <button
      ref={btnRef}
      type={type}
      onClick={onClick}
      className={`${variantClass} ${className}`}
      data-cursor="pointer"
      data-cursor-text={cursorText}
      style={style}
    >
      <span>{children}</span>
      {icon && <span style={{ display: 'inline-flex' }}>{icon}</span>}
    </button>
  );
}
