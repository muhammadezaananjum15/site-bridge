/**
 * ContractorDemoPage.jsx
 * Marketing demo page — Contractor panel for the SiteBridge construction platform.
 * Shows realistic mock data to invite contractors to sign up.
 */
import React, { useRef } from 'react';
import {
  FileText,
  Share2,
  HardHat,
  Building2,
  ArrowRight,
  CheckCircle2,
  Clipboard,
  Phone,
  Wifi,
  Layers,
  Download,
  Calendar,
  Users,
  TrendingUp,
  MapPin,
  Clock,
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';
import {
  ArcDown,
  ArcUp,
  WaveDivider,
  DeepArcDown,
} from '../components/SectionDividers';
import useSectionMotion from '../components/useSectionMotion';
import ParticleField from '../components/ParticleField';
import { useLanguage } from '../context/LanguageContext';

/* ─── Mock data ──────────────────────────────────────────────────────────── */

const STAT_CARDS = [
  { label: 'Active Sites',             value: '3',  icon: Building2,  accent: true },
  { label: 'Workers Today',            value: '47', icon: Users,      accent: true },
  { label: 'PDF Reports This Month',   value: '28', icon: FileText,   accent: true },
  { label: 'Pending Approvals',        value: '2',  icon: CheckCircle2, accent: false },
];

const SITE_LOG_ROWS = [
  { trade: 'Masons',       headcount: 12, stdHours: 8, otHours: 2, wageTotal: 'PKR 42,000' },
  { trade: 'Carpenters',   headcount:  8, stdHours: 8, otHours: 0, wageTotal: 'PKR 24,800' },
  { trade: 'Steel Fixers', headcount:  9, stdHours: 8, otHours: 3, wageTotal: 'PKR 34,200' },
  { trade: 'Plumbers',     headcount:  6, stdHours: 8, otHours: 1, wageTotal: 'PKR 20,400' },
  { trade: 'Helpers',      headcount: 12, stdHours: 8, otHours: 0, wageTotal: 'PKR 21,600' },
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    icon: Clipboard,
    title: 'Log',
    description:
      'Record manpower headcounts, material deliveries, and daily progress notes straight from your phone — in Urdu or English.',
  },
  {
    num: '02',
    icon: CheckCircle2,
    title: 'Review',
    description:
      'Your site supervisor reviews and signs off digitally. The log is timestamped, sealed, and tamper-evident the moment they confirm.',
  },
  {
    num: '03',
    icon: Share2,
    title: 'Share',
    description:
      '1-click PDF export with your company letterhead, or dispatch directly via WhatsApp to clients, consultants, and head office.',
  },
];

const FEATURES = [
  {
    icon: Phone,
    name: 'Voice-to-Log',
    description: 'Dictate daily entries in Urdu or English — no typing required on the site.',
  },
  {
    icon: Wifi,
    name: 'Offline Mode',
    description: 'Logs are saved locally and synced automatically when connectivity returns.',
  },
  {
    icon: Layers,
    name: 'Multi-Site View',
    description: 'Monitor all your active projects from a single consolidated dashboard.',
  },
  {
    icon: FileText,
    name: 'Stamped PDFs',
    description: 'Auto-generated reports carry your letterhead, digital seal, and timestamp.',
  },
  {
    icon: Share2,
    name: 'WhatsApp Gateway',
    description: 'Send formatted daily reports to any WhatsApp number directly from the app.',
  },
  {
    icon: TrendingUp,
    name: 'Payroll Rollups',
    description: 'Attendance data rolls up into weekly wage sheets — no spreadsheets needed.',
  },
];

/* ─── Inline styles (design tokens) ─────────────────────────────────────── */

const styles = {
  /* Hero */
  hero: {
    background: '#0D0C0B',
    position: 'relative',
    overflow: 'hidden',
    padding: 'clamp(5rem, 12vw, 10rem) 0 clamp(4rem, 8vw, 7rem)',
  },
  heroInner: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 clamp(1.25rem, 5vw, 3rem)',
    display: 'grid',
    gridTemplateColumns: 'minmax(0,1fr)',
    gap: '3rem',
    alignItems: 'center',
    position: 'relative',
    zIndex: 1,
  },
  heroKicker: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.7rem',
    letterSpacing: '0.15em',
    color: 'var(--accent)',
    textTransform: 'uppercase',
    marginBottom: '1.25rem',
  },
  heroH1: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(2rem, 5.5vw, 4rem)',
    fontWeight: 800,
    lineHeight: 1.1,
    color: '#FAFAF8',
    maxWidth: '18ch',
    marginBottom: '1.25rem',
  },
  heroParagraph: {
    fontFamily: 'var(--font-body)',
    fontSize: 'clamp(1rem, 1.8vw, 1.2rem)',
    color: 'rgba(250,250,248,0.65)',
    maxWidth: '48ch',
    lineHeight: 1.7,
    marginBottom: '2.25rem',
  },
  heroCtaRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1rem',
    alignItems: 'center',
  },
  heroSvgWrap: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 'min(620px, 55vw)',
    height: '100%',
    pointerEvents: 'none',
    overflow: 'hidden',
  },

  /* Dashboard section */
  dashSection: {
    background: '#F5F3EE',
    padding: 'clamp(3rem, 7vw, 6rem) 0',
  },
  dashInner: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 clamp(1.25rem, 5vw, 3rem)',
  },
  sectionKicker: {
    display: 'inline-block',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.68rem',
    letterSpacing: '0.16em',
    textTransform: 'uppercase',
    color: 'var(--accent)',
    marginBottom: '0.75rem',
  },
  sectionH2: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)',
    fontWeight: 800,
    color: 'var(--ink)',
    marginBottom: 'clamp(2rem, 4vw, 3.5rem)',
    lineHeight: 1.15,
  },

  /* Stat cards */
  statGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '1.75rem',
  },
  statCard: {
    background: '#FFFFFF',
    borderRadius: '12px',
    padding: '1.4rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
    border: '1px solid rgba(0,0,0,0.06)',
  },
  statIconRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  statValue: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(1.8rem, 3vw, 2.6rem)',
    fontWeight: 800,
    color: 'var(--accent)',
    lineHeight: 1,
  },
  statValueNeutral: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(1.8rem, 3vw, 2.6rem)',
    fontWeight: 800,
    color: 'var(--ink)',
    lineHeight: 1,
  },
  statLabel: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    color: 'rgba(10,10,10,0.5)',
    fontWeight: 500,
  },

  /* Table */
  tableWrap: {
    background: '#FFFFFF',
    borderRadius: '14px',
    overflowX: 'auto',
    boxShadow: '0 1px 6px rgba(0,0,0,0.07)',
    border: '1px solid rgba(0,0,0,0.06)',
    marginBottom: '1.75rem',
  },
  tableTitle: {
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: '0.95rem',
    padding: '1.1rem 1.5rem 0.6rem',
    color: 'var(--ink)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    borderBottom: '1px solid rgba(0,0,0,0.06)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.86rem',
    fontFamily: 'var(--font-body)',
    minWidth: '520px',
  },
  th: {
    textAlign: 'left',
    padding: '0.75rem 1.25rem',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.65rem',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: 'rgba(10,10,10,0.4)',
    background: '#F9F8F5',
    borderBottom: '1px solid rgba(0,0,0,0.06)',
  },
  td: {
    padding: '0.75rem 1.25rem',
    borderBottom: '1px solid rgba(0,0,0,0.04)',
    color: 'var(--ink)',
  },
  tdBold: {
    padding: '0.75rem 1.25rem',
    borderBottom: '1px solid rgba(0,0,0,0.04)',
    color: 'var(--ink)',
    fontWeight: 600,
  },
  tdAmount: {
    padding: '0.75rem 1.25rem',
    borderBottom: '1px solid rgba(0,0,0,0.04)',
    color: 'var(--accent)',
    fontWeight: 700,
    fontFamily: 'var(--font-mono)',
    fontSize: '0.82rem',
  },

  /* Quick actions */
  quickActionsWrap: {
    background: '#FFFFFF',
    borderRadius: '12px',
    padding: '1.1rem 1.5rem',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.75rem',
    alignItems: 'center',
    boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
    border: '1px solid rgba(0,0,0,0.06)',
  },
  quickActionsLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.65rem',
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: 'rgba(10,10,10,0.35)',
    marginRight: '0.25rem',
    flexShrink: 0,
  },
  qaBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.45rem',
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    fontFamily: 'var(--font-body)',
    fontWeight: 600,
    fontSize: '0.82rem',
    cursor: 'pointer',
    border: 'none',
    transition: 'background 0.18s, transform 0.18s',
  },
  qaBtnPrimary: {
    background: 'var(--accent)',
    color: '#0A0A0A',
  },
  qaBtnSecondary: {
    background: 'rgba(10,10,10,0.06)',
    color: 'var(--ink)',
  },

  /* Workflow steps section */
  workflowSection: {
    background: '#FFFFFF',
    padding: 'clamp(3.5rem, 7vw, 6.5rem) 0',
  },
  workflowInner: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 clamp(1.25rem, 5vw, 3rem)',
  },
  stepsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: 'clamp(1rem, 2.5vw, 1.75rem)',
    marginTop: 'clamp(2.5rem, 5vw, 4rem)',
  },
  stepCard: {
    background: '#FAFAF8',
    border: '1px solid rgba(10,10,10,0.08)',
    borderRadius: '16px',
    padding: 'clamp(1.5rem, 3vw, 2.25rem)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    position: 'relative',
    overflow: 'hidden',
  },
  stepNumber: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(2.5rem, 5vw, 4rem)',
    fontWeight: 900,
    color: 'rgba(255,170,0,0.12)',
    lineHeight: 1,
    position: 'absolute',
    top: '1.25rem',
    right: '1.5rem',
  },
  stepIconWrap: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    background: 'rgba(255,170,0,0.12)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.25rem',
    fontWeight: 800,
    color: 'var(--ink)',
  },
  stepDesc: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem',
    color: 'rgba(10,10,10,0.6)',
    lineHeight: 1.65,
  },

  /* Feature strip section */
  featureSection: {
    background: '#141414',
    padding: 'clamp(3.5rem, 7vw, 6.5rem) 0',
  },
  featureInner: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 clamp(1.25rem, 5vw, 3rem)',
  },
  featureH2: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)',
    fontWeight: 800,
    color: '#FAFAF8',
    marginBottom: 'clamp(2rem, 4vw, 3.5rem)',
    lineHeight: 1.15,
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: 'clamp(0.85rem, 2vw, 1.25rem)',
  },
  featureCard: {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '14px',
    padding: 'clamp(1.4rem, 2.5vw, 2rem)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
    transition: 'background 0.22s, border-color 0.22s',
  },
  featureIconWrap: {
    width: '44px',
    height: '44px',
    borderRadius: '10px',
    background: 'rgba(255,170,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureName: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.05rem',
    fontWeight: 700,
    color: '#FAFAF8',
  },
  featureDesc: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.86rem',
    color: 'rgba(250,250,248,0.5)',
    lineHeight: 1.6,
  },

  /* CTA section */
  ctaSection: {
    background: '#0D0C0B',
    padding: 'clamp(4rem, 9vw, 8rem) 0',
    textAlign: 'center',
  },
  ctaInner: {
    maxWidth: '700px',
    margin: '0 auto',
    padding: '0 clamp(1.25rem, 5vw, 3rem)',
  },
  ctaH2: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(1.85rem, 4vw, 3.25rem)',
    fontWeight: 900,
    color: '#FAFAF8',
    lineHeight: 1.1,
    marginBottom: '1rem',
  },
  ctaSubtext: {
    fontFamily: 'var(--font-body)',
    fontSize: 'clamp(0.95rem, 1.6vw, 1.1rem)',
    color: 'rgba(250,250,248,0.55)',
    lineHeight: 1.7,
    marginBottom: '2.5rem',
  },
  ctaRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1rem',
    justifyContent: 'center',
    alignItems: 'center',
  },
};

/* ─── Helper sub-components ──────────────────────────────────────────────── */

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <article style={styles.statCard}>
      <div style={styles.statIconRow}>
        <span style={accent ? styles.statValue : styles.statValueNeutral}>{value}</span>
        <Icon size={20} color={accent ? 'var(--accent)' : 'rgba(10,10,10,0.3)'} strokeWidth={1.8} />
      </div>
      <span style={styles.statLabel}>{label}</span>
    </article>
  );
}

function StepCard({ num, icon: Icon, title, description }) {
  return (
    <article style={styles.stepCard}>
      <span style={styles.stepNumber} aria-hidden="true">{num}</span>
      <div style={styles.stepIconWrap}>
        <Icon size={22} color="var(--accent)" strokeWidth={1.9} />
      </div>
      <h3 style={styles.stepTitle}>{title}</h3>
      <p style={styles.stepDesc}>{description}</p>
    </article>
  );
}

function FeatureCard({ icon: Icon, name, description }) {
  return (
    <article style={styles.featureCard}>
      <div style={styles.featureIconWrap}>
        <Icon size={20} color="var(--accent)" strokeWidth={1.8} />
      </div>
      <span style={styles.featureName}>{name}</span>
      <p style={styles.featureDesc}>{description}</p>
    </article>
  );
}

/* ─── Hero decorative SVG ────────────────────────────────────────────────── */

function HeroDecorativeSVG() {
  return (
    <div style={styles.heroSvgWrap} aria-hidden="true">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 620 600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMaxYMid meet"
      >
        {/* Concentric flowing arc lines — amber at low opacity */}
        <path
          d="M620 600 Q200 500 50 200 Q-80 -50 300 20"
          stroke="rgba(255,170,0,0.18)"
          strokeWidth="1.5"
          fill="none"
        />
        <path
          d="M700 600 Q280 480 100 160 Q-50 -80 340 10"
          stroke="rgba(255,170,0,0.11)"
          strokeWidth="1"
          fill="none"
        />
        <path
          d="M540 600 Q140 520 20 240 Q-100 -20 260 30"
          stroke="rgba(255,170,0,0.1)"
          strokeWidth="1.5"
          fill="none"
        />
        <path
          d="M460 600 Q60 560 -30 280 Q-140 20 220 40"
          stroke="rgba(255,170,0,0.07)"
          strokeWidth="1"
          fill="none"
        />
        {/* Accent dot cluster */}
        <circle cx="310" cy="60" r="3" fill="rgba(255,170,0,0.3)" />
        <circle cx="330" cy="80" r="1.5" fill="rgba(255,170,0,0.2)" />
        <circle cx="290" cy="90" r="2" fill="rgba(255,170,0,0.15)" />
        {/* Grid hint lines */}
        <line x1="80" y1="0" x2="80" y2="600" stroke="rgba(255,170,0,0.04)" strokeWidth="1" />
        <line x1="200" y1="0" x2="200" y2="600" stroke="rgba(255,170,0,0.03)" strokeWidth="1" />
        <line x1="400" y1="0" x2="400" y2="600" stroke="rgba(255,170,0,0.03)" strokeWidth="1" />
        <line x1="0" y1="150" x2="620" y2="150" stroke="rgba(255,170,0,0.03)" strokeWidth="1" />
        <line x1="0" y1="350" x2="620" y2="350" stroke="rgba(255,170,0,0.03)" strokeWidth="1" />
      </svg>
    </div>
  );
}

/* ─── Main component ─────────────────────────────────────────────────────── */

export default function ContractorDemoPage({ onNavigate }) {
  const pageRef = useRef(null);
  useSectionMotion(pageRef);

  /* useLanguage is available globally — keep the hook call even if unused on this page */
  const { currentLanguage } = useLanguage();

  const handleNav = (route) => {
    if (typeof onNavigate === 'function') onNavigate(route);
  };

  return (
    <div
      ref={pageRef}
      className="site-page page-demo-contractor"
      data-route="demo-contractor"
      style={{ paddingTop: 'var(--header-height)' }}
    >

      {/* ══════════════════════════════════════════════════════════════
          §1  HERO
      ══════════════════════════════════════════════════════════════ */}
      <section style={styles.hero}>
        <ParticleField count={200} color="#FFAA00" accentColor="#FFFFFF" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0, opacity: 0.35 }} />
        <HeroDecorativeSVG />

        <div style={styles.heroInner}>
          <div>
            {/* Kicker */}
            <p style={styles.heroKicker}>
              <HardHat size={13} strokeWidth={2} />
              Contractor Demo
            </p>

            {/* Headline */}
            <h1 style={styles.heroH1}>
              Your site, your record — from daily log to client PDF in one tap
            </h1>

            {/* Subtext */}
            <p style={styles.heroParagraph}>
              SiteBridge gives Pakistani site contractors a single place to log manpower,
              track progress, and dispatch signed PDF reports — all from a phone,
              even without a stable connection.
            </p>

            {/* CTAs */}
            <div style={styles.heroCtaRow}>
              <MagneticButton>
                <button
                  className="btn-amber"
                  onClick={() => handleNav('signup')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  Start Free Trial
                  <ArrowRight size={16} strokeWidth={2.2} />
                </button>
              </MagneticButton>
              <button
                className="btn-outline"
                onClick={() => {
                  document.getElementById('contractor-features')?.scrollIntoView({ behavior: 'smooth' });
                }}
                style={{
                  color: 'rgba(250,250,248,0.8)',
                  borderColor: 'rgba(250,250,248,0.25)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                See Features
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          §2  ARC DIVIDER — dark → warm canvas
      ══════════════════════════════════════════════════════════════ */}
      <ArcDown fill="#F5F3EE" from="#0D0C0B" />

      {/* ══════════════════════════════════════════════════════════════
          §3  DEMO DASHBOARD PREVIEW
      ══════════════════════════════════════════════════════════════ */}
      <section style={styles.dashSection}>
        <div style={styles.dashInner}>
          <span style={styles.sectionKicker}>What You'll See Every Day</span>
          <h2 style={styles.sectionH2}>Your project command centre</h2>

          {/* Stat cards row */}
          <div style={styles.statGrid}>
            {STAT_CARDS.map((card) => (
              <StatCard key={card.label} {...card} />
            ))}
          </div>

          {/* Today's Site Log table */}
          <div style={styles.tableWrap}>
            <div style={styles.tableTitle}>
              <Calendar size={15} color="var(--accent)" strokeWidth={2} />
              Today's Site Log — Gulberg Heights Block C
              <span
                style={{
                  marginLeft: 'auto',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.65rem',
                  color: 'rgba(10,10,10,0.35)',
                  letterSpacing: '0.08em',
                }}
              >
                08 Nov 2026 · Sealed 17:30
              </span>
            </div>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Trade</th>
                  <th style={styles.th}>Headcount</th>
                  <th style={styles.th}>Std Hours</th>
                  <th style={styles.th}>OT Hours</th>
                  <th style={styles.th}>Wage Total</th>
                </tr>
              </thead>
              <tbody>
                {SITE_LOG_ROWS.map((row, i) => (
                  <tr key={row.trade} style={i % 2 === 1 ? { background: '#F9F8F5' } : {}}>
                    <td style={styles.tdBold}>{row.trade}</td>
                    <td style={styles.td}>{row.headcount}</td>
                    <td style={styles.td}>{row.stdHours} hrs</td>
                    <td style={styles.td}>{row.otHours > 0 ? `${row.otHours} hrs` : '—'}</td>
                    <td style={styles.tdAmount}>{row.wageTotal}</td>
                  </tr>
                ))}
                {/* Totals row */}
                <tr style={{ background: 'rgba(255,170,0,0.05)' }}>
                  <td style={{ ...styles.tdBold, borderBottom: 'none' }}>Total</td>
                  <td style={{ ...styles.tdBold, borderBottom: 'none' }}>47</td>
                  <td style={{ ...styles.td, borderBottom: 'none' }}>8 hrs</td>
                  <td style={{ ...styles.td, borderBottom: 'none' }}>6 hrs OT</td>
                  <td style={{ ...styles.tdAmount, borderBottom: 'none', fontSize: '0.9rem' }}>
                    PKR 1,43,000
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Quick Actions */}
          <div style={styles.quickActionsWrap}>
            <span style={styles.quickActionsLabel}>Quick Actions</span>
            <button
              style={{ ...styles.qaBtn, ...styles.qaBtnPrimary }}
              onClick={() => handleNav('log')}
            >
              <Clipboard size={14} strokeWidth={2} />
              Log Today's Work
            </button>
            <button
              style={{ ...styles.qaBtn, ...styles.qaBtnSecondary }}
              onClick={() => handleNav('export')}
            >
              <Download size={14} strokeWidth={2} />
              Export PDF
            </button>
            <button
              style={{ ...styles.qaBtn, ...styles.qaBtnSecondary }}
              onClick={() => handleNav('post-job')}
            >
              <Users size={14} strokeWidth={2} />
              Post a Job
            </button>
            <button
              style={{ ...styles.qaBtn, ...styles.qaBtnSecondary }}
              onClick={() => handleNav('whatsapp')}
            >
              <Share2 size={14} strokeWidth={2} />
              WhatsApp Report
            </button>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          §4  ARC DIVIDER — warm → white
      ══════════════════════════════════════════════════════════════ */}
      <ArcUp fill="#FFFFFF" from="#F5F3EE" />

      {/* ══════════════════════════════════════════════════════════════
          §5  WORKFLOW STEPS
      ══════════════════════════════════════════════════════════════ */}
      <section style={styles.workflowSection}>
        <div style={styles.workflowInner}>
          <span style={styles.sectionKicker}>How It Works for Contractors</span>
          <h2 style={{ ...styles.sectionH2, maxWidth: '24ch' }}>
            Three steps from site to signed record
          </h2>

          <div style={styles.stepsGrid}>
            {WORKFLOW_STEPS.map((step) => (
              <StepCard key={step.num} {...step} />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          §6  WAVE DIVIDER — white → #141414
      ══════════════════════════════════════════════════════════════ */}
      <WaveDivider fill="#141414" from="#FFFFFF" />

      {/* ══════════════════════════════════════════════════════════════
          §7  FEATURE HIGHLIGHTS STRIP
      ══════════════════════════════════════════════════════════════ */}
      <section style={styles.featureSection} id="contractor-features">
        <div style={styles.featureInner}>
          <span
            style={{
              ...styles.sectionKicker,
              color: 'var(--accent)',
            }}
          >
            Built for Real Sites
          </span>
          <h2 style={styles.featureH2}>Everything a site contractor actually needs</h2>

          <div style={styles.featureGrid}>
            {FEATURES.map((feat) => (
              <FeatureCard key={feat.name} {...feat} />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          §8  DEEP ARC DIVIDER — #141414 → #0D0C0B
      ══════════════════════════════════════════════════════════════ */}
      <DeepArcDown fill="#0D0C0B" from="#141414" />

      {/* ══════════════════════════════════════════════════════════════
          §9  DARK CTA
      ══════════════════════════════════════════════════════════════ */}
      <section style={styles.ctaSection}>
        <div style={styles.ctaInner}>
          <span
            style={{
              ...styles.sectionKicker,
              color: 'var(--accent)',
            }}
          >
            Get Started
          </span>
          <h2 style={styles.ctaH2}>Start logging your first site today</h2>
          <p style={styles.ctaSubtext}>
            No IT setup, no training days. Register in under two minutes and your first
            daily log is ready to dispatch as a sealed PDF before end of shift.
          </p>

          <div style={styles.ctaRow}>
            <MagneticButton>
              <button
                className="btn-amber"
                onClick={() => handleNav('signup')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
              >
                Create Contractor Account
                <ArrowRight size={16} strokeWidth={2.2} />
              </button>
            </MagneticButton>
            <button
              className="btn-ghost"
              onClick={() => handleNav('pricing')}
              style={{
                color: 'rgba(250,250,248,0.65)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              View Pricing
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
