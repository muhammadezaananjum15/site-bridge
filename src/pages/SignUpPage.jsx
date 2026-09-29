import React, { useState } from 'react';
import { 
  Building2, 
  HardHat, 
  ArrowRight, 
  Sparkles 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BuildingPhases from '../components/BuildingPhases';

export default function SignUpPage({ onNavigate }) {
  const { t, isRTL } = useLanguage();
  const [role, setRole] = useState('contractor');
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    companyOrTrade: '',
    city: '',
    agreeTerms: true
  });
  const [isCompleted, setIsCompleted] = useState(false);

  const handleNext = (e) => {
    e.preventDefault();
    if (step < 2) {
      setStep(step + 1);
    } else {
      setIsCompleted(true);
      setTimeout(() => {
        onNavigate('home');
      }, 1500);
    }
  };

  return (
    <div className="site-page auth-page page-signup" style={{ paddingTop: 'var(--header-height)', minHeight: '100vh', background: '#FAFAFA' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', minHeight: 'calc(100vh - var(--header-height))' }}>
        {/* Left Form Area */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 'var(--gutter)', maxWidth: '580px', margin: '0 auto', width: '100%' }}>
          <div style={{ marginBottom: '28px', textAlign: isRTL ? 'right' : 'left' }}>
            <div className="badge-amber" style={{ marginBottom: '14px', display: 'inline-flex' }}>
              <Sparkles size={12} />
              <span>{t('auth_signup_badge', 'CREATE FREE ACCOUNT')}</span>
            </div>

            <h1 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 40px)', fontWeight: 800, letterSpacing: '-0.025em', marginBottom: '8px' }}>
              {t('auth_signup_title', 'Join the SiteBridge Network')}
            </h1>

            <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
              {t('auth_signup_desc', 'Select your role to start logging sites or finding verified construction jobs.')}
            </p>
          </div>

          {/* Role Choice */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textAlign: isRTL ? 'right' : 'left' }}>
              {t('auth_choose_role', 'Select Your Account Type')}
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setRole('contractor')}
                style={{
                  padding: '16px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: role === 'contractor' ? '2px solid var(--amber-primary)' : '1px solid var(--border-light)',
                  background: role === 'contractor' ? 'var(--amber-light)' : '#FFFFFF',
                  color: role === 'contractor' ? 'var(--amber-dark)' : 'var(--text-secondary)',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  textAlign: isRTL ? 'right' : 'left'
                }}
              >
                <Building2 size={22} style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>Contractor / Builder</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}>Site logs, PDF, WhatsApp & Hiring</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole('labour')}
                style={{
                  padding: '16px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: role === 'labour' ? '2px solid var(--amber-primary)' : '1px solid var(--border-light)',
                  background: role === 'labour' ? 'var(--amber-light)' : '#FFFFFF',
                  color: role === 'labour' ? 'var(--amber-dark)' : 'var(--text-secondary)',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  textAlign: isRTL ? 'right' : 'left'
                }}
              >
                <HardHat size={22} style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>Labourer / Tradesman</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}>Profile, Job search & Direct calls</div>
                </div>
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleNext} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {step === 1 ? (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', textAlign: isRTL ? 'right' : 'left' }}>
                    FULL NAME
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tariq Mehmood or Muhammad Ali"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    style={{ width: '100%', padding: '12px 14px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', textAlign: isRTL ? 'right' : 'left' }}>
                      EMAIL ADDRESS
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@company.com"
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
                      placeholder="0300 1234567"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      style={{ width: '100%', padding: '12px 14px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', textAlign: isRTL ? 'right' : 'left' }}>
                    {role === 'contractor' ? 'COMPANY / CONSTRUCTION FIRM NAME' : 'PRIMARY TRADE SKILL (e.g. Mason, Electrician, Carpenter)'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={role === 'contractor' ? 'Apex Infrastructure Ltd.' : 'Master Brick Mason'}
                    value={formData.companyOrTrade}
                    onChange={(e) => setFormData({ ...formData, companyOrTrade: e.target.value })}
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
                    gap: '8px',
                    marginTop: '8px'
                  }}
                  data-cursor="pointer"
                >
                  <span>Continue to Step 2</span>
                  <ArrowRight size={16} className={isRTL ? 'icon-flip-rtl' : ''} />
                </button>
              </>
            ) : (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', textAlign: isRTL ? 'right' : 'left' }}>
                    CITY / OPERATING REGION
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Islamabad, Lahore, Karachi, Rawalpindi..."
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    style={{ width: '100%', padding: '12px 14px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', textAlign: isRTL ? 'right' : 'left' }}>
                    CREATE SECURE PASSWORD
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="At least 8 characters"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    style={{ width: '100%', padding: '12px 14px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                  <input
                    type="checkbox"
                    id="terms"
                    checked={formData.agreeTerms}
                    onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                    style={{ accentColor: 'var(--amber-primary)', marginTop: '3px' }}
                  />
                  <label htmlFor="terms" style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    I agree to the SiteBridge Terms of Service, Site Log Accuracy Guidelines, and Worker Safety Standards.
                  </label>
                </div>

                {isCompleted && (
                  <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', padding: '12px', borderRadius: '6px', color: '#065F46', fontSize: '13px', fontWeight: 600, textAlign: 'center' }}>
                    ✓ Account successfully created! Welcome to SiteBridge.
                  </div>
                )}

                <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    style={{ padding: '14px', background: '#E4E4E7', border: 'none', borderRadius: 'var(--radius-sm)', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      padding: '14px',
                      background: '#0D0D0D',
                      color: '#FFFFFF',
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
                    <span>{t('auth_btn_signup', 'Create Account')}</span>
                    <ArrowRight size={16} className={isRTL ? 'icon-flip-rtl' : ''} />
                  </button>
                </div>
              </>
            )}
          </form>

          <div style={{ marginTop: '28px', textAlign: 'center', fontSize: '14px', color: 'var(--text-secondary)' }}>
            <span>{t('auth_have_account', 'Already have an account?')} </span>
            <button
              onClick={() => onNavigate('login')}
              style={{ background: 'none', border: 'none', color: 'var(--amber-dark)', fontWeight: 700, cursor: 'pointer' }}
            >
              {t('nav_login', 'Log In')}
            </button>
          </div>
        </div>

        {/* Right Feature Showcase */}
        <div style={{ background: '#0D0D0D', color: '#FFFFFF', padding: 'var(--gutter)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ maxWidth: '480px', margin: '0 auto' }}>
            <div className="badge-amber" style={{ marginBottom: '16px', display: 'inline-flex' }}>
              <HardHat size={13} />
              <span>THE TRUSTED OPERATING SYSTEM</span>
            </div>
            <h2 className="font-display" style={{ fontSize: '30px', fontWeight: 800, marginBottom: '16px' }}>
              Start with the work your site needs today
            </h2>
            <p style={{ color: '#A1A1AA', fontSize: '15px', lineHeight: 1.6, marginBottom: '24px' }}>
              Whether you are managing a site or looking for your next construction role, SiteBridge gives you a simpler way to record work, share progress, and connect directly.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle2 size={16} style={{ color: '#10B981' }} /> 100% Free profile and direct job applications for labourers
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle2 size={16} style={{ color: '#10B981' }} /> Voice-to-log updates, PDFs, and WhatsApp sharing for contractors
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle2 size={16} style={{ color: '#10B981' }} /> Language options that make the platform easier for the whole team
              </div>
            </div>
            <BuildingPhases compact dark label="CREATE YOUR PROFILE / START A SITE FLOW / BUILD TOGETHER" />
          </div>
        </div>
      </div>
    </div>
  );
}
