import React, { useState } from 'react';
import { 
  Check, 
  Sparkles, 
  ArrowRight, 
  ArrowUpRight, 
  ShieldCheck, 
  Lock, 
  Globe2, 
  Layers, 
  User, 
  CheckCircle2
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';

export default function SignUpPage({ onNavigate }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    workspace: '',
    region: 'global-auto',
    role: 'Lead Architect',
    agreeTerms: true
  });
  const [isCompleted, setIsCompleted] = useState(false);

  // Simple password strength calculation
  const calculateStrength = (pass) => {
    let score = 0;
    if (pass.length > 7) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    return score;
  };

  const strength = calculateStrength(formData.password);

  const handleNext = (e) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
    } else {
      setIsCompleted(true);
      setTimeout(() => {
        onNavigate('home');
      }, 3000);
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
              <span>Step 0{step} of 03 · Getting started</span>
            </div>

            <h1 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 800, letterSpacing: '-0.025em', marginBottom: '8px' }}>
              Create your workspace.
            </h1>

            <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
              A calm home for the work, the updates, and the next move.
            </p>
          </div>

          {/* Progress Indicators */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '32px' }}>
            <div style={{ height: '4px', background: step >= 1 ? 'var(--amber-primary)' : 'var(--border-light)' }} />
            <div style={{ height: '4px', background: step >= 2 ? 'var(--amber-primary)' : 'var(--border-light)' }} />
            <div style={{ height: '4px', background: step >= 3 ? 'var(--amber-primary)' : 'var(--border-light)' }} />
          </div>

          {isCompleted ? (
            <div style={{ background: '#FFFFFF', border: '2px solid var(--amber-primary)', padding: '40px', textAlign: 'center', boxShadow: '0 20px 50px rgba(255, 171, 0, 0.2)' }}>
              <div style={{ width: '60px', height: '60px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <CheckCircle2 size={32} color="var(--amber-dark)" />
              </div>
              <h2 className="font-display" style={{ fontSize: '26px', fontWeight: 800, marginBottom: '10px' }}>
                Cluster Successfully Provisioned!
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '20px' }}>
                Workspace <span className="font-mono" style={{ fontWeight: 700, color: '#0D0D0D' }}>{formData.workspace || 'sitebridge-alpha'}</span> is live across 284 global PoP nodes.
              </p>
              <div className="font-mono" style={{ fontSize: '12px', color: 'var(--amber-dark)' }}>
                Redirecting to architectural console in 3 seconds...
              </div>
            </div>
          ) : (
            <form onSubmit={handleNext} style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: isRTL ? 'right' : 'left' }}>
              {/* Step 1: User details */}
              {step === 1 && (
                <>
                  <div>
                    <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                      FULL NAME *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Dr. Maya Patel"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '1px solid var(--border-light)',
                        background: '#FFFFFF',
                        fontFamily: 'inherit',
                        fontSize: '14px',
                        outline: 'none',
                        textAlign: isRTL ? 'right' : 'left'
                      }}
                      onFocus={(e) => (e.target.style.borderColor = 'var(--amber-primary)')}
                      onBlur={(e) => (e.target.style.borderColor = 'var(--border-light)')}
                    />
                  </div>

                  <div>
                    <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                      WORK EMAIL *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="maya@enterprise.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '1px solid var(--border-light)',
                        background: '#FFFFFF',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '14px',
                        outline: 'none',
                        textAlign: isRTL ? 'right' : 'left'
                      }}
                      onFocus={(e) => (e.target.style.borderColor = 'var(--amber-primary)')}
                      onBlur={(e) => (e.target.style.borderColor = 'var(--border-light)')}
                    />
                  </div>

                  <div>
                    <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                      PASSWORD *
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="At least 8 characters..."
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '1px solid var(--border-light)',
                        background: '#FFFFFF',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '14px',
                        outline: 'none',
                        textAlign: isRTL ? 'right' : 'left'
                      }}
                      onFocus={(e) => (e.target.style.borderColor = 'var(--amber-primary)')}
                      onBlur={(e) => (e.target.style.borderColor = 'var(--border-light)')}
                    />
                    {/* Strength meter */}
                    {formData.password && (
                      <div style={{ marginTop: '8px' }}>
                        <div style={{ display: 'flex', gap: '4px', height: '4px', marginBottom: '4px' }}>
                          <div style={{ flex: 1, background: strength >= 1 ? '#EF4444' : '#E4E4E7' }} />
                          <div style={{ flex: 1, background: strength >= 2 ? '#F59E0B' : '#E4E4E7' }} />
                          <div style={{ flex: 1, background: strength >= 3 ? 'var(--amber-primary)' : '#E4E4E7' }} />
                          <div style={{ flex: 1, background: strength >= 4 ? '#10B981' : '#E4E4E7' }} />
                        </div>
                        <span className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          {strength <= 2 ? 'Weak password' : strength === 3 ? 'Good strength' : 'Strong quantum-safe password'}
                        </span>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Step 2: Workspace name & Region */}
              {step === 2 && (
                <>
                  <div>
                    <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                      WORKSPACE IDENTIFIER *
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', direction: 'ltr' }}>
                      <input
                        type="text"
                        required
                        placeholder="my-company"
                        value={formData.workspace}
                        onChange={(e) => setFormData({ ...formData, workspace: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                        style={{
                          flex: 1,
                          padding: '14px 16px',
                          border: '1px solid var(--border-light)',
                          background: '#FFFFFF',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                      />
                      <span className="font-mono" style={{ background: '#F4F4F5', border: '1px solid var(--border-light)', borderLeft: 'none', padding: '14px 16px', fontSize: '13px', color: 'var(--text-muted)' }}>
                        .sitebridge.io
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                      PRIMARY ROUTING FABRIC
                    </label>
                    <select
                      value={formData.region}
                      onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '1px solid var(--border-light)',
                        background: '#FFFFFF',
                        fontFamily: 'inherit',
                        fontSize: '14px',
                        outline: 'none'
                      }}
                    >
                      <option value="global-auto">Global Anycast Autonomous (Recommended)</option>
                      <option value="us-east">Americas (US East / West Anycast)</option>
                      <option value="eu-west">European Union (GDPR Restricted Zone)</option>
                      <option value="ap-east">Asia Pacific & Japan Anycast</option>
                    </select>
                  </div>
                </>
              )}

              {/* Step 3: Role & Confirmation */}
              {step === 3 && (
                <>
                  <div>
                    <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                      WHAT IS YOUR PRIMARY ARCHITECTURAL ROLE?
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      {['Lead Architect', 'Frontend Engineer', 'DevOps / SRE', 'CTO / Founder'].map((r) => (
                        <button
                          type="button"
                          key={r}
                          onClick={() => setFormData({ ...formData, role: r })}
                          className="font-mono"
                          style={{
                            padding: '12px',
                            fontSize: '12px',
                            border: '1px solid',
                            borderColor: formData.role === r ? 'var(--amber-primary)' : 'var(--border-light)',
                            background: formData.role === r ? 'var(--amber-light)' : '#FFFFFF',
                            color: '#0D0D0D',
                            fontWeight: formData.role === r ? 700 : 500
                          }}
                          data-cursor="pointer"
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginTop: '10px' }}>
                    <input
                      type="checkbox"
                      id="terms"
                      required
                      checked={formData.agreeTerms}
                      onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                      style={{ accentColor: 'var(--amber-primary)', width: '16px', height: '16px', marginTop: '3px' }}
                    />
                    <label htmlFor="terms" className="font-mono" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      I agree to the SiteBridge Terms of Service and understand the platform legal disclaimers.
                    </label>
                  </div>
                </>
              )}

              <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="btn-outline"
                    style={{ flex: 1, textAlign: 'center' }}
                    data-cursor="pointer"
                  >
                    Back
                  </button>
                )}
                <MagneticButton
                  variant="amber"
                  type="submit"
                  cursorText={step === 3 ? 'FINISH' : 'NEXT'}
                  icon={<ArrowRight size={18} className={isRTL ? 'icon-flip-rtl' : ''} />}
                  style={{ flex: 2, textAlign: 'center' }}
                >
                  {step === 3 ? 'Complete Provisioning' : 'Continue Step'}
                </MagneticButton>
              </div>
            </form>
          )}

          {/* Switch to Sign In */}
          <div style={{ marginTop: '28px', textAlign: 'center' }}>
            <span className="font-mono" style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Already registered?{' '}
            </span>
            <button
              onClick={() => onNavigate('login')}
              className="font-mono"
              style={{ fontSize: '13px', fontWeight: 700, color: '#0D0D0D', textDecoration: 'underline' }}
              data-cursor="pointer"
            >
              {t('nav_login', 'Sign in to console')}
            </button>
          </div>
        </div>

        {/* Right Dark Aesthetic Banner */}
        <div
          style={{
            background: '#0D0D0D',
            color: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '60px 48px',
            position: 'relative',
            overflow: 'hidden',
            textAlign: isRTL ? 'right' : 'left'
          }}
        >
          <div className="hairline-grid-dark" style={{ position: 'absolute', inset: 0, opacity: 0.3 }} />

          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className="badge-dark" style={{ marginBottom: '20px', display: 'inline-flex' }}>
              <ShieldCheck size={12} />
              <span>ZERO COMMITMENT PROVISIONING</span>
            </div>

            <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, lineHeight: 1.15, marginBottom: '20px' }}>
              100k executions every month. Forever free.
            </h2>

            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '14px', color: '#A1A1AA', fontSize: '14px' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Check size={16} color="var(--amber-primary)" /> Instant CLI token generation (`sb login`)
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Check size={16} color="var(--amber-primary)" /> Full access to edge WASM runtime sandbox
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Check size={16} color="var(--amber-primary)" /> Pre-configured global telemetry dashboard
              </li>
            </ul>
          </div>

          <div style={{ position: 'relative', zIndex: 1, borderTop: '1px solid #27272A', paddingTop: '24px' }}>
            <div className="font-mono" style={{ fontSize: '12px', color: 'var(--amber-primary)' }}>
              POWERED BY SITEBRIDGE v4.2 PROD RUNTIME
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
