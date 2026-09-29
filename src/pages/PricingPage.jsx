import React, { useState } from 'react';
import { 
  Check, 
  Sparkles, 
  HelpCircle, 
  ArrowRight, 
  Building2, 
  HardHat, 
  ShieldCheck, 
  CheckCircle2, 
  Plus, 
  Minus 
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';
import BuildingPhases from '../components/BuildingPhases';
import { useLanguage } from '../context/LanguageContext';

export default function PricingPage({ onNavigate }) {
  const { t, isRTL } = useLanguage();
  const [isAnnual, setIsAnnual] = useState(true);
  const [activeFaq, setActiveFaq] = useState(null);

  const toggleFaq = (idx) => {
    setActiveFaq(activeFaq === idx ? null : idx);
  };

  const plans = [
    {
      id: 'worker',
      tag: t('plan_worker_tag', 'FOR WORKERS & TRADESMEN'),
      name: t('plan_worker_name', 'Labour Profile & Jobs'),
      price: t('plan_worker_price', 'Free Forever'),
      period: '',
      description: t('plan_worker_desc', 'Everything a skilled or general construction worker needs to find reliable site jobs.'),
      badge: '100% FREE',
      isPopular: false,
      features: [
        t('plan_worker_f1', 'Digital verified worker profile'),
        t('plan_worker_f2', 'Unlimited job searches & 1-tap applications'),
        t('plan_worker_f3', 'Direct phone & WhatsApp calls from contractors'),
        t('plan_worker_f4', 'Trade certifications & portfolio showcase'),
        t('plan_worker_f5', 'Verified contractor wage guarantee')
      ],
      ctaText: t('plan_worker_cta', 'Create Free Worker Profile'),
      ctaVariant: 'outline',
      targetPage: 'signup'
    },
    {
      id: 'contractor',
      tag: t('plan_contractor_tag', 'FOR CONTRACTORS & BUILDERS'),
      name: t('plan_contractor_name', 'Contractor Pro'),
      price: isAnnual ? 'PKR 5,900' : 'PKR 7,500',
      period: t('plan_contractor_period', '/ month'),
      description: t('plan_contractor_desc', 'Complete digital site management for active contractors, builders, and site supervisors.'),
      badge: 'MOST POPULAR',
      isPopular: true,
      features: [
        t('plan_contractor_f1', 'Unlimited Daily, Monthly & Yearly Site Logs'),
        t('plan_contractor_f2', '1-Click Stamped PDF Export with Custom Logo'),
        t('plan_contractor_f3', 'Instant WhatsApp Report Dispatch to clients'),
        t('plan_contractor_f4', 'Post up to 15 active labour jobs per month'),
        t('plan_contractor_f5', 'Direct access to verified labour marketplace'),
        t('plan_contractor_f6', 'Manpower, material & equipment tracking')
      ],
      ctaText: t('plan_contractor_cta', 'Start 14-Day Free Contractor Trial'),
      ctaVariant: 'primary',
      targetPage: 'signup'
    },
    {
      id: 'enterprise',
      tag: t('plan_enterprise_tag', 'FOR ENTERPRISE & GENERAL CONTRACTORS'),
      name: t('plan_enterprise_name', 'Enterprise Fleet'),
      price: isAnnual ? 'PKR 15,900' : 'PKR 19,900',
      period: t('plan_enterprise_period', '/ month'),
      description: t('plan_enterprise_desc', 'Multi-site construction firms requiring master admin oversight and unlimited hiring.'),
      badge: 'ENTERPRISE',
      isPopular: false,
      features: [
        t('plan_enterprise_f1', 'Unlimited active construction sites'),
        t('plan_enterprise_f2', 'Unlimited job postings & priority matching'),
        t('plan_enterprise_f3', 'Multi-supervisor role & sub-account admin'),
        t('plan_enterprise_f4', 'Custom PDF templates & compliance stamps'),
        t('plan_enterprise_f5', 'Automated daily WhatsApp broadcasts'),
        t('plan_enterprise_f6', 'Dedicated account manager & 24/7 support')
      ],
      ctaText: t('plan_enterprise_cta', 'Contact Enterprise Sales'),
      ctaVariant: 'outline',
      targetPage: 'contact'
    }
  ];

  const faqs = [
    {
      q: 'Is SiteBridge really free for labourers and tradespeople?',
      a: 'Yes, 100% free forever. Masons, carpenters, electricians, welders, and general helpers never pay any fee to build a profile, search jobs, or receive direct calls from hiring contractors.'
    },
    {
      q: 'How does WhatsApp dispatch work for daily site logs?',
      a: 'After entering your daily log, SiteBridge generates an executive PDF and prepares a pre-formatted WhatsApp summary. With 1 tap, it launches WhatsApp to send the report directly to client numbers or supervisor group chats.'
    },
    {
      q: 'Can our company customize the PDF report format and logo?',
      a: 'Yes. Contractor and Enterprise plans can include your company logo and project details on PDF reports created from your daily and monthly logs.'
    },
    {
      q: 'How do you verify contractor and labourer credentials?',
      a: 'Profiles can include the details a contractor or worker chooses to provide. Always review information directly before hiring, sharing a report, or making a work agreement.'
    }
  ];

  return (
    <div className="site-page page-pricing" style={{ paddingTop: 'var(--header-height)' }}>
      {/* 1. HERO SECTION */}
      <section style={{ padding: '80px 0 60px', background: '#FFFFFF', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '880px', margin: '0 auto', textAlign: 'center' }}>
            <div className="badge-amber" style={{ marginBottom: '16px', display: 'inline-flex' }}>
              <Building2 size={13} />
              <span>{t('pricing_hero_badge', 'SIMPLE, TRANSPARENT PRICING')}</span>
            </div>

            <TextReveal
              as="h1"
              className="font-display"
              style={{
                fontSize: 'clamp(32px, 4.5vw, 56px)',
                fontWeight: 800,
                letterSpacing: '-0.025em',
                lineHeight: 1.1,
                marginBottom: '16px'
              }}
            >
              {t('pricing_hero_title', 'Plans for Labourers, Independent Contractors & Mega Projects')}
            </TextReveal>

            <p style={{ fontSize: '18px', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: '720px', margin: '0 auto 32px' }}>
              {t('pricing_hero_desc', 'Free forever for workers and labourers. Flexible, powerful tiers for builders, general contractors, and construction companies.')}
            </p>

            {/* Billing Toggle (Monthly / Annual) */}
            <div style={{ display: 'inline-flex', alignItems: 'center', background: '#F4F4F5', padding: '4px', borderRadius: 'var(--radius-full)' }}>
              <button
                onClick={() => setIsAnnual(false)}
                style={{
                  padding: '8px 20px',
                  borderRadius: 'var(--radius-full)',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: !isAnnual ? '#FFFFFF' : 'transparent',
                  color: !isAnnual ? 'var(--text-primary)' : 'var(--text-muted)',
                  boxShadow: !isAnnual ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                {t('pricing_tab_monthly', 'Monthly Billing')}
              </button>
              <button
                onClick={() => setIsAnnual(true)}
                style={{
                  padding: '8px 20px',
                  borderRadius: 'var(--radius-full)',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: isAnnual ? '#FFFFFF' : 'transparent',
                  color: isAnnual ? 'var(--text-primary)' : 'var(--text-muted)',
                  boxShadow: isAnnual ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                {t('pricing_tab_annual', 'Annual Billing (Save 20%)')}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section style={{ background: '#FFF8E7', padding: '0 0 18px' }}><div className="container"><BuildingPhases compact label="CHOOSE A ROLE / START A WORKFLOW / GROW SITE BY SITE" /></div></section>

      {/* 2. PRICING CARDS GRID */}
      <section style={{ padding: '80px 0', background: '#FAFAFA' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px', alignItems: 'stretch' }}>
            {plans.map((plan) => (
              <div
                key={plan.id}
                style={{
                  background: '#FFFFFF',
                  borderRadius: 'var(--radius-md)',
                  border: plan.isPopular ? '2px solid var(--amber-primary)' : '1px solid var(--border-light)',
                  padding: '40px 32px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  boxShadow: plan.isPopular ? '0 16px 40px rgba(255, 171, 0, 0.12)' : '0 4px 16px rgba(0,0,0,0.02)'
                }}
              >
                {plan.isPopular && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '-14px',
                      left: isRTL ? 'auto' : '32px',
                      right: isRTL ? '32px' : 'auto',
                      background: 'var(--amber-primary)',
                      color: '#000000',
                      fontSize: '11px',
                      fontWeight: 800,
                      padding: '4px 12px',
                      borderRadius: '4px',
                      letterSpacing: '0.06em'
                    }}
                  >
                    {plan.badge}
                  </div>
                )}

                <div>
                  <div className="font-mono" style={{ fontSize: '11px', fontWeight: 700, color: 'var(--amber-dark)', marginBottom: '8px' }}>
                    {plan.tag}
                  </div>
                  <h3 className="font-display" style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>
                    {plan.name}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5, marginBottom: '24px' }}>
                    {plan.description}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '28px', borderBottom: '1px solid var(--border-light)', paddingBottom: '24px' }}>
                    <span className="font-display" style={{ fontSize: '42px', fontWeight: 800, color: 'var(--text-primary)' }}>
                      {plan.price}
                    </span>
                    <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
                      {plan.period}
                    </span>
                  </div>

                  <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 36px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {plan.features.map((feat, fIdx) => (
                      <li key={fIdx} style={{ fontSize: '14px', display: 'flex', alignItems: 'flex-start', gap: '10px', color: 'var(--text-primary)' }}>
                        <CheckCircle2 size={16} style={{ color: '#10B981', flexShrink: 0, marginTop: '2px' }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <button
                    onClick={() => onNavigate(plan.targetPage)}
                    style={{
                      width: '100%',
                      padding: '14px',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 700,
                      fontSize: '15px',
                      cursor: 'pointer',
                      border: plan.isPopular ? 'none' : '1px solid var(--border-light)',
                      background: plan.isPopular ? 'var(--amber-primary)' : '#0D0D0D',
                      color: plan.isPopular ? '#000000' : '#FFFFFF',
                      transition: 'all 0.2s ease'
                    }}
                    data-cursor="pointer"
                  >
                    {plan.ctaText}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FAQ SECTION */}
      <section style={{ padding: '80px 0', background: '#FFFFFF', borderTop: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
              <span className="section-kicker">FREQUENTLY ASKED QUESTIONS</span>
              <h2 className="font-display" style={{ fontSize: '34px', fontWeight: 800, marginTop: '8px' }}>
                Clear answers for contractors and workers
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  style={{
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    background: '#FAFAFA'
                  }}
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    style={{
                      width: '100%',
                      padding: '20px 24px',
                      background: 'transparent',
                      border: 'none',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      textAlign: isRTL ? 'right' : 'left',
                      fontSize: '16px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      color: 'var(--text-primary)'
                    }}
                  >
                    <span>{faq.q}</span>
                    {activeFaq === idx ? <Minus size={18} /> : <Plus size={18} />}
                  </button>
                  {activeFaq === idx && (
                    <div style={{ padding: '0 24px 20px', color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6 }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
