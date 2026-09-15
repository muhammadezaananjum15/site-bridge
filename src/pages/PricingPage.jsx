import React, { useState } from 'react';
import { 
  Check, 
  Sparkles, 
  HelpCircle, 
  ArrowRight, 
  ArrowUpRight, 
  ShieldCheck, 
  Zap, 
  Layers, 
  Plus, 
  Minus 
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';

export default function PricingPage({ onNavigate }) {
  const [isAnnual, setIsAnnual] = useState(true);
  const [activeFaq, setActiveFaq] = useState(null);
  const [teamSeats, setTeamSeats] = useState(5);

  const toggleFaq = (idx) => {
    setActiveFaq(activeFaq === idx ? null : idx);
  };

  const plans = [
    {
      id: 'starter',
      tag: 'COMMUNITY & INDIE',
      name: 'Developer Starter',
      description: 'Ideal for independent developers, open-source projects, and rapid prototyping.',
      priceMonthly: 0,
      priceAnnual: 0,
      badge: 'FREE FOREVER',
      isPopular: false,
      features: [
        '100,000 Edge invocations/mo',
        '3 Global PoP edge locations',
        'Standard TLS 1.3 encryption',
        '1 Concurrent deployment slot',
        'Community Discord support',
        '1GB Edge key-value cache'
      ],
      ctaText: 'Start Free Forever',
      ctaVariant: 'outline'
    },
    {
      id: 'pro',
      tag: 'GROWTH & PRODUCTION',
      name: 'Pro Builder',
      description: 'Engineered for high-growth SaaS platforms, high-traffic web applications, and fast teams.',
      priceMonthly: 59,
      priceAnnual: 45,
      badge: 'MOST POPULAR',
      isPopular: true,
      features: [
        '10,000,000 Edge invocations/mo',
        'All 284 Global PoP locations',
        'Kyber-1024 Post-Quantum Guard',
        'Deterministic CRDT State Mesh',
        'Sub-millisecond anycast routing',
        'Automated branch staging previews',
        'Priority Slack & Email support',
        '50GB Edge state persistence'
      ],
      ctaText: 'Launch Pro Workspace',
      ctaVariant: 'amber'
    },
    {
      id: 'enterprise',
      tag: 'MISSION CRITICAL',
      name: 'Enterprise Cloud',
      description: 'Bespoke distributed mesh with custom SLA, dedicated hardware enclaves, and 24/7 SRE response.',
      priceMonthly: 399,
      priceAnnual: 299,
      badge: 'DEDICATED SLA',
      isPopular: false,
      features: [
        'Unlimited Edge invocations',
        'Dedicated isolated hardware POPs',
        '99.999% Uptime SLA commitment',
        'Custom BGP Anycast IP prefixes',
        'SOC2 Type II & HIPAA compliance',
        'Dedicated Solutions Architect',
        '24/7/365 PagerDuty emergency line',
        'Custom data residency zoning'
      ],
      ctaText: 'Talk To Architecture Team',
      ctaVariant: 'primary'
    }
  ];

  const faqs = [
    {
      q: 'How does the 100,000 free invocations plan work?',
      a: 'The Developer Starter plan is 100% free with no credit card required. You receive 100,000 free edge compute executions and 1GB of distributed key-value cache every month. It never expires.'
    },
    {
      q: 'What happens if we experience sudden viral traffic spikes?',
      a: 'SiteBridge is architected for autonomous burst scaling. If your traffic spikes, our edge mesh elastically accommodates the load up to 500k req/sec with zero cold boots. On Pro and Enterprise plans, overages are billed at transparent rates of $0.15 per 1M additional invocations.'
    },
    {
      q: 'Why is Post-Quantum Cryptography included by default on Pro?',
      a: 'Modern adversaries harvest encrypted internet traffic to decrypt later when quantum computers arrive. SiteBridge incorporates NIST FIPS 203 Kyber-1024 handshakes out of the box to guarantee your user data remains cryptographically unbreakable indefinitely.'
    },
    {
      q: 'Can we migrate existing Node.js or Next.js applications to SiteBridge?',
      a: 'Yes. SiteBridge provides official runtime adapters for Next.js, Vite, Remix, Astro, and raw TypeScript/WASM. Migration typically takes less than 15 minutes.'
    },
    {
      q: 'Can we choose specific data residency zones for GDPR or CCPA?',
      a: 'Yes. Enterprise plans allow granular geographic routing constraints (e.g., EU-only state mesh replication, US-East only enclaves).'
    }
  ];

  return (
    <div className="site-page page-pricing" style={{ paddingTop: 'var(--header-height)' }}>
      {/* 1. HERO SECTION */}
      <section style={{ padding: '80px 0 60px', background: '#FFFFFF', textAlign: 'center' }}>
        <div className="container">
          <div className="badge-amber" style={{ marginBottom: '16px' }}>
            <Sparkles size={13} />
            <span>TRANSPARENT VALUE METRICS</span>
          </div>

          <TextReveal
            as="h1"
            className="font-display"
            style={{
              fontSize: 'clamp(36px, 5.5vw, 72px)',
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
              marginBottom: '20px',
              textTransform: 'uppercase'
            }}
          >
            Predictable Velocity.
            Zero Hidden Taxes.
          </TextReveal>

          <p style={{ fontSize: 'clamp(17px, 1.8vw, 22px)', color: 'var(--text-secondary)', maxWidth: '650px', margin: '0 auto 36px', lineHeight: 1.5 }}>
            Select the engineering tier suited for your current trajectory. Upgrade or scale anytime with transparent meter billing.
          </p>

          {/* Billing Cycle Toggle */}
          <div style={{ display: 'inline-flex', alignItems: 'center', background: '#F4F4F5', padding: '6px', border: '1px solid var(--border-light)', gap: '6px' }}>
            <button
              onClick={() => setIsAnnual(false)}
              className="font-mono"
              style={{
                padding: '8px 18px',
                fontSize: '13px',
                fontWeight: !isAnnual ? 700 : 500,
                background: !isAnnual ? '#FFFFFF' : 'transparent',
                color: !isAnnual ? '#0D0D0D' : 'var(--text-secondary)',
                boxShadow: !isAnnual ? '0 2px 6px rgba(0,0,0,0.06)' : 'none'
              }}
              data-cursor="pointer"
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setIsAnnual(true)}
              className="font-mono"
              style={{
                padding: '8px 18px',
                fontSize: '13px',
                fontWeight: isAnnual ? 700 : 500,
                background: isAnnual ? '#0D0D0D' : 'transparent',
                color: isAnnual ? 'var(--amber-primary)' : 'var(--text-secondary)',
                boxShadow: isAnnual ? '0 2px 6px rgba(0,0,0,0.1)' : 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
              data-cursor="pointer"
            >
              <span>Annual Billing</span>
              <span style={{ fontSize: '10px', background: 'var(--amber-primary)', color: '#0D0D0D', padding: '2px 6px', fontWeight: 800 }}>
                SAVE 25%
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. PRICING CARDS */}
      <section style={{ padding: '40px 0 100px', background: '#FAFAFA', borderTop: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px', alignItems: 'stretch' }}>
            {plans.map((plan) => {
              const price = isAnnual ? plan.priceAnnual : plan.priceMonthly;

              return (
                <div
                  key={plan.id}
                  style={{
                    background: plan.isPopular ? '#0D0D0D' : '#FFFFFF',
                    color: plan.isPopular ? '#FFFFFF' : '#0D0D0D',
                    border: plan.isPopular ? '2px solid var(--amber-primary)' : '1px solid var(--border-light)',
                    boxShadow: plan.isPopular ? '0 20px 50px rgba(255, 171, 0, 0.2)' : '0 10px 30px rgba(0,0,0,0.03)',
                    padding: '40px 36px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative',
                    transform: plan.isPopular ? 'scale(1.02)' : 'none'
                  }}
                >
                  {/* Top Badge */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <span className="font-mono" style={{ fontSize: '11px', color: plan.isPopular ? 'var(--amber-primary)' : 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.08em' }}>
                        {plan.tag}
                      </span>
                      <span
                        className="font-mono"
                        style={{
                          fontSize: '10px',
                          padding: '3px 8px',
                          background: plan.isPopular ? 'rgba(255, 171, 0, 0.2)' : 'var(--amber-light)',
                          color: plan.isPopular ? 'var(--amber-primary)' : 'var(--amber-dark)',
                          border: `1px solid ${plan.isPopular ? 'var(--amber-primary)' : 'var(--amber-border)'}`
                        }}
                      >
                        {plan.badge}
                      </span>
                    </div>

                    <h3 className="font-display" style={{ fontSize: '28px', fontWeight: 800, marginBottom: '10px' }}>
                      {plan.name}
                    </h3>

                    <p style={{ fontSize: '14px', color: plan.isPopular ? '#A1A1AA' : 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '28px' }}>
                      {plan.description}
                    </p>

                    {/* Price Number */}
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '32px' }}>
                      <span className="font-mono" style={{ fontSize: '48px', fontWeight: 800 }}>
                        ${price}
                      </span>
                      <span className="font-mono" style={{ fontSize: '14px', color: plan.isPopular ? '#A1A1AA' : 'var(--text-muted)' }}>
                        / month {isAnnual && price > 0 ? '(billed annually)' : ''}
                      </span>
                    </div>

                    {/* Divider */}
                    <div style={{ height: '1px', background: plan.isPopular ? '#27272A' : 'var(--border-light)', marginBottom: '28px' }} />

                    {/* Feature list */}
                    <div className="font-mono" style={{ fontSize: '11px', color: plan.isPopular ? 'var(--amber-primary)' : 'var(--text-muted)', marginBottom: '14px', textTransform: 'uppercase' }}>
                      INCLUDED ARCHITECTURE:
                    </div>

                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '36px' }}>
                      {plan.features.map((feat, fIdx) => (
                        <li key={fIdx} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px' }}>
                          <Check size={16} color="var(--amber-primary)" />
                          <span style={{ color: plan.isPopular ? '#E4E4E7' : '#27272A' }}>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Button */}
                  <MagneticButton
                    variant={plan.ctaVariant}
                    onClick={() => onNavigate(plan.id === 'enterprise' ? 'contact' : 'signup')}
                    cursorText="CHOOSE"
                    style={{ width: '100%', textAlign: 'center' }}
                  >
                    {plan.ctaText}
                  </MagneticButton>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE FAQ ACCORDION (Codapress Style) */}
      <section style={{ padding: '100px 0', background: '#FFFFFF' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div style={{ marginBottom: '50px', textAlign: 'center' }}>
            <div className="badge-amber" style={{ marginBottom: '14px' }}>
              <HelpCircle size={13} />
              <span>FREQUENTLY CLARIFIED QUESTIONS</span>
            </div>
            <h2 className="font-display" style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 800 }}>
              Everything you need to know about SiteBridge pricing.
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={idx}
                  style={{
                    border: '1px solid var(--border-light)',
                    background: isOpen ? '#FAFAFA' : '#FFFFFF',
                    transition: 'all 0.25s ease'
                  }}
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    style={{
                      width: '100%',
                      padding: '22px 28px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      textAlign: 'left'
                    }}
                    data-cursor="pointer"
                  >
                    <span className="font-display" style={{ fontSize: '18px', fontWeight: 700, color: '#0D0D0D' }}>
                      {faq.q}
                    </span>
                    <span style={{ color: 'var(--amber-dark)', display: 'flex', alignItems: 'center' }}>
                      {isOpen ? <Minus size={20} /> : <Plus size={20} />}
                    </span>
                  </button>

                  {isOpen && (
                    <div style={{ padding: '0 28px 24px', color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, borderTop: '1px solid rgba(0,0,0,0.04)' }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
