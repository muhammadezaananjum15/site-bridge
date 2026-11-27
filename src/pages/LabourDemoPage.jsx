import React, { useRef } from 'react';
import {
  MapPin, Calendar, Phone, CheckCircle2, Star, Shield,
  ArrowRight, Users, Briefcase, HardHat, Zap, Award
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';
import { ArcDown, ArcUp, WaveDivider, DeepArcDown } from '../components/SectionDividers';
import useSectionMotion from '../components/useSectionMotion';
import ParticleField from '../components/ParticleField';
import { useLanguage } from '../context/LanguageContext';

/* ─────────────────────────── mock data ─────────────────────────── */

const JOB_LISTINGS = [
  {
    id: 1,
    title: 'Experienced Mason — High-Rise Project',
    company: 'Farooq Builders & Co.',
    location: 'Lahore, DHA Phase 5',
    rate: 'PKR 1,750/day',
    duration: '3 months',
    needed: '12 masons needed',
    trade: 'Mason',
  },
  {
    id: 2,
    title: 'Site Carpenter — Formwork & Shuttering',
    company: 'Karachi Infrastructure Group',
    location: 'Karachi, Korangi Industrial',
    rate: 'PKR 1,900/day',
    duration: '5 months',
    needed: '8 carpenters needed',
    trade: 'Carpenter',
  },
  {
    id: 3,
    title: 'Steel Fixer — Foundation Works',
    company: 'Capital Structures Pvt. Ltd.',
    location: 'Islamabad, I-9 Industrial',
    rate: 'PKR 2,100/day',
    duration: '4 months',
    needed: '6 steel fixers needed',
    trade: 'Steel Fixer',
  },
  {
    id: 4,
    title: 'Plumber — Residential Complex',
    company: 'Rawalpindi Metro Developers',
    location: 'Rawalpindi, Bahria Town',
    rate: 'PKR 1,650/day',
    duration: '2 months',
    needed: '4 plumbers needed',
    trade: 'Plumber',
  },
  {
    id: 5,
    title: 'Electrician — Commercial Fit-Out',
    company: 'Punjab Construction Alliance',
    location: 'Faisalabad, D-Ground',
    rate: 'PKR 2,000/day',
    duration: '6 weeks',
    needed: '5 electricians needed',
    trade: 'Electrician',
  },
];

const PROFILE_FEATURES = [
  { text: 'Verified CNIC identity — trusted by contractors nationwide' },
  { text: 'Trade skills & specializations clearly listed' },
  { text: 'Published daily rate — set your own price' },
  { text: 'Work history from verified contractors' },
  { text: '1-tap application to open roles near you' },
  { text: 'Direct calls — no middleman, no commission' },
];

const HOW_STEPS = [
  {
    num: '01',
    title: 'Create Your Profile',
    desc: 'Add your trade, years of experience, daily rate, and CNIC for official verification. Takes under 5 minutes.',
    icon: HardHat,
  },
  {
    num: '02',
    title: 'Get Discovered',
    desc: 'Contractors search by trade, city, and availability. Your verified profile appears at the top of their results.',
    icon: Zap,
  },
  {
    num: '03',
    title: 'Get Hired Directly',
    desc: 'Contractors call or message you directly through SiteBridge. No fees, no middleman, no cuts from your pay.',
    icon: Award,
  },
];

/* ─────────────────────────── component ─────────────────────────── */

export default function LabourDemoPage({ onNavigate }) {
  const pageRef = useRef(null);
  useSectionMotion(pageRef);
  /* eslint-disable-next-line no-unused-vars */
  const { t } = useLanguage();

  const floatCss = `
    @keyframes workerFloat {
      0%, 100% { transform: translateY(0px); }
      50%       { transform: translateY(-12px); }
    }
    @media (prefers-reduced-motion: no-preference) {
      .worker-card-float {
        animation: workerFloat 4s ease-in-out infinite;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .worker-card-float {
        animation: none;
      }
    }
  `;

  return (
    <div
      ref={pageRef}
      className="site-page page-demo-labour"
      data-route="demo-labour"
      style={{ paddingTop: 'var(--header-height)' }}
    >
      {/* Inject keyframe styles */}
      <style>{floatCss}</style>

      {/* ═══════════════════════════════════════════════════════
          §1  HERO
      ═══════════════════════════════════════════════════════ */}
      <section
        style={{
          position: 'relative',
          background: '#0D0C0B',
          color: '#fff',
          padding: 'clamp(72px, 10vw, 120px) 0 clamp(80px, 10vw, 130px)',
          overflow: 'hidden',
        }}
      >
        {/* 3D WebGL Particle Field */}
        <ParticleField count={190} color="#FFAA00" accentColor="#FFFFFF" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0, opacity: 0.35 }} />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0,1fr)',
              gap: 48,
              alignItems: 'center',
            }}
          >
            {/* ── Hero text ── */}
            <div style={{ maxWidth: 680 }}>
              <span
                className="section-kicker font-mono"
                style={{
                  color: 'var(--accent)',
                  letterSpacing: '.1em',
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  display: 'inline-block',
                  marginBottom: 20,
                  border: '1px solid rgba(255,170,0,0.35)',
                  padding: '4px 12px',
                  borderRadius: 4,
                }}
              >
                Labourer Demo — Free Forever
              </span>

              <TextReveal
                as="h1"
                className="font-display"
                style={{
                  fontSize: 'clamp(38px, 6vw, 76px)',
                  fontWeight: 800,
                  letterSpacing: '-.045em',
                  lineHeight: 0.92,
                  marginBottom: 24,
                  color: '#fff',
                }}
              >
                Find construction work near you — no middleman, no fees.
              </TextReveal>

              <p
                style={{
                  color: '#c0bdb6',
                  fontSize: 'clamp(16px, 1.8vw, 20px)',
                  lineHeight: 1.65,
                  maxWidth: 580,
                  marginBottom: 36,
                }}
              >
                Build a free verified worker profile on SiteBridge. Contractors across
                Pakistan search our platform by trade and city — your profile puts you
                in front of them directly. No agents, no cuts, no waiting.
              </p>

              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <MagneticButton>
                  <button
                    className="btn-amber"
                    style={{
                      padding: '14px 32px',
                      fontSize: 16,
                      fontWeight: 700,
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      cursor: 'pointer',
                      border: 'none',
                    }}
                    onClick={() => onNavigate && onNavigate('signup')}
                  >
                    Create Free Worker Profile
                    <ArrowRight size={18} />
                  </button>
                </MagneticButton>

                <button
                  className="btn-ghost"
                  style={{
                    padding: '14px 28px',
                    fontSize: 16,
                    fontWeight: 600,
                    borderRadius: 8,
                    color: '#c0bdb6',
                    border: '1px solid rgba(255,255,255,0.15)',
                    background: 'transparent',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    document
                      .querySelector('[data-section="jobs"]')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  See Live Jobs ↓
                </button>
              </div>
            </div>

            {/* ── Floating Worker Card ── */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-start',
              }}
            >
              <div
                className="worker-card-float"
                style={{
                  background: 'linear-gradient(145deg, #1a1917 0%, #242220 100%)',
                  border: '1px solid rgba(255,170,0,0.25)',
                  borderRadius: 20,
                  padding: '28px 28px 24px',
                  width: 'min(340px, 90vw)',
                  boxShadow:
                    '0 24px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)',
                  flexShrink: 0,
                }}
              >
                {/* Card header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    marginBottom: 20,
                  }}
                >
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #FFAA00 0%, #FF8800 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: 20,
                      color: '#0D0C0B',
                      flexShrink: 0,
                      fontFamily: 'var(--font-display)',
                    }}
                  >
                    MK
                  </div>
                  <div>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: 17,
                        color: '#fff',
                        fontFamily: 'var(--font-display)',
                        lineHeight: 1.2,
                      }}
                    >
                      Muhammad Kamran
                    </div>
                    <div style={{ color: '#FFAA00', fontSize: 13, fontWeight: 600, marginTop: 2 }}>
                      Skilled Mason
                    </div>
                  </div>
                </div>

                {/* Stats row */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 10,
                    marginBottom: 18,
                  }}
                >
                  {[
                    { label: 'Experience', value: '8 years' },
                    { label: 'Daily Rate', value: 'PKR 1,800' },
                    { label: 'City', value: 'Lahore' },
                    { label: 'Jobs Done', value: '23 jobs' },
                  ].map(({ label, value }) => (
                    <div
                      key={label}
                      style={{
                        background: 'rgba(255,255,255,0.05)',
                        borderRadius: 10,
                        padding: '10px 12px',
                      }}
                    >
                      <div style={{ color: '#7a7872', fontSize: 11, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase' }}>
                        {label}
                      </div>
                      <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginTop: 2 }}>
                        {value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Verified badge */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 14px',
                    background: 'rgba(255,170,0,0.12)',
                    border: '1px solid rgba(255,170,0,0.3)',
                    borderRadius: 8,
                    marginBottom: 14,
                  }}
                >
                  <Shield size={15} color="#FFAA00" strokeWidth={2.5} />
                  <span style={{ color: '#FFAA00', fontWeight: 700, fontSize: 12, letterSpacing: '.08em', textTransform: 'uppercase' }}>
                    CNIC Verified
                  </span>
                </div>

                {/* Available dot */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: '50%',
                      background: '#22c55e',
                      display: 'inline-block',
                      boxShadow: '0 0 0 3px rgba(34,197,94,0.25)',
                    }}
                  />
                  <span style={{ color: '#22c55e', fontSize: 13, fontWeight: 600 }}>
                    Available for hire
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          §2  DIVIDER: dark → warm
      ═══════════════════════════════════════════════════════ */}
      <ArcDown fill="#F5F3EE" from="#0D0C0B" />

      {/* ═══════════════════════════════════════════════════════
          §3  LIVE JOB BOARD
      ═══════════════════════════════════════════════════════ */}
      <section
        data-section="jobs"
        style={{
          background: '#F5F3EE',
          padding: 'clamp(64px, 8vw, 100px) 0',
        }}
      >
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 'clamp(40px, 5vw, 60px)' }}>
            <span
              className="section-kicker font-mono"
              style={{
                color: 'var(--accent)',
                letterSpacing: '.12em',
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'uppercase',
                display: 'inline-block',
                marginBottom: 14,
              }}
            >
              Jobs Available Right Now
            </span>
            <h2
              className="font-display"
              style={{
                fontSize: 'clamp(32px, 4.5vw, 56px)',
                fontWeight: 800,
                letterSpacing: '-.04em',
                lineHeight: 1.05,
                color: 'var(--ink)',
                margin: 0,
              }}
            >
              Tap a job. Get hired.
            </h2>
            <p style={{ color: '#5a5a52', marginTop: 16, fontSize: 17, lineHeight: 1.6 }}>
              Real roles posted by verified contractors. Apply directly — no agency
              in the middle.
            </p>
          </div>

          {/* Job grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
              gap: 20,
            }}
          >
            {JOB_LISTINGS.map((job) => (
              <article
                key={job.id}
                style={{
                  background: '#fff',
                  border: '1px solid rgba(0,0,0,0.07)',
                  borderRadius: 16,
                  padding: '24px 24px 20px',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                  transition: 'box-shadow .2s ease, transform .2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.12)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.05)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                {/* Title + trade badge */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                  <div>
                    <h3
                      className="font-display"
                      style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: '#0A0A0A',
                        lineHeight: 1.3,
                        margin: 0,
                      }}
                    >
                      {job.title}
                    </h3>
                    <p style={{ color: '#6b6b62', fontSize: 13, marginTop: 4, fontWeight: 500 }}>
                      {job.company}
                    </p>
                  </div>
                  <span
                    style={{
                      flexShrink: 0,
                      background: 'rgba(255,170,0,0.1)',
                      color: '#c47700',
                      border: '1px solid rgba(255,170,0,0.3)',
                      borderRadius: 6,
                      padding: '3px 10px',
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: '.06em',
                      textTransform: 'uppercase',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {job.trade}
                  </span>
                </div>

                {/* Meta chips */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      color: '#5a5a52',
                      fontSize: 13,
                    }}
                  >
                    <MapPin size={13} color="#FFAA00" strokeWidth={2.2} />
                    {job.location}
                  </span>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      color: '#5a5a52',
                      fontSize: 13,
                    }}
                  >
                    <Calendar size={13} color="#FFAA00" strokeWidth={2.2} />
                    {job.duration}
                  </span>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      color: '#5a5a52',
                      fontSize: 13,
                    }}
                  >
                    <Users size={13} color="#FFAA00" strokeWidth={2.2} />
                    {job.needed}
                  </span>
                </div>

                {/* Rate badge */}
                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      background: 'var(--accent)',
                      color: '#0A0A0A',
                      fontWeight: 800,
                      fontSize: 14,
                      borderRadius: 20,
                      padding: '5px 16px',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {job.rate}
                  </span>
                </div>

                {/* CTA row */}
                <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                  <button
                    className="btn-amber"
                    style={{
                      flex: 1,
                      padding: '10px 0',
                      fontSize: 13,
                      fontWeight: 700,
                      borderRadius: 8,
                      border: 'none',
                      cursor: 'pointer',
                    }}
                    onClick={() => onNavigate && onNavigate('signup')}
                  >
                    Apply Now
                  </button>
                  <button
                    className="btn-ghost"
                    style={{
                      flex: 1,
                      padding: '10px 0',
                      fontSize: 13,
                      fontWeight: 600,
                      borderRadius: 8,
                      border: '1.5px solid rgba(0,0,0,0.15)',
                      background: 'transparent',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      color: '#3a3a32',
                    }}
                    onClick={() => onNavigate && onNavigate('signup')}
                  >
                    <Phone size={13} strokeWidth={2.2} />
                    Call Contractor
                  </button>
                </div>
              </article>
            ))}
          </div>

          <p
            style={{
              textAlign: 'center',
              marginTop: 36,
              color: '#7a7a72',
              fontSize: 14,
            }}
          >
            Showing 5 of <strong style={{ color: '#0A0A0A' }}>847 open roles</strong> across
            Pakistan — updated hourly.
          </p>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          §4  DIVIDER: warm → white
      ═══════════════════════════════════════════════════════ */}
      <ArcUp fill="#ffffff" from="#F5F3EE" />

      {/* ═══════════════════════════════════════════════════════
          §5  WORKER PROFILE DEMO
      ═══════════════════════════════════════════════════════ */}
      <section
        style={{
          background: '#ffffff',
          padding: 'clamp(64px, 8vw, 100px) 0',
        }}
      >
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 'clamp(44px, 5vw, 64px)' }}>
            <span
              className="section-kicker font-mono"
              style={{
                color: 'var(--accent)',
                letterSpacing: '.12em',
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'uppercase',
                display: 'inline-block',
                marginBottom: 14,
              }}
            >
              Your Professional Profile
            </span>
            <h2
              className="font-display"
              style={{
                fontSize: 'clamp(30px, 4vw, 52px)',
                fontWeight: 800,
                letterSpacing: '-.04em',
                lineHeight: 1.1,
                color: 'var(--ink)',
                margin: 0,
              }}
            >
              One profile. Every contractor can find you.
            </h2>
          </div>

          {/* Two-column split */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))',
              gap: 'clamp(32px, 5vw, 72px)',
              alignItems: 'center',
            }}
          >
            {/* Left — feature list */}
            <div>
              <p style={{ color: '#5a5a52', fontSize: 17, lineHeight: 1.65, marginBottom: 32 }}>
                Your SiteBridge profile is your construction CV — always visible,
                always searchable, completely free. Here's everything it shows
                contractors at a glance:
              </p>

              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {PROFILE_FEATURES.map(({ text }) => (
                  <li
                    key={text}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                    }}
                  >
                    <CheckCircle2
                      size={20}
                      color="#FFAA00"
                      strokeWidth={2.2}
                      style={{ flexShrink: 0, marginTop: 2 }}
                    />
                    <span style={{ color: '#1a1a16', fontSize: 15, lineHeight: 1.55, fontWeight: 500 }}>
                      {text}
                    </span>
                  </li>
                ))}
              </ul>

              <div style={{ marginTop: 40 }}>
                <MagneticButton>
                  <button
                    className="btn-amber"
                    style={{
                      padding: '14px 30px',
                      fontSize: 15,
                      fontWeight: 700,
                      borderRadius: 8,
                      border: 'none',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                    onClick={() => onNavigate && onNavigate('signup')}
                  >
                    Build My Free Profile
                    <ArrowRight size={16} />
                  </button>
                </MagneticButton>
              </div>
            </div>

            {/* Right — mock profile card */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  background: 'linear-gradient(145deg, #fafaf8 0%, #f0ede8 100%)',
                  border: '1.5px solid rgba(0,0,0,0.09)',
                  borderRadius: 20,
                  padding: '32px 28px 28px',
                  width: 'min(380px, 95vw)',
                  boxShadow: '0 12px 40px rgba(0,0,0,0.1), 0 2px 8px rgba(0,0,0,0.04)',
                }}
              >
                {/* Profile header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 22 }}>
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #FFAA00 0%, #e08800 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: 22,
                      color: '#0D0C0B',
                      fontFamily: 'var(--font-display)',
                      flexShrink: 0,
                    }}
                  >
                    SK
                  </div>
                  <div>
                    <div
                      style={{
                        fontWeight: 800,
                        fontSize: 18,
                        color: '#0A0A0A',
                        fontFamily: 'var(--font-display)',
                        lineHeight: 1.2,
                      }}
                    >
                      Shahid Khan
                    </div>
                    <div style={{ color: '#5a5a52', fontSize: 13, marginTop: 3, fontWeight: 500 }}>
                      Master Carpenter · Rawalpindi
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: '#22c55e',
                          display: 'inline-block',
                          boxShadow: '0 0 0 2px rgba(34,197,94,0.3)',
                        }}
                      />
                      <span style={{ color: '#22c55e', fontSize: 11, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase' }}>
                        Available for Hire
                      </span>
                    </div>
                  </div>
                </div>

                {/* Badges row */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      background: 'rgba(255,170,0,0.12)',
                      color: '#c47700',
                      border: '1px solid rgba(255,170,0,0.3)',
                      borderRadius: 6,
                      padding: '4px 10px',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    <Shield size={12} strokeWidth={2.5} />
                    CNIC Verified
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      background: 'rgba(0,0,0,0.05)',
                      color: '#3a3a32',
                      borderRadius: 6,
                      padding: '4px 10px',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    <Briefcase size={12} strokeWidth={2.5} />
                    11 yrs exp.
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      background: 'rgba(0,0,0,0.05)',
                      color: '#3a3a32',
                      borderRadius: 6,
                      padding: '4px 10px',
                      fontSize: 12,
                      fontWeight: 700,
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    PKR 2,200/day
                  </span>
                </div>

                {/* Skill tags */}
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#9a9a92', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 10 }}>
                    Trade Skills
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                    {['Formwork', 'Shuttering', 'Roof Truss', 'Staircase', 'Doors & Windows', 'Finishing'].map((skill) => (
                      <span
                        key={skill}
                        style={{
                          background: '#fff',
                          border: '1px solid rgba(0,0,0,0.12)',
                          borderRadius: 20,
                          padding: '4px 12px',
                          fontSize: 12,
                          fontWeight: 600,
                          color: '#3a3a32',
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Stats row */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: 8,
                    paddingTop: 18,
                    borderTop: '1px solid rgba(0,0,0,0.08)',
                  }}
                >
                  {[
                    { label: 'Jobs Done', value: '12' },
                    { label: 'Rating', value: '4.8 ★' },
                    { label: 'Member', value: '2024' },
                  ].map(({ label, value }) => (
                    <div key={label} style={{ textAlign: 'center' }}>
                      <div
                        className="font-display"
                        style={{ fontWeight: 800, fontSize: 18, color: '#0A0A0A' }}
                      >
                        {value}
                      </div>
                      <div style={{ fontSize: 10, color: '#8a8a82', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', marginTop: 2 }}>
                        {label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          §6  DIVIDER: white → dark
      ═══════════════════════════════════════════════════════ */}
      <WaveDivider fill="#141414" from="#ffffff" />

      {/* ═══════════════════════════════════════════════════════
          §7  HOW IT WORKS
      ═══════════════════════════════════════════════════════ */}
      <section
        style={{
          background: '#141414',
          padding: 'clamp(72px, 9vw, 110px) 0',
          color: '#fff',
        }}
      >
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 'clamp(48px, 6vw, 72px)' }}>
            <span
              className="section-kicker font-mono"
              style={{
                color: 'var(--accent)',
                letterSpacing: '.12em',
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'uppercase',
                display: 'inline-block',
                marginBottom: 14,
              }}
            >
              How to Get Hired
            </span>
            <h2
              className="font-display"
              style={{
                fontSize: 'clamp(30px, 4.5vw, 54px)',
                fontWeight: 800,
                letterSpacing: '-.04em',
                lineHeight: 1.1,
                color: '#fff',
                margin: 0,
              }}
            >
              Three steps to your next job.
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: 24,
            }}
          >
            {HOW_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.num}
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 18,
                    padding: '36px 28px 32px',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {/* Large step number watermark */}
                  <span
                    className="font-display"
                    style={{
                      position: 'absolute',
                      top: -8,
                      right: 18,
                      fontSize: 96,
                      fontWeight: 900,
                      color: 'rgba(255,255,255,0.04)',
                      lineHeight: 1,
                      userSelect: 'none',
                      pointerEvents: 'none',
                    }}
                  >
                    {step.num}
                  </span>

                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: 'rgba(255,170,0,0.15)',
                      border: '1px solid rgba(255,170,0,0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 24,
                    }}
                  >
                    <Icon size={22} color="#FFAA00" strokeWidth={2} />
                  </div>

                  <div
                    className="font-mono"
                    style={{
                      color: 'var(--accent)',
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: '.1em',
                      marginBottom: 10,
                      textTransform: 'uppercase',
                    }}
                  >
                    Step {step.num}
                  </div>

                  <h3
                    className="font-display"
                    style={{
                      color: '#fff',
                      fontSize: 20,
                      fontWeight: 800,
                      margin: '0 0 12px',
                      lineHeight: 1.25,
                      letterSpacing: '-.02em',
                    }}
                  >
                    {step.title}
                  </h3>

                  <p style={{ color: '#8a8880', fontSize: 15, lineHeight: 1.65, margin: 0 }}>
                    {step.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          §8  DIVIDER: #141414 → #0D0C0B
      ═══════════════════════════════════════════════════════ */}
      <DeepArcDown fill="#0D0C0B" from="#141414" />

      {/* ═══════════════════════════════════════════════════════
          §9  FREE CTA DARK
      ═══════════════════════════════════════════════════════ */}
      <section
        style={{
          background: '#0D0C0B',
          padding: 'clamp(80px, 10vw, 130px) 0',
          color: '#fff',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          {/* Free badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(255,170,0,0.1)',
              border: '1px solid rgba(255,170,0,0.3)',
              borderRadius: 100,
              padding: '7px 20px',
              marginBottom: 28,
            }}
          >
            <Star size={14} color="#FFAA00" fill="#FFAA00" />
            <span
              className="font-mono"
              style={{ color: '#FFAA00', fontWeight: 700, fontSize: 12, letterSpacing: '.1em', textTransform: 'uppercase' }}
            >
              100% Free for Workers
            </span>
          </div>

          <h2
            className="font-display"
            style={{
              fontSize: 'clamp(32px, 5vw, 66px)',
              fontWeight: 900,
              letterSpacing: '-.05em',
              lineHeight: 1.0,
              color: '#fff',
              maxWidth: 760,
              margin: '0 auto 22px',
            }}
          >
            100% free for every construction worker in Pakistan.
          </h2>

          <p
            style={{
              color: '#8a8880',
              fontSize: 'clamp(15px, 1.6vw, 18px)',
              lineHeight: 1.7,
              maxWidth: 540,
              margin: '0 auto 44px',
            }}
          >
            SiteBridge is free for labourers — forever. No subscription, no commission
            on your wages, no hidden fees. We charge contractors, not workers.
          </p>

          <div
            style={{
              display: 'flex',
              gap: 16,
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            <MagneticButton>
              <button
                className="btn-amber"
                style={{
                  padding: '16px 40px',
                  fontSize: 16,
                  fontWeight: 800,
                  borderRadius: 10,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
                onClick={() => onNavigate && onNavigate('signup')}
              >
                Build My Free Profile
                <ArrowRight size={18} />
              </button>
            </MagneticButton>

            <button
              className="btn-ghost"
              style={{
                padding: '16px 36px',
                fontSize: 16,
                fontWeight: 600,
                borderRadius: 10,
                border: '1.5px solid rgba(255,255,255,0.15)',
                background: 'transparent',
                color: '#c0bdb6',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
              }}
              onClick={() => onNavigate && onNavigate('features')}
            >
              See All Features
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Trust micro-row */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 24,
              marginTop: 52,
              paddingTop: 36,
              borderTop: '1px solid rgba(255,255,255,0.07)',
            }}
          >
            {[
              { icon: Shield, label: 'CNIC Verified Profiles' },
              { icon: Users, label: '14,000+ Workers Registered' },
              { icon: HardHat, label: '23 Trades Supported' },
              { icon: Briefcase, label: '847 Active Job Listings' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  color: '#6a6a62',
                  fontSize: 13,
                  fontWeight: 600,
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
