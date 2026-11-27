'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

export function SiteCursor() {
  const reduced = useReducedMotion() ?? false;
  const [visible, setVisible] = useState(false);
  const [dragging, setDragging] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const springX = useSpring(x, { stiffness: 650, damping: 42, mass: .35 });
  const springY = useSpring(y, { stiffness: 650, damping: 42, mass: .35 });

  useEffect(() => {
    if (reduced || !window.matchMedia('(pointer: fine)').matches) return;
    const magnets = Array.from(document.querySelectorAll<HTMLElement>('[data-magnetic]'));
    const onMove = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);
    };
    const onOver = (event: PointerEvent) => {
      const target = event.target;
      setDragging(target instanceof Element && Boolean(target.closest('.product-carousel-viewport')));
    };
    const onLeave = () => setVisible(false);
    const onMagnetMove = (event: PointerEvent) => {
      const element = event.currentTarget as HTMLElement;
      const bounds = element.getBoundingClientRect();
      const dx = (event.clientX - (bounds.left + bounds.width / 2)) * .08;
      const dy = (event.clientY - (bounds.top + bounds.height / 2)) * .08;
      element.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    };
    const onMagnetLeave = (event: PointerEvent) => {
      (event.currentTarget as HTMLElement).style.transform = '';
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointerleave', onLeave, { passive: true });
    magnets.forEach(element => {
      element.addEventListener('pointermove', onMagnetMove, { passive: true });
      element.addEventListener('pointerleave', onMagnetLeave, { passive: true });
    });
    document.body.classList.add('has-site-cursor');
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerleave', onLeave);
      magnets.forEach(element => {
        element.removeEventListener('pointermove', onMagnetMove);
        element.removeEventListener('pointerleave', onMagnetLeave);
        element.style.transform = '';
      });
      document.body.classList.remove('has-site-cursor');
    };
  }, [reduced, x, y]);

  return <motion.div className={`site-cursor ${dragging ? 'is-dragging' : ''}`} style={{ x: springX, y: springY, opacity: visible ? 1 : 0 }} aria-hidden="true">
    <i />{dragging && <span>DRAG</span>}
  </motion.div>;
}
