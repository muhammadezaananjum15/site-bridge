import React, { useState } from 'react';
import { 
  Search, 
  Scale, 
  ShieldCheck, 
  FileText, 
  HardHat, 
  AlertTriangle,
  CheckCircle2,
  Lock,
  ArrowRight,
  FileCheck,
  Check
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import BuildingPhases from '../components/BuildingPhases';
import { useLanguage } from '../context/LanguageContext';

export default function DisclaimerPage({ onNavigate }) {
  const { t, isRTL } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  // Interactive Checklist State
  const [checkedItems, setCheckedItems] = useState({
    c1: true,
    c2: true,
    c3: false,
    c4: false,
    c5: true,
    c6: false
  });

  const toggleChecklist = (id) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const filterCategories = [
    { id: 'all', label: 'All 10 Clauses' },
    { id: 'logs', label: 'Logbook Integrity & Attestation' },
    { id: 'labour', label: 'Employment & Marketplace' },
    { id: 'pdf', label: 'PDF Stamps & WhatsApp' },
    { id: 'safety', label: 'Safety, Health & PPE' },
    { id: 'governance', label: 'Verification & Disputes' }
  ];

  const clauses = [
    {
      id: 'accuracy',
      category: 'logs',
      num: '01',
      title: 'Site Logbook Accuracy & Supervisory Engineering Attestation',
      content: 'Contractors, designated resident engineers, and site supervisors are legally and professionally accountable for ensuring that all data entered into daily, monthly, and yearly site logs—including manpower headcounts by trade discipline, equipment operating meters, incoming material challans, and physical progress notes—accurately reflects verified on-ground conditions. SiteBridge provides cloud logging, encrypted storage, and vector PDF compilation tools as-is and does not physically audit on-site trade muster rolls without explicit third-party engagement.',
      keyPoints: [
        'Supervisor digital signature constitutes professional legal attestation under engineering council guidelines',
        'Falsification of trade hours, ghost workers, or material deliveries violates Pakistan Engineering Council (PEC) ethical codes',
        'Cloud logs are sealed with immutable cryptographic timestamps upon supervisor sign-off'
      ],
      legalRef: 'PEC By-Laws Section 14 (Code of Professional Conduct) & Civil Contractual Liability Standards'
    },
    {
      id: 'marketplace',
      category: 'labour',
      num: '02',
      title: 'Labour Marketplace Independence & Direct Contractual Employment',
      content: 'SiteBridge operates exclusively as a technology communications exchange connecting licensed engineering contractors with skilled and general construction tradespeople. The platform does not function as a temporary staffing agency, recruitment broker, or employer-of-record. Direct employment agreements, agreed daily or weekly wage disbursements, overtime compensation, workplace safety gear, and on-site physical working conditions remain the sole contractual and statutory responsibility of the hiring contractor and individual tradesperson.',
      keyPoints: [
        'Zero commission fees deducted from worker wages by SiteBridge',
        'Wage terms published on site vacancies represent binding offers upon hiring acceptance',
        'Contractors are mandated to comply with applicable provincial minimum wage notifications and overtime statutes'
      ],
      legalRef: 'Provincial Industrial Relations Acts & Minimum Wages Ordinance 1961'
    },
    {
      id: 'whatsapp',
      category: 'pdf',
      num: '03',
      title: 'WhatsApp Business API Gateway & Data Privacy Protocol',
      content: 'When contractors dispatch daily site logs or formatted PDF reports via WhatsApp, transmissions occur over secure WhatsApp Business API communication infrastructure. SiteBridge does not sell, license, or broker phone numbers, confidential site logs, or worker registries to third-party commercial marketing entities. Contractors must obtain explicit client and stakeholder authorization before enrolling client mobile numbers into automated daily report broadcast groups.',
      keyPoints: [
        'End-to-end encrypted dispatch through verified messaging gateways',
        'Zero monetization or distribution of private construction site documents',
        'Stakeholder consent required before initiating automated daily progress broadcasts'
      ],
      legalRef: 'Electronic Transactions Ordinance 2002 & Data Privacy Protection Standards'
    },
    {
      id: 'safety',
      category: 'safety',
      num: '04',
      title: 'Mandatory Job Site Safety & Personal Protective Equipment (PPE)',
      content: 'Hiring contractors are strictly mandated under national labor safety laws and municipal building codes to provide adequate personal protective equipment (PPE)—including approved hard hats, high-visibility reflective vests, steel-toe boots, eye protection, and safety harnesses—and to conduct documented morning toolbox safety briefings before commencing work on hazardous trades (such as scaffolding, deep excavation, electrical installation, and structural steelwork).',
      keyPoints: [
        'Mandatory PPE compliance before workers enter active construction zones',
        'Daily safety briefing attestation checkbox required prior to daily log sealing',
        'Zero tolerance for deployment of uncertified personnel on high-risk trade activities'
      ],
      legalRef: 'Factories Act 1934 (Safety Provisions) & Building Code of Pakistan (Occupational Safety Standards)'
    },
    {
      id: 'pdf-stamps',
      category: 'pdf',
      num: '05',
      title: 'PDF Stamp Authenticity, Cryptographic Hash & Anti-Tampering',
      content: 'Digital verification seals and stamps rendered onto SiteBridge exported PDF documents reflect the authenticated user credentials of the certified supervisor, engineer, or contractor. Tampering with, modifying, or re-exporting stamped PDF documents outside the platform to misrepresent manpower headcounts or project progress is strictly prohibited under applicable civil law and penal statutes governing fraudulent commercial documentation.',
      keyPoints: [
        'Every PDF embeds an encrypted SHA-256 document hash and generation timestamp',
        'Stamps confirm authenticity of the record at the exact moment of export',
        'Admissible as structured corroborative evidence in construction dispute arbitration'
      ],
      legalRef: 'Qanun-e-Shahadat Order 1984 (Admissibility of Electronic Records) & Penal Code Provisions'
    },
    {
      id: 'admin-verification',
      category: 'governance',
      num: '06',
      title: 'Administrative Account Verification, NADRA CNIC Checks & Integrity',
      content: 'SiteBridge platform administrators reserve the right to audit and verify government-issued CNIC identities, PEC contractor licenses, trade school diplomas, and corporate tax NTN certificates. Accounts discovered submitting falsified identity credentials, duplicate CNIC numbers, or engaging in predatory wage withholding will face immediate platform termination and referral to relevant regulatory bodies.',
      keyPoints: [
        'NADRA CNIC identity verification required for verified trade worker status',
        'PEC registration validation required for contractor tier authorization',
        'Immediate blacklisting of accounts engaged in predatory wage withholding or deceptive job posts'
      ],
      legalRef: 'National Database and Registration Authority (NADRA) Ordinance 2000'
    },
    {
      id: 'disputes',
      category: 'governance',
      num: '07',
      title: 'Wage Disputes & Structured Arbitration Protocol',
      content: 'In the event of a dispute regarding site attendance muster rolls, hours worked, or daily wage disbursement between a verified contractor and a registered labourer, both parties agree to utilize SiteBridge timestamped daily logs as primary reference records. Platform dispute tools facilitate structured mediation to ensure prompt, equitable resolution without informal exploitation.',
      keyPoints: [
        'Timestamped attendance logs serve as primary admissible evidentiary documentation',
        'Formal dispute resolution tickets reviewed by platform compliance officers',
        'Repeated non-payment of verified wages results in permanent contractor ban'
      ],
      legalRef: 'Arbitration Act 1940 & Construction Dispute Review Board Guidelines'
    },
    {
      id: 'sync',
      category: 'logs',
      num: '08',
      title: 'Offline Field Caching, Synchronisation & Data Integrity',
      content: 'SiteBridge incorporates progressive local storage caching to allow site supervisors to record attendance, materials, and delays even in areas with spotty cellular connectivity. Users are required to reconnect to a data network before the conclusion of each shift to ensure cloud synchronization and immutable seal generation prior to PDF export.',
      keyPoints: [
        'Local draft caching protects against job site cellular interruptions',
        'Automatic cloud reconciliation when network connectivity is restored',
        'Reports must be synchronized to cloud servers to generate legally stamped PDF exports'
      ],
      legalRef: 'Cloud Data Storage & Technical Synchronization Specifications'
    },
    {
      id: 'materials',
      category: 'logs',
      num: '09',
      title: 'Material Delivery Dockets & Subcontractor Testing Disclaimer',
      content: 'Material receipt entries recorded in SiteBridge site logs—including cement deliveries, rebar tonnage, and concrete pour tickets—constitute physical delivery logging as stated on supplier challans. SiteBridge does not certify structural batching strength, compressive cube test results, or steel tensile compliance, which remain the professional purview of certified materials testing laboratories.',
      keyPoints: [
        'Site logs record physical delivery quantities and delivery slip references',
        'Laboratory compression and tensile testing must be performed by certified test houses',
        'Contractors must preserve physical mill certificates for engineering audit compliance'
      ],
      legalRef: 'ASTM & British Standard Concrete and Steel Testing Standards'
    },
    {
      id: 'force-majeure',
      category: 'logs',
      num: '10',
      title: 'Force Majeure, Extreme Weather & Milestone Variance Logging',
      content: 'When recording project delays resulting from extreme weather events (such as monsoon floods, seismic tremors, or unworkable heat index levels) or civil disruptions (such as material transport strikes or grid failures), the daily site logbook serves as the primary factual record for contractual extension-of-time (EOT) claims.',
      keyPoints: [
        'Immediate timestamped logging of environmental conditions and site stoppages',
        'Supports FIDIC standard contract extension-of-time (EOT) claim documentation',
        'Eliminates retrospective, unverified delay claims between contractors and clients'
      ],
      legalRef: 'FIDIC Red Book Clause 8.4 (Extension of Time for Completion) Standards'
    }
  ];

  const filteredClauses = clauses.filter((c) => {
    const matchesCategory = activeFilter === 'all' || c.category === activeFilter;
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.legalRef.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.keyPoints.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="site-page page-disclaimer" style={{ paddingTop: 'var(--header-height)', background: 'var(--bg-primary)' }}>

      {/* ════════════════════════════════════════════════════════════
          1. HERO — Regulatory & Compliance Framework
      ════════════════════════════════════════════════════════════ */}
      <section style={{
        padding: 'clamp(80px, 10vw, 130px) 0 clamp(56px, 7vw, 90px)',
        background: '#0D0D0D',
        borderBottom: '1px solid #1F1F1F',
        position: 'relative'
      }}>
        <div className="container">
          <div style={{ maxWidth: '920px', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-primary)', fontWeight: 800, letterSpacing: '0.14em', marginBottom: '24px', display: 'inline-block' }}>
              // USE, SAFETY & SHARING GUIDANCE
            </span>

            <TextReveal
              as="h1"
              className="font-display"
              style={{
                fontSize: 'clamp(34px, 5.2vw, 68px)',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                lineHeight: 1.08,
                color: '#FFFFFF',
                marginBottom: '24px'
              }}
            >
              Using SiteBridge responsibly on every site
            </TextReveal>

            <p style={{ fontSize: 'clamp(16px, 1.8vw, 20px)', color: '#A1A1AA', lineHeight: 1.75, maxWidth: '780px' }}>
              These guidelines explain what SiteBridge can help you record and share. They do not replace a contractor’s own safety procedures, employment duties, project requirements, or professional advice.
            </p>
          </div>
        </div>
      </section>

      <section style={{ background: '#141414', padding: '0 0 18px' }}><div className="container"><BuildingPhases dark compact label="RECORD THE FACTS / REVIEW BEFORE SHARING / KEEP PEOPLE SAFE" /></div></section>

      {/* ════════════════════════════════════════════════════════════
          2. SEARCH & CLAUSE CATEGORY FILTER BAR
      ════════════════════════════════════════════════════════════ */}
      <section style={{
        padding: '32px 0',
        background: '#141414',
        borderBottom: '1px solid #242424'
      }}>
        <div className="container">
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            {/* Search Input */}
            <div style={{ maxWidth: '680px', position: 'relative' }}>
              <Search
                size={18}
                style={{
                  position: 'absolute',
                  left: isRTL ? 'auto' : '16px',
                  right: isRTL ? '16px' : 'auto',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#71717A'
                }}
              />
              <input
                type="text"
                placeholder="Search legal clauses, PPE mandates, PEC rules, FIDIC EOT terms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: isRTL ? '14px 48px 14px 16px' : '14px 16px 14px 48px',
                  border: '1px solid #2B2B2B',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '14px',
                  background: '#0D0D0D',
                  color: '#FFFFFF',
                  outline: 'none'
                }}
              />
            </div>

            {/* Filter Pills */}
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
              {filterCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveFilter(cat.id)}
                  style={{
                    padding: '9px 18px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: activeFilter === cat.id ? '1px solid var(--amber-dark)' : '1px solid #2B2B2B',
                    background: activeFilter === cat.id ? '#0D0D0D' : '#1A1A1A',
                    color: activeFilter === cat.id ? 'var(--amber-primary)' : '#A1A1AA',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          3. COMPLIANCE CLAUSES DETAILED SPECIFICATIONS
      ════════════════════════════════════════════════════════════ */}
      <section style={{ padding: '96px 0', background: '#FAFAFA', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '36px', maxWidth: '980px' }}>
            {filteredClauses.length === 0 ? (
              <div style={{
                background: '#FFFFFF',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                padding: '56px',
                textAlign: 'center',
                color: 'var(--text-secondary)'
              }}>
                <p style={{ fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>No matching statutory clauses found.</p>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '8px' }}>Try searching for keywords such as "PEC", "PPE", "WhatsApp", "Audit", or "Muster Roll".</p>
                <button
                  onClick={() => { setSearchQuery(''); setActiveFilter('all'); }}
                  style={{
                    marginTop: '20px',
                    padding: '12px 24px',
                    background: '#0D0D0D',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Reset Filter & Search
                </button>
              </div>
            ) : (
              filteredClauses.map((clause) => (
                <div
                  key={clause.id}
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    textAlign: isRTL ? 'right' : 'left'
                  }}
                >
                  <div style={{
                    padding: '16px 36px',
                    background: '#141414',
                    borderBottom: '1px solid #242424',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }}>
                    <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-primary)', fontWeight: 800, letterSpacing: '0.12em' }}>
                      REGULATORY CLAUSE // {clause.num}
                    </span>
                    <span className="font-mono" style={{ fontSize: '11px', color: '#71717A' }}>
                      REF: {clause.legalRef}
                    </span>
                  </div>

                  <div style={{ padding: '40px 36px' }}>
                    <h2 className="font-display" style={{
                      fontSize: '22px',
                      fontWeight: 800,
                      color: 'var(--text-primary)',
                      marginBottom: '16px',
                      lineHeight: 1.3
                    }}>
                      {clause.title}
                    </h2>

                    <p style={{
                      fontSize: '15px',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.75,
                      marginBottom: '28px'
                    }}>
                      {clause.content}
                    </p>

                    {/* Key Regulatory Points */}
                    <div style={{
                      borderTop: '1px solid var(--border-light)',
                      paddingTop: '20px',
                      background: '#FAFAFA',
                      margin: '0 -36px -40px -36px',
                      padding: '24px 36px'
                    }}>
                      <div className="font-mono" style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 800, letterSpacing: '0.1em', marginBottom: '12px' }}>
                        STIPULATED OBLIGATIONS & COMPLIANCE RULES
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {clause.keyPoints.map((kp, kpi) => (
                          <div key={kpi} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.6 }}>
                            <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--amber-dark)', marginTop: '7px', flexShrink: 0 }} />
                            <span>{kp}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          4. CONTRACTOR DAILY COMPLIANCE CHECKLIST
      ════════════════════════════════════════════════════════════ */}
      <section style={{ padding: '96px 0', background: '#FFFFFF', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container" style={{ maxWidth: '980px' }}>
          <div style={{ marginBottom: '40px', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 800, letterSpacing: '0.14em' }}>
              // PRACTICAL FIELD PROTOCOL
            </span>
            <h2 className="font-display" style={{
              fontSize: 'clamp(26px, 3.5vw, 44px)',
              fontWeight: 800,
              letterSpacing: '-0.025em',
              lineHeight: 1.15,
              color: 'var(--text-primary)',
              marginTop: '12px',
              marginBottom: '16px'
            }}>
              Resident Engineer & Site Supervisor Daily Compliance Checklist
            </h2>
            <p style={{ fontSize: '16px', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              Ensure full legal and regulatory protection before digitally sealing and dispatching daily stamped PDF progress reports.
            </p>
          </div>

          <div style={{
            background: '#FAFAFA',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-sm)',
            padding: '36px 32px'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { id: 'c1', label: 'Trade Attendance Headcount Verified', desc: 'Physical verification of workers on site across each trade prior to daily log entry.' },
                { id: 'c2', label: 'Morning Safety Toolbox Talk (TTB) Conducted', desc: 'Hazard briefing documented with topic, conductor name, and attendee signature sheet.' },
                { id: 'c3', label: 'Mandatory PPE Enforced in Active Zones', desc: 'Hard hats, high-vis vests, steel-toe boots, and safety glasses verified on ground.' },
                { id: 'c4', label: 'Material Inward Delivery Challans Attached', desc: 'Batching transit slips, cement counts, and rebar tonnage reconciled with suppliers.' },
                { id: 'c5', label: 'Environmental Conditions & Delays Attested', desc: 'Rainfall, extreme heat index, or utility power interruptions contractually documented.' },
                { id: 'c6', label: 'Supervisor Digital Signature Seal Applied', desc: 'Seal generated and stamped prior to WhatsApp Business group chat dispatch.' }
              ].map((item) => (
                <div
                  key={item.id}
                  onClick={() => toggleChecklist(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '14px',
                    padding: '16px',
                    background: '#FFFFFF',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{
                    width: '20px', height: '20px',
                    borderRadius: '4px',
                    border: checkedItems[item.id] ? '2px solid var(--amber-dark)' : '2px solid var(--border-light)',
                    background: checkedItems[item.id] ? 'var(--amber-primary)' : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginTop: '2px', flexShrink: 0
                  }}>
                    {checkedItems[item.id] && <Check size={14} color="#000000" strokeWidth={3} />}
                  </div>
                  <div style={{ textAlign: isRTL ? 'right' : 'left' }}>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Important Regulatory Notice */}
          <div style={{
            marginTop: '40px',
            background: 'var(--amber-light)',
            border: '1px solid var(--amber-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '32px 36px',
            textAlign: isRTL ? 'right' : 'left'
          }}>
            <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', fontWeight: 800, letterSpacing: '0.12em', marginBottom: '10px' }}>
              // STATUTORY NOTICE FOR ENGINEERING FIRMS & PROJECT OWNERS
            </div>
            <p style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.75 }}>
              SiteBridge is a field workforce management technology platform. Contractors operating on government, commercial, or residential projects remain legally mandated to adhere to all municipal construction by-laws (e.g. CDA, LDA, KDA), Pakistan Engineering Council (PEC) standard bidding documents, occupational safety statutes, and mandatory provincial social security contributions (PESSI / SESSI).
            </p>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          5. CALL TO ACTION / LEGAL CONTACT
      ════════════════════════════════════════════════════════════ */}
      <section style={{
        padding: '88px 0',
        background: '#0D0D0D',
        textAlign: 'center'
      }}>
        <div className="container" style={{ maxWidth: '680px' }}>
          <span className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-primary)', fontWeight: 800, letterSpacing: '0.14em', marginBottom: '18px', display: 'inline-block' }}>
            // INSTITUTIONAL COMPLIANCE
          </span>
          <h2 className="font-display" style={{ fontSize: '26px', fontWeight: 800, color: '#FFFFFF', marginBottom: '14px' }}>
            Questions regarding statutory audits or public tender requirements?
          </h2>
          <p style={{ fontSize: '15px', color: '#A1A1AA', marginBottom: '32px', lineHeight: 1.65 }}>
            Our compliance engineering team provides structured documentation packages for enterprise contractor audits, FIDIC dispute arbitrations, and public sector engineering tenders.
          </p>
          <button
            onClick={() => onNavigate && onNavigate('contact')}
            style={{
              padding: '14px 32px',
              background: 'var(--amber-primary)',
              color: '#000000',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              fontWeight: 800,
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            Contact Legal & Compliance Team
          </button>
        </div>
      </section>

    </div>
  );
}
