import React, { useState } from 'react';
import { Shield, AlertCircle, FileText, Search, Check, Download, Scale } from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';

export default function DisclaimerPage({ onNavigate }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState('general');

  const sections = [
    {
      id: 'general',
      title: '1. General Notice & Informational Scope',
      content: `The information, architectural diagrams, benchmark projections, software SDKs, and associated materials provided on the SiteBridge website and documentation portals are provided strictly "as is" and "as available". While SiteBridge Technologies Inc. exercises rigorous engineering verification, we make no express or implied warranties regarding continuous uptime under catastrophic global telecommunication outages beyond our SLA boundaries.`
    },
    {
      id: 'benchmarks',
      title: '2. Performance Metrics & Benchmark Clarification',
      content: `Reported cold start latencies (e.g., < 0.2ms), throughput figures (4.8M rps), and cache hit ratios represent empirical data captured in controlled testing environments across synthetic load generators using standardized payload profiles. Actual real-world performance may vary depending on client geographic proximity, ISP interconnect peering, payload entropy, client network congestion, and DNS resolution latency.`
    },
    {
      id: 'trademarks',
      title: '3. Intellectual Property & Third-Party Trademarks',
      content: `All brand marks, logos, and technical names (including AWS, Cloudflare, Vercel, Datadog, Docker, Rust, and TypeScript) referenced on this platform belong to their respective trademark holders. Reference to third-party technologies does not imply endorsement, affiliation, or sponsorship, and is used solely for objective architectural comparison and interoperability description.`
    },
    {
      id: 'security',
      title: '4. Post-Quantum Cryptography & Security Limitations',
      content: `While SiteBridge implements the NIST FIPS 203 Kyber-1024 post-quantum key encapsulation mechanism to protect data in transit against theoretical quantum attacks, no cryptographic protocol provides absolute invulnerability against all potential future cryptanalytic breakthroughs or compromised client-side hardware endpoints.`
    },
    {
      id: 'sla',
      title: '5. Service Level Agreement & Financial Remedies',
      content: `Uptime guarantees (including the 99.994% Enterprise SLA) are governed by our formal Enterprise Master Services Agreement (MSA). Service credits provided under the SLA represent the sole and exclusive financial remedy for documented service interruptions, excluding scheduled maintenance windows or upstream Tier-1 BGP transit outages.`
    },
    {
      id: 'compliance',
      title: '6. Regulatory & Data Sovereignty Compliance',
      content: `SiteBridge is architected to facilitate enterprise compliance with GDPR, CCPA, SOC2 Type II, and ISO/IEC 27001 standards. However, the client is solely responsible for configuring appropriate regional geofencing rules and ensuring that data stored in distributed state meshes aligns with applicable local data protection statutes.`
    }
  ];

  const filteredSections = sections.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="site-page page-disclaimer" style={{ paddingTop: 'var(--header-height)' }}>
      {/* 1. HERO SECTION */}
      <section style={{ padding: '80px 0 60px', background: '#FFFFFF', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '900px' }}>
            <div className="badge-amber" style={{ marginBottom: '16px' }}>
              <Scale size={13} />
              <span>LEGAL, REGULATORY & RISK DISCLOSURE</span>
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
              Legal Disclaimer &
              Compliance Terms
            </TextReveal>

            <p style={{ fontSize: 'clamp(17px, 1.8vw, 22px)', color: 'var(--text-secondary)', lineHeight: 1.5, maxWidth: '750px' }}>
              Comprehensive operational disclosures, benchmark validity terms, and intellectual property statements governing the SiteBridge platform.
            </p>
          </div>
        </div>
      </section>

      {/* 2. SEARCH & DOCUMENT CONTROLS */}
      <section style={{ padding: '24px 0', background: '#FAFAFA', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            {/* Search Box */}
            <div style={{ display: 'flex', alignItems: 'center', background: '#FFFFFF', border: '1px solid var(--border-light)', padding: '8px 14px', width: '100%', maxWidth: '380px' }}>
              <Search size={16} color="#71717A" style={{ marginRight: '10px' }} />
              <input
                type="text"
                placeholder="Search legal clauses & disclosures..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  fontFamily: 'inherit',
                  fontSize: '13px',
                  width: '100%',
                  background: 'transparent',
                  textAlign: 'left'
                }}
              />
            </div>

            {/* Revision metadata */}
            <div className="font-mono" style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span>REVISION: v4.2-2026.09</span>
              <span>•</span>
              <span style={{ color: 'var(--amber-dark)' }}>EFFECTIVE: SEPTEMBER 2026</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MAIN DISCLAIMER BODY WITH SIDEBAR NAVIGATION */}
      <section style={{ padding: '80px 0 100px', background: '#FFFFFF' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '40px' }}>
            {/* Sidebar Quick Nav */}
            <div style={{ position: 'sticky', top: '120px', alignSelf: 'start' }}>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.08em', marginBottom: '14px', textAlign: 'left' }}>
                On this page
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  borderLeft: '2px solid var(--border-light)',
                  borderRight: 'none',
                  paddingLeft: '16px',
                  paddingRight: 0
                }}
              >
                {sections.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setActiveSection(s.id);
                      const el = document.getElementById(`section-${s.id}`);
                      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }}
                    className="font-mono"
                    style={{
                      fontSize: '13px',
                      textAlign: 'left',
                      color: activeSection === s.id ? '#0D0D0D' : 'var(--text-muted)',
                      fontWeight: activeSection === s.id ? 700 : 500,
                      padding: '4px 0',
                      transition: 'color 0.2s ease'
                    }}
                    data-cursor="pointer"
                  >
                    {s.title}
                  </button>
                ))}
              </div>

              <div style={{ marginTop: '40px', padding: '20px', background: '#FAFAFA', border: '1px solid var(--border-light)', textAlign: 'left' }}>
                <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  LEGAL COUNSEL INQUIRIES
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Direct formal notices and compliance verification inquiries to: <span className="font-mono" style={{ color: '#0D0D0D', fontWeight: 600 }}>legal@sitebridge.io</span>
                </p>
              </div>
            </div>

            {/* Main Content Articles */}
            <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '40px' }}>
              {filteredSections.map((item) => (
                <div
                  key={item.id}
                  id={`section-${item.id}`}
                  style={{
                    border: '1px solid var(--border-light)',
                    padding: '36px',
                    background: '#FAFAFA',
                    textAlign: 'left',
                    transition: 'border-color 0.2s ease'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--amber-primary)')}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border-light)')}
                >
                  <h3 className="font-display" style={{ fontSize: '22px', fontWeight: 700, color: '#0D0D0D', marginBottom: '16px' }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                    {item.content}
                  </p>
                </div>
              ))}

              {filteredSections.length === 0 && (
                <div style={{ padding: '40px', textAlign: 'center', background: '#FAFAFA', border: '1px dashed var(--border-light)' }}>
                  <p className="font-mono" style={{ color: 'var(--text-muted)' }}>
                    No legal sections matching query "{searchQuery}".
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
