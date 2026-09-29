import React, { useState } from 'react';
import {
  FileText,
  Share2,
  Users,
  Briefcase,
  ShieldCheck,
  Check,
  ArrowRight,
  Building2,
  HardHat,
  CheckCircle2,
  Clock,
  Calendar,
  Sliders,
  Download,
  Send,
  MapPin,
  FileCheck,
  Zap,
  Lock,
  Globe,
  Star,
  Layers,
  Cpu,
  Scale,
  Activity,
  AlertTriangle
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';
import BuildingPhases from '../components/BuildingPhases';
import { useLanguage } from '../context/LanguageContext';

export default function FeaturesPage({ onNavigate }) {
  const { t, isRTL } = useLanguage();
  const [activeCategory, setActiveCategory] = useState('logs');

  // Interactive Live Site Simulator state
  const [masonCount, setMasonCount] = useState(12);
  const [helperCount, setHelperCount] = useState(18);
  const [carpenterCount, setCarpenterCount] = useState(6);
  const [steelFixerCount, setSteelFixerCount] = useState(8);
  const [daysWorked, setDaysWorked] = useState(26);

  const categories = [
    { id: 'logs', label: 'Site Logs & Engineering Diaries', icon: <FileText size={16} /> },
    { id: 'pdf', label: 'Stamped PDF & WhatsApp Pipeline', icon: <Share2 size={16} /> },
    { id: 'market', label: 'Verified Labour Marketplace', icon: <Briefcase size={16} /> },
    { id: 'profile', label: 'Worker & Contractor Profiles', icon: <HardHat size={16} /> },
    { id: 'admin', label: 'Admin Governance & Compliance', icon: <ShieldCheck size={16} /> }
  ];

  const featureDeepDives = {
    logs: [
      {
        code: 'LOG-01',
        title: 'Daily Trade-Wise Manpower Muster Roll',
        desc: 'Record shift-wise headcounts across specialized construction trades with separate logging for standard hours and approved overtime.',
        specs: [
          'Detailed headcounts for Masons, Carpenters, Steel Fixers, Electricians, Plumbers & Helpers',
          'Automated cumulative man-hour aggregation per operational zone',
          'Supervisor digital attestation with tamper-evident cloud timestamp'
        ]
      },
      {
        code: 'LOG-02',
        title: 'Material Delivery Dockets & Reconciliation',
        desc: 'Log incoming materials with supplier delivery challan numbers, grade specifications, and physical verification checkboxes.',
        specs: [
          'Concrete batching transit mixer slips (slump test & cube casting references)',
          'Rebar delivery tracking by tonnage, heat number, and steel grade (Grade 60 / 40)',
          'Cement bag inventory consumption vs estimated theoretical utilization variance'
        ]
      },
      {
        code: 'LOG-03',
        title: 'Machinery Operating Hours & Diesel Log',
        desc: 'Track operational and idle hours for on-site heavy equipment to verify subcontractor billing and equipment hire invoices.',
        specs: [
          'Excavators, mobile cranes, concrete pumps, bar benders & diesel generators',
          'Running hours counter (start meter / end meter) and fuel replenishment logs',
          'Breakdown logs with contractual downtime delay attribution'
        ]
      },
      {
        code: 'LOG-04',
        title: 'Voice Notes into Structured Site Updates',
        desc: 'Capture the update while you are on site, then turn it into a clear log your team can review before it is shared.',
        specs: [
          'Voice-first capture for busy supervisors, contractors, and client updates',
          'Review and edit the transcribed summary before saving or exporting',
          'Keep voice-derived updates beside photos, progress notes, and daily records'
        ]
      },
      {
        code: 'LOG-05',
        title: 'Weather Conditions, Delays & Toolbox Safety Talks',
        desc: 'Document environmental working conditions and morning safety briefings to maintain rigorous contractual records for project extensions.',
        specs: [
          'Ambient temperature extremes, precipitation rainfall depth, and curing condition notes',
          'Morning safety toolbox talk (TTB) topic, conductor name, and attendee count',
          'Near-miss safety hazards and remedial engineering action tracking'
        ]
      }
    ],
    pdf: [
      {
        code: 'PDF-01',
        title: 'One-Click PDF Report Builder',
        desc: 'Turns approved daily entries into a clean, shareable PDF without retyping a notebook or assembling files by hand.',
        specs: [
          'Optional contractor logo and project details in the report header',
          'Formatted tabular muster rolls, materials consumption, and equipment hours',
          'High-resolution photo attachment matrix showing daily site progress'
        ]
      },
      {
        code: 'PDF-02',
        title: 'Review Before You Share',
        desc: 'Let the contractor or site supervisor review a report before it reaches a client or project group.',
        specs: [
          'Record who prepared a log and when it was exported',
          'Keep the original log available alongside exported reports',
          'Use clear, consistent fields for everyday project records'
        ]
      },
      {
        code: 'PDF-03',
        title: 'WhatsApp-ready Sharing',
        desc: 'Send a prepared report or a short project update to the client through WhatsApp from the same workflow.',
        specs: [
          'Choose the right client or project contact before sharing',
          'Send a concise summary alongside the PDF report',
          'Keep site communication connected to the source log'
        ]
      },
      {
        code: 'PDF-04',
        title: 'Automated Monthly & Annual Audit Rollups',
        desc: 'Condenses hundreds of daily logs into comprehensive monthly progress rollups and annual project closeout archives with zero manual data entry.',
        specs: [
          'Cumulative trade payroll summaries for interim payment certificates (IPC)',
          'Full material consumption reconciliations against Bill of Quantities (BOQ)',
          'Complete project lifecycle audit books ready for fiscal and engineering inspection'
        ]
      }
    ],
    market: [
      {
        code: 'MKT-01',
        title: '30-Second Vacancy Broadcast Hub',
        desc: 'Contractors post emergency or scheduled trade requirements with required headcounts, daily rates, and GPS site coordinates in seconds.',
        specs: [
          'Multi-trade vacancy broadcasting (specify masons, carpenters, steel fixers, etc.)',
          'Transparent wage definition in PKR per day',
          'Targeted geo-radius alerts reaching verified tradespeople in the surrounding zone'
        ]
      },
      {
        code: 'MKT-02',
        title: 'Direct Contractor-to-Worker Connection',
        desc: 'Eliminates predatory commission brokers and roadside middlemen who historically extract 15% to 25% from daily worker wages.',
        specs: [
          'One-click direct phone dialer and WhatsApp direct chat connector',
          'Direct negotiation of shift start times, site directions, and safety gear requirements',
          '100% of agreed wages go directly to the worker—SiteBridge charges zero commission'
        ]
      },
      {
        code: 'MKT-03',
        title: 'Worker Applicant Vetting Queue',
        desc: 'Contractors review applicants in a streamlined dashboard displaying identity verification status, verified trade history, and previous contractor reviews.',
        specs: [
          'CNIC identity check badge ensuring legitimate on-site workforce roster',
          'Track record of completed project durations and trade disciplines',
          'Verified ratings and performance feedback from licensed engineering contractors'
        ]
      },
      {
        code: 'MKT-04',
        title: 'Trade Wage Index & Benchmarking',
        desc: 'Provides real-time wage visibility across major urban construction hubs to stabilize site labor budgeting and prevent cost shocks.',
        specs: [
          'Published regional daily wage benchmarks for Islamabad, Lahore, Karachi, and Peshawar',
          'Transparent daily rates for skilled master craftsmen vs general construction helpers',
          'Historical wage trend tracking across seasonal building cycles'
        ]
      }
    ],
    profile: [
      {
        code: 'PRF-01',
        title: 'Verified Digital Worker Identity & Trade Card',
        desc: 'Tradespeople maintain a permanent, portable digital resume proving trade skills, verified government identity, and employment track record.',
        specs: [
          'National CNIC identity verification to eliminate ghost workers and security risks',
          'Certified trade skills, equipment operated, and specialized technical certifications',
          'Permanent chronological work history across verified commercial and residential projects'
        ]
      },
      {
        code: 'PRF-02',
        title: 'Real-Time Work Availability Status',
        desc: 'Workers toggle their active work status to signal immediate readiness to hiring contractors without receiving unwanted calls when booked.',
        specs: [
          'Status options: "Available Immediately", "Booked Until [Date]", or "Looking for Next Site"',
          'Minimizes recruitment lag for contractors facing unexpected site trade shortages',
          'Automated applicant queuing based on live availability and trade matching'
        ]
      },
      {
        code: 'PRF-03',
        title: 'Contractor Engineering Credentials Portfolio',
        desc: 'Contractors present verified institutional credentials to attract high-caliber tradespeople and reassure commercial project owners.',
        specs: [
          'Pakistan Engineering Council (PEC) registration category display (C-A down to C-6)',
          'Verified corporate tax NTN, company registration, and active site portfolio',
          'Documented record of prompt wage disbursement and worker safety compliance'
        ]
      }
    ],
    admin: [
      {
        code: 'ADM-01',
        title: 'Centralized Master Governance & Audit Logging',
        desc: 'Enterprise administrators monitor all company registrations, supervisor logbook activity, and marketplace transactions from one unified portal.',
        specs: [
          'Immutable system audit trail logging every entry, edit, export, and supervisor sign-off',
          'Multi-project oversight dashboard for enterprise construction directors',
          'Automated compliance alerts for missing daily logs or overdue milestone reports'
        ]
      },
      {
        code: 'ADM-02',
        title: 'Structured Wage Dispute Arbitration',
        desc: 'Formal grievance workflow enabling contractors and workers to resolve wage or attendance disagreements using timestamped digital evidence.',
        specs: [
          'Daily attendance logs serve as primary admissible evidentiary documentation',
          'Structured dispute ticketing with dedicated platform compliance review',
          'Permanent platform ban for contractors or intermediaries engaged in wage withholding'
        ]
      },
      {
        code: 'ADM-03',
        title: 'Job Site Safety & Mandatory PPE Enforcement',
        desc: 'Enforces occupational health and safety (OHS) regulations across job postings and daily site reports before high-risk activities begin.',
        specs: [
          'Mandatory personal protective equipment (PPE) verification protocols',
          'Required daily safety briefing attestation before daily report sealing',
          'Compliance reporting exportable for municipal building control authorities'
        ]
      }
    ]
  };

  // Calculation parameters
  const masonRate = 6500;
  const helperRate = 4000;
  const carpenterRate = 7000;
  const steelFixerRate = 6800;

  const totalCrew = masonCount + helperCount + carpenterCount + steelFixerCount;
  const totalDailyCost = (masonCount * masonRate) + (helperCount * helperRate) + (carpenterCount * carpenterRate) + (steelFixerCount * steelFixerRate);
  const totalMonthlyPayroll = totalDailyCost * daysWorked;
  const totalMonthlyManHours = totalCrew * daysWorked * 8;
  const estCementBagsPerMonth = Math.round((masonCount * 8.5 + helperCount * 4.2) * daysWorked);

  const comparisonData = [
    {
      capability: 'Daily Manpower Muster Recording',
      paper: 'Handwritten paper notebooks (lost/soiled)',
      spreadsheets: 'Manual end-of-week desktop input (unverified)',
      sitebridge: 'Structured mobile daily log with supervisor digital seal'
    },
    {
      capability: 'Client Progress Reporting Format',
      paper: 'Unstructured WhatsApp photos & voice notes',
      spreadsheets: 'Static Excel sheets emailed days late',
      sitebridge: 'A consistent PDF built from the approved site log'
    },
    {
      capability: 'Client Report Delivery Pipeline',
      paper: 'Delayed courier or informal phone calls',
      spreadsheets: 'Email attachments often unread by clients',
      sitebridge: 'Share the prepared update with the right WhatsApp contact'
    },
    {
      capability: 'Skilled Labour Recruitment Speed',
      paper: '3–5 days searching roadside Addas via brokers',
      spreadsheets: 'Phone calls through personal contact list',
      sitebridge: 'A clear vacancy listing workers can find by trade and location'
    },
    {
      capability: 'Worker Identity & Trade Verification',
      paper: 'Zero identity check; unverified claims',
      spreadsheets: 'Unchecked manual name entries',
      sitebridge: 'Worker profiles with skills, availability, and shared work history'
    },
    {
      capability: 'Middleman Recruitment Commissions',
      paper: 'Thekedars extract 15% to 25% of worker wages',
      spreadsheets: 'Broker commissions still paid out',
      sitebridge: 'Direct contractor-to-worker communication'
    },
    {
      capability: 'Historical Records & Tax Audit Proof',
      paper: 'Physical paper often destroyed or water-damaged',
      spreadsheets: 'Files prone to overwriting & tampering',
      sitebridge: 'A searchable digital record of saved logs and exported reports'
    },
    {
      capability: 'Monthly & Annual IPC Billing Rollups',
      paper: 'Weeks of manual voucher reconciliation',
      spreadsheets: 'Formula errors & manual re-entry delays',
      sitebridge: 'Automatic monthly and annual aggregation in 1 click'
    }
  ];

  return (
    <div className="site-page page-features" style={{ paddingTop: 'var(--header-height)', background: 'var(--bg-primary)' }}>

      {/* ════════════════════════════════════════════════════════════
          1. HERO — Technical Capabilities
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
              // FIELD-READY TOOLS FOR CONTRACTORS & LABOUR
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
            {t('features_hero_title', 'Engineered for construction field precision')}
          </TextReveal>

          <p style={{
            fontSize: 'clamp(16px, 1.8vw, 21px)',
            color: '#A1A1AA',
            lineHeight: 1.75,
            maxWidth: '780px',
            marginBottom: '48px',
            textAlign: isRTL ? 'right' : 'left'
          }}>
            SiteBridge keeps the daily work simple: capture a voice update or a written note, turn it into a daily, monthly, or yearly log, create a PDF, share it on WhatsApp, and connect the people who need work with the people hiring.
          </p>

          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: isRTL ? 'flex-end' : 'flex-start' }}>
            <MagneticButton
              onClick={() => onNavigate('signup')}
              style={{
                padding: '16px 32px',
                background: 'var(--amber-primary)', color: '#000000',
                border: 'none', borderRadius: 'var(--radius-sm)',
                fontWeight: 700, fontSize: '15px', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: '8px'
              }}
            >
              <span>Start Free Contractor Trial</span>
              <ArrowRight size={16} />
            </MagneticButton>

            <button
              onClick={() => {
                const el = document.getElementById('technical-deep-dive');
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
              Inspect Specifications
            </button>
          </div>
        </div>
      </section>

      <section style={{ background: '#141414', padding: '0 0 18px' }}><div className="container"><BuildingPhases dark label="VOICE NOTE / SITE LOG / CLIENT-READY REPORT" /></div></section>

      {/* ════════════════════════════════════════════════════════════
          2. OPERATIONAL BENCHMARKS STRIP
      ════════════════════════════════════════════════════════════ */}
      <section style={{
        padding: '28px 0',
        background: '#141414',
        borderBottom: '1px solid #242424'
      }}>
        <div className="container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '24px'
          }}>
            {[
              { label: 'SUB-SECOND PDF GENERATION', desc: 'Instant vector rendering pipeline' },
              { label: '< 3 SEC WHATSAPP DELIVERY', desc: 'Direct group chat dispatch gateway' },
              { label: 'MULTILINGUAL ACCESS', desc: 'Designed for diverse site teams' },
              { label: 'ONE CONNECTED RECORD', desc: 'Logs, PDFs, messages, and jobs in one place' }
            ].map((b, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ width: '6px', height: '6px', background: 'var(--amber-primary)', marginTop: '6px', flexShrink: 0 }} />
                <div>
                  <div className="font-mono" style={{ fontSize: '11px', fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.08em' }}>
                    {b.label}
                  </div>
                  <div style={{ fontSize: '12px', color: '#71717A', marginTop: '2px' }}>
                    {b.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          3. FEATURE DEEP-DIVE EXPLORER (Exhaustive Technical Specs)
      ════════════════════════════════════════════════════════════ */}
      <section id="technical-deep-dive" style={{
        padding: '104px 0',
        background: '#FFFFFF',
        borderBottom: '1px solid var(--border-light)'
      }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '64px', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 800, letterSpacing: '0.14em' }}>
              // ARCHITECTURAL CAPABILITY MATRIX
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
              Exhaustive technical breakdown by functional module
            </h2>
            <p style={{ fontSize: '17px', color: 'var(--text-secondary)', lineHeight: 1.75 }}>
              Select a system domain below to review the exact field capabilities, data models, and verification mechanisms engineered into the SiteBridge platform.
            </p>
          </div>

          {/* Category Tabs */}
          <div style={{
            display: 'flex', gap: '10px',
            borderBottom: '1px solid var(--border-light)',
            paddingBottom: '18px', marginBottom: '48px', overflowX: 'auto'
          }}>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  padding: '12px 20px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: activeCategory === cat.id ? '1px solid #0D0D0D' : '1px solid var(--border-light)',
                  background: activeCategory === cat.id ? '#0D0D0D' : '#FAFAFA',
                  color: activeCategory === cat.id ? 'var(--amber-primary)' : 'var(--text-secondary)',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease'
                }}
              >
                {cat.icon}
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

          {/* Module Deep-Dive Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '32px'
          }}>
            {featureDeepDives[activeCategory].map((feat) => (
              <div
                key={feat.code}
                style={{
                  background: '#FAFAFA',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '36px 32px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  textAlign: isRTL ? 'right' : 'left'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <span className="font-mono" style={{
                      fontSize: '11px', color: 'var(--amber-dark)',
                      fontWeight: 800, letterSpacing: '0.1em',
                      background: 'var(--amber-light)', padding: '3px 10px', border: '1px solid var(--amber-border)'
                    }}>
                      SPEC // {feat.code}
                    </span>
                    <div style={{ width: '24px', height: '2px', background: 'var(--amber-primary)' }} />
                  </div>

                  <h3 className="font-display" style={{
                    fontSize: '20px', fontWeight: 800, marginBottom: '12px',
                    color: 'var(--text-primary)', lineHeight: 1.3
                  }}>
                    {feat.title}
                  </h3>
                  <p style={{
                    color: 'var(--text-secondary)', fontSize: '14px',
                    lineHeight: 1.7, marginBottom: '28px'
                  }}>
                    {feat.desc}
                  </p>
                </div>

                <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
                  <div className="font-mono" style={{
                    fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)',
                    marginBottom: '14px', letterSpacing: '0.08em'
                  }}>
                    ENGINEERING SPECIFICATIONS
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {feat.specs.map((spec, sIdx) => (
                      <div key={sIdx} style={{
                        fontSize: '13px',
                        display: 'flex', alignItems: 'flex-start',
                        gap: '10px', color: 'var(--text-primary)',
                        lineHeight: 1.6,
                        flexDirection: isRTL ? 'row-reverse' : 'row'
                      }}>
                        <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--amber-dark)', marginTop: '7px', flexShrink: 0 }} />
                        <span>{spec}</span>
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
          4. COMPARISON MATRIX TABLE — Legacy vs Spreadsheets vs SiteBridge
      ════════════════════════════════════════════════════════════ */}
      <section style={{ padding: '104px 0', background: '#FAFAFA', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '64px', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 800, letterSpacing: '0.14em' }}>
              // TECHNICAL COMPARATIVE ANALYSIS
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
              How SiteBridge compares to traditional industry methods
            </h2>
            <p style={{ fontSize: '17px', color: 'var(--text-secondary)', lineHeight: 1.75 }}>
              Compare traditional paper-based site operations and generic office spreadsheets with the integrated SiteBridge construction operating system across critical engineering criteria.
            </p>
          </div>

          <div style={{
            background: '#FFFFFF',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-sm)',
            overflowX: 'auto'
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: isRTL ? 'right' : 'left', minWidth: '780px' }}>
              <thead>
                <tr style={{ background: '#0D0D0D', color: '#FFFFFF', borderBottom: '2px solid var(--amber-primary)' }}>
                  <th style={{ padding: '20px 24px', fontSize: '12px', fontWeight: 800, fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', width: '28%' }}>
                    OPERATIONAL CAPABILITY
                  </th>
                  <th style={{ padding: '20px 24px', fontSize: '12px', fontWeight: 800, fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', width: '24%', color: '#A1A1AA' }}>
                    PAPER REGISTERS
                  </th>
                  <th style={{ padding: '20px 24px', fontSize: '12px', fontWeight: 800, fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', width: '24%', color: '#A1A1AA' }}>
                    GENERIC SPREADSHEETS
                  </th>
                  <th style={{ padding: '20px 24px', fontSize: '12px', fontWeight: 800, fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', width: '24%', color: 'var(--amber-primary)' }}>
                    SITEBRIDGE PLATFORM
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparisonData.map((row, idx) => (
                  <tr key={idx} style={{
                    borderBottom: idx < comparisonData.length - 1 ? '1px solid var(--border-light)' : 'none',
                    background: idx % 2 === 0 ? '#FFFFFF' : '#FAFAFA'
                  }}>
                    <td style={{ padding: '20px 24px', fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {row.capability}
                    </td>
                    <td style={{ padding: '20px 24px', fontSize: '13px', color: '#71717A', lineHeight: 1.6 }}>
                      {row.paper}
                    </td>
                    <td style={{ padding: '20px 24px', fontSize: '13px', color: '#71717A', lineHeight: 1.6 }}>
                      {row.spreadsheets}
                    </td>
                    <td style={{ padding: '20px 24px', fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.6, background: 'rgba(255, 171, 0, 0.04)' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <div style={{ width: '5px', height: '5px', background: 'var(--amber-dark)', marginTop: '7px', flexShrink: 0 }} />
                        <span>{row.sitebridge}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          5. INTERACTIVE MULTI-TRADE SITE SIMULATOR
      ════════════════════════════════════════════════════════════ */}
      <section style={{
        padding: '104px 0',
        background: '#0D0D0D',
        borderBottom: '1px solid #1F1F1F'
      }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '56px', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-primary)', fontWeight: 800, letterSpacing: '0.14em' }}>
              // INTERACTIVE CREW & PAYROLL SIMULATOR
            </span>
            <h2 className="font-display" style={{
              fontSize: 'clamp(30px, 4vw, 50px)',
              fontWeight: 800,
              letterSpacing: '-0.025em',
              lineHeight: 1.12,
              color: '#FFFFFF',
              marginTop: '14px',
              marginBottom: '18px'
            }}>
              Simulate trade muster roll, man-hours & monthly wage rollup
            </h2>
            <p style={{ fontSize: '17px', color: '#A1A1AA', lineHeight: 1.75 }}>
              Adjust active trade headcounts and shift duration to simulate real-time cumulative labor expenses and material throughput calculated for official PDF monthly audit books.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '28px', marginBottom: '48px'
          }}>
            {/* Slider 1: Masons */}
            <div style={{ background: '#171717', padding: '24px', borderRadius: 'var(--radius-sm)', border: '1px solid #2B2B2B' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '12px', fontWeight: 700, color: '#FFFFFF' }}>
                <span>Brick/Block Masons (PKR {masonRate.toLocaleString()}/day)</span>
                <span className="font-mono" style={{ color: 'var(--amber-primary)', fontWeight: 800 }}>{masonCount}</span>
              </div>
              <input type="range" min="0" max="40" value={masonCount}
                onChange={(e) => setMasonCount(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--amber-primary)', cursor: 'pointer' }} />
            </div>

            {/* Slider 2: Helpers */}
            <div style={{ background: '#171717', padding: '24px', borderRadius: 'var(--radius-sm)', border: '1px solid #2B2B2B' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '12px', fontWeight: 700, color: '#FFFFFF' }}>
                <span>General Helpers (PKR {helperRate.toLocaleString()}/day)</span>
                <span className="font-mono" style={{ color: 'var(--amber-primary)', fontWeight: 800 }}>{helperCount}</span>
              </div>
              <input type="range" min="0" max="60" value={helperCount}
                onChange={(e) => setHelperCount(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--amber-primary)', cursor: 'pointer' }} />
            </div>

            {/* Slider 3: Carpenters */}
            <div style={{ background: '#171717', padding: '24px', borderRadius: 'var(--radius-sm)', border: '1px solid #2B2B2B' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '12px', fontWeight: 700, color: '#FFFFFF' }}>
                <span>Shuttering Carpenters (PKR {carpenterRate.toLocaleString()}/day)</span>
                <span className="font-mono" style={{ color: 'var(--amber-primary)', fontWeight: 800 }}>{carpenterCount}</span>
              </div>
              <input type="range" min="0" max="30" value={carpenterCount}
                onChange={(e) => setCarpenterCount(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--amber-primary)', cursor: 'pointer' }} />
            </div>

            {/* Slider 4: Steel Fixers */}
            <div style={{ background: '#171717', padding: '24px', borderRadius: 'var(--radius-sm)', border: '1px solid #2B2B2B' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '12px', fontWeight: 700, color: '#FFFFFF' }}>
                <span>Steel Fixers (PKR {steelFixerRate.toLocaleString()}/day)</span>
                <span className="font-mono" style={{ color: 'var(--amber-primary)', fontWeight: 800 }}>{steelFixerCount}</span>
              </div>
              <input type="range" min="0" max="30" value={steelFixerCount}
                onChange={(e) => setSteelFixerCount(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--amber-primary)', cursor: 'pointer' }} />
            </div>

            {/* Slider 5: Days */}
            <div style={{ background: '#171717', padding: '24px', borderRadius: 'var(--radius-sm)', border: '1px solid #2B2B2B' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '12px', fontWeight: 700, color: '#FFFFFF' }}>
                <span>Days Worked / Month</span>
                <span className="font-mono" style={{ color: 'var(--amber-primary)', fontWeight: 800 }}>{daysWorked} d</span>
              </div>
              <input type="range" min="1" max="31" value={daysWorked}
                onChange={(e) => setDaysWorked(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--amber-primary)', cursor: 'pointer' }} />
            </div>
          </div>

          {/* Metric Outputs Dashboard */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '24px', padding: '36px 32px',
            background: '#141414',
            border: '1px solid #242424',
            borderRadius: 'var(--radius-sm)'
          }}>
            <div>
              <div className="font-mono" style={{ fontSize: '10px', color: '#71717A', marginBottom: '8px', letterSpacing: '0.1em' }}>
                DAILY LABOUR CREW
              </div>
              <div className="font-display" style={{ fontSize: '28px', fontWeight: 900, color: '#FFFFFF' }}>
                {totalCrew} <span style={{ fontSize: '16px', fontWeight: 600, color: '#A1A1AA' }}>Tradesmen</span>
              </div>
            </div>

            <div>
              <div className="font-mono" style={{ fontSize: '10px', color: '#71717A', marginBottom: '8px', letterSpacing: '0.1em' }}>
                CUMULATIVE MAN-HOURS
              </div>
              <div className="font-display" style={{ fontSize: '28px', fontWeight: 900, color: 'var(--amber-primary)' }}>
                {totalMonthlyManHours.toLocaleString()} <span style={{ fontSize: '16px', fontWeight: 600, color: '#A1A1AA' }}>hrs/mo</span>
              </div>
            </div>

            <div>
              <div className="font-mono" style={{ fontSize: '10px', color: '#71717A', marginBottom: '8px', letterSpacing: '0.1em' }}>
                EST. MONTHLY PAYROLL
              </div>
              <div className="font-display" style={{ fontSize: '28px', fontWeight: 900, color: '#FFFFFF' }}>
                PKR {totalMonthlyPayroll.toLocaleString()}
              </div>
            </div>

            <div>
              <div className="font-mono" style={{ fontSize: '10px', color: '#71717A', marginBottom: '8px', letterSpacing: '0.1em' }}>
                EST. CEMENT VOLUME (MASONRY)
              </div>
              <div className="font-display" style={{ fontSize: '28px', fontWeight: 900, color: '#FFFFFF' }}>
                {estCementBagsPerMonth.toLocaleString()} <span style={{ fontSize: '16px', fontWeight: 600, color: '#A1A1AA' }}>bags</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <button
                onClick={() => onNavigate('signup')}
                style={{
                  width: '100%', padding: '16px',
                  background: 'var(--amber-primary)', color: '#000000',
                  border: 'none', borderRadius: 'var(--radius-sm)',
                  fontWeight: 800, cursor: 'pointer', fontSize: '14px'
                }}
              >
                Compile Stamped PDF Report
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          6. ROLE-BASED FEATURES MATRIX
      ════════════════════════════════════════════════════════════ */}
      <section style={{ padding: '104px 0', background: '#FFFFFF', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '64px', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 800, letterSpacing: '0.14em' }}>
              // STAKEHOLDER ARCHITECTURE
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
              Tailored operational capabilities for every construction role
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px' }}>
            {/* Column 1: Contractors */}
            <div style={{
              background: '#FAFAFA',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '40px 32px',
              textAlign: isRTL ? 'right' : 'left'
            }}>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 800, letterSpacing: '0.1em', marginBottom: '20px' }}>
                FOR CONTRACTORS & SITE MANAGERS
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {[
                  ['Structured Daily Logbook Entry', 'Mobile & desktop forms for labor headcounts, materials, machinery & delays'],
                  ['1-Click Stamped PDF Compilation', 'Executive-ready reports formatted with supervisor digital signature & logo'],
                  ['Direct WhatsApp Group Sharing', 'Instant sub-3-second report delivery directly into client chat threads'],
                  ['Automated IPC Monthly Rollups', 'Reconcile total trade man-hours and billed quantities in one click'],
                  ['Urgent Vacancy Broadcasting', 'Reach 68,000+ verified tradespeople without paying middleman fees']
                ].map(([title, desc], i) => (
                  <div key={i}>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>{title}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: Labourers */}
            <div style={{
              background: '#FAFAFA',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '40px 32px',
              textAlign: isRTL ? 'right' : 'left'
            }}>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 800, letterSpacing: '0.1em', marginBottom: '20px' }}>
                FOR SKILLED TRADESPEOPLE
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {[
                  ['Verified Digital Trade Profile', 'CNIC identity verification, trade specialties, and published daily rates'],
                  ['Nearby Vacancy Discovery', 'Filter live vacancies by trade skill, location, and daily rate in real time'],
                  ['1-Tap Application Workflow', 'Apply directly from your verified profile without printed paper resumes'],
                  ['Auditable Work History', 'Accumulate an employment log across licensed contractors and projects'],
                  ['Transparent Wage Terms', 'Zero middleman deductions—contractors call you directly for hiring']
                ].map(([title, desc], i) => (
                  <div key={i}>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>{title}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 3: Admins */}
            <div style={{
              background: '#FAFAFA',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '40px 32px',
              textAlign: isRTL ? 'right' : 'left'
            }}>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 800, letterSpacing: '0.1em', marginBottom: '20px' }}>
                FOR PLATFORM ADMINISTRATORS
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {[
                  ['PEC Contractor Credential Validation', 'Verify official engineering council licenses and corporate firm tax NTNs'],
                  ['Worker NADRA CNIC Checks', 'Screen worker identity documentation to prevent site fraud and impersonation'],
                  ['System-Wide Audit Event Logging', 'Full audit trail of all logbook submissions, PDF exports, and hiring events'],
                  ['Wage Grievance Arbitration', 'Mediate contractor-worker disputes using timestamped daily site records'],
                  ['Site Safety & PPE Enforcement', 'Enforce mandatory safety checklists and personal protective equipment standards']
                ].map(([title, desc], i) => (
                  <div key={i}>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>{title}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          7. CALL TO ACTION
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
            Deploy SiteBridge on your active project sites
          </h2>
          <p style={{
            fontSize: '16px', color: '#A1A1AA',
            marginBottom: '40px', lineHeight: 1.7
          }}>
            Experience the complete digital site logging, instant stamped PDF generation, and verified labour recruitment engine for your construction projects.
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
              <span>Create Free Account</span>
              <ArrowRight size={15} />
            </MagneticButton>
            <button
              onClick={() => onNavigate('pricing')}
              style={{
                padding: '16px 30px',
                background: 'transparent', color: '#FFFFFF',
                border: '1px solid #333333',
                borderRadius: 'var(--radius-sm)', fontWeight: 600, fontSize: '15px', cursor: 'pointer'
              }}
            >
              View Enterprise Plans
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
