/**
 * AdminDemoPage.jsx
 * Marketing demo page — Platform Governance & Admin panel for SiteBridge.
 * Targets enterprise firms and government procurement stakeholders.
 */

import React, { useRef, useState } from 'react';
import {
  Shield,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Users,
  Building2,
  Scale,
  Lock,
  Eye,
  Activity,
  Clock,
  TrendingUp,
  ArrowRight,
  Terminal,
  Database,
  Search,
  Flag,
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';
import { ArcDown, ArcUp, WaveDivider, DeepArcDown } from '../components/SectionDividers';
import useSectionMotion from '../components/useSectionMotion';
import WireGlobe from '../components/WireGlobe';
import { useLanguage } from '../context/LanguageContext';

/* ─────────────────────────────────────────────
   MOCK DATA
───────────────────────────────────────────── */

const STAT_CARDS = [
  {
    icon: Activity,
    value: '14,847',
    label: 'Total Active Sites',
    desc: 'Monitored in real-time across Pakistan',
  },
  {
    icon: Users,
    value: '68,200+',
    label: 'Verified Workers',
    desc: 'CNIC-confirmed, biometric-enrolled labour',
  },
  {
    icon: FileText,
    value: '1.4M+',
    label: 'PDF Reports Generated',
    desc: 'Site diaries, payroll proofs, audit exports',
  },
  {
    icon: Scale,
    value: '2,341',
    label: 'Wage Disputes Resolved',
    desc: 'Via structured mediation logs since 2024',
  },
  {
    icon: Building2,
    value: '9,180',
    label: 'Contractors Verified',
    desc: 'PEC-registered firms on the platform',
  },
  {
    icon: Clock,
    value: '3.2 days',
    label: 'Avg Resolution Time',
    desc: 'Median time from dispute filing to closure',
  },
];

const CNIC_WORKERS = [
  { name: 'Muhammad Aslam', cnic: '35202-1234567-9', trade: 'Mason',      status: 'Verified' },
  { name: 'Nadia Bibi',     cnic: '37405-9876543-2', trade: 'Painter',    status: 'Pending'  },
  { name: 'Tariq Mehmood',  cnic: '61101-4567890-5', trade: 'Electrician',status: 'Verified' },
  { name: 'Rashid Khan',    cnic: '54400-1122334-7', trade: 'Plumber',    status: 'Flagged'  },
];

const PEC_CONTRACTORS = [
  { name: 'Khawaja & Sons Construction',    pec: 'PEC/CE-1142', category: 'C-4', status: 'Active'   },
  { name: 'Atlas Infrastructure Pvt. Ltd.', pec: 'PEC/CE-3387', category: 'C-2', status: 'Active'   },
  { name: 'Millennium Builders LLC',        pec: 'PEC/CE-0891', category: 'C-3', status: 'Suspended'},
];

const BLACKLIST_ENTRIES = [
  { firm: 'Sunrise Contracts',      date: '2026-08-14', reason: 'Wage Withholding',   severity: 'Critical' },
  { firm: 'Green Valley Builders',  date: '2026-05-29', reason: 'Ghost Workers',       severity: 'High'     },
  { firm: 'Punjab Bridge Co.',      date: '2025-12-03', reason: 'Duplicate CNIC File', severity: 'High'     },
];

const OPEN_DISPUTES = [
  { id: 'DSP-2026-0882', contractor: 'Khawaja & Sons', worker: 'Ali Hassan',      issue: 'Overtime unpaid (3 weeks)', date: '2026-11-01', status: 'In Review'  },
  { id: 'DSP-2026-0876', contractor: 'Faisal Const.', worker: 'Sara Nawaz',       issue: 'EOBI deduction withheld',   date: '2026-10-28', status: 'In Review'  },
  { id: 'DSP-2026-0863', contractor: 'Atlas Infra',   worker: 'Ghulam Mustafa',   issue: 'Safety harness not provided',date: '2026-10-20', status: 'In Review'  },
];

const RESOLVED_DISPUTES = [
  { id: 'DSP-2026-0744', contractor: 'Rauf Builders',    worker: 'Imran Siddiqui', issue: 'Missing payslips (Aug)',    date: '2026-09-10', resolution: 'Worker compensated PKR 42,000' },
  { id: 'DSP-2026-0701', contractor: 'Lahore Civil Co.', worker: 'Bushra Khatoon', issue: 'Unlawful deduction',        date: '2026-08-25', resolution: 'Worker compensated PKR 18,500' },
  { id: 'DSP-2026-0655', contractor: 'DHA Contractors',  worker: 'Zia Ur Rehman',  issue: 'Underpayment vs. contract', date: '2026-07-30', resolution: 'Worker compensated PKR 76,000' },
];

const AUDIT_LOG = [
  { ts: '2026-11-08 09:14:32 PKT', type: 'PDF_EXPORT',      actor: 'Khawaja & Sons Construction', desc: 'Monthly payroll report exported — Site #KHI-04' },
  { ts: '2026-11-08 08:57:11 PKT', type: 'LOG_SEALED',      actor: 'System (Auto-seal)',           desc: 'Site diary for 2026-11-07 cryptographically sealed' },
  { ts: '2026-11-08 08:31:44 PKT', type: 'WORKER_VERIFIED', actor: 'Admin: Sana Mirza',            desc: 'CNIC verified for worker Tariq Mehmood (35202-…)' },
  { ts: '2026-11-08 07:49:03 PKT', type: 'DISPUTE_OPEN',    actor: 'Worker: Ali Hassan',           desc: 'Dispute DSP-2026-0882 filed — overtime wage claim' },
  { ts: '2026-11-07 17:22:19 PKT', type: 'CONTRACTOR_FLAG', actor: 'Admin: Usman Qureshi',         desc: 'PEC registration lapse flagged — Millennium Builders' },
  { ts: '2026-11-07 16:05:50 PKT', type: 'ACCESS_REVIEW',   actor: 'Admin: Sana Mirza',            desc: 'Role permissions audited — 4 inactive accounts removed' },
];

const TYPE_COLORS = {
  PDF_EXPORT:       '#FFAA00',
  LOG_SEALED:       '#38BDF8',
  WORKER_VERIFIED:  '#4ADE80',
  DISPUTE_OPEN:     '#F87171',
  CONTRACTOR_FLAG:  '#FB923C',
  ACCESS_REVIEW:    '#A78BFA',
};

/* ─────────────────────────────────────────────
   HELPER SUB-COMPONENTS
───────────────────────────────────────────── */

function StatusBadge({ status }) {
  const map = {
    Verified:  { bg: '#052e1655', color: '#4ADE80', border: '#4ADE8033' },
    Active:    { bg: '#052e1655', color: '#4ADE80', border: '#4ADE8033' },
    Pending:   { bg: '#451a0355', color: '#FFAA00', border: '#FFAA0033' },
    'In Review':{ bg: '#451a0355', color: '#FFAA00', border: '#FFAA0033' },
    Flagged:   { bg: '#450a0a55', color: '#F87171', border: '#F8717133' },
    Suspended: { bg: '#450a0a55', color: '#F87171', border: '#F8717133' },
    Critical:  { bg: '#450a0a55', color: '#F87171', border: '#F8717133' },
    High:      { bg: '#431c0a55', color: '#FB923C', border: '#FB923C33' },
  };
  const s = map[status] || { bg: '#11111155', color: '#aaa', border: '#aaa33' };
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      fontSize: '0.7rem',
      fontWeight: 700,
      letterSpacing: '0.04em',
      padding: '2px 10px',
      borderRadius: 99,
      background: s.bg,
      color: s.color,
      border: `1px solid ${s.border}`,
      whiteSpace: 'nowrap',
    }}>
      {status}
    </span>
  );
}

function TypePill({ type }) {
  const color = TYPE_COLORS[type] || '#aaa';
  return (
    <span style={{
      display: 'inline-block',
      fontSize: '0.65rem',
      fontWeight: 700,
      letterSpacing: '0.07em',
      padding: '2px 9px',
      borderRadius: 99,
      background: color + '22',
      color: color,
      border: `1px solid ${color}44`,
      fontFamily: 'var(--font-mono)',
      whiteSpace: 'nowrap',
    }}>
      {type}
    </span>
  );
}

/* ─────────────────────────────────────────────
   PAGE COMPONENT
───────────────────────────────────────────── */

export default function AdminDemoPage({ onNavigate }) {
  const pageRef = useRef(null);
  useSectionMotion(pageRef);

  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('open');

  return (
    <div
      ref={pageRef}
      className="site-page page-demo-admin"
      data-route="demo-admin"
      style={{ paddingTop: 'var(--header-height)' }}
    >
      {/* ══════════════════════════════════════════════
          §1  HERO
      ══════════════════════════════════════════════ */}
      <section
        style={{
          position: 'relative',
          background: '#0D0C0B',
          color: '#fff',
          overflow: 'hidden',
          minHeight: 'clamp(560px, 90vh, 820px)',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {/* Animated SVG Flow Lines */}
        <style>{`
          @keyframes flowDash1 {
            0%   { stroke-dashoffset: 600; opacity: 0.18; }
            50%  { opacity: 0.55; }
            100% { stroke-dashoffset: 0;   opacity: 0.18; }
          }
          @keyframes flowDash2 {
            0%   { stroke-dashoffset: 480; opacity: 0.12; }
            50%  { opacity: 0.45; }
            100% { stroke-dashoffset: 0;   opacity: 0.12; }
          }
          @keyframes flowDash3 {
            0%   { stroke-dashoffset: 540; opacity: 0.22; }
            50%  { opacity: 0.6; }
            100% { stroke-dashoffset: 0;   opacity: 0.22; }
          }
          @keyframes flowDash4 {
            0%   { stroke-dashoffset: 420; opacity: 0.10; }
            50%  { opacity: 0.38; }
            100% { stroke-dashoffset: 0;   opacity: 0.10; }
          }
          .admin-flow-path { stroke-dasharray: 12 8; }
          @media (prefers-reduced-motion: reduce) {
            .admin-flow-path { animation: none !important; opacity: 0.18 !important; }
          }
        `}</style>

        {/* 3D WebGL Wireframe Globe representing national oversight */}
        <WireGlobe
          color="#FFAA00"
          opacity={0.22}
          style={{
            position: 'absolute',
            right: '-5%',
            top: '5%',
            width: 'clamp(320px, 48vw, 650px)',
            height: 'clamp(320px, 48vw, 650px)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 400 300"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Node dots */}
          <circle cx="50"  cy="80"  r="4" fill="#FFAA00" opacity="0.6" />
          <circle cx="200" cy="50"  r="4" fill="#FFAA00" opacity="0.4" />
          <circle cx="350" cy="130" r="4" fill="#FFAA00" opacity="0.6" />
          <circle cx="80"  cy="210" r="4" fill="#FFAA00" opacity="0.35"/>
          <circle cx="310" cy="250" r="4" fill="#FFAA00" opacity="0.5" />
          <circle cx="170" cy="180" r="5" fill="#fff"    opacity="0.15"/>

          {/* Flow path 1 */}
          <path
            className="admin-flow-path"
            d="M50 80 C100 60 150 55 200 50"
            stroke="#FFAA00"
            strokeWidth="1.5"
            fill="none"
            style={{ animation: 'flowDash1 4s linear infinite' }}
          />
          {/* Flow path 2 */}
          <path
            className="admin-flow-path"
            d="M200 50 C270 60 320 95 350 130"
            stroke="#FFAA00"
            strokeWidth="1.5"
            fill="none"
            style={{ animation: 'flowDash2 5s linear infinite 0.8s' }}
          />
          {/* Flow path 3 */}
          <path
            className="admin-flow-path"
            d="M80 210 C120 195 145 188 170 180"
            stroke="#38BDF8"
            strokeWidth="1.2"
            fill="none"
            style={{ animation: 'flowDash3 3.5s linear infinite 1.4s' }}
          />
          {/* Flow path 4 */}
          <path
            className="admin-flow-path"
            d="M170 180 C240 200 275 230 310 250"
            stroke="#38BDF8"
            strokeWidth="1.2"
            fill="none"
            style={{ animation: 'flowDash4 4.5s linear infinite 0.4s' }}
          />
          {/* Faint cross-link */}
          <path
            className="admin-flow-path"
            d="M50 80 C80 140 120 180 170 180"
            stroke="#FFAA00"
            strokeWidth="1"
            fill="none"
            opacity="0.2"
            style={{ animation: 'flowDash1 6s linear infinite 2s' }}
          />
          <path
            className="admin-flow-path"
            d="M350 130 C340 190 325 220 310 250"
            stroke="#FFAA00"
            strokeWidth="1"
            fill="none"
            opacity="0.2"
            style={{ animation: 'flowDash2 5.5s linear infinite 1s' }}
          />
        </svg>

        {/* Hero content */}
        <div className="container" style={{ position: 'relative', zIndex: 2, padding: 'clamp(72px,10vw,120px) 1rem clamp(60px,8vw,100px)' }}>
          <span className="section-kicker" style={{ color: '#FFAA00', borderColor: '#FFAA0033' }}>
            ADMIN &amp; GOVERNANCE DEMO
          </span>

          <h1
            className="font-display"
            style={{
              fontSize: 'clamp(2.2rem, 5.5vw, 4.4rem)',
              fontWeight: 800,
              lineHeight: 1.08,
              color: '#fff',
              maxWidth: 760,
              marginTop: '1rem',
              marginBottom: '1.5rem',
              letterSpacing: '-0.02em',
            }}
          >
            Platform-wide oversight.{' '}
            <span style={{ color: '#FFAA00' }}>Zero blind spots.</span>
          </h1>

          <p
            className="font-body"
            style={{
              fontSize: 'clamp(1rem, 1.8vw, 1.2rem)',
              color: 'rgba(255,255,255,0.68)',
              maxWidth: 580,
              lineHeight: 1.75,
              marginBottom: '2.4rem',
            }}
          >
            Monitor every construction site in real-time, verify worker CNIC credentials
            at scale, and resolve wage disputes through immutable mediation logs —
            all within a single governance panel built for enterprise and government
            procurement teams.
          </p>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <MagneticButton>
              <button
                className="btn-amber"
                onClick={() => onNavigate && onNavigate('contact')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                Request Enterprise Demo <ArrowRight size={17} />
              </button>
            </MagneticButton>
            <MagneticButton>
              <button
                className="btn-ghost"
                onClick={() => onNavigate && onNavigate('contact')}
                style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}
              >
                Contact Sales
              </button>
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          §2  DIVIDER: dark → warm
      ══════════════════════════════════════════════ */}
      <ArcDown fill="#F5F3EE" from="#0D0C0B" />

      {/* ══════════════════════════════════════════════
          §3  PLATFORM METRICS DASHBOARD
      ══════════════════════════════════════════════ */}
      <section style={{ background: '#F5F3EE', padding: 'clamp(56px,8vw,100px) 1rem clamp(60px,9vw,110px)' }}>
        <div className="container">
          <span className="section-kicker">PLATFORM AT A GLANCE</span>
          <h2
            className="font-display"
            style={{
              fontSize: 'clamp(1.8rem, 3.5vw, 3rem)',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              color: 'var(--ink)',
              marginTop: '0.75rem',
              marginBottom: '0.6rem',
            }}
          >
            Live governance dashboard
          </h2>
          <p
            className="font-body"
            style={{
              color: '#555',
              fontSize: 'clamp(0.95rem, 1.4vw, 1.1rem)',
              marginBottom: '3rem',
              maxWidth: 540,
            }}
          >
            Aggregated metrics across all SiteBridge-registered projects —
            updated continuously from connected site apps.
          </p>

          {/* 3 × 2 stat grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
              gap: '1.25rem',
            }}
          >
            {STAT_CARDS.map((card, i) => {
              const Icon = card.icon;
              return (
                <article
                  key={i}
                  style={{
                    background: '#fff',
                    border: '1px solid rgba(255,170,0,0.22)',
                    borderRadius: 16,
                    padding: '1.75rem 1.5rem',
                    boxShadow: '0 0 0 0px #FFAA0000, 0 2px 18px rgba(255,170,0,0.08)',
                    transition: 'box-shadow 0.2s, transform 0.2s',
                    cursor: 'default',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.boxShadow = '0 0 0 2px #FFAA0033, 0 6px 32px rgba(255,170,0,0.14)';
                    e.currentTarget.style.transform = 'translateY(-3px)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.boxShadow = '0 0 0 0px #FFAA0000, 0 2px 18px rgba(255,170,0,0.08)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
                    <span style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: '#FFF6E0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <Icon size={19} color="#FFAA00" strokeWidth={2} />
                    </span>
                  </div>
                  <div
                    className="font-display"
                    style={{
                      fontSize: 'clamp(2rem, 3.5vw, 2.6rem)',
                      fontWeight: 800,
                      color: '#FFAA00',
                      lineHeight: 1,
                      marginBottom: '0.4rem',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {card.value}
                  </div>
                  <div
                    className="font-display"
                    style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--ink)', marginBottom: 4 }}
                  >
                    {card.label}
                  </div>
                  <div className="font-body" style={{ fontSize: '0.82rem', color: '#777', lineHeight: 1.5 }}>
                    {card.desc}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          §4  DIVIDER: warm → white
      ══════════════════════════════════════════════ */}
      <ArcUp fill="#ffffff" from="#F5F3EE" />

      {/* ══════════════════════════════════════════════
          §5  VERIFICATION & COMPLIANCE
      ══════════════════════════════════════════════ */}
      <section style={{ background: '#fff', padding: 'clamp(56px,8vw,100px) 1rem clamp(60px,9vw,110px)' }}>
        <div className="container">
          <span className="section-kicker">IDENTITY &amp; CREDENTIAL MANAGEMENT</span>
          <h2
            className="font-display"
            style={{
              fontSize: 'clamp(1.8rem, 3.5vw, 3rem)',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              color: 'var(--ink)',
              marginTop: '0.75rem',
              marginBottom: '0.6rem',
              maxWidth: 700,
            }}
          >
            CNIC verification and contractor credentialing at scale
          </h2>
          <p
            className="font-body"
            style={{
              color: '#555',
              fontSize: 'clamp(0.95rem, 1.4vw, 1.1rem)',
              marginBottom: '3rem',
              maxWidth: 580,
            }}
          >
            From individual worker identity checks to PEC firm validation, every
            credential is logged, timestamped, and cross-referenced against national
            databases.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
              gap: '1.5rem',
              alignItems: 'start',
            }}
          >
            {/* Card 1 — CNIC Worker Checks */}
            <article
              style={{
                background: '#fff',
                border: '1px solid #E8E6E0',
                borderRadius: 16,
                overflow: 'hidden',
                boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
              }}
            >
              <div style={{
                padding: '1.25rem 1.4rem',
                borderBottom: '1px solid #F0EDE8',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}>
                <span style={{
                  width: 36, height: 36, borderRadius: 9, background: '#FFF6E0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Search size={17} color="#FFAA00" />
                </span>
                <div>
                  <div className="font-display" style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--ink)' }}>
                    Worker CNIC Checks
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#888' }}>NADRA cross-reference</div>
                </div>
              </div>
              <div style={{ padding: '0.5rem 0' }}>
                {CNIC_WORKERS.map((w, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr auto',
                      gap: 8,
                      alignItems: 'center',
                      padding: '0.75rem 1.4rem',
                      borderBottom: i < CNIC_WORKERS.length - 1 ? '1px solid #F5F3EE' : 'none',
                    }}
                  >
                    <div>
                      <div className="font-body" style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--ink)' }}>
                        {w.name}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#999', fontFamily: 'var(--font-mono)' }}>
                        {w.cnic} · {w.trade}
                      </div>
                    </div>
                    <StatusBadge status={w.status} />
                  </div>
                ))}
              </div>
            </article>

            {/* Card 2 — PEC Validation */}
            <article
              style={{
                background: '#fff',
                border: '1px solid #E8E6E0',
                borderRadius: 16,
                overflow: 'hidden',
                boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
              }}
            >
              <div style={{
                padding: '1.25rem 1.4rem',
                borderBottom: '1px solid #F0EDE8',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}>
                <span style={{
                  width: 36, height: 36, borderRadius: 9, background: '#FFF6E0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Building2 size={17} color="#FFAA00" />
                </span>
                <div>
                  <div className="font-display" style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--ink)' }}>
                    Contractor PEC Validation
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#888' }}>Pakistan Engineering Council registry</div>
                </div>
              </div>
              <div style={{ padding: '0.5rem 0' }}>
                {PEC_CONTRACTORS.map((c, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '0.9rem 1.4rem',
                      borderBottom: i < PEC_CONTRACTORS.length - 1 ? '1px solid #F5F3EE' : 'none',
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 8,
                      marginBottom: 4,
                    }}>
                      <div className="font-body" style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--ink)', flex: 1 }}>
                        {c.name}
                      </div>
                      <StatusBadge status={c.status} />
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#999', fontFamily: 'var(--font-mono)' }}>
                      {c.pec} · Category {c.category}
                    </div>
                  </div>
                ))}
              </div>
            </article>

            {/* Card 3 — Blacklist Log */}
            <article
              style={{
                background: '#fff',
                border: '1px solid #E8E6E0',
                borderRadius: 16,
                overflow: 'hidden',
                boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
              }}
            >
              <div style={{
                padding: '1.25rem 1.4rem',
                borderBottom: '1px solid #F0EDE8',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}>
                <span style={{
                  width: 36, height: 36, borderRadius: 9, background: '#FFF0F0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Flag size={17} color="#F87171" />
                </span>
                <div>
                  <div className="font-display" style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--ink)' }}>
                    Blacklist &amp; Suspension Log
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#888' }}>Sanctions enforced by platform admin</div>
                </div>
              </div>
              <div style={{ padding: '0.5rem 0' }}>
                {BLACKLIST_ENTRIES.map((b, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '0.9rem 1.4rem',
                      borderBottom: i < BLACKLIST_ENTRIES.length - 1 ? '1px solid #F5F3EE' : 'none',
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 8,
                      marginBottom: 4,
                    }}>
                      <div className="font-body" style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--ink)', flex: 1 }}>
                        {b.firm}
                      </div>
                      <StatusBadge status={b.severity} />
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#999', marginBottom: 2 }}>
                      {b.reason}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: '#bbb', fontFamily: 'var(--font-mono)' }}>
                      Logged: {b.date}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          §6  DIVIDER: white → dark
      ══════════════════════════════════════════════ */}
      <WaveDivider fill="#141414" from="#ffffff" />

      {/* ══════════════════════════════════════════════
          §7  DISPUTE RESOLUTION CENTER
      ══════════════════════════════════════════════ */}
      <section style={{ background: '#141414', padding: 'clamp(60px,8vw,100px) 1rem clamp(64px,9vw,112px)' }}>
        <div className="container">
          <span className="section-kicker" style={{ color: '#FFAA00', borderColor: '#FFAA0033' }}>
            WAGE DISPUTE ARBITRATION
          </span>
          <h2
            className="font-display"
            style={{
              fontSize: 'clamp(1.8rem, 3.5vw, 3rem)',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              color: '#fff',
              marginTop: '0.75rem',
              marginBottom: '0.6rem',
              maxWidth: 660,
            }}
          >
            Structured mediation backed by immutable logs
          </h2>
          <p
            className="font-body"
            style={{
              color: 'rgba(255,255,255,0.55)',
              fontSize: 'clamp(0.95rem, 1.4vw, 1.1rem)',
              marginBottom: '2.5rem',
              maxWidth: 540,
            }}
          >
            Every dispute follows a traceable chain: filing → evidence collection →
            mediation → resolution — all entries sealed per session.
          </p>

          {/* Tab switcher */}
          <div
            role="tablist"
            aria-label="Dispute tabs"
            style={{
              display: 'inline-flex',
              background: '#1E1E1E',
              borderRadius: 10,
              padding: 4,
              marginBottom: '2rem',
              gap: 4,
            }}
          >
            {[
              { key: 'open',     label: 'Open Disputes'     },
              { key: 'resolved', label: 'Resolved Disputes' },
            ].map(tab => (
              <button
                key={tab.key}
                role="tab"
                aria-selected={activeTab === tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: '0.55rem 1.2rem',
                  borderRadius: 7,
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  letterSpacing: '0.01em',
                  transition: 'background 0.2s, color 0.2s',
                  background: activeTab === tab.key ? '#FFAA00' : 'transparent',
                  color:      activeTab === tab.key ? '#0A0A0A' : 'rgba(255,255,255,0.5)',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div
            role="tabpanel"
            style={{
              background: '#1A1A1A',
              borderRadius: 16,
              border: '1px solid #2A2A2A',
              overflow: 'hidden',
            }}
          >
            {/* Table header */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: activeTab === 'resolved'
                  ? 'minmax(90px,1fr) minmax(120px,1fr) minmax(100px,1fr) minmax(140px,2fr) minmax(80px,1fr) minmax(160px,1.5fr)'
                  : 'minmax(90px,1fr) minmax(120px,1fr) minmax(100px,1fr) minmax(140px,2fr) minmax(80px,1fr) minmax(80px,0.8fr)',
                gap: 12,
                padding: '0.85rem 1.4rem',
                borderBottom: '1px solid #2A2A2A',
                overflowX: 'auto',
              }}
            >
              {['Case ID', 'Contractor', 'Worker', 'Issue', 'Filed', activeTab === 'resolved' ? 'Resolution' : 'Status'].map(h => (
                <div key={h} style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: 'rgba(255,255,255,0.35)',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  fontFamily: 'var(--font-mono)',
                  whiteSpace: 'nowrap',
                }}>
                  {h}
                </div>
              ))}
            </div>

            {/* Rows */}
            {(activeTab === 'open' ? OPEN_DISPUTES : RESOLVED_DISPUTES).map((row, i, arr) => (
              <article
                key={row.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: activeTab === 'resolved'
                    ? 'minmax(90px,1fr) minmax(120px,1fr) minmax(100px,1fr) minmax(140px,2fr) minmax(80px,1fr) minmax(160px,1.5fr)'
                    : 'minmax(90px,1fr) minmax(120px,1fr) minmax(100px,1fr) minmax(140px,2fr) minmax(80px,1fr) minmax(80px,0.8fr)',
                  gap: 12,
                  padding: '1rem 1.4rem',
                  alignItems: 'center',
                  borderBottom: i < arr.length - 1 ? '1px solid #232323' : 'none',
                  background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)',
                  overflowX: 'auto',
                }}
              >
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#FFAA00', whiteSpace: 'nowrap' }}>
                  {row.id}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {row.contractor}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {row.worker}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>
                  {row.issue}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'rgba(255,255,255,0.35)', whiteSpace: 'nowrap' }}>
                  {row.date}
                </div>
                {activeTab === 'open' ? (
                  <StatusBadge status={row.status} />
                ) : (
                  <div style={{ fontSize: '0.78rem', color: '#4ADE80', fontWeight: 600 }}>
                    {row.resolution}
                  </div>
                )}
              </article>
            ))}
          </div>

          <p style={{
            marginTop: '1.2rem',
            fontSize: '0.78rem',
            color: 'rgba(255,255,255,0.3)',
            fontFamily: 'var(--font-mono)',
          }}>
            * Demo data — all entries are mock records for illustrative purposes.
          </p>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          §8  DIVIDER: dark → white
      ══════════════════════════════════════════════ */}
      <ArcUp fill="#ffffff" from="#141414" />

      {/* ══════════════════════════════════════════════
          §9  AUDIT TRAIL
      ══════════════════════════════════════════════ */}
      <section style={{ background: '#fff', padding: 'clamp(56px,8vw,100px) 1rem clamp(60px,9vw,110px)' }}>
        <div className="container">
          <span className="section-kicker">IMMUTABLE AUDIT LOGS</span>
          <h2
            className="font-display"
            style={{
              fontSize: 'clamp(1.8rem, 3.5vw, 3rem)',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              color: 'var(--ink)',
              marginTop: '0.75rem',
              marginBottom: '0.6rem',
              maxWidth: 660,
            }}
          >
            Every action recorded, timestamped, and sealed
          </h2>
          <p
            className="font-body"
            style={{
              color: '#555',
              fontSize: 'clamp(0.95rem, 1.4vw, 1.1rem)',
              marginBottom: '2.8rem',
              maxWidth: 580,
            }}
          >
            Cryptographically sealed log entries prevent retroactive edits. Exportable
            on demand for regulatory compliance audits and legal proceedings.
          </p>

          {/* Log viewer */}
          <div
            style={{
              background: '#0D0D0D',
              borderRadius: 16,
              overflow: 'hidden',
              border: '1px solid #2A2A2A',
            }}
          >
            {/* Terminal title bar */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              padding: '0.75rem 1.2rem',
              borderBottom: '1px solid #1E1E1E',
              background: '#151515',
            }}>
              <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#F87171', display: 'inline-block' }} />
              <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#FFAA00', display: 'inline-block' }} />
              <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#4ADE80', display: 'inline-block' }} />
              <span style={{
                marginLeft: 10,
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                color: 'rgba(255,255,255,0.3)',
              }}>
                sitebridge-audit-log — live stream
              </span>
              <Lock size={12} color="rgba(255,255,255,0.25)" style={{ marginLeft: 'auto' }} />
            </div>

            {/* Log entries */}
            {AUDIT_LOG.map((entry, i) => (
              <article
                key={i}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(170px, auto) auto 1fr',
                  gap: '0.75rem 1.2rem',
                  padding: '0.85rem 1.4rem',
                  borderBottom: i < AUDIT_LOG.length - 1 ? '1px solid #1A1A1A' : 'none',
                  background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.013)',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                {/* Timestamp */}
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'clamp(0.65rem, 1.1vw, 0.72rem)',
                  color: 'rgba(255,255,255,0.3)',
                  whiteSpace: 'nowrap',
                }}>
                  {entry.ts}
                </div>

                {/* Type pill */}
                <TypePill type={entry.type} />

                {/* Actor + desc */}
                <div>
                  <span style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    color: 'rgba(255,255,255,0.55)',
                    marginRight: 6,
                  }}>
                    {entry.actor}
                  </span>
                  <span style={{
                    fontSize: '0.78rem',
                    color: 'rgba(255,255,255,0.4)',
                  }}>
                    — {entry.desc}
                  </span>
                </div>
              </article>
            ))}

            {/* Footer hint */}
            <div style={{
              padding: '0.7rem 1.4rem',
              borderTop: '1px solid #1E1E1E',
              background: '#111',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              <Terminal size={13} color="#FFAA00" />
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.68rem',
                color: 'rgba(255,255,255,0.25)',
              }}>
                Showing 6 of 1,428,041 entries · SHA-256 sealed · Export available
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          §10  DIVIDER: white → deepdark
      ══════════════════════════════════════════════ */}
      <DeepArcDown fill="#0D0C0B" from="#ffffff" />

      {/* ══════════════════════════════════════════════
          §11  ENTERPRISE CTA
      ══════════════════════════════════════════════ */}
      <section style={{
        background: '#0D0C0B',
        padding: 'clamp(72px,10vw,120px) 1rem clamp(80px,11vw,130px)',
        textAlign: 'center',
      }}>
        <div className="container" style={{ maxWidth: 740 }}>
          {/* Icon badge */}
          <div style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            background: 'rgba(255,170,0,0.12)',
            border: '1px solid rgba(255,170,0,0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem',
          }}>
            <Shield size={28} color="#FFAA00" strokeWidth={1.8} />
          </div>

          <h2
            className="font-display"
            style={{
              fontSize: 'clamp(1.9rem, 4vw, 3.4rem)',
              fontWeight: 800,
              letterSpacing: '-0.025em',
              color: '#fff',
              marginBottom: '1.2rem',
              lineHeight: 1.1,
            }}
          >
            Governance-grade construction platform{' '}
            <span style={{ color: '#FFAA00' }}>for enterprise firms</span>
          </h2>

          <p
            className="font-body"
            style={{
              color: 'rgba(255,255,255,0.55)',
              fontSize: 'clamp(0.95rem, 1.5vw, 1.15rem)',
              lineHeight: 1.75,
              marginBottom: '2.5rem',
              maxWidth: 580,
              margin: '0 auto 2.5rem',
            }}
          >
            Trusted by infrastructure ministries, tier-1 developers, and multinational
            EPC contractors across Pakistan. Built to meet PPRA, FIDIC, and ISO 37001
            compliance requirements out of the box.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <MagneticButton>
              <button
                className="btn-amber"
                onClick={() => onNavigate && onNavigate('contact')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '1rem' }}
              >
                Request Enterprise Demo <ArrowRight size={18} />
              </button>
            </MagneticButton>
            <MagneticButton>
              <button
                className="btn-ghost"
                onClick={() => onNavigate && onNavigate('contact')}
                style={{ color: 'rgba(255,255,255,0.75)', borderColor: 'rgba(255,255,255,0.2)' }}
              >
                Download Compliance Brief
              </button>
            </MagneticButton>
          </div>

          {/* Trust indicators */}
          <div style={{
            display: 'flex',
            gap: '2rem',
            justifyContent: 'center',
            flexWrap: 'wrap',
            marginTop: '3.5rem',
            paddingTop: '2.5rem',
            borderTop: '1px solid rgba(255,255,255,0.08)',
          }}>
            {[
              { icon: Lock,       label: 'SOC 2 Type II Ready'  },
              { icon: Database,   label: 'Immutable Audit Chain' },
              { icon: Eye,        label: 'Full Transparency Mode'},
              { icon: TrendingUp, label: 'PPRA Compliant'       },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  color: 'rgba(255,255,255,0.4)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-display)',
                }}
              >
                <Icon size={15} color="#FFAA00" strokeWidth={2} />
                {label}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
