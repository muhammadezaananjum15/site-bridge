import React, { useState } from 'react';
import { 
  ArrowRight, 
  FileText, 
  Share2, 
  Users, 
  Briefcase, 
  ShieldCheck, 
  CheckCircle2, 
  MapPin, 
  Send, 
  Building2, 
  HardHat, 
  Sparkles,
  Eye,
  Check,
  Plus,
  Clock,
  ChevronDown,
  ChevronUp,
  Layers,
  HelpCircle,
  Smartphone,
  CheckSquare,
  FileSpreadsheet,
  ArrowUpRight
} from 'lucide-react';
import DitherCanvas from '../components/DitherCanvas';
import MagneticButton from '../components/MagneticButton';
import ArcCarousel from '../components/ArcCarousel';
import ConstructionAssembly from '../components/ConstructionAssembly';
import BuildingPhases from '../components/BuildingPhases';
import { useLanguage } from '../context/LanguageContext';

export default function HomePage({ onNavigate }) {
  const { t, isRTL } = useLanguage();

  // 1. Simulator State
  const [activeLogTab, setActiveLogTab] = useState('daily');
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [showWhatsappModal, setShowWhatsappModal] = useState(false);
  const [whatsappSentSuccess, setWhatsappSentSuccess] = useState(false);

  // 2. Marketplace State
  const [marketFilter, setMarketFilter] = useState('all');
  const [appliedJobId, setAppliedJobId] = useState(null);
  const [showPostJobModal, setShowPostJobModal] = useState(false);
  const [newJobSubmitted, setNewJobSubmitted] = useState(false);

  // 3. Platform Guide / Overview State
  const [activeRoleTab, setActiveRoleTab] = useState('contractor');
  const [activeEngineTab, setActiveEngineTab] = useState(0);
  const [openFaq, setOpenFaq] = useState(null);

  // Sample Live Jobs Data
  const sampleJobs = [
    {
      id: 1,
      trade: 'mason',
      title: 'Master Brick Mason & Plasterer (x4)',
      contractor: 'Apex Infrastructure Ltd.',
      location: 'Sector G-11, Islamabad',
      rate: 'PKR 6,500 / day',
      period: '3 Months Project',
      vacancies: 4,
      urgent: true,
      verified: true,
      tradeLabel: 'Masonry / Brickwork'
    },
    {
      id: 2,
      trade: 'carpenter',
      title: 'Formwork & Shuttering Carpenter (x6)',
      contractor: 'Al-Madina Builders & Co.',
      location: 'DHA Phase 6, Lahore',
      rate: 'PKR 7,000 / day',
      period: 'Immediate / 45 Days',
      vacancies: 6,
      urgent: true,
      verified: true,
      tradeLabel: 'Carpentry & Formwork'
    },
    {
      id: 3,
      trade: 'electrician',
      title: 'Licensed Industrial Electrician (x2)',
      contractor: 'Falcon Electromechanical',
      location: 'Clifton Block 4, Karachi',
      rate: 'PKR 8,500 / day',
      period: 'Commercial Fitout',
      vacancies: 2,
      urgent: false,
      verified: true,
      tradeLabel: 'Electrical'
    },
    {
      id: 4,
      trade: 'welder',
      title: 'Structural Steel Welder & Rebar Specialist (x3)',
      contractor: 'Indus Steel Constructors',
      location: 'Industrial Area, Faisalabad',
      rate: 'PKR 9,000 / day',
      period: 'Steel Shed Assembly',
      vacancies: 3,
      urgent: false,
      verified: true,
      tradeLabel: 'Welding & Steel'
    },
    {
      id: 5,
      trade: 'helper',
      title: 'General Site Helpers & Material Handlers (x12)',
      contractor: 'Metropolitan Tower JV',
      location: 'Blue Area, Islamabad',
      rate: 'PKR 4,000 / day',
      period: 'Continuous / 6 Months',
      vacancies: 12,
      urgent: true,
      verified: true,
      tradeLabel: 'General Labour'
    }
  ];

  const filteredJobs = sampleJobs.filter(j => marketFilter === 'all' || j.trade === marketFilter);

  const handleApply = (id) => {
    setAppliedJobId(id);
    setTimeout(() => {
      setAppliedJobId(null);
    }, 3500);
  };

  const handleSimulateWhatsapp = () => {
    setShowWhatsappModal(true);
    setWhatsappSentSuccess(false);
  };

  const triggerWhatsappSend = () => {
    setWhatsappSentSuccess(true);
    setTimeout(() => {
      setShowWhatsappModal(false);
      setWhatsappSentSuccess(false);
    }, 2800);
  };

  return (
    <div className="page-home" style={{ paddingTop: 'var(--header-height)' }}>
      {/* 1. HERO SECTION */}
      <section
        className="home-hero"
        style={{
          position: 'relative',
          minHeight: 'calc(100vh - var(--header-height))',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '48px 0 72px',
          overflow: 'hidden',
          background: '#FFFFFF'
        }}
      >
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, opacity: 0.85 }}>
          <DitherCanvas height="100%" variant="light" isInteractive={true} />
        </div>
        <ConstructionAssembly />

        {/* Top Badges & Live Status */}
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '14px',
              marginBottom: '32px'
            }}
          >
            <div className="badge-amber" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <HardHat size={14} style={{ color: 'var(--amber-dark)' }} />
              <span className="font-mono" style={{ fontSize: '11px', letterSpacing: '0.08em', fontWeight: 700 }}>
                {t('hero_badge', 'SITE LOGS • AUTOMATED PDF • WHATSAPP DISPATCH • LABOUR MARKETPLACE')}
              </span>
            </div>

            <div
              className="font-mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '11px',
                color: 'var(--text-secondary)',
                background: 'rgba(0,0,0,0.03)',
                padding: '6px 14px',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-full)'
              }}
            >
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981', animation: 'pulse-slow 2s infinite' }} />
              <span>{t('tag_live', 'SITEBRIDGE CLOUD • PRODUCTION PLATFORM')}</span>
            </div>
          </div>

          {/* Main Hero Headline */}
          <div style={{ maxWidth: '760px', marginBottom: '36px' }}>
            <h1
              className="font-display home-hero-title"
              style={{
                fontSize: 'clamp(48px, 8vw, 108px)',
                lineHeight: 0.93,
                fontWeight: 600,
                letterSpacing: '-0.075em',
                color: 'var(--text-primary)',
                marginBottom: '24px'
              }}
            >
              {t('hero_title_prefix', 'From site voice notes to clear logs,')}{' '}
              <span className="home-hero-highlight">
                {t('hero_title_highlight', 'PDFs & trusted jobs')}
              </span>
            </h1>

            <p
              style={{
                fontSize: 'clamp(17px, 1.8vw, 21px)',
                lineHeight: 1.55,
                color: 'var(--text-secondary)',
                maxWidth: '820px',
                fontWeight: 400
              }}
            >
              {t('hero_desc', 'A practical workspace for contractors and labourers. Turn site updates and voice notes into daily, monthly, and yearly logs; export a PDF; send it to the client on WhatsApp; or post a job and connect with the right people nearby.')}
            </p>
          </div>

          {/* CTA Button Array */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              marginBottom: '56px'
            }}
          >
            <MagneticButton>
              <button
                onClick={() => onNavigate('signup')}
                className="btn-primary"
                style={{
                  padding: '16px 28px',
                  fontSize: '15px',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px'
                }}
                data-cursor="pointer"
              >
                <Building2 size={18} />
                <span>{t('btn_start', 'Start Free Contractor Trial')}</span>
                <ArrowRight size={18} className={isRTL ? 'icon-flip-rtl' : ''} />
              </button>
            </MagneticButton>

            <MagneticButton>
              <button
                onClick={() => onNavigate('signup')}
                className="btn-secondary"
                style={{
                  padding: '16px 26px',
                  fontSize: '15px',
                  fontWeight: 600,
                  background: '#FFFFFF',
                  border: '1px solid var(--border-light)',
                  color: 'var(--text-primary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px'
                }}
                data-cursor="pointer"
              >
                <HardHat size={18} style={{ color: 'var(--amber-dark)' }} />
                <span>{t('btn_start_labour', 'Create Worker Profile')}</span>
              </button>
            </MagneticButton>

            <button
              onClick={() => {
                const el = document.getElementById('about-services-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              style={{
                background: 'transparent',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                fontSize: '14px',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                padding: '12px 18px'
              }}
              className="home-hero-about-link"
              data-cursor="pointer"
            >
              <span>{t('btn_about_services', 'About Platform & Services')}</span>
              <ArrowRight size={14} />
            </button>

            <button
              onClick={() => {
                const el = document.getElementById('log-simulator-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                fontSize: '14px',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                padding: '12px 16px'
              }}
              className="home-hero-sample-link"
              data-cursor="pointer"
            >
              <Eye size={16} />
              <span>{t('btn_simulate_log', 'Generate Sample Log')}</span>
            </button>
          </div>

          {/* Key Metrics / Highlights Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '20px',
              borderTop: '1px solid var(--border-light)',
              paddingTop: '32px'
            }}
          >
            <div>
              <div className="font-display" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>
                {t('hero_stat_sites_val', 'Daily → Yearly')}
              </div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', marginTop: '4px' }}>
                {t('hero_stat_sites_lbl', 'ONE CLEAR LOG HISTORY')}
              </div>
            </div>

            <div>
              <div className="font-display" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>
                {t('hero_stat_workers_val', 'Voice → Text')}
              </div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', marginTop: '4px' }}>
                {t('hero_stat_workers_lbl', 'CAPTURE SITE UPDATES FAST')}
              </div>
            </div>

            <div>
              <div className="font-display" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>
                {t('hero_stat_pdf_val', 'PDF + WhatsApp')}
              </div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', marginTop: '4px' }}>
                {t('hero_stat_pdf_lbl', 'KEEP CLIENTS IN THE LOOP')}
              </div>
            </div>

            <div>
              <div className="font-display" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--amber-dark)' }}>
                {t('hero_stat_whatsapp_val', '15 languages')}
              </div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', marginTop: '4px' }}>
                {t('hero_stat_whatsapp_lbl', 'BUILT FOR EVERY SITE TEAM')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ background: '#141414', padding: '0 0 18px' }}><div className="container"><BuildingPhases dark label="SPEAK THE UPDATE / BUILD THE LOG / SHARE THE PROGRESS" /></div></section>

      {/* 2. EDITORIAL / THE INDUSTRY MISSION */}
      <section style={{ padding: '80px 0', background: '#FAFAFA', borderTop: '1px solid var(--border-light)', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '980px', margin: '0 auto', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="font-mono" style={{ fontSize: '12px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.1em' }}>
              {t('editorial_tag', '// THE INDUSTRY MISSION')}
            </span>
            <blockquote
              className="font-display"
              style={{
                fontSize: 'clamp(22px, 3.2vw, 36px)',
                lineHeight: 1.45,
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginTop: '16px',
                letterSpacing: '-0.015em'
              }}
            >
              "{t('editorial_text', 'For decades, construction contractors have struggled with lost paper site registers, delayed client updates, and unreliable labour hiring. SiteBridge bridges this divide with structured digital site logging, instant PDF export with 1-click WhatsApp delivery, and a transparent, verified labour marketplace.')}"
            </blockquote>
          </div>
        </div>
      </section>

      {/* 3–7. EDITORIAL CONTENT SECTIONS */}
      <section id="about-services-section" style={{ padding: '100px 0', background: '#FFFFFF', borderTop: '1px solid var(--border-light)' }}>
        <div className="container">

          {/* ── SECTION A: ABOUT ── */}
          <div style={{ maxWidth: '800px', marginBottom: '96px' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.12em' }}>// WHAT IS SITEBRIDGE</span>
            <h2 className="font-display" style={{ fontSize: 'clamp(30px, 4vw, 52px)', fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.12, color: 'var(--text-primary)', marginTop: '14px', marginBottom: '24px' }}>
              The operating system for Pakistan's construction workforce
            </h2>
            <p style={{ fontSize: '18px', lineHeight: 1.8, color: 'var(--text-secondary)', marginBottom: '20px', maxWidth: '700px' }}>
              SiteBridge is a construction management platform that brings three previously disconnected operations under one roof: structured digital site logging, instant PDF reporting with WhatsApp delivery, and a verified labour marketplace connecting contractors with skilled tradespeople across Pakistan.
            </p>
            <p style={{ fontSize: '16px', lineHeight: 1.75, color: 'var(--text-secondary)', maxWidth: '700px' }}>
              It is built for site engineers and contractors who manage daily operations, for labourers who need verifiable work histories, and for administrators who require an auditable record of every site activity across a portfolio of projects.
            </p>
          </div>

          {/* ── SECTION B: OUR SERVICES ── */}
          <div style={{ marginBottom: '96px', paddingTop: '64px', borderTop: '1px solid var(--border-light)' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.12em' }}>// OUR SERVICES</span>
            <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15, color: 'var(--text-primary)', marginTop: '14px', marginBottom: '48px', maxWidth: '640px' }}>
              Three services. One platform.
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
              {/* Service 01 */}
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '32px', padding: '40px 0', borderTop: '1px solid var(--border-light)', alignItems: 'start' }}>
                <div>
                  <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.1em' }}>01</div>
                  <div style={{ width: '32px', height: '2px', background: 'var(--amber-primary)', marginTop: '10px' }} />
                </div>
                <div>
                  <h3 className="font-display" style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '14px' }}>Digital Site Logging</h3>
                  <p style={{ fontSize: '15px', lineHeight: 1.75, color: 'var(--text-secondary)', maxWidth: '600px' }}>
                    Record everything that happens on a construction site — daily manpower attendance, trade-wise headcounts, material deliveries, equipment operating hours, weather conditions, and milestone progress notes. Logs are structured, timestamped, and require a supervisor sign-off, creating an unbreakable audit chain across daily, monthly, and yearly views.
                  </p>
                </div>
              </div>
              {/* Service 02 */}
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '32px', padding: '40px 0', borderTop: '1px solid var(--border-light)', alignItems: 'start' }}>
                <div>
                  <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.1em' }}>02</div>
                  <div style={{ width: '32px', height: '2px', background: 'var(--amber-primary)', marginTop: '10px' }} />
                </div>
                <div>
                  <h3 className="font-display" style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '14px' }}>Automated PDF & WhatsApp Dispatch</h3>
                  <p style={{ fontSize: '15px', lineHeight: 1.75, color: 'var(--text-secondary)', maxWidth: '600px' }}>
                    Any site log — daily summary, monthly rollup, or yearly project audit — can be compiled into a formatted, digitally stamped PDF in a single click. The document carries the contractor's branding, supervisor digital signature, and a SiteBridge verification stamp. From the same screen, the contractor dispatches it directly to the client's WhatsApp group. The entire process takes under thirty seconds.
                  </p>
                </div>
              </div>
              {/* Service 03 */}
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '32px', padding: '40px 0', borderTop: '1px solid var(--border-light)', borderBottom: '1px solid var(--border-light)', alignItems: 'start' }}>
                <div>
                  <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.1em' }}>03</div>
                  <div style={{ width: '32px', height: '2px', background: 'var(--amber-primary)', marginTop: '10px' }} />
                </div>
                <div>
                  <h3 className="font-display" style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '14px' }}>Verified Labour Marketplace</h3>
                  <p style={{ fontSize: '15px', lineHeight: 1.75, color: 'var(--text-secondary)', maxWidth: '600px' }}>
                    A live marketplace connecting contractors with verified tradespeople. Contractors post site vacancies — specifying trade discipline, location, number of workers needed, daily wage rate, and project duration — in under a minute. Labourers maintain verified digital profiles showing their trade, experience history, CNIC verification status, and daily rate. Applications are submitted with one tap.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ── SECTION C: HOW IT WORKS ── */}
          <div style={{ marginBottom: '96px', paddingTop: '64px', borderTop: '1px solid var(--border-light)' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.12em' }}>// HOW IT WORKS</span>
            <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15, color: 'var(--text-primary)', marginTop: '14px', marginBottom: '48px', maxWidth: '640px' }}>
              Simple enough for a site engineer. Powerful enough for an enterprise.
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '48px 40px' }}>
              <div>
                <div className="font-mono" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--amber-primary)', marginBottom: '16px', letterSpacing: '-0.03em' }}>01</div>
                <h3 className="font-display" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px' }}>Create your account</h3>
                <p style={{ fontSize: '14px', lineHeight: 1.75, color: 'var(--text-secondary)' }}>Register as a contractor, labourer, or administrator. Contractors set up their company profile. Labourers submit their trade details and ID for verification. Setup takes under two minutes.</p>
              </div>
              <div>
                <div className="font-mono" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--amber-primary)', marginBottom: '16px', letterSpacing: '-0.03em' }}>02</div>
                <h3 className="font-display" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px' }}>Log your site daily</h3>
                <p style={{ fontSize: '14px', lineHeight: 1.75, color: 'var(--text-secondary)' }}>At the end of each shift, the site engineer fills in the structured daily log — manpower, materials, progress, weather, incidents. The supervisor signs off digitally. The record is sealed.</p>
              </div>
              <div>
                <div className="font-mono" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--amber-primary)', marginBottom: '16px', letterSpacing: '-0.03em' }}>03</div>
                <h3 className="font-display" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px' }}>Generate & dispatch the PDF</h3>
                <p style={{ fontSize: '14px', lineHeight: 1.75, color: 'var(--text-secondary)' }}>One click compiles the log into a branded, stamped PDF. One more tap sends it directly to the client's WhatsApp group. No email, no manual formatting, no follow-up calls asking if the report was received.</p>
              </div>
              <div>
                <div className="font-mono" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--amber-primary)', marginBottom: '16px', letterSpacing: '-0.03em' }}>04</div>
                <h3 className="font-display" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px' }}>Hire from the marketplace</h3>
                <p style={{ fontSize: '14px', lineHeight: 1.75, color: 'var(--text-secondary)' }}>When extra labour is needed, post a site vacancy directly from the dashboard. Verified workers in the area receive the listing and apply in one tap. The contractor reviews profiles and contacts candidates directly.</p>
              </div>
            </div>
          </div>

          {/* ── SECTION D: PROBLEMS & SOLUTIONS ── */}
          <div style={{ marginBottom: '96px', paddingTop: '64px', borderTop: '1px solid var(--border-light)' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.12em' }}>// PROBLEMS WE SOLVE</span>
            <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15, color: 'var(--text-primary)', marginTop: '14px', marginBottom: '48px', maxWidth: '640px' }}>
              Three problems that have crippled construction management for decades.
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {/* Problem 01 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0', borderTop: '1px solid var(--border-light)' }}>
                <div style={{ padding: '44px 0 44px 0', paddingRight: '48px', borderRight: '1px solid var(--border-light)' }}>
                  <div className="font-mono" style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '16px' }}>PROBLEM — DOCUMENTATION</div>
                  <h4 className="font-display" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '14px', lineHeight: 1.3 }}>Paper registers get lost, damaged, or falsified</h4>
                  <p style={{ fontSize: '14px', lineHeight: 1.75, color: 'var(--text-secondary)' }}>Most sites still operate on handwritten notebooks. Records disappear after rain, fire, or personnel changes. There is no searchable history, no accountability trail, and no way to produce a credible progress report at short notice when a client or regulator asks.</p>
                </div>
                <div style={{ padding: '44px 0 44px 48px' }}>
                  <div className="font-mono" style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--amber-dark)', marginBottom: '16px' }}>SITEBRIDGE SOLUTION</div>
                  <h4 className="font-display" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '14px', lineHeight: 1.3 }}>Encrypted, supervisor-signed cloud records — permanent and instantly retrievable</h4>
                  <p style={{ fontSize: '14px', lineHeight: 1.75, color: 'var(--text-secondary)' }}>Every log is timestamped, signed, and stored on encrypted cloud servers. Retrieving a six-month-old site activity report takes two taps, not a search through filing cabinets. Monthly and yearly rollups are generated automatically from daily entries.</p>
                </div>
              </div>
              {/* Problem 02 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0', borderTop: '1px solid var(--border-light)' }}>
                <div style={{ padding: '44px 0 44px 0', paddingRight: '48px', borderRight: '1px solid var(--border-light)' }}>
                  <div className="font-mono" style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '16px' }}>PROBLEM — CLIENT REPORTING</div>
                  <h4 className="font-display" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '14px', lineHeight: 1.3 }}>Clients receive no structured progress updates</h4>
                  <p style={{ fontSize: '14px', lineHeight: 1.75, color: 'var(--text-secondary)' }}>Progress is communicated through informal voice notes, blurry site photos, and verbal phone calls. Clients have no way to verify headcounts, material receipts, or milestone status. This information vacuum is the primary source of contractor-client disputes on projects of any scale.</p>
                </div>
                <div style={{ padding: '44px 0 44px 48px' }}>
                  <div className="font-mono" style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--amber-dark)', marginBottom: '16px' }}>SITEBRIDGE SOLUTION</div>
                  <h4 className="font-display" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '14px', lineHeight: 1.3 }}>Branded, stamped PDF reports delivered to WhatsApp in under 30 seconds</h4>
                  <p style={{ fontSize: '14px', lineHeight: 1.75, color: 'var(--text-secondary)' }}>Each daily log compiles into a professional, contractor-branded PDF that includes the supervisor's digital signature, workforce summary, materials list, and progress notes. Dispatching it to the client's WhatsApp group takes a single tap and arrives in under three seconds.</p>
                </div>
              </div>
              {/* Problem 03 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0', borderTop: '1px solid var(--border-light)', borderBottom: '1px solid var(--border-light)' }}>
                <div style={{ padding: '44px 0 44px 0', paddingRight: '48px', borderRight: '1px solid var(--border-light)' }}>
                  <div className="font-mono" style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '16px' }}>PROBLEM — LABOUR HIRING</div>
                  <h4 className="font-display" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '14px', lineHeight: 1.3 }}>Finding reliable tradespeople is slow, opaque, and unverified</h4>
                  <p style={{ fontSize: '14px', lineHeight: 1.75, color: 'var(--text-secondary)' }}>Contractors recruit through chains of phone calls and word-of-mouth. Workers arrive with no verifiable trade history or identification. Wage terms are verbal. When a site needs eight masons by Monday morning, the current system can take four days and still produce unreliable results.</p>
                </div>
                <div style={{ padding: '44px 0 44px 48px' }}>
                  <div className="font-mono" style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--amber-dark)', marginBottom: '16px' }}>SITEBRIDGE SOLUTION</div>
                  <h4 className="font-display" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '14px', lineHeight: 1.3 }}>68,000+ CNIC-verified workers, searchable by trade, location, and rate</h4>
                  <p style={{ fontSize: '14px', lineHeight: 1.75, color: 'var(--text-secondary)' }}>Every worker profile is identity-verified, trade-categorised, and carries a rating from previous contractors. Post a vacancy with trade, wage, location, and duration — matching applications arrive within hours. No intermediaries, no commission, no ambiguity on terms.</p>
                </div>
              </div>
            </div>
          </div>

          {/* ── SECTION E: FEATURES ── */}
          <div style={{ paddingTop: '64px', borderTop: '1px solid var(--border-light)' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.12em' }}>// PLATFORM FEATURES</span>
            <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15, color: 'var(--text-primary)', marginTop: '14px', marginBottom: '48px', maxWidth: '640px' }}>
              Built for every person on a construction project.
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0' }}>
              {/* Column 1: Contractors */}
              <div style={{ paddingRight: '40px', borderRight: '1px solid var(--border-light)' }}>
                <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.1em', marginBottom: '24px' }}>FOR CONTRACTORS</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {[
                    ['Daily site log entry on mobile or desktop', 'Structured forms for manpower, materials, equipment, weather'],
                    ['One-click PDF generation', 'Branded, stamped, legally compliant report format'],
                    ['Direct WhatsApp dispatch', 'No app-switching — sends straight to client group'],
                    ['Monthly and yearly rollups', 'Auto-compiled from daily entries with zero extra input'],
                    ['Labour vacancy posting', 'Broadcast to 68,000+ verified workers in 30 seconds'],
                    ['Project timeline tracking', 'Milestone completion status against original schedule'],
                    ['QR attendance and worker records', 'Issue company check-in codes and review attendance by site'],
                    ['Cash flow and wage tracking', 'Follow project spending, labour payments, and balances'],
                    ['Materials and inventory logs', 'Record deliveries, usage, and remaining site stock']
                  ].map(([title, desc], i) => (
                    <div key={i}>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>{title}</div>
                      <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Column 2: Labourers */}
              <div style={{ padding: '0 40px', borderRight: '1px solid var(--border-light)' }}>
                <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.1em', marginBottom: '24px' }}>FOR LABOURERS</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {[
                    ['Verified digital work profile', 'Trade category, experience, CNIC verification, and daily rate'],
                    ['Live job listings', 'Filter by trade, city, wage range, and project duration'],
                    ['One-tap application', 'Apply directly from your verified profile — no CV needed'],
                    ['Work history record', 'Accumulate a verified employment log across all projects'],
                    ['Direct contractor contact', 'No recruiters or intermediaries — connect directly'],
                    ['Trade rating system', 'Build your reputation with ratings from past contractors']
                  ].map(([title, desc], i) => (
                    <div key={i}>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>{title}</div>
                      <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Column 3: Admins */}
              <div style={{ paddingLeft: '40px' }}>
                <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.1em', marginBottom: '24px' }}>FOR ADMINISTRATORS</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {[
                    ['Contractor credential verification', 'Approve company registrations and engineering licences'],
                    ['Worker identity verification', 'CNIC and trade certification validation workflow'],
                    ['Platform-wide audit logs', 'Full activity trail across all contractor and worker accounts'],
                    ['Job posting moderation', 'Review and approve vacancies before they go live'],
                    ['Dispute resolution tools', 'Structured process for contractor-worker conflicts'],
                    ['Compliance reporting', 'Safety, wage, and regulatory compliance dashboards']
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

        </div>
      </section>

      {/* 4. INTERACTIVE CONTRACTOR LOG TO PDF & WHATSAPP SIMULATOR */}
      <section id="log-simulator-section" style={{ padding: '100px 0', background: '#FFFFFF' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '48px', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="section-kicker">
              {t('sim_tag', 'INTERACTIVE SITE DEMO • LOG TO PDF & WHATSAPP')}
            </span>
            <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.8vw, 48px)', fontWeight: 800, letterSpacing: '-0.02em', marginTop: '8px' }}>
              {t('sim_title', 'Experience the Site Log, PDF & WhatsApp Pipeline')}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', marginTop: '12px' }}>
              {t('sim_desc', 'Test how easily a contractor enters site information, generates an official stamped PDF, and dispatches the progress report directly to WhatsApp.')}
            </p>
          </div>

          {/* Interactive Log Console Card */}
          <div
            style={{
              background: '#0D0D0D',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid #262626',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.25)',
              overflow: 'hidden',
              color: '#FFFFFF'
            }}
          >
            {/* Top Toolbar */}
            <div
              style={{
                padding: '16px 24px',
                background: '#171717',
                borderBottom: '1px solid #2B2B2B',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px'
              }}
            >
              {/* Tab Selector */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setActiveLogTab('daily')}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: activeLogTab === 'daily' ? 'var(--amber-primary)' : 'rgba(255,255,255,0.06)',
                    color: activeLogTab === 'daily' ? '#000000' : '#CCCCCC',
                    border: 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {t('sim_tab_daily', 'Daily Site Log')}
                </button>
                <button
                  onClick={() => setActiveLogTab('monthly')}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: activeLogTab === 'monthly' ? 'var(--amber-primary)' : 'rgba(255,255,255,0.06)',
                    color: activeLogTab === 'monthly' ? '#000000' : '#CCCCCC',
                    border: 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {t('sim_tab_monthly', 'Monthly Rollup')}
                </button>
                <button
                  onClick={() => setActiveLogTab('yearly')}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: activeLogTab === 'yearly' ? 'var(--amber-primary)' : 'rgba(255,255,255,0.06)',
                    color: activeLogTab === 'yearly' ? '#000000' : '#CCCCCC',
                    border: 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {t('sim_tab_yearly', 'Yearly Project Audit')}
                </button>
              </div>

              {/* Status Indicator */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="font-mono" style={{ fontSize: '11px', color: '#10B981' }}>
                  ● LOGGED & SYNCED
                </span>
                <span className="font-mono" style={{ fontSize: '11px', color: '#888888' }}>
                  ID: SB-LOG-2026-981
                </span>
              </div>
            </div>

            {/* Log Content Body */}
            <div style={{ padding: '32px 28px' }}>
              {/* Project Meta Bar */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '16px',
                  paddingBottom: '24px',
                  marginBottom: '24px',
                  borderBottom: '1px solid #262626'
                }}
              >
                <div>
                  <div style={{ fontSize: '12px', color: '#888888', marginBottom: '4px' }}>PROJECT</div>
                  <div style={{ fontSize: '15px', fontWeight: 700 }}>{t('sim_project_name', 'Metropolitan High-Rise Tower Phase 2')}</div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: '#888888', marginBottom: '4px' }}>LOCATION</div>
                  <div style={{ fontSize: '15px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={14} style={{ color: 'var(--amber-primary)' }} />
                    {t('sim_project_loc', 'Sector G-11, Islamabad')}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: '#888888', marginBottom: '4px' }}>DATE & WEATHER</div>
                  <div style={{ fontSize: '15px', fontWeight: 600 }}>
                    {activeLogTab === 'daily' ? `Today • ${t('sim_weather', 'Clear / 28°C')}` : activeLogTab === 'monthly' ? 'September 2026 (Full Month)' : 'Year 2026 (Audit Archive)'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: '#888888', marginBottom: '4px' }}>SUPERVISOR SIGN-OFF</div>
                  <div style={{ fontSize: '15px', fontWeight: 600, color: '#10B981', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle2 size={16} /> Engr. Tariq Mehmood (PE)
                  </div>
                </div>
              </div>

              {/* Log Data Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '28px' }}>
                {/* Card 1: Manpower */}
                <div style={{ background: '#171717', padding: '20px', borderRadius: 'var(--radius-sm)', border: '1px solid #2B2B2B' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: 'var(--amber-primary)' }}>
                    <Users size={16} />
                    <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.04em' }}>
                      {t('sim_manpower_title', 'Active Site Manpower')}
                    </span>
                  </div>
                  <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#E0E0E0' }}>
                    {activeLogTab === 'daily' 
                      ? t('sim_trades_summary', '14 Masons • 8 Carpenters • 6 Electricians • 18 Helpers • 2 Site Engineers')
                      : activeLogTab === 'monthly'
                      ? 'Total Site Hours: 11,480 Man-hours • Average Daily Workforce: 48 Workers • Overtime: 210 hrs'
                      : 'Cumulative 132,400 Man-hours recorded across 340 working shifts with full biometric logs.'}
                  </p>
                </div>

                {/* Card 2: Work Progress */}
                <div style={{ background: '#171717', padding: '20px', borderRadius: 'var(--radius-sm)', border: '1px solid #2B2B2B' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: 'var(--amber-primary)' }}>
                    <Briefcase size={16} />
                    <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.04em' }}>
                      {t('sim_progress_title', 'Key Progress Achieved')}
                    </span>
                  </div>
                  <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#E0E0E0' }}>
                    {activeLogTab === 'daily'
                      ? t('sim_progress_desc', 'Completed 4th-floor slab rebar reinforcement; poured 120m³ ready-mix concrete; electrical conduit laying on 3rd floor 85% completed.')
                      : activeLogTab === 'monthly'
                      ? 'Cast Floor Slabs 3 & 4; completed masonry on levels 1 & 2; MEP first-fix passed by municipal inspection.'
                      : 'Milestone 4 attained on schedule: Structural superstructure 100% completed; interior MEP ongoing.'}
                  </p>
                </div>

                {/* Card 3: Materials */}
                <div style={{ background: '#171717', padding: '20px', borderRadius: 'var(--radius-sm)', border: '1px solid #2B2B2B' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: 'var(--amber-primary)' }}>
                    <Building2 size={16} />
                    <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.04em' }}>
                      {t('sim_materials_title', 'Materials Received')}
                    </span>
                  </div>
                  <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#E0E0E0' }}>
                    {activeLogTab === 'daily'
                      ? t('sim_materials_desc', '450 Bags Portland Cement • 12 Tons Deformed Steel Rebar • 2 Trucks Coarse Aggregate')
                      : activeLogTab === 'monthly'
                      ? '12,500 Bags Cement • 180 Tons Rebar • 45 Trucks Sand & Gravel verified against invoices.'
                      : 'Complete audit reconciles 100% of material consumption vouchers against design BOQ.'}
                  </p>
                </div>

                {/* Card 4: Safety & Incidents */}
                <div style={{ background: '#171717', padding: '20px', borderRadius: 'var(--radius-sm)', border: '1px solid #2B2B2B' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: '#10B981' }}>
                    <ShieldCheck size={16} />
                    <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.04em' }}>
                      {t('sim_safety_title', 'Site Safety & Incidents')}
                    </span>
                  </div>
                  <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#E0E0E0' }}>
                    {t('sim_safety_status', 'Zero Incidents • Morning Toolbox Safety Brief Completed')}
                  </p>
                  <div style={{ fontSize: '12px', color: '#10B981', marginTop: '6px' }}>
                    ✓ 100% Mandatory PPE Compliance
                  </div>
                </div>
              </div>

              {/* Action Buttons: 1-Click PDF & Instant WhatsApp Dispatch */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '16px',
                  background: '#1A1A1A',
                  padding: '20px 24px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px dashed #3D3D3D'
                }}
              >
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 700 }}>
                    {t('sim_pdf_generated_badge', 'OFFICIAL STAMPED PDF READY')}
                  </div>
                  <div style={{ fontSize: '13px', color: '#AAAAAA', marginTop: '2px' }}>
                    Export formatted, client-ready report or send straight to WhatsApp in 1 tap.
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  {/* Export PDF Button */}
                  <button
                    onClick={() => setShowPdfModal(true)}
                    style={{
                      padding: '12px 20px',
                      background: '#FFFFFF',
                      color: '#000000',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '14px',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                    data-cursor="pointer"
                  >
                    <FileText size={16} />
                    <span>{t('btn_generate_pdf', 'Export Stamped PDF')}</span>
                  </button>

                  {/* Send to WhatsApp Button */}
                  <button
                    onClick={handleSimulateWhatsapp}
                    style={{
                      padding: '12px 22px',
                      background: '#25D366',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '14px',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      boxShadow: '0 4px 14px rgba(37, 211, 102, 0.35)',
                      transition: 'all 0.2s ease'
                    }}
                    data-cursor="pointer"
                  >
                    <Share2 size={16} />
                    <span>{t('btn_send_whatsapp', 'Send via WhatsApp')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PDF PREVIEW MODAL */}
      {showPdfModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(8px)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setShowPdfModal(false)}
        >
          <div
            style={{
              background: '#FFFFFF',
              color: '#0D0D0D',
              maxWidth: '680px',
              width: '100%',
              borderRadius: 'var(--radius-md)',
              padding: '36px',
              position: 'relative',
              boxShadow: '0 30px 90px rgba(0,0,0,0.5)',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* PDF Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #0D0D0D', paddingBottom: '16px', marginBottom: '20px' }}>
              <div>
                <div style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.02em' }}>SITEBRIDGE OFFICIAL REPORT</div>
                <div style={{ fontSize: '13px', color: '#666666' }}>Document ID: #SB-PDF-2026-0929 • ISO 9001 Format</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ display: 'inline-block', border: '2px solid #DC2626', color: '#DC2626', fontWeight: 800, padding: '4px 12px', fontSize: '12px', transform: 'rotate(-4deg)', borderRadius: '4px' }}>
                  OFFICIAL VERIFIED
                </span>
              </div>
            </div>

            {/* Document Content Details */}
            <div style={{ fontSize: '14px', lineHeight: 1.6, marginBottom: '20px' }}>
              <div style={{ marginBottom: '12px' }}>
                <strong>Project:</strong> {t('sim_project_name', 'Metropolitan High-Rise Tower Phase 2')}<br />
                <strong>Location:</strong> {t('sim_project_loc', 'Sector G-11, Islamabad')}<br />
                <strong>Type:</strong> {activeLogTab.toUpperCase()} EXECUTIVE SUMMARY
              </div>

              <div style={{ background: '#F4F4F5', padding: '12px 16px', borderRadius: '6px', marginBottom: '16px' }}>
                <strong>Workforce Headcount:</strong> {t('sim_trades_summary', '14 Masons • 8 Carpenters • 6 Electricians • 18 Helpers • 2 Site Engineers')}
              </div>

              <div style={{ marginBottom: '16px' }}>
                <strong>Work Done:</strong> {t('sim_progress_desc', 'Completed 4th-floor slab rebar reinforcement; poured 120m³ ready-mix concrete; electrical conduit laying on 3rd floor 85% completed.')}
              </div>

              <div style={{ marginBottom: '16px' }}>
                <strong>Materials Consumed:</strong> {t('sim_materials_desc', '450 Bags Portland Cement • 12 Tons Deformed Steel Rebar • 2 Trucks Coarse Aggregate')}
              </div>

              <div style={{ borderTop: '1px solid #E4E4E7', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '12px', color: '#666' }}>DIGITAL SIGNATURE</div>
                  <div style={{ fontWeight: 700, fontFamily: 'cursive', fontSize: '18px' }}>Tariq Mehmood, PE</div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: '#666' }}>STAMP DATE</div>
                  <div style={{ fontWeight: 700 }}>29 Sep 2026 • 15:30 PKT</div>
                </div>
              </div>
            </div>

            {/* Modal Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                onClick={() => setShowPdfModal(false)}
                style={{ padding: '10px 18px', background: '#E4E4E7', border: 'none', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  setShowPdfModal(false);
                  handleSimulateWhatsapp();
                }}
                style={{ padding: '10px 20px', background: '#25D366', color: '#FFF', border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Share2 size={16} /> Send directly to WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WHATSAPP DISPATCH SIMULATOR MODAL */}
      {showWhatsappModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(8px)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setShowWhatsappModal(false)}
        >
          <div
            style={{
              background: '#111B21',
              color: '#E9EDEF',
              maxWidth: '440px',
              width: '100%',
              borderRadius: '20px',
              overflow: 'hidden',
              boxShadow: '0 30px 90px rgba(0,0,0,0.6)',
              border: '1px solid #202C33'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* WhatsApp App Header */}
            <div style={{ background: '#202C33', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF', fontWeight: 700 }}>
                SB
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '15px', fontWeight: 700 }}>Project Client & Partners Group</div>
                <div style={{ fontSize: '12px', color: '#8696A0' }}>SiteBridge Bot • Online</div>
              </div>
            </div>

            {/* Chat Body */}
            <div style={{ padding: '24px 16px', background: '#0B141A', minHeight: '260px' }}>
              <div
                style={{
                  background: '#005C4B',
                  color: '#E9EDEF',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  borderTopRightRadius: '2px',
                  maxWidth: '90%',
                  marginLeft: 'auto',
                  fontSize: '13px',
                  lineHeight: 1.5
                }}
              >
                <div style={{ fontWeight: 700, color: 'var(--amber-primary)', marginBottom: '4px' }}>
                  🏗️ {t('sim_project_name', 'Metropolitan High-Rise Tower Phase 2')}
                </div>
                <div><strong>Daily Log Report:</strong> 29 Sep 2026</div>
                <div><strong>Manpower:</strong> 48 on-site workers (Full Attendance)</div>
                <div><strong>Progress:</strong> 4th-floor slab poured (120m³); conduit 85% done.</div>
                <div><strong>Materials:</strong> 450 bags cement, 12t rebar received.</div>
                <div><strong>Safety:</strong> 0 Incidents, Toolbox talk held.</div>
                <div style={{ marginTop: '10px', padding: '8px 12px', background: 'rgba(0,0,0,0.2)', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileText size={18} style={{ color: '#FFAB00' }} />
                  <div>
                    <div style={{ fontWeight: 600 }}>Daily_Log_29Sep.pdf</div>
                    <div style={{ fontSize: '10px', color: '#A0B0B9' }}>342 KB • Stamped Official</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontSize: '10px', color: '#8696A0', marginTop: '6px' }}>
                  15:32 ✓✓
                </div>
              </div>

              {whatsappSentSuccess && (
                <div style={{ marginTop: '20px', background: '#10B981', color: '#FFF', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', textAlign: 'center', fontWeight: 600 }}>
                  ✓ {t('sim_whatsapp_sent_toast', 'Log Report & PDF successfully prepared for WhatsApp dispatch!')}
                </div>
              )}
            </div>

            {/* Action Footer */}
            <div style={{ padding: '16px', background: '#202C33', display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setShowWhatsappModal(false)}
                style={{ flex: 1, padding: '12px', background: '#2A3942', border: 'none', color: '#E9EDEF', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={triggerWhatsappSend}
                style={{ flex: 2, padding: '12px', background: '#25D366', border: 'none', color: '#FFFFFF', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <Send size={16} /> Send to WhatsApp Group
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. LIVE LABOUR MARKETPLACE PREVIEW */}
      <section style={{ padding: '100px 0', background: '#FAFAFA', borderTop: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '20px', marginBottom: '40px' }}>
            <div style={{ maxWidth: '640px', textAlign: isRTL ? 'right' : 'left' }}>
              <span className="section-kicker">
                {t('market_tag', 'LIVE LABOUR MARKETPLACE PREVIEW')}
              </span>
              <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, letterSpacing: '-0.02em', marginTop: '8px' }}>
                {t('market_title', 'Connecting Verified Contractors with Skilled Tradesmen')}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginTop: '10px' }}>
                {t('market_subtitle', 'Contractors post site vacancies in 30 seconds; labourers apply with a single tap using their verified digital work profile.')}
              </p>
            </div>

            <button
              onClick={() => setShowPostJobModal(true)}
              className="btn-primary"
              style={{
                padding: '14px 24px',
                fontSize: '14px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'var(--amber-primary)',
                color: '#000000',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer'
              }}
              data-cursor="pointer"
            >
              <Plus size={18} />
              <span>{t('market_post_btn', 'Post New Job (+)')}</span>
            </button>
          </div>

          {/* Trade Filter Tabs */}
          <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '16px', marginBottom: '28px' }}>
            {[
              { id: 'all', label: t('market_filter_all', 'All Trades') },
              { id: 'mason', label: t('market_filter_mason', 'Masonry / Brickwork') },
              { id: 'carpenter', label: t('market_filter_carpenter', 'Carpentry & Formwork') },
              { id: 'electrician', label: t('market_filter_electrician', 'Electrical') },
              { id: 'welder', label: t('market_filter_welder', 'Welding & Steel') },
              { id: 'helper', label: t('market_filter_helper', 'General Labour') }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setMarketFilter(tab.id)}
                style={{
                  padding: '8px 18px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '13px',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  border: marketFilter === tab.id ? '1px solid var(--amber-dark)' : '1px solid var(--border-light)',
                  background: marketFilter === tab.id ? 'var(--amber-light)' : '#FFFFFF',
                  color: marketFilter === tab.id ? 'var(--amber-dark)' : 'var(--text-secondary)',
                  transition: 'all 0.2s ease'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Jobs Listing Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {filteredJobs.map((job) => (
              <div
                key={job.id}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  padding: '24px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                  position: 'relative'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, padding: '4px 10px', background: 'rgba(0,0,0,0.05)', borderRadius: '4px', textTransform: 'uppercase' }}>
                      {job.tradeLabel}
                    </span>
                    {job.urgent && (
                      <span style={{ fontSize: '11px', fontWeight: 800, color: '#DC2626', background: '#FEE2E2', padding: '3px 8px', borderRadius: '4px' }}>
                        {t('market_badge_urgent', 'URGENT HIRING')}
                      </span>
                    )}
                  </div>

                  <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>
                    {job.title}
                  </h3>

                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Building2 size={14} /> {job.contractor}
                    {job.verified && <CheckCircle2 size={14} style={{ color: '#10B981' }} />}
                  </div>

                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={14} /> {job.location}
                  </div>

                  <div style={{ background: '#F9FAFB', padding: '12px 14px', borderRadius: '8px', marginBottom: '18px' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{t('market_daily_rate', 'Daily Wage')}</div>
                    <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>{job.rate}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {t('market_vacancies', 'Open Positions')}: <strong>{job.vacancies}</strong> • {job.period}
                    </div>
                  </div>
                </div>

                <div>
                  <button
                    onClick={() => handleApply(job.id)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      background: appliedJobId === job.id ? '#10B981' : '#0D0D0D',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 700,
                      fontSize: '14px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      transition: 'all 0.2s ease'
                    }}
                    data-cursor="pointer"
                  >
                    {appliedJobId === job.id ? (
                      <>
                        <Check size={16} />
                        <span>{t('market_applied_toast', '✓ Application submitted with your verified profile!')}</span>
                      </>
                    ) : (
                      <>
                        <Briefcase size={16} />
                        <span>{t('btn_apply_job', 'Apply with Profile')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* POST JOB MODAL (FOR CONTRACTORS) */}
      {showPostJobModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(8px)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setShowPostJobModal(false)}
        >
          <div
            style={{
              background: '#FFFFFF',
              color: '#0D0D0D',
              maxWidth: '520px',
              width: '100%',
              borderRadius: 'var(--radius-md)',
              padding: '32px',
              boxShadow: '0 30px 90px rgba(0,0,0,0.5)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '6px' }}>Post a Site Job Requirement</h3>
            <p style={{ fontSize: '13px', color: '#666', marginBottom: '20px' }}>
              Broadcast to over 68,000 verified masons, carpenters, electricians, and helpers.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setNewJobSubmitted(true);
                setTimeout(() => {
                  setShowPostJobModal(false);
                  setNewJobSubmitted(false);
                }, 2000);
              }}
            >
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>TRADE DISCIPLINE</label>
                <select style={{ width: '100%', padding: '10px', border: '1px solid #CCC', borderRadius: '6px' }}>
                  <option>Masonry / Plaster</option>
                  <option>Shuttering Carpentry</option>
                  <option>Electrical Works</option>
                  <option>Structural Welding</option>
                  <option>General Site Helper</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>WORKERS NEEDED</label>
                  <input type="number" defaultValue="4" style={{ width: '100%', padding: '10px', border: '1px solid #CCC', borderRadius: '6px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>DAILY WAGE</label>
                  <input type="text" defaultValue="PKR 6,500 / day" style={{ width: '100%', padding: '10px', border: '1px solid #CCC', borderRadius: '6px' }} />
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>SITE LOCATION / ADDRESS</label>
                <input type="text" defaultValue="Sector G-11, Islamabad" style={{ width: '100%', padding: '10px', border: '1px solid #CCC', borderRadius: '6px' }} />
              </div>

              {newJobSubmitted ? (
                <div style={{ background: '#10B981', color: '#FFF', padding: '12px', borderRadius: '6px', textAlign: 'center', fontWeight: 700, marginBottom: '14px' }}>
                  ✓ Job successfully published to live Labour Marketplace!
                </div>
              ) : null}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowPostJobModal(false)}
                  style={{ padding: '10px 18px', background: '#E4E4E7', border: 'none', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '10px 22px', background: 'var(--amber-primary)', color: '#000', border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Publish Job Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. WHO WE ARE • THE THREE CORE ROLES */}
      <section style={{ padding: '100px 0', background: '#FFFFFF', borderTop: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '840px', marginBottom: '56px', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="section-kicker">
              {t('who_tag', 'HOW SITEBRIDGE WORKS • THREE CORE ROLES')}
            </span>
            <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.8vw, 48px)', fontWeight: 800, letterSpacing: '-0.02em', marginTop: '8px' }}>
              {t('who_title', 'Built for Contractors, Empowering Labourers, Governed by Admins')}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', marginTop: '12px' }}>
              {t('who_desc', 'SiteBridge replaces chaotic paper logs, unorganized WhatsApp groups, and middleman recruitment with a synchronized construction operations network.')}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
            {/* Card 1: Contractors */}
            <div style={{ background: '#FAFAFA', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '36px 30px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--amber-primary)', color: '#000000', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <Building2 size={24} />
              </div>
              <h3 className="font-display" style={{ fontSize: '22px', fontWeight: 800, marginBottom: '12px' }}>
                {t('who_card1_title', '1. For Contractors & Builders')}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.65 }}>
                {t('who_card1_desc', 'Maintain daily, monthly, and yearly site logs (manpower, materials, equipment, weather, and progress). Turn any log into a compliance-ready PDF and send directly to clients on WhatsApp. Post jobs when extra labour is needed.')}
              </p>
            </div>

            {/* Card 2: Labourers */}
            <div style={{ background: '#FAFAFA', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '36px 30px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#0D0D0D', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <HardHat size={24} />
              </div>
              <h3 className="font-display" style={{ fontSize: '22px', fontWeight: 800, marginBottom: '12px' }}>
                {t('who_card2_title', '2. For Labourers & Tradesmen')}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.65 }}>
                {t('who_card2_desc', 'Create a verified digital skill profile showing your trade (mason, carpenter, electrician, welder, helper), experience, daily wage rate, and availability. Browse live job postings and apply with one tap.')}
              </p>
            </div>

            {/* Card 3: Admins */}
            <div style={{ background: '#FAFAFA', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '36px 30px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#10B981', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <ShieldCheck size={24} />
              </div>
              <h3 className="font-display" style={{ fontSize: '22px', fontWeight: 800, marginBottom: '12px' }}>
                {t('who_card3_title', '3. For Administrators & Site Owners')}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.65 }}>
                {t('who_card3_desc', 'Centralized admin management console to monitor and verify all contractor and labour accounts, audit job postings, resolve disputes, and ensure verified safety and wage compliance.')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. ARC CAROUSEL PLATFORM MODULES */}
      <ArcCarousel />

      {/* 7. FOUR FOUNDATION PILLARS */}
      <section style={{ padding: '100px 0', background: '#FFFFFF' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '56px', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="section-kicker">
              {t('pillars_tag', 'THE FOUR FOUNDATIONS')}
            </span>
            <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.8vw, 48px)', fontWeight: 800, letterSpacing: '-0.02em', marginTop: '8px' }}>
              {t('pillars_title', 'Engineered for Real-World Construction Workflows')}
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px' }}>
            {/* Pillar 1 */}
            <div style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '32px 26px', background: '#FAFAFA' }}>
              <div className="font-mono" style={{ fontSize: '12px', color: 'var(--amber-dark)', fontWeight: 700, marginBottom: '12px' }}>
                {t('pillar1_tag', 'FOUNDATION 01 // SITE LOGS')}
              </div>
              <h3 className="font-display" style={{ fontSize: '20px', fontWeight: 800, marginBottom: '12px' }}>
                {t('pillar1_title', 'Daily, Monthly & Yearly Digital Logging')}
              </h3>
              <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text-secondary)', marginBottom: '20px' }}>
                {t('pillar1_desc', 'Eliminate lost paper records. Record trade attendance, equipment run hours, weather delays, material vouchers, and site photos securely on mobile or desktop.')}
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-primary)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={14} style={{ color: '#10B981' }} /> {t('pillar1_item1', 'Comprehensive trade & helper headcounts')}
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={14} style={{ color: '#10B981' }} /> {t('pillar1_item2', 'Material deliveries and inventory consumption')}
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={14} style={{ color: '#10B981' }} /> {t('pillar1_item3', 'Milestone progress tracking and photo attachments')}
                </li>
              </ul>
            </div>

            {/* Pillar 2 */}
            <div style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '32px 26px', background: '#FAFAFA' }}>
              <div className="font-mono" style={{ fontSize: '12px', color: 'var(--amber-dark)', fontWeight: 700, marginBottom: '12px' }}>
                {t('pillar2_tag', 'FOUNDATION 02 // PDF & WHATSAPP')}
              </div>
              <h3 className="font-display" style={{ fontSize: '20px', fontWeight: 800, marginBottom: '12px' }}>
                {t('pillar2_title', 'Automated PDF Engine & WhatsApp Integration')}
              </h3>
              <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text-secondary)', marginBottom: '20px' }}>
                {t('pillar2_desc', 'Compile daily and monthly logs into stamped, branded PDF documents with a single click. Dispatch instantly to client WhatsApp groups without leaving the app.')}
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-primary)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={14} style={{ color: '#10B981' }} /> {t('pillar2_item1', 'One-click branded PDF report generation')}
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={14} style={{ color: '#10B981' }} /> {t('pillar2_item2', 'Direct WhatsApp API & deep-link sharing')}
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={14} style={{ color: '#10B981' }} /> {t('pillar2_item3', 'Downloadable legal archive and audit trail')}
                </li>
              </ul>
            </div>

            {/* Pillar 3 */}
            <div style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '32px 26px', background: '#FAFAFA' }}>
              <div className="font-mono" style={{ fontSize: '12px', color: 'var(--amber-dark)', fontWeight: 700, marginBottom: '12px' }}>
                {t('pillar3_tag', 'FOUNDATION 03 // LABOUR MARKETPLACE')}
              </div>
              <h3 className="font-display" style={{ fontSize: '20px', fontWeight: 800, marginBottom: '12px' }}>
                {t('pillar3_title', 'Job Posting & Verified Worker Profiles')}
              </h3>
              <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text-secondary)', marginBottom: '20px' }}>
                {t('pillar3_desc', 'Contractors post urgent site requirements. Labourers create digital profiles showcasing trade skills, experience, verified IDs, and daily rates to apply in 1 tap.')}
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-primary)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={14} style={{ color: '#10B981' }} /> {t('pillar3_item1', 'Verified worker profiles with trade ratings')}
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={14} style={{ color: '#10B981' }} /> {t('pillar3_item2', 'Location-based job matching and filtering')}
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={14} style={{ color: '#10B981' }} /> {t('pillar3_item3', 'Transparent wage rates and direct contractor calls')}
                </li>
              </ul>
            </div>

            {/* Pillar 4 */}
            <div style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '32px 26px', background: '#FAFAFA' }}>
              <div className="font-mono" style={{ fontSize: '12px', color: 'var(--amber-dark)', fontWeight: 700, marginBottom: '12px' }}>
                {t('pillar4_tag', 'FOUNDATION 04 // ADMIN MANAGEMENT')}
              </div>
              <h3 className="font-display" style={{ fontSize: '20px', fontWeight: 800, marginBottom: '12px' }}>
                {t('pillar4_title', 'Master Account Governance & Compliance')}
              </h3>
              <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text-secondary)', marginBottom: '20px' }}>
                {t('pillar4_desc', 'Centralized admin tools to approve contractor credentials, verify worker identity cards, audit dispute logs, and monitor platform-wide safety compliance.')}
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-primary)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={14} style={{ color: '#10B981' }} /> {t('pillar4_item1', 'Contractor license verification and company checks')}
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={14} style={{ color: '#10B981' }} /> {t('pillar4_item2', 'Labour identity and trade certification verification')}
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={14} style={{ color: '#10B981' }} /> {t('pillar4_item3', 'Full audit logs, reporting oversight, and support')}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CALL TO ACTION SECTION */}
      <section style={{ padding: '100px 0', background: '#0D0D0D', color: '#FFFFFF', position: 'relative', overflow: 'hidden' }}>
        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <div className="badge-amber" style={{ margin: '0 auto 20px', display: 'inline-flex' }}>
            <Sparkles size={14} />
            <span>{t('cta_ready_badge', 'JOIN OVER 14,000+ SITES TODAY')}</span>
          </div>

          <h2
            className="font-display"
            style={{
              fontSize: 'clamp(32px, 4.8vw, 60px)',
              fontWeight: 800,
              maxWidth: '850px',
              margin: '0 auto 20px',
              lineHeight: 1.15,
              letterSpacing: '-0.025em'
            }}
          >
            {t('cta_title', 'Ready to modernize your construction logs and labour hiring?')}
          </h2>

          <p
            style={{
              fontSize: 'clamp(16px, 1.8vw, 19px)',
              color: '#A1A1AA',
              maxWidth: '680px',
              margin: '0 auto 40px',
              lineHeight: 1.6
            }}
          >
            {t('cta_desc', 'Set up your contractor workspace or create your labour profile in under 2 minutes. Free to start, no complex setup required.')}
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <button
              onClick={() => onNavigate('signup')}
              style={{
                padding: '16px 32px',
                background: 'var(--amber-primary)',
                color: '#000000',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                fontSize: '16px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
              data-cursor="pointer"
            >
              <Building2 size={18} />
              <span>{t('cta_btn_contractor', 'Sign Up as Contractor')}</span>
            </button>

            <button
              onClick={() => onNavigate('signup')}
              style={{
                padding: '16px 32px',
                background: '#1F1F1F',
                color: '#FFFFFF',
                border: '1px solid #333333',
                borderRadius: 'var(--radius-sm)',
                fontSize: '16px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
              data-cursor="pointer"
            >
              <HardHat size={18} style={{ color: 'var(--amber-primary)' }} />
              <span>{t('cta_btn_labour', 'Join as Labourer')}</span>
            </button>

            <button
              onClick={() => onNavigate('contact')}
              style={{
                padding: '16px 24px',
                background: 'transparent',
                color: '#A1A1AA',
                border: 'none',
                fontSize: '15px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
              data-cursor="pointer"
            >
              {t('cta_btn_contact', 'Request Enterprise Demo')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
