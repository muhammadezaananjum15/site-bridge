import React, { useState, useEffect, useRef } from 'react';
import {
  Building2,
  FileText,
  Share2,
  Briefcase,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Users,
  Clock,
  Award,
  HardHat,
  Check,
  Layers,
  FileCheck,
  AlertTriangle,
  Scale,
  MapPin,
  TrendingUp,
  Cpu,
  Lock,
  ChevronDown
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';
import BuildingPhases from '../components/BuildingPhases';
import { useLanguage } from '../context/LanguageContext';

/* ─── Animated Counter ─── */
function useCounter(target, duration = 1600) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        let start = null;
        const tick = (ts) => {
          if (!start) start = ts;
          const p = Math.min((ts - start) / duration, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          setVal(Math.floor(ease * target));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.3 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target, duration]);
  return [val, ref];
}

export default function AboutPage({ onNavigate }) {
  const { t, isRTL } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [activePrinciple, setActivePrinciple] = useState(0);

  const [sitesCount, statsRef] = useCounter(14800);
  const [workersCount] = useCounter(68000);
  const [pdfsCount] = useCounter(1400000);

  /* Deep Problem vs Solution Comparison Data */
  const problemSolutions = [
    {
      num: '01',
      category: 'SITE DOCUMENTATION & AUDIT TRAILS',
      problemTitle: 'Paper Registers Get Lost, Water-Damaged, or Disputed',
      problemContext: 'A site notebook, a photo gallery, and a WhatsApp chat are difficult to review together. Important details can be missed when a contractor needs to prepare a monthly record or answer a client update.',
      solutionTitle: 'One clear daily record that becomes a useful history',
      solutionContext: 'SiteBridge gives supervisors a structured place for manpower, materials, progress, weather, and voice-derived notes. Daily entries stay connected so the contractor can review the month or year without rebuilding the story from files.',
      metrics: ['Daily entries in one place', 'Clear monthly rollups', 'Searchable project history']
    },
    {
      num: '02',
      category: 'CLIENT COMMUNICATION & MILESTONE TRANSPARENCY',
      problemTitle: 'Information Vacuum Breeds Mistrust and Payment Delays',
      problemContext: 'Project clients and overseas property investors receive unverified site updates through chaotic WhatsApp photo dumps, informal voice notes, and verbal phone calls. Because there is no standardized report format, clients cannot verify whether 15 masons or 4 were actually on site, whether concrete pours were signed off, or if material deliveries matched billed invoices. This lack of proof triggers payment freezes.',
      solutionTitle: 'A reviewed PDF and WhatsApp-ready update from the same log',
      solutionContext: 'Turn an approved site update into a clear PDF, add the project context, and prepare it for the client’s WhatsApp. The contractor decides what to share and keeps the source update alongside the report.',
      metrics: ['PDF from the source log', 'WhatsApp-ready sharing', 'Client updates with context']
    },
    {
      num: '03',
      category: 'LABOUR RECRUITMENT & WAGE INTEGRITY',
      problemTitle: 'Slow, Opaque Hiring Dominated by Exploitative Middlemen',
      problemContext: 'Contractors can lose time asking around for the right trade, while skilled workers may not hear about a nearby role until it is already filled.',
      solutionTitle: 'Direct job posts and worker profiles built for construction',
      solutionContext: 'A contractor can post the trade, location, headcount, pay, and duration. Workers can show their skills, availability, and work preferences, then apply directly through a simple profile.',
      metrics: ['Job posts by trade and city', 'Clear daily wage details', 'Direct applications']
    }
  ];

  /* The 3 Core Platform Pillars (Exhaustive Technical Breakdown) */
  const platformPillars = [
    {
      num: '01',
      title: 'Digital Site Logging & Engineering Diary',
      tagline: 'The daily operational record for site supervisors and resident engineers.',
      description: 'Built specifically for one-handed input on rugged job sites under bright sunlight and poor mobile connectivity. Replaces physical site diaries with structured, tamper-proof logs.',
      subModules: [
        {
          name: 'Trade-Wise Manpower Attendance',
          detail: 'Categorize headcounts across masons, formwork carpenters, steel fixers, plumbers, electricians, plant operators, and helpers with regular shift and overtime tracking.'
        },
        {
          name: 'Material Inward & Consumption Dockets',
          detail: 'Log incoming cement bags, rebar tonnage by grade, aggregate deliveries, and batching plant transit mixer slips with supplier invoice references.'
        },
        {
          name: 'Machinery & Equipment Utilization',
          detail: 'Track operating hours, idle time, and diesel consumption for excavators, mobile cranes, concrete batching plants, generators, and bar benders.'
        },
        {
          name: 'Environmental, Weather & Delay Logs',
          detail: 'Record temperature extremes, rainfall interruptions, grid power failures, and local authority stoppages with contractual delay justification.'
        },
        {
          name: 'Site Safety Briefing Attestation',
          detail: 'Document daily morning toolbox talks (TTB), PPE compliance checks, and near-miss hazard logs before hazardous works commence.'
        }
      ]
    },
    {
      num: '02',
      title: 'Automated Stamped PDF Engine & WhatsApp Dispatch',
      tagline: '1-click executive reporting delivered directly into client communication streams.',
      description: 'Generates high-resolution, branded PDF documents carrying cryptographic verification hashes, eliminating manual word processor formatting and email delays.',
      subModules: [
        {
          name: 'Enterprise Contractor Branding',
          detail: 'Renders contractor corporate logo, PEC registration number, project title, and site coordinates automatically onto standardized headers.'
        },
        {
          name: 'Digital Verification Stamp & Supervisor Seal',
          detail: 'Embeds an official digital seal carrying the authenticated supervisor credentials and export timestamp to prevent document tampering.'
        },
        {
          name: 'Direct WhatsApp Business Gateway',
          detail: 'Dispatches PDF reports and formatted text executive summaries directly into project WhatsApp groups in under three seconds.'
        },
        {
          name: 'Multi-Tier Rollups (Daily, Monthly, Yearly)',
          detail: 'Instantly aggregate hundreds of daily logs into monthly client billing rollups and yearly audited contract completion books.'
        },
        {
          name: 'Transmission & Read Receipt Audit Trail',
          detail: 'Maintains an immutable record of when reports were generated, dispatched, and delivered to resolve communication vacuum disputes.'
        }
      ]
    },
    {
      num: '03',
      title: 'Verified Labour Marketplace & CNIC Trade Registry',
      tagline: 'A transparent labour exchange eliminating predatory commission middlemen.',
      description: 'A national database of verified construction tradespeople connecting licensed contractors with skilled labor based on location, wage, and certified trade competence.',
      subModules: [
        {
          name: 'NADRA CNIC Identity Verification',
          detail: 'Workers submit national identity credentials to establish verified trade profiles, reducing site security risks and ghost worker fraud.'
        },
        {
          name: 'Trade Specialization & Experience Records',
          detail: 'Profiles detail specific trade skills (e.g. bricklaying, porcelain tiling, high-voltage wiring, hydraulic shuttering) and years of site experience.'
        },
        {
          name: '30-Second Contractor Vacancy Broadcast',
          detail: 'Contractors post hiring requirements with trade count, location, wage, and project duration, immediately notifying qualified nearby tradesmen.'
        },
        {
          name: 'Transparent Daily Wage Benchmarks',
          detail: 'Published daily wage rates provide pricing transparency across regional markets without arbitrary broker markups.'
        },
        {
          name: 'Direct Calling & Zero Middleman Deductions',
          detail: 'Contractors call applicants directly. Workers receive 100% of their earned wages with zero commission deducted by SiteBridge.'
        }
      ]
    }
  ];

  /* Structural Industry Metrics */
  const industryStats = [
    { value: '3', label: 'CONNECTED WORKFLOWS', desc: 'Log, share, and hire without switching systems' },
    { value: 'Daily → Yearly', label: 'ONE PROJECT HISTORY', desc: 'Build a clear record from everyday updates' },
    { value: 'Voice → PDF', label: 'FIELD-FIRST REPORTING', desc: 'Move from a spoken update to a client-ready record' },
    { value: '15', label: 'LANGUAGE OPTIONS', desc: 'More accessible for diverse site teams' }
  ];

  /* Operating Principles */
  const principles = [
    {
      num: '01',
      title: 'Field-First Simplicity',
      desc: 'Built specifically for site engineers, supervisors, and trade workers operating one-handed on dusty, noisy job sites with intermittent connectivity. Every interface prioritizes high-contrast typography, large touch targets, and offline caching.'
    },
    {
      num: '02',
      title: 'Total Contractual Transparency',
      desc: 'By pairing structured digital daily logs with instant stamped PDF generation and direct WhatsApp delivery, SiteBridge removes the information vacuum that causes 85% of contractor-client billing and milestone disputes.'
    },
    {
      num: '03',
      title: 'Dignity & Fair Wages for Skilled Labour',
      desc: 'Tradespeople are the backbone of the physical economy. SiteBridge provides every worker with an auditable, verified work history, transparent daily wage rates, and direct contractor contact—eliminating exploitative roadside brokers.'
    },
    {
      num: '04',
      title: 'Institutional Auditability & Compliance',
      desc: 'Every log, PDF export, and hiring transaction carries a supervisor attestation and cryptographic cloud seal, creating an unbreakable chain of custody for engineering council compliance, tax filings, and legal arbitration.'
    }
  ];

  /* Milestones */
  const milestones = [
    {
      year: '2023',
      quarter: 'Q2',
      tag: 'FIELD PROTOTYPE',
      title: 'Initial Digital Site Diary Deployment',
      detail: 'Launched the first cloud-synced digital logbook across 40 residential construction sites in Islamabad and Rawalpindi. Replaced paper muster registers and achieved 100% daily logging compliance among site supervisors.'
    },
    {
      year: '2024',
      quarter: 'Q1',
      tag: 'AUTOMATION ENGINE',
      title: '1-Click Stamped PDF & WhatsApp Gateway',
      detail: 'Engineered our proprietary sub-second PDF rendering engine and integrated WhatsApp messaging gateway. Enabled contractors to compile and dispatch executive reports to client groups in under 30 seconds.'
    },
    {
      year: '2025',
      quarter: 'Q3',
      tag: 'LABOUR REGISTRY',
      title: 'National Labour Marketplace Launch',
      detail: 'Introduced CNIC-verified trade worker profiles and instant vacancy broadcasting. Connected over 35,000 skilled tradespeople directly with commercial contractors across Lahore, Karachi, and Islamabad.'
    },
    {
      year: '2026',
      quarter: 'Q1',
      tag: 'NATIONAL SCALE',
      title: 'Enterprise Governance & Multi-Project Analytics',
      detail: 'SiteBridge scaled to 14,800+ active construction sites, processing over 1.4 million PDF progress reports with centralized corporate admin portals, wage dispute resolution workflows, and multi-lingual global support.'
    }
  ];

  /* Leadership Team */
  const team = [
    {
      initials: 'BF',
      name: 'Engr. Bilal Farooq, PE',
      role: 'Co-Founder & Chief Executive Officer',
      credentials: 'B.Sc. Civil Engineering (UET), PMP, PEC Registered',
      bio: 'Former infrastructure project director with 16 years leading high-rise residential complexes, highway interchanges, and commercial civil developments across South Asia and the Middle East.'
    },
    {
      initials: 'SA',
      name: 'Dr. Sameer Al-Hassan',
      role: 'Co-Founder & Head of Product Architecture',
      credentials: 'Ph.D. Construction Informatics (Univ. of Birmingham)',
      bio: 'Specialist in job site automation, offline-first mobile sync architectures, and field workforce productivity systems. Former technical consultant on major urban transit projects.'
    },
    {
      initials: 'ZQ',
      name: 'Zainab Qureshi',
      role: 'Head of Labour Relations & Compliance',
      credentials: 'LL.M. Employment Law, Certified Labour Arbiter',
      bio: 'Advocate for trade worker certification, fair wage standards, and occupational safety compliance across provincial and national building control authorities.'
    },
    {
      initials: 'MV',
      name: 'Marcus Vance',
      role: 'Lead Systems Architect & Cloud Infrastructure',
      credentials: 'M.Sc. Computer Engineering, Distributed Systems',
      bio: 'Specialist in sub-second document compilation pipelines, cryptographic verification stamps, and secure messaging integrations operating at multi-million transaction scale.'
    }
  ];

  return (
    <div className="site-page page-about" style={{ paddingTop: 'var(--header-height)', background: 'var(--bg-primary)' }}>

      {/* ════════════════════════════════════════════════════════════
          1. HERO — The Operating System for Construction
      ════════════════════════════════════════════════════════════ */}
      <section style={{
        padding: 'clamp(80px, 10vw, 130px) 0 clamp(56px, 7vw, 90px)',
        background: '#0D0D0D',
        borderBottom: '1px solid #1F1F1F',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-primary)', fontWeight: 800, letterSpacing: '0.14em' }}>
              // INSTITUTIONAL PLATFORM BRIEFING
            </span>
          </div>

          <TextReveal
            as="h1"
            className="font-display"
            style={{
              fontSize: 'clamp(36px, 5.4vw, 72px)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.06,
              color: '#FFFFFF',
              maxWidth: '920px',
              marginBottom: '26px',
              textAlign: isRTL ? 'right' : 'left'
            }}
          >
            {t('about_hero_title', 'The operating system for Pakistan\'s construction workforce')}
          </TextReveal>

          <p style={{
            fontSize: 'clamp(16px, 1.8vw, 21px)',
            color: '#A1A1AA',
            lineHeight: 1.75,
            maxWidth: '780px',
            marginBottom: '48px',
            textAlign: isRTL ? 'right' : 'left'
          }}>
            SiteBridge is the digital infrastructure platform bringing three historically fractured operations under one unified standard: structured mobile site logging, instant stamped PDF progress reports with WhatsApp delivery, and a national CNIC-verified labour marketplace connecting contractors with skilled tradespeople.
          </p>

          <div style={{
            display: 'flex', gap: '16px', flexWrap: 'wrap',
            justifyContent: isRTL ? 'flex-end' : 'flex-start'
          }}>
            <MagneticButton
              onClick={() => onNavigate('signup')}
              style={{
                padding: '16px 32px',
                background: 'var(--amber-primary)',
                color: '#000000', border: 'none',
                borderRadius: 'var(--radius-sm)', fontWeight: 700,
                fontSize: '15px', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: '8px'
              }}
            >
              <span>Start Free Contractor Trial</span>
              <ArrowRight size={16} />
            </MagneticButton>

            <button
              onClick={() => {
                const el = document.getElementById('platform-pillars');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              style={{
                padding: '16px 28px',
                background: 'transparent',
                color: '#FFFFFF',
                border: '1px solid #333333',
                borderRadius: 'var(--radius-sm)',
                fontWeight: 600,
                fontSize: '15px',
                cursor: 'pointer'
              }}
            >
              Explore 3 Core Pillars
            </button>
          </div>
        </div>
      </section>

      <section style={{ background: '#141414', padding: '0 0 18px' }}><div className="container"><BuildingPhases dark label="CAPTURE THE DAY / BUILD THE RECORD / SHARE THE PROGRESS" /></div></section>

      {/* ════════════════════════════════════════════════════════════
          2. INDUSTRY SCALE & BENCHMARKS
      ════════════════════════════════════════════════════════════ */}
      <section ref={statsRef} style={{
        background: '#141414',
        borderBottom: '1px solid #242424'
      }}>
        <div className="container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0'
          }}>
            {industryStats.map((s, i) => (
              <div key={i} style={{
                padding: '40px 32px',
                borderRight: i < industryStats.length - 1 ? '1px solid #242424' : 'none',
                textAlign: isRTL ? 'right' : 'left'
              }}>
                <div className="font-display" style={{
                  fontSize: 'clamp(30px, 3.4vw, 44px)',
                  fontWeight: 900,
                  color: 'var(--amber-primary)',
                  lineHeight: 1
                }}>
                  {s.value}
                </div>
                <div className="font-mono" style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  marginTop: '12px',
                  letterSpacing: '0.08em'
                }}>
                  {s.label}
                </div>
                <div style={{
                  fontSize: '13px',
                  color: '#71717A',
                  marginTop: '4px'
                }}>
                  {s.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          3. THE 3 CORE PILLARS — Exhaustive Breakdown
      ════════════════════════════════════════════════════════════ */}
      <section id="platform-pillars" style={{ padding: '104px 0', background: '#FFFFFF', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '72px', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 800, letterSpacing: '0.14em' }}>
              // ARCHITECTURAL FOUNDATION
            </span>
            <h2 className="font-display" style={{
              fontSize: 'clamp(30px, 4vw, 50px)',
              fontWeight: 800,
              letterSpacing: '-0.025em',
              lineHeight: 1.12,
              color: 'var(--text-primary)',
              marginTop: '14px',
              marginBottom: '18px'
            }}>
              Three integrated systems. One construction standard.
            </h2>
            <p style={{ fontSize: '17px', color: 'var(--text-secondary)', lineHeight: 1.75 }}>
              Generic spreadsheets and consumer chat apps were never designed for the dust, pace, and legal liabilities of construction. SiteBridge engineers each module to withstand real-world site conditions.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
            {platformPillars.map((pillar) => (
              <div
                key={pillar.num}
                style={{
                  background: '#FAFAFA',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '48px 40px',
                  textAlign: isRTL ? 'right' : 'left'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span className="font-mono" style={{
                      fontSize: '12px', color: 'var(--amber-dark)', fontWeight: 900,
                      background: 'var(--amber-light)', padding: '4px 12px', border: '1px solid var(--amber-border)'
                    }}>
                      PILLAR // {pillar.num}
                    </span>
                    <span className="font-mono" style={{ fontSize: '12px', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
                      SITEBRIDGE CORE MODULE
                    </span>
                  </div>
                  <div style={{ width: '40px', height: '2px', background: 'var(--amber-primary)' }} />
                </div>

                <h3 className="font-display" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px', lineHeight: 1.25 }}>
                  {pillar.title}
                </h3>
                <p className="font-mono" style={{ fontSize: '13px', color: 'var(--amber-dark)', fontWeight: 700, marginBottom: '16px' }}>
                  {pillar.tagline}
                </p>
                <p style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '32px', maxWidth: '820px' }}>
                  {pillar.description}
                </p>

                <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '28px' }}>
                  <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 800, letterSpacing: '0.1em', marginBottom: '20px' }}>
                    DETAILED FUNCTIONAL SPECIFICATIONS
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                    {pillar.subModules.map((sub, sIdx) => (
                      <div
                        key={sIdx}
                        style={{
                          background: '#FFFFFF',
                          border: '1px solid var(--border-light)',
                          borderRadius: 'var(--radius-sm)',
                          padding: '20px 22px'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--amber-dark)', flexShrink: 0 }} />
                          <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {sub.name}
                          </h4>
                        </div>
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                          {sub.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          4. PROBLEMS & SOLUTIONS MATRIX — Detailed Technical Deep Dive
      ════════════════════════════════════════════════════════════ */}
      <section style={{ padding: '104px 0', background: '#FAFAFA', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '840px', marginBottom: '72px', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 800, letterSpacing: '0.14em' }}>
              // ROOT CAUSE ANALYSIS & RESOLUTION
            </span>
            <h2 className="font-display" style={{
              fontSize: 'clamp(30px, 4vw, 50px)',
              fontWeight: 800,
              letterSpacing: '-0.025em',
              lineHeight: 1.12,
              color: 'var(--text-primary)',
              marginTop: '14px',
              marginBottom: '18px'
            }}>
              How SiteBridge eliminates systemic construction failure points
            </h2>
            <p style={{ fontSize: '17px', color: 'var(--text-secondary)', lineHeight: 1.75 }}>
              Construction is historically prone to cost overruns and legal disputes. Here is the operational analysis of how traditional practices fail, and how SiteBridge provides a permanent digital resolution.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {problemSolutions.map((item) => (
              <div
                key={item.num}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden'
                }}
              >
                <div style={{
                  padding: '16px 32px',
                  background: '#141414',
                  borderBottom: '1px solid #242424',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px'
                }}>
                  <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-primary)', fontWeight: 800, letterSpacing: '0.12em' }}>
                    OPERATIONAL DOMAIN // {item.category}
                  </span>
                  <span className="font-mono" style={{ fontSize: '11px', color: '#71717A' }}>
                    ANALYSIS // 0{item.num}
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                  textAlign: isRTL ? 'right' : 'left'
                }}>
                  {/* Traditional Failure Mode */}
                  <div style={{
                    padding: '44px 36px',
                    borderRight: isRTL ? 'none' : '1px solid var(--border-light)',
                    borderLeft: isRTL ? '1px solid var(--border-light)' : 'none',
                    background: '#FFFFFF'
                  }}>
                    <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', marginBottom: '12px' }}>
                      THE LEGACY FAILURE MODE
                    </div>
                    <h3 className="font-display" style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '14px', lineHeight: 1.3 }}>
                      {item.problemTitle}
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.75 }}>
                      {item.problemContext}
                    </p>
                  </div>

                  {/* SiteBridge Resolution */}
                  <div style={{
                    padding: '44px 36px',
                    background: '#FAFAFA'
                  }}>
                    <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 800, letterSpacing: '0.1em', marginBottom: '12px' }}>
                      THE SITEBRIDGE RESOLUTION
                    </div>
                    <h3 className="font-display" style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '14px', lineHeight: 1.3 }}>
                      {item.solutionTitle}
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: '24px' }}>
                      {item.solutionContext}
                    </p>

                    <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
                      <div className="font-mono" style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.08em', marginBottom: '10px' }}>
                        VERIFIABLE OUTCOMES
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {item.metrics.map((m, mi) => (
                          <div key={mi} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-primary)', fontWeight: 600 }}>
                            <div style={{ width: '5px', height: '5px', background: 'var(--amber-dark)', flexShrink: 0 }} />
                            <span>{m}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          5. OPERATING PRINCIPLES & GOVERNANCE
      ════════════════════════════════════════════════════════════ */}
      <section style={{
        padding: '104px 0',
        background: '#0D0D0D',
        borderBottom: '1px solid #1F1F1F'
      }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)', gap: '64px', alignItems: 'start' }}>
            <div style={{ textAlign: isRTL ? 'right' : 'left' }}>
              <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-primary)', fontWeight: 800, letterSpacing: '0.14em' }}>
                // INSTITUTIONAL PRINCIPLES
              </span>
              <h2 className="font-display" style={{
                fontSize: 'clamp(28px, 3.8vw, 48px)',
                fontWeight: 800,
                letterSpacing: '-0.025em',
                lineHeight: 1.12,
                color: '#FFFFFF',
                marginTop: '14px',
                marginBottom: '18px'
              }}>
                Engineering standards behind every platform decision
              </h2>
              <p style={{ fontSize: '15px', color: '#A1A1AA', lineHeight: 1.75 }}>
                Civil engineering projects operate under strict legal liability. These four principles dictate every data model, permission level, and cryptographic seal deployed inside SiteBridge.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {principles.map((pr, i) => (
                <div
                  key={i}
                  onClick={() => setActivePrinciple(i)}
                  style={{
                    padding: '28px 0',
                    borderBottom: i < principles.length - 1 ? '1px solid #1F1F1F' : 'none',
                    cursor: 'pointer',
                    textAlign: isRTL ? 'right' : 'left'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: activePrinciple === i ? '12px' : '0' }}>
                    <span className="font-mono" style={{ fontSize: '12px', fontWeight: 900, color: 'var(--amber-primary)', letterSpacing: '0.08em' }}>
                      {pr.num}
                    </span>
                    <span className="font-display" style={{
                      fontSize: '19px', fontWeight: 800,
                      color: activePrinciple === i ? '#FFFFFF' : '#71717A',
                      transition: 'color 0.15s ease'
                    }}>
                      {pr.title}
                    </span>
                  </div>
                  {activePrinciple === i && (
                    <p style={{
                      fontSize: '14px', color: '#A1A1AA',
                      lineHeight: 1.75, paddingLeft: isRTL ? '0' : '36px',
                      paddingRight: isRTL ? '36px' : '0'
                    }}>
                      {pr.desc}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          6. DEVELOPMENT TIMELINE & ARCHITECTURAL EVOLUTION
      ════════════════════════════════════════════════════════════ */}
      <section style={{ padding: '104px 0', background: '#FFFFFF', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '780px', marginBottom: '64px', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 800, letterSpacing: '0.14em' }}>
              // CHRONOLOGY & EVOLUTION
            </span>
            <h2 className="font-display" style={{
              fontSize: 'clamp(28px, 3.8vw, 46px)',
              fontWeight: 800,
              letterSpacing: '-0.025em',
              lineHeight: 1.15,
              color: 'var(--text-primary)',
              marginTop: '12px'
            }}>
              From site prototype to national construction platform
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '32px' }}>
            {milestones.map((ms, i) => (
              <div
                key={i}
                style={{
                  background: '#FAFAFA',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '36px 30px',
                  textAlign: isRTL ? 'right' : 'left'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                    <span className="font-display" style={{ fontSize: '26px', fontWeight: 900, color: 'var(--text-primary)' }}>
                      {ms.year}
                    </span>
                    <span className="font-mono" style={{ fontSize: '12px', color: 'var(--amber-dark)', fontWeight: 700 }}>
                      {ms.quarter}
                    </span>
                  </div>
                  <span className="font-mono" style={{ fontSize: '10px', fontWeight: 800, color: 'var(--amber-dark)', letterSpacing: '0.08em', background: 'var(--amber-light)', padding: '2px 8px', border: '1px solid var(--amber-border)' }}>
                    {ms.tag}
                  </span>
                </div>
                <h3 className="font-display" style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '10px', lineHeight: 1.3 }}>
                  {ms.title}
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                  {ms.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          7. LEADERSHIP & FIELD ADVISORY BOARD
      ════════════════════════════════════════════════════════════ */}
      <section style={{ padding: '104px 0', background: '#FAFAFA', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '780px', marginBottom: '64px', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 800, letterSpacing: '0.14em' }}>
              // EXECUTIVE LEADERSHIP
            </span>
            <h2 className="font-display" style={{
              fontSize: 'clamp(28px, 3.8vw, 46px)',
              fontWeight: 800,
              letterSpacing: '-0.025em',
              lineHeight: 1.15,
              color: 'var(--text-primary)',
              marginTop: '12px'
            }}>
              Civil engineers, software architects & field veterans
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px' }}>
            {team.map((m, i) => (
              <div
                key={i}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '36px 30px',
                  textAlign: isRTL ? 'right' : 'left'
                }}
              >
                <div style={{
                  width: '48px', height: '48px',
                  background: '#0D0D0D',
                  color: 'var(--amber-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 900, fontSize: '16px',
                  fontFamily: 'var(--font-display)',
                  marginBottom: '20px'
                }}>
                  {m.initials}
                </div>
                <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  {m.name}
                </div>
                <div className="font-mono" style={{ fontSize: '11px', fontWeight: 700, color: 'var(--amber-dark)', marginBottom: '6px', letterSpacing: '0.04em' }}>
                  {m.role}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '16px', fontWeight: 600 }}>
                  {m.credentials}
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                  {m.bio}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          8. CALL TO ACTION
      ════════════════════════════════════════════════════════════ */}
      <section style={{
        padding: '96px 0',
        background: '#0D0D0D',
        textAlign: 'center'
      }}>
        <div className="container" style={{ maxWidth: '680px' }}>
          <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-primary)', fontWeight: 800, letterSpacing: '0.14em', marginBottom: '18px', display: 'inline-block' }}>
            // INSTITUTIONAL DEPLOYMENT
          </span>
          <h2 className="font-display" style={{
            fontSize: 'clamp(28px, 4vw, 48px)',
            fontWeight: 800, color: '#FFFFFF',
            letterSpacing: '-0.025em', marginBottom: '16px', lineHeight: 1.15
          }}>
            Digitize your active project site operations today
          </h2>
          <p style={{
            fontSize: '16px', color: '#A1A1AA',
            marginBottom: '40px', lineHeight: 1.7
          }}>
            Join 14,800+ active construction sites across Pakistan using SiteBridge to ensure daily audit compliance, sub-second stamped PDF reporting, and verified labour recruitment.
          </p>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <MagneticButton
              onClick={() => onNavigate('signup')}
              style={{
                padding: '16px 34px',
                background: 'var(--amber-primary)', color: '#000000',
                border: 'none', borderRadius: 'var(--radius-sm)',
                fontWeight: 700, fontSize: '15px', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: '8px'
              }}
            >
              <span>Create Contractor Account</span>
              <ArrowRight size={15} />
            </MagneticButton>
            <button
              onClick={() => onNavigate('contact')}
              style={{
                padding: '16px 30px',
                background: 'transparent', color: '#FFFFFF',
                border: '1px solid #333333',
                borderRadius: 'var(--radius-sm)', fontWeight: 600, fontSize: '15px', cursor: 'pointer'
              }}
            >
              Request Enterprise Consultation
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
