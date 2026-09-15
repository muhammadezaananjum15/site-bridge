import React, { useState, useEffect } from 'react';
import { 
  Send, 
  MapPin, 
  Mail, 
  Phone, 
  Clock, 
  CheckCircle2, 
  ShieldCheck, 
  Terminal, 
  MessageSquare,
  Sparkles
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';

export default function ContactPage({ onNavigate }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    topic: 'architecture',
    trafficVolume: '10M-100M',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  // Global hub live clocks
  const [times, setTimes] = useState({
    london: '',
    sf: '',
    tokyo: '',
    berlin: ''
  });

  useEffect(() => {
    const updateClocks = () => {
      const now = new Date();
      setTimes({
        london: new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now),
        sf: new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now),
        tokyo: new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now),
        berlin: new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now)
      });
    };

    updateClocks();
    const interval = setInterval(updateClocks, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="site-page page-contact" style={{ paddingTop: 'var(--header-height)' }}>
      {/* 1. HERO SECTION */}
      <section style={{ padding: '80px 0 60px', background: '#FFFFFF', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '900px' }}>
            <div className="badge-amber" style={{ marginBottom: '16px' }}>
              <MessageSquare size={13} />
              <span>DIRECT ARCHITECTURAL DISPATCH</span>
            </div>

            <TextReveal
              as="h1"
              className="font-display"
              style={{
                fontSize: 'clamp(36px, 5.5vw, 76px)',
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: '-0.03em',
                marginBottom: '24px',
                textTransform: 'uppercase'
              }}
            >
              Connect With
              Our Distributed
              Systems Team
            </TextReveal>

            <p style={{ fontSize: 'clamp(18px, 1.8vw, 22px)', color: 'var(--text-secondary)', lineHeight: 1.5, maxWidth: '720px' }}>
              Whether you are architecting a high-throughput enterprise migration, benchmarking our CRDT mesh, or establishing dedicated PoP enclaves, our engineers respond within 2 hours.
            </p>
          </div>
        </div>
      </section>

      {/* 2. FORM & INFO GRID */}
      <section style={{ padding: '80px 0 100px', background: '#FAFAFA' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '50px' }}>
            {/* Contact Form */}
            <div style={{ background: '#FFFFFF', border: '1px solid var(--border-light)', padding: '44px 36px' }}>
              {submitted ? (
                <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                  <div style={{ width: '60px', height: '60px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                    <CheckCircle2 size={32} color="var(--amber-dark)" />
                  </div>
                  <h3 className="font-display" style={{ fontSize: '26px', fontWeight: 800, marginBottom: '12px' }}>
                    Dispatch Received
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '24px' }}>
                    Thank you, <span style={{ fontWeight: 700, color: '#0D0D0D' }}>{formData.name}</span>. An engineering architect from our team has been assigned to review your inquiry.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', email: '', company: '', topic: 'architecture', trafficVolume: '10M-100M', message: '' });
                    }}
                    className="btn-outline"
                    data-cursor="pointer"
                  >
                    Submit Another Dispatch
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                  <div className="font-mono" style={{ fontSize: '12px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.08em' }}>
                    // INQUIRY DISPATCH SPECIFICATION
                  </div>

                  {/* Name */}
                  <div>
                    <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                      FULL NAME *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Dr. Jordan Hayes"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: '1px solid var(--border-light)',
                        background: '#FFFFFF',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '14px',
                        outline: 'none'
                      }}
                      onFocus={(e) => (e.target.style.borderColor = 'var(--amber-primary)')}
                      onBlur={(e) => (e.target.style.borderColor = 'var(--border-light)')}
                    />
                  </div>

                  {/* Email & Company Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                        WORK EMAIL *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="jordan@enterprise.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          border: '1px solid var(--border-light)',
                          background: '#FFFFFF',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => (e.target.style.borderColor = 'var(--amber-primary)')}
                        onBlur={(e) => (e.target.style.borderColor = 'var(--border-light)')}
                      />
                    </div>
                    <div>
                      <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                        ORGANIZATION
                      </label>
                      <input
                        type="text"
                        placeholder="Apex Cloud Corp"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          border: '1px solid var(--border-light)',
                          background: '#FFFFFF',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => (e.target.style.borderColor = 'var(--amber-primary)')}
                        onBlur={(e) => (e.target.style.borderColor = 'var(--border-light)')}
                      />
                    </div>
                  </div>

                  {/* Topic & Traffic */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                        TOPIC
                      </label>
                      <select
                        value={formData.topic}
                        onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          border: '1px solid var(--border-light)',
                          background: '#FFFFFF',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '13px',
                          outline: 'none'
                        }}
                      >
                        <option value="architecture">Custom Enterprise Architecture</option>
                        <option value="benchmarks">Performance & PoC Evaluation</option>
                        <option value="security">Post-Quantum Security & SOC2</option>
                        <option value="billing">Volume & Reserved Pricing</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                        MONTHLY TRAFFIC
                      </label>
                      <select
                        value={formData.trafficVolume}
                        onChange={(e) => setFormData({ ...formData, trafficVolume: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          border: '1px solid var(--border-light)',
                          background: '#FFFFFF',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '13px',
                          outline: 'none'
                        }}
                      >
                        <option value="under10M">&lt; 10M Invocations</option>
                        <option value="10M-100M">10M - 100M Invocations</option>
                        <option value="100M-1B">100M - 1B Invocations</option>
                        <option value="over1B">1B+ Invocations (Hyperscale)</option>
                      </select>
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                      PROJECT CONTEXT & REQUIREMENTS *
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Detail your target latency requirements, existing tech stack, and timeline..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: '1px solid var(--border-light)',
                        background: '#FFFFFF',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '14px',
                        outline: 'none',
                        resize: 'vertical'
                      }}
                      onFocus={(e) => (e.target.style.borderColor = 'var(--amber-primary)')}
                      onBlur={(e) => (e.target.style.borderColor = 'var(--border-light)')}
                    />
                  </div>

                  <MagneticButton
                    variant="amber"
                    type="submit"
                    cursorText="SUBMIT"
                    icon={<Send size={16} />}
                    style={{ width: '100%', textAlign: 'center' }}
                  >
                    Dispatch Message To Engineering
                  </MagneticButton>
                </form>
              )}
            </div>

            {/* Right: Global Engineering Hubs with Live Times */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ background: '#0D0D0D', color: '#FFFFFF', padding: '36px', border: '1px solid #27272A' }}>
                <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-primary)', letterSpacing: '0.08em', marginBottom: '16px' }}>
                  // GLOBAL RESEARCH & DEPLOYMENT HUBS
                </div>
                <h3 className="font-display" style={{ fontSize: '24px', fontWeight: 700, marginBottom: '24px' }}>
                  Live Engineering Operations
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  {/* London */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #27272A', paddingBottom: '12px' }}>
                    <div>
                      <div className="font-display" style={{ fontSize: '16px', fontWeight: 700 }}>LONDON, UK</div>
                      <div className="font-mono" style={{ fontSize: '12px', color: '#71717A' }}>Global HQ & Kernel R&D</div>
                    </div>
                    <div className="font-mono" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--amber-primary)' }}>
                      {times.london || '12:00:00'}
                    </div>
                  </div>

                  {/* SF */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #27272A', paddingBottom: '12px' }}>
                    <div>
                      <div className="font-display" style={{ fontSize: '16px', fontWeight: 700 }}>SAN FRANCISCO, US</div>
                      <div className="font-mono" style={{ fontSize: '12px', color: '#71717A' }}>Edge Mesh & BGP Routing</div>
                    </div>
                    <div className="font-mono" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--amber-primary)' }}>
                      {times.sf || '04:00:00'}
                    </div>
                  </div>

                  {/* Tokyo */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #27272A', paddingBottom: '12px' }}>
                    <div>
                      <div className="font-display" style={{ fontSize: '16px', fontWeight: 700 }}>TOKYO, JAPAN</div>
                      <div className="font-mono" style={{ fontSize: '12px', color: '#71717A' }}>Quantum Crypto Enclaves</div>
                    </div>
                    <div className="font-mono" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--amber-primary)' }}>
                      {times.tokyo || '20:00:00'}
                    </div>
                  </div>

                  {/* Berlin */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div className="font-display" style={{ fontSize: '16px', fontWeight: 700 }}>BERLIN, GERMANY</div>
                      <div className="font-mono" style={{ fontSize: '12px', color: '#71717A' }}>Developer Experience & Standards</div>
                    </div>
                    <div className="font-mono" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--amber-primary)' }}>
                      {times.berlin || '13:00:00'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Direct channels */}
              <div style={{ background: '#FFFFFF', border: '1px solid var(--border-light)', padding: '30px' }}>
                <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  DIRECT COMMS
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
                  <div><span className="font-mono" style={{ fontWeight: 700 }}>SECURITY:</span> security@sitebridge.io</div>
                  <div><span className="font-mono" style={{ fontWeight: 700 }}>TELEPHONE:</span> +44 (0) 20 8123 9800</div>
                  <div><span className="font-mono" style={{ fontWeight: 700 }}>ENCRYPTED GPG:</span> 0x9B3F4A7C12E8</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
