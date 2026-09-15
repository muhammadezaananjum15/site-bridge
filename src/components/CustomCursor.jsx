import React, { useEffect, useRef, useState } from 'react';

export default function CustomCursor() {
  const followerRef = useRef(null);
  const dotRef = useRef(null);
  const badgeRef = useRef(null);
  const [badgeText, setBadgeText] = useState('');
  const [isHovered, setIsHovered] = useState(false);
  const [isDrag, setIsDrag] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;

    let posX = 0, posY = 0;
    let mouseX = 0, mouseY = 0;
    let rafId;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!isVisible) {
        setIsVisible(true);
        document.body.classList.add('has-custom-cursor');
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (badgeRef.current) {
        badgeRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -160%)`;
      }
    };

    const renderFollower = () => {
      posX += (mouseX - posX) * 0.18;
      posY += (mouseY - posY) * 0.18;

      if (followerRef.current) {
        followerRef.current.style.transform = `translate3d(${posX}px, ${posY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(renderFollower);
    };

    rafId = requestAnimationFrame(renderFollower);

    const onMouseOver = (e) => {
      const target = e.target.closest && e.target.closest('[data-cursor], a, button, input, textarea, select, [role="button"]');
      if (target) {
        setIsHovered(true);
        const cursorText = target.getAttribute('data-cursor-text');
        if (cursorText) {
          setBadgeText(cursorText);
          setIsDrag(cursorText.toUpperCase() === 'DRAG');
        } else {
          setBadgeText('');
          setIsDrag(false);
        }
      } else {
        setIsHovered(false);
        setBadgeText('');
        setIsDrag(false);
      }
    };

    const onMouseLeave = () => {
      setIsVisible(false);
      document.body.classList.remove('has-custom-cursor');
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseover', onMouseOver, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseover', onMouseOver);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [isVisible]);

  return (
    <>
      <div
        ref={followerRef}
        className={`custom-cursor-follower ${isHovered ? 'is-hovered' : ''} ${isDrag ? 'is-drag' : ''}`}
        style={{
          opacity: isVisible ? 1 : 0,
          pointerEvents: 'none'
        }}
      />
      <div
        ref={dotRef}
        className="custom-cursor-dot"
        style={{
          opacity: isVisible ? (badgeText ? 0 : 1) : 0,
          pointerEvents: 'none'
        }}
      />
      <div
        ref={badgeRef}
        className={`custom-cursor-badge ${badgeText ? 'is-visible' : ''}`}
        style={{
          opacity: isVisible && badgeText ? 1 : 0,
          pointerEvents: 'none'
        }}
      >
        <span>{badgeText}</span>
      </div>
    </>
  );
}
