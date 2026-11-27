/**
 * SectionDividers — Shared curved SVG arc dividers used between sections.
 * Usage:
 *   <ArcDown fill="#FAFAF8" from="#0D0C0B" />   — arc curves DOWN, background transitions from "from" to "fill"
 *   <ArcUp   fill="#0D0C0B" from="#FAFAF8" />   — arc curves UP
 *   <WaveDivider fill="#FAFAF8" from="#101010" /> — softer sine-wave variant
 */
import React from 'react';

export function ArcDown({ fill = '#FAFAF8', from = 'var(--canvas-warm)' }) {
  return (
    <div className="curve-divider" aria-hidden="true" style={{ background: from }}>
      <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
        <path d="M0 0 C480 60 960 60 1440 0 L1440 60 L0 60 Z" fill={fill} />
      </svg>
    </div>
  );
}

export function ArcUp({ fill = 'var(--canvas-warm)', from = '#FAFAF8' }) {
  return (
    <div className="curve-divider" aria-hidden="true" style={{ background: from }}>
      <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
        <path d="M0 60 C480 0 960 0 1440 60 L1440 0 L0 0 Z" fill={fill} />
      </svg>
    </div>
  );
}

/** Smooth sinusoidal wave — slightly more organic than a pure cubic arc */
export function WaveDivider({ fill = '#FAFAF8', from = '#101010' }) {
  return (
    <div className="curve-divider" aria-hidden="true" style={{ background: from }}>
      <svg viewBox="0 0 1440 72" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
        <path d="M0 36 C180 72 360 0 540 36 C720 72 900 0 1080 36 C1260 72 1440 36 1440 36 L1440 72 L0 72 Z" fill={fill} />
      </svg>
    </div>
  );
}

/** Tall deep arc — good for dark hero → light content transitions */
export function DeepArcDown({ fill = '#FAFAF8', from = '#0D0C0B' }) {
  return (
    <div className="curve-divider curve-divider--deep" aria-hidden="true" style={{ background: from }}>
      <svg viewBox="0 0 1440 90" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
        <path d="M0 0 C360 90 1080 90 1440 0 L1440 90 L0 90 Z" fill={fill} />
      </svg>
    </div>
  );
}

export function DeepArcUp({ fill = '#0D0C0B', from = '#FAFAF8' }) {
  return (
    <div className="curve-divider curve-divider--deep" aria-hidden="true" style={{ background: from }}>
      <svg viewBox="0 0 1440 90" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
        <path d="M0 90 C360 0 1080 0 1440 90 L1440 0 L0 0 Z" fill={fill} />
      </svg>
    </div>
  );
}

