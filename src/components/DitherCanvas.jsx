import React, { useEffect, useRef } from 'react';

export default function DitherCanvas({ height = '500px', variant = 'light', isInteractive = true, scrollReactive = false }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = canvas.parentElement?.offsetWidth || window.innerWidth);
    let h = (canvas.height = canvas.parentElement?.offsetHeight || 500);

    const mouse = {
      x: width / 2,
      y: h / 2,
      targetX: width / 2,
      targetY: h / 2,
      radius: 180,
      strength: 0,
      active: false
    };

    const scroll = {
      lastY: window.scrollY,
      pulse: 0,
      velocity: 0,
      x: width * 0.56,
      y: h * 0.42
    };

    let time = 0;

    // Grid nodes / particle network
    const spacing = 28;
    const cols = Math.ceil(width / spacing) + 1;
    const rows = Math.ceil(h / spacing) + 1;

    const resize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.offsetWidth;
      h = canvas.height = canvas.parentElement.offsetHeight;
    };

    window.addEventListener('resize', resize);

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.targetX = e.clientX - rect.left;
      mouse.targetY = e.clientY - rect.top;
      mouse.strength = 1.0;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.strength = 0;
      mouse.active = false;
    };

    const handleScroll = () => {
      const delta = Math.abs(window.scrollY - scroll.lastY);
      scroll.lastY = window.scrollY;
      if (delta < 2) return;
      scroll.velocity = Math.min(1, delta / 90);
      scroll.pulse = 1;
    };

    if (isInteractive) {
      canvas.addEventListener('mousemove', handleMouseMove);
      canvas.addEventListener('mouseleave', handleMouseLeave);
    }
    if (scrollReactive) window.addEventListener('scroll', handleScroll, { passive: true });

    const render = () => {
      time += 0.02;
      mouse.x += (mouse.targetX - mouse.x) * 0.1;
      mouse.y += (mouse.targetY - mouse.y) * 0.1;
      if (!mouse.active) {
        mouse.strength *= 0.96;
      }
      scroll.pulse *= 0.955;
      scroll.velocity *= 0.94;

      ctx.clearRect(0, 0, width, h);

      // Background gradient
      if (variant === 'dark') {
        const bgGrad = ctx.createLinearGradient(0, 0, width, h);
        bgGrad.addColorStop(0, '#09090B');
        bgGrad.addColorStop(1, '#18181B');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, h);
      } else {
        const bgGrad = ctx.createLinearGradient(0, 0, width, h);
        bgGrad.addColorStop(0, '#FFFFFF');
        bgGrad.addColorStop(1, '#FAFAFA');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, h);
      }

      // Draw subtle technical grid lines
      ctx.lineWidth = 0.5;
      ctx.strokeStyle = variant === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.04)';

      for (let x = 0; x <= width; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += 60) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Dynamic wave & dither dot matrix
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const originX = i * spacing;
          const originY = j * spacing;

          // Trigonometric wave displacement
          const wave = Math.sin(originX * 0.015 + time) * Math.cos(originY * 0.015 + time * 0.8) * 12;
          
          // Mouse repulsion / attraction
          const dx = originX - mouse.x;
          const dy = originY - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          let influence = 0;
          let angle = 0;

          if (dist < mouse.radius && dist > 0) {
            influence = (1 - dist / mouse.radius) * 22 * mouse.strength;
            angle = Math.atan2(dy, dx);
          }

          const currentX = originX + Math.cos(angle) * influence;
          const currentY = originY + wave + Math.sin(angle) * influence;

          // Size and color modulation
          const isNearMouse = dist < 120 && mouse.strength > 0.1;
          const scrollDistance = Math.hypot(originX - scroll.x, originY - scroll.y);
          const rippleRadius = (1 - scroll.pulse) * 470;
          const scrollWave = scrollReactive && scroll.pulse > 0.03
            ? Math.max(0, 1 - Math.abs(scrollDistance - rippleRadius) / 85) * scroll.pulse
            : 0;
          const isScrollWave = scrollWave > 0.07;
          const pointSize = isNearMouse
            ? 2.5 + (1 - dist / 120) * 2.5
            : isScrollWave
              ? 2 + scrollWave * 4
              : (1.2 + Math.sin(time + i) * 0.4);

          ctx.beginPath();
          if (isNearMouse || isScrollWave) {
            ctx.fillStyle = '#FFAB00'; // Brand Amber on interaction
            ctx.arc(currentX, currentY, pointSize, 0, Math.PI * 2);
            ctx.fill();

            // Connect nearby points to mouse
            if (isNearMouse && dist < 80) {
              ctx.beginPath();
              ctx.moveTo(currentX, currentY);
              ctx.lineTo(mouse.x, mouse.y);
              ctx.strokeStyle = `rgba(255, 171, 0, ${0.4 * (1 - dist / 80)})`;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          } else {
            ctx.fillStyle = variant === 'dark' 
              ? `rgba(255, 255, 255, ${0.15 + Math.sin(time + j) * 0.08})`
              : `rgba(18, 18, 18, ${0.18 + Math.sin(time + j) * 0.08})`;
            
            // Dither cross/dot
            if ((i + j) % 2 === 0) {
              ctx.rect(currentX - 1, currentY - 1, 2, 2);
            } else {
              ctx.arc(currentX, currentY, pointSize, 0, Math.PI * 2);
            }
            ctx.fill();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      if (isInteractive) {
        canvas.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, [variant, isInteractive, scrollReactive]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: height,
        overflow: 'hidden'
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%'
        }}
      />
    </div>
  );
}
