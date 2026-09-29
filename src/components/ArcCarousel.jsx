import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, ArrowRight, ShieldCheck, Zap, Layers, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { useLanguage } from '../context/LanguageContext';

export default function ArcCarousel({ items = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef(null);
  const ringRef = useRef(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const currentRotation = useRef(0);
  const targetRotation = useRef(0);
  const { t, isRTL } = useLanguage();

  const defaultItems = items.length > 0 ? items : [
    {
      id: 1,
      tag: 'MODULE 01',
      title: t('service_1_title', 'Daily, Monthly & Yearly Site Logs'),
      subtitle: t('service_1_desc', 'Track trade attendance, work done, machinery operating hours, deliveries received, weather conditions, and safety incidents in real time.'),
      metric: '14,800+ Active Sites',
      badge: 'SITE LOGBOOK',
      color: '#FFAB00',
      specs: ['Manpower Headcounts', 'Equipment Run Hours', 'Photo Verification']
    },
    {
      id: 2,
      tag: 'MODULE 02',
      title: t('service_2_title', 'One-Click Official PDF Generator'),
      subtitle: t('service_2_desc', 'Transform raw site entries into beautifully formatted, executive-ready, stamped PDF site reports ready for client review and legal archives.'),
      metric: '1.4M+ PDFs Exported',
      badge: 'OFFICIAL PDF',
      color: '#FFAB00',
      specs: ['Custom Logo & Stamp', 'Executive Summary', 'Audit-Ready Archive']
    },
    {
      id: 3,
      tag: 'MODULE 03',
      title: t('service_3_title', 'Instant WhatsApp Dispatch Engine'),
      subtitle: t('service_3_desc', 'Send daily progress summaries and formatted PDF download links directly to project managers, clients, and WhatsApp group chats in 1 tap.'),
      metric: '< 3s Dispatch Time',
      badge: 'WHATSAPP API',
      color: '#25D366',
      specs: ['1-Tap Direct Sharing', 'Group Chat Broadcasts', 'Client Delivery Proof']
    },
    {
      id: 4,
      tag: 'MODULE 04',
      title: t('service_4_title', 'Contractor Job Posting Hub'),
      subtitle: t('service_4_desc', 'Contractors can post immediate or scheduled labour requirements by trade, wage, location, and headcount with instant marketplace distribution.'),
      metric: '94% Same-Day Hire',
      badge: 'JOB POSTINGS',
      color: '#FFAB00',
      specs: ['Trade Wage Setting', 'GPS Radius Matching', 'Instant Applicant Alerts']
    },
    {
      id: 5,
      tag: 'MODULE 05',
      title: t('service_5_title', 'Labour Marketplace & Profile Builder'),
      subtitle: t('service_5_desc', 'Skilled and general labourers showcase certifications, trade skills, daily rates, and verified ID. Easily search nearby jobs and apply instantly.'),
      metric: '68,000+ Workers',
      badge: 'LABOUR MARKET',
      color: '#FFAB00',
      specs: ['Trade Badges & ID', 'Daily Wage Transparency', '1-Tap Applications']
    },
    {
      id: 6,
      tag: 'MODULE 06',
      title: t('service_6_title', 'Admin Governance & Account Verification'),
      subtitle: t('service_6_desc', 'Master admin controls to verify contractor licenses, audit labour credentials, moderate job listings, and manage platform security.'),
      metric: '99.8% Compliance',
      badge: 'ADMIN PORTAL',
      color: '#FFAB00',
      specs: ['License Verification', 'ID & Safety Screening', 'Dispute Resolution']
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
            <span className="section-kicker">{t('carousel_tag', 'The SiteBridge collection')}</span>
            <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 700, letterSpacing: '-0.02em' }}>
              {t('carousel_title', 'Engineered Infrastructure Gallery')}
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
              <ChevronLeft size={20} className={isRTL ? 'icon-flip-rtl' : ''} />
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
              <ChevronRight size={20} className={isRTL ? 'icon-flip-rtl' : ''} />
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
                    borderRadius: '16px',
                    padding: '32px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: isCenter ? '0 24px 60px rgba(0, 0, 0, 0.45), 0 0 40px rgba(255, 171, 0, 0.2)' : '0 10px 30px rgba(0, 0, 0, 0.05)',
                    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                    textAlign: isRTL ? 'right' : 'left'
                  }}
                >
                  <div>
                    {/* Top Card Badge */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <span className="font-mono" style={{ fontSize: '11px', color: isCenter ? 'var(--amber-primary)' : 'var(--text-muted)', letterSpacing: '0.08em' }}>
                        {item.tag}
                      </span>
                      <span className="font-mono" style={{ fontSize: '10px', padding: '3px 8px', background: isCenter ? '#27272A' : '#F4F4F5', borderRadius: '4px', fontWeight: 700 }}>
                        {item.badge}
                      </span>
                    </div>

                    <h3 className="font-display" style={{ fontSize: '24px', fontWeight: 800, lineHeight: 1.15, marginBottom: '12px' }}>
                      {item.title}
                    </h3>

                    <p style={{ fontSize: '14px', lineHeight: 1.6, color: isCenter ? '#A1A1AA' : 'var(--text-secondary)' }}>
                      {item.subtitle}
                    </p>
                  </div>

                  {/* Specs footer */}
                  <div style={{ borderTop: isCenter ? '1px solid #27272A' : '1px solid var(--border-light)', paddingTop: '18px' }}>
                    <div className="font-mono" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--amber-primary)', marginBottom: '10px' }}>
                      {item.metric}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {item.specs.map((s, sIdx) => (
                        <span key={sIdx} className="font-mono" style={{ fontSize: '10px', padding: '2px 6px', background: isCenter ? '#1F1F1F' : '#F4F4F5', color: isCenter ? '#D4D4D8' : '#52525B', borderRadius: '3px' }}>
                          {s}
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
