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
    topic: 'general',
    trafficVolume: 'new-project',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const [times, setTimes] = useState({
    karachi: ''
  });

  useEffect(() => {
    const updateClocks = () => {
      const now = new Date();
      setTimes({
        karachi: new Intl.DateTimeFormat('en-PK', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now)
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
              Let’s make your
              workday feel
              lighter.
            </TextReveal>

            <p style={{ fontSize: 'clamp(18px, 1.8vw, 22px)', color: 'var(--text-secondary)', lineHeight: 1.5, maxWidth: '720px' }}>
              Have a question about SiteBridge or want to see how it could fit your work? Send us a note and we’ll point you in the right direction.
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
                    Message received
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '24px' }}>
                    Thanks, <span style={{ fontWeight: 700, color: '#0D0D0D' }}>{formData.name}</span>. Our team will read your note and get back to you soon.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', email: '', company: '', topic: 'general', trafficVolume: 'new-project', message: '' });
                    }}
                    className="btn-outline"
                    data-cursor="pointer"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                  <div className="font-mono" style={{ fontSize: '12px', color: 'var(--amber-dark)', fontWeight: 700, letterSpacing: '0.08em' }}>
                    Tell us what you need
                  </div>

                  {/* Name */}
                  <div>
                    <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                      FULL NAME *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Your name"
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
                        EMAIL ADDRESS *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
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
                        BUSINESS NAME
                      </label>
                      <input
                        type="text"
                        placeholder="Your business or company"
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

                  {/* Topic & project stage */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                        WHAT CAN WE HELP WITH?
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
                        <option value="general">A general question</option>
                        <option value="demo">A SiteBridge walkthrough</option>
                        <option value="pricing">Plans and pricing</option>
                        <option value="support">Existing account support</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                        PROJECT STAGE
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
                        <option value="new-project">Planning a new project</option>
                        <option value="active-work">Managing active work</option>
                        <option value="growing-team">Growing a team</option>
                        <option value="just-exploring">Just exploring</option>
                      </select>
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                      TELL US A LITTLE MORE *
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="What are you working on, and how could SiteBridge help?"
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
                    Send message
                  </MagneticButton>
                </form>
              )}
            </div>

            {/* Right: office and direct contact */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ background: '#0D0D0D', color: '#FFFFFF', padding: '36px', border: '1px solid #27272A' }}>
                <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-primary)', letterSpacing: '0.08em', marginBottom: '16px' }}>
                  Our support hubs
                </div>
                <h3 className="font-display" style={{ fontSize: '24px', fontWeight: 700, marginBottom: '24px' }}>
                  Our home base
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #27272A', paddingBottom: '12px' }}>
                    <div>
                      <div className="font-display" style={{ fontSize: '16px', fontWeight: 700 }}>KARACHI, PAKISTAN</div>
                      <div className="font-mono" style={{ fontSize: '12px', color: '#71717A' }}>Head office · PKT</div>
                    </div>
                    <div className="font-mono" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--amber-primary)' }}>
                      {times.karachi || '12:00:00'}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #27272A', paddingBottom: '12px' }}>
                    <div>
                      <div className="font-display" style={{ fontSize: '16px', fontWeight: 700 }}>WORKING HOURS</div>
                      <div className="font-mono" style={{ fontSize: '12px', color: '#71717A' }}>Monday to Friday</div>
                    </div>
                    <div className="font-mono" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--amber-primary)' }}>
                      09:00 to 18:00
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
                  <div><span className="font-mono" style={{ fontWeight: 700 }}>EMAIL:</span> hello@sitebridge.io</div>
                  <div><span className="font-mono" style={{ fontWeight: 700 }}>OFFICE:</span> Karachi, Pakistan</div>
                  <div><span className="font-mono" style={{ fontWeight: 700 }}>REPLY TIME:</span> Usually within one working day</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="contact-approach-section">
        <div className="container">
          <div className="contact-approach-head">
            <span>How we can help</span>
            <h2 className="font-display">A good conversation starts with the work in front of you.</h2>
          </div>
          <div className="contact-approach-grid">
            <article><span>01</span><h3 className="font-display">Explore the platform</h3><p>See how records, reports, updates, jobs, and payments can work together.</p></article>
            <article><span>02</span><h3 className="font-display">Talk through your workflow</h3><p>Tell us where the admin work gets heavy and we will help you find the right starting point.</p></article>
            <article><span>03</span><h3 className="font-display">Get the next step</h3><p>Whether you are ready now or only curious, we will keep the conversation clear and useful.</p></article>
          </div>
        </div>
      </section>
    </div>
  );
}
