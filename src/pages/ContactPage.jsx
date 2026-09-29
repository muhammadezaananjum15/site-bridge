import React, { useState } from 'react';
import { 
  Send, 
  MapPin, 
  Mail, 
  Phone, 
  Clock, 
  CheckCircle2, 
  Building2, 
  HardHat, 
  MessageSquare, 
  Sparkles,
  Share2
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';
import BuildingPhases from '../components/BuildingPhases';
import { useLanguage } from '../context/LanguageContext';

export default function ContactPage({ onNavigate }) {
  const { t, isRTL } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'contractor',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="site-page page-contact" style={{ paddingTop: 'var(--header-height)' }}>
      {/* 1. HERO SECTION */}
      <section style={{ padding: '80px 0 60px', background: '#FFFFFF', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '900px', textAlign: isRTL ? 'right' : 'left' }}>
            <div className="badge-amber" style={{ marginBottom: '16px', display: 'inline-flex' }}>
              <MessageSquare size={13} />
              <span>{t('contact_hero_badge', 'GET IN TOUCH WITH SITEBRIDGE')}</span>
            </div>

            <TextReveal
              as="h1"
              className="font-display"
              style={{
                fontSize: 'clamp(32px, 4.5vw, 56px)',
                fontWeight: 800,
                letterSpacing: '-0.025em',
                lineHeight: 1.1,
                marginBottom: '20px'
              }}
            >
              {t('contact_hero_title', 'Talk to Our Construction Solutions Team')}
            </TextReveal>

            <p style={{ fontSize: '18px', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: '780px' }}>
              {t('contact_hero_desc', 'Have questions about onboarding your contractors, integrating WhatsApp reports, or posting volume labour jobs? We are here to assist.')}
            </p>
          </div>
        </div>
      </section>

      <section style={{ background: '#FFF8E7', padding: '0 0 18px' }}><div className="container"><BuildingPhases compact label="TELL US THE SITE PROBLEM / SET UP THE RIGHT FLOW / START BUILDING" /></div></section>

      {/* 2. FORM & INFO SECTION */}
      <section style={{ padding: '80px 0', background: '#FAFAFA' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px' }}>
            {/* Left: Contact Form */}
            <div style={{ background: '#FFFFFF', padding: '40px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
              <h3 className="font-display" style={{ fontSize: '24px', fontWeight: 800, marginBottom: '20px', textAlign: isRTL ? 'right' : 'left' }}>
                {t('contact_form_title', 'Send Us a Message')}
              </h3>

              {submitted ? (
                <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', padding: '24px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                  <CheckCircle2 size={36} style={{ color: '#10B981', margin: '0 auto 12px' }} />
                  <h4 style={{ fontSize: '18px', fontWeight: 800, color: '#065F46', marginBottom: '8px' }}>Inquiry Received</h4>
                  <p style={{ fontSize: '14px', color: '#047857' }}>
                    {t('contact_success_msg', 'Thank you! A SiteBridge field specialist will contact you on WhatsApp / Phone shortly.')}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', textAlign: isRTL ? 'right' : 'left' }}>
                      FULL NAME
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={t('contact_name_ph', 'Your Full Name')}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      style={{ width: '100%', padding: '12px 14px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', textAlign: isRTL ? 'right' : 'left' }}>
                        EMAIL ADDRESS
                      </label>
                      <input
                        type="email"
                        required
                        placeholder={t('contact_email_ph', 'Work / Personal Email')}
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        style={{ width: '100%', padding: '12px 14px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', textAlign: isRTL ? 'right' : 'left' }}>
                        PHONE / WHATSAPP
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder={t('contact_phone_ph', 'WhatsApp / Phone Number')}
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        style={{ width: '100%', padding: '12px 14px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', textAlign: isRTL ? 'right' : 'left' }}>
                      I AM A...
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      style={{ width: '100%', padding: '12px 14px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}
                    >
                      <option value="contractor">{t('contact_role_contractor', 'Contractor / Builder')}</option>
                      <option value="labour">{t('contact_role_labour', 'Labourer / Skilled Worker')}</option>
                      <option value="admin">{t('contact_role_admin', 'Construction Firm / Admin')}</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', textAlign: isRTL ? 'right' : 'left' }}>
                      PROJECT DETAILS & INQUIRY
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder={t('contact_msg_ph', 'Describe your site needs or questions...')}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      style={{ width: '100%', padding: '12px 14px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}
                    />
                  </div>

                  <button
                    type="submit"
                    style={{
                      padding: '14px',
                      background: 'var(--amber-primary)',
                      color: '#000000',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 700,
                      fontSize: '15px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                    data-cursor="pointer"
                  >
                    <Send size={16} />
                    <span>{t('contact_btn_send', 'Submit Inquiry')}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Right: Regional Offices & Direct Channels */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', textAlign: isRTL ? 'right' : 'left' }}>
              <div style={{ background: '#FFFFFF', padding: '32px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--amber-dark)', marginBottom: '8px' }}>
                  <Share2 size={20} />
                  <span style={{ fontWeight: 800, fontSize: '14px' }}>DIRECT WHATSAPP DESK</span>
                </div>
                <h4 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px' }}>Site Support Hotline</h4>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                  Ask about voice-to-log setup, PDF sharing, posting roles, or building worker profiles.
                </p>
                <div style={{ fontSize: '16px', fontWeight: 700, color: '#10B981' }}>
                  Contact us through the form and we will reply through your preferred channel.
                </div>
              </div>

              <div style={{ background: '#FFFFFF', padding: '32px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--amber-dark)', marginBottom: '8px' }}>
                  <MapPin size={20} />
                  <span style={{ fontWeight: 800, fontSize: '14px' }}>HEADQUARTERS</span>
                </div>
                <h4 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px' }}>SiteBridge Operations Center</h4>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                  Remote-first support for contractors and labourers<br />
                  across Pakistan.<br />
                  Tell us your city and site needs in the form.
                </p>
              </div>

              <div style={{ background: '#0D0D0D', color: '#FFFFFF', padding: '32px', borderRadius: 'var(--radius-md)' }}>
                <div style={{ color: 'var(--amber-primary)', fontWeight: 800, fontSize: '12px', marginBottom: '8px' }}>
                  ENTERPRISE SITE VISITS
                </div>
                <h4 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '8px' }}>Need an On-Site Deployment Team?</h4>
                <p style={{ fontSize: '14px', color: '#A1A1AA', lineHeight: 1.6 }}>
                  For projects with 200+ workers, our field engineers provide hands-on training for supervisors and digital onboarding for labourers directly on site.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
