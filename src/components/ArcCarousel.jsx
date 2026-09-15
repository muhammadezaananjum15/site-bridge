import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, ArrowRight, ShieldCheck, Zap, Layers, Sparkles } from 'lucide-react';
import gsap from 'gsap';

export default function ArcCarousel({ items = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef(null);
  const ringRef = useRef(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const currentRotation = useRef(0);
  const targetRotation = useRef(0);

  const defaultItems = items.length > 0 ? items : [
    {
      id: 1,
      tag: 'SYSTEM 01',
      title: 'Distributed Edge Mesh',
      subtitle: 'Sub-millisecond compute orchestration across 280+ POP nodes worldwide.',
      metric: '0.4ms Latency',
      badge: 'v4.2 PROD',
      color: '#FFAB00',
      specs: ['Anycast BGP', 'HTTP/3 Quic', 'Wasm Runtime']
    },
    {
      id: 2,
      tag: 'SYSTEM 02',
      title: 'Zero-Copy State Sync',
      subtitle: 'Real-time multi-region data replication with deterministic conflict resolution.',
      metric: '4.8M ops/sec',
      badge: 'ACTIVE',
      color: '#FFAB00',
      specs: ['CRDT Engine', 'Vector Clocks', 'End-to-End Auth']
    },
    {
      id: 3,
      tag: 'SYSTEM 03',
      title: 'Neural CDN Cache Layer',
      subtitle: 'Predictive cache warming powered by localized autonomous heuristic engines.',
      metric: '99.4% Hit Ratio',
      badge: 'PATENTED',
      color: '#FFAB00',
      specs: ['Edge AI', 'Dynamic Invalidation', 'Tiered Storage']
    },
    {
      id: 4,
      tag: 'SYSTEM 04',
      title: 'Quantum-Resistant Crypto',
      subtitle: 'Next-generation post-quantum cryptography tunnel with automated key rotation.',
      metric: 'Kyber-1024',
      badge: 'SECURITY',
      color: '#FFAB00',
      specs: ['FIPS 203', 'Hardware HSM', 'Zero Trust']
    },
    {
      id: 5,
      tag: 'SYSTEM 05',
      title: 'Autonomous Scale Fabric',
      subtitle: 'Zero-latency dynamic thread pooling and burst management up to 500k rps.',
      metric: '100% Elastic',
      badge: 'CORE',
      color: '#FFAB00',
      specs: ['Auto-rebalance', 'Cold start 0ms', 'Multi-tenant']
    }
  ];

  const totalCards = defaultItems.length;
  const angleStep = 16; // degrees per card

  const rotateTo = (index) => {
    setCurrentIndex(index);
    targetRotation.current = -index * angleStep;
    if (ringRef.current) {
      gsap.to(ringRef.current, {
        rotation: targetRotation.current,
        duration: 0.8,
        ease: 'power3.out'
      });
    }
  };

  const handlePrev = () => {
    const nextIdx = (currentIndex - 1 + totalCards) % totalCards;
    rotateTo(nextIdx);
  };

  const handleNext = () => {
    const nextIdx = (currentIndex + 1) % totalCards;
    rotateTo(nextIdx);
  };

  // Drag handlers
  const onMouseDown = (e) => {
    isDragging.current = true;
    startX.current = e.clientX;
    currentRotation.current = targetRotation.current;
  };

  const onMouseMove = (e) => {
    if (!isDragging.current) return;
    const deltaX = e.clientX - startX.current;
    const dragAngle = currentRotation.current + deltaX * 0.12;
    if (ringRef.current) {
      gsap.set(ringRef.current, { rotation: dragAngle });
    }
  };

  const onMouseUp = (e) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    const deltaX = e.clientX - startX.current;
    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    } else {
      rotateTo(currentIndex);
    }
  };

  return (
    <section className="arc-carousel-section" style={{ position: 'relative', overflow: 'hidden', padding: '80px 0 100px', background: '#FAFAFA' }}>
      <div className="container" style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <span className="section-kicker">The SiteBridge collection</span>
            <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 700, letterSpacing: '-0.02em' }}>
              Engineered Infrastructure Gallery
            </h2>
          </div>

          {/* Navigation Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="font-mono" style={{ fontSize: '13px', color: 'var(--text-muted)', marginRight: '8px' }}>
              0{currentIndex + 1} / 0{totalCards}
            </span>
            <button
              onClick={handlePrev}
              style={{
                width: '46px',
                height: '46px',
                border: '1px solid var(--border-light)',
                background: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease'
              }}
              className="carousel-btn"
              data-cursor="pointer"
              data-cursor-text="PREV"
              aria-label="Previous architecture card"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={handleNext}
              style={{
                width: '46px',
                height: '46px',
                border: '1px solid var(--border-light)',
                background: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease'
              }}
              className="carousel-btn"
              data-cursor="pointer"
              data-cursor-text="NEXT"
              aria-label="Next architecture card"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Arc Viewport */}
      <div
        ref={containerRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        data-cursor="pointer"
        data-cursor-text="DRAG"
        style={{
          position: 'relative',
          width: '100%',
          height: '520px',
          overflow: 'hidden',
          userSelect: 'none'
        }}
      >
        <div
          ref={ringRef}
          style={{
            position: 'absolute',
            top: '40px',
            left: '50%',
            width: '320px',
            marginLeft: '-160px',
            height: '2400px',
            transformOrigin: '50% 2400px',
            willChange: 'transform'
          }}
        >
          {defaultItems.map((item, idx) => {
            const slotAngle = idx * angleStep;
            const isCenter = idx === currentIndex;

            return (
              <div
                key={item.id}
                onClick={() => rotateTo(idx)}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '340px',
                  height: '460px',
                  transformOrigin: '50% 2400px',
                  transform: `rotate(${slotAngle}deg)`,
                  transition: 'opacity 0.4s ease, filter 0.4s ease',
                  opacity: Math.abs(idx - currentIndex) > 2 ? 0.2 : 1,
                  filter: isCenter ? 'none' : 'grayscale(30%)',
                  cursor: 'pointer'
                }}
              >
                {/* 3D Tilted Card Surface */}
                <div
                  className={`arc-card ${isCenter ? 'is-active' : ''}`}
                  style={{
                    height: '100%',
                    background: isCenter ? '#0D0D0D' : '#FFFFFF',
                    color: isCenter ? '#FFFFFF' : '#0D0D0D',
                    border: isCenter ? '2px solid #FFAB00' : '1px solid var(--border-light)',
                    boxShadow: isCenter ? '0 24px 50px rgba(255, 171, 0, 0.18)' : '0 10px 30px rgba(0,0,0,0.04)',
                    padding: '32px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative',
                    transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    transform: isCenter ? 'scale(1.04) translateY(-10px)' : 'scale(0.96)'
                  }}
                >
                  {/* Top Header */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <span
                        className="font-mono"
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          letterSpacing: '0.08em',
                          color: isCenter ? '#FFAB00' : 'var(--text-muted)'
                        }}
                      >
                        {item.tag}
                      </span>
                      <span
                        className="font-mono"
                        style={{
                          fontSize: '10px',
                          padding: '3px 8px',
                          background: isCenter ? 'rgba(255, 171, 0, 0.2)' : 'var(--amber-light)',
                          color: isCenter ? '#FFAB00' : 'var(--amber-dark)',
                          border: `1px solid ${isCenter ? '#FFAB00' : 'var(--amber-border)'}`
                        }}
                      >
                        {item.badge}
                      </span>
                    </div>

                    <h3
                      className="font-display"
                      style={{
                        fontSize: '22px',
                        fontWeight: 700,
                        lineHeight: 1.25,
                        marginBottom: '12px'
                      }}
                    >
                      {item.title}
                    </h3>

                    <p
                      style={{
                        fontSize: '14px',
                        color: isCenter ? '#A1A1AA' : 'var(--text-secondary)',
                        lineHeight: 1.5,
                        marginBottom: '20px'
                      }}
                    >
                      {item.subtitle}
                    </p>
                  </div>

                  {/* Visual Spec Matrix */}
                  <div>
                    <div
                      style={{
                        padding: '12px 14px',
                        background: isCenter ? '#171717' : '#F4F4F5',
                        border: `1px solid ${isCenter ? '#27272A' : '#E4E4E7'}`,
                        marginBottom: '18px'
                      }}
                    >
                      <div className="font-mono" style={{ fontSize: '10px', color: isCenter ? '#A1A1AA' : '#71717A', textTransform: 'uppercase', marginBottom: '4px' }}>
                        BENCHMARK METRIC
                      </div>
                      <div className="font-mono" style={{ fontSize: '18px', fontWeight: 700, color: '#FFAB00' }}>
                        {item.metric}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {item.specs.map((spec, sIdx) => (
                        <span
                          key={sIdx}
                          className="font-mono"
                          style={{
                            fontSize: '10px',
                            padding: '3px 7px',
                            background: isCenter ? '#262626' : '#FFFFFF',
                            border: '1px solid ' + (isCenter ? '#3F3F46' : '#E4E4E7'),
                            color: isCenter ? '#E4E4E7' : '#52525B'
                          }}
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
