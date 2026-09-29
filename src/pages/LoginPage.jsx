import React, { useState } from 'react';
import { 
  Lock, 
  Mail, 
  ArrowRight, 
  Building2, 
  HardHat, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  Sparkles 
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';
import BuildingPhases from '../components/BuildingPhases';
import { useLanguage } from '../context/LanguageContext';

export default function LoginPage({ onNavigate }) {
  const { t, isRTL } = useLanguage();
  const [role, setRole] = useState('contractor');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setLoginSuccess(true);
      setTimeout(() => {
        onNavigate('home');
      }, 1200);
    }, 1000);
  };

  return (
    <div className="site-page auth-page page-login" style={{ paddingTop: 'var(--header-height)', minHeight: '100vh', background: '#FAFAFA' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', minHeight: 'calc(100vh - var(--header-height))' }}>
        {/* Left Form Section */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 'var(--gutter)', maxWidth: '560px', margin: '0 auto', width: '100%' }}>
          <div style={{ marginBottom: '32px', textAlign: isRTL ? 'right' : 'left' }}>
            <div className="badge-amber" style={{ marginBottom: '16px', display: 'inline-flex' }}>
              <Lock size={12} />
              <span>{t('auth_login_badge', 'SECURE ACCOUNT ACCESS')}</span>
            </div>

            <h1 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 800, letterSpacing: '-0.025em', marginBottom: '8px' }}>
              {t('auth_login_title', 'Welcome Back to SiteBridge')}
            </h1>

            <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
              {t('auth_login_desc', 'Sign in to access your site logs, job postings, or labour profile.')}
            </p>
          </div>

          {/* Role Selector Tabs */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textAlign: isRTL ? 'right' : 'left' }}>
              {t('auth_choose_role', 'Select Your Account Type')}
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setRole('contractor')}
                style={{
                  padding: '12px 8px',
                  borderRadius: 'var(--radius-sm)',
                  border: role === 'contractor' ? '2px solid var(--amber-primary)' : '1px solid var(--border-light)',
                  background: role === 'contractor' ? 'var(--amber-light)' : '#FFFFFF',
                  color: role === 'contractor' ? 'var(--amber-dark)' : 'var(--text-secondary)',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Building2 size={18} />
                <span>Contractor</span>
              </button>

              <button
                type="button"
                onClick={() => setRole('labour')}
                style={{
                  padding: '12px 8px',
                  borderRadius: 'var(--radius-sm)',
                  border: role === 'labour' ? '2px solid var(--amber-primary)' : '1px solid var(--border-light)',
                  background: role === 'labour' ? 'var(--amber-light)' : '#FFFFFF',
                  color: role === 'labour' ? 'var(--amber-dark)' : 'var(--text-secondary)',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <HardHat size={18} />
                <span>Labourer</span>
              </button>

              <button
                type="button"
                onClick={() => setRole('admin')}
                style={{
                  padding: '12px 8px',
                  borderRadius: 'var(--radius-sm)',
                  border: role === 'admin' ? '2px solid var(--amber-primary)' : '1px solid var(--border-light)',
                  background: role === 'admin' ? 'var(--amber-light)' : '#FFFFFF',
                  color: role === 'admin' ? 'var(--amber-dark)' : 'var(--text-secondary)',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <ShieldCheck size={18} />
                <span>Admin</span>
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px', textAlign: isRTL ? 'right' : 'left' }}>
                {t('auth_email_lbl', 'Email Address or Phone')}
              </label>
              <input
                type="text"
                required
                placeholder="contractor@sitebridge.co or 03001234567"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: '100%', padding: '12px 14px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: 700 }}>
                  {t('auth_pass_lbl', 'Password')}
                </label>
                <a href="#forgot" style={{ fontSize: '12px', color: 'var(--amber-dark)', fontWeight: 600 }}>
                  {t('auth_forgot_pass', 'Forgot password?')}
                </a>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ width: '100%', padding: '12px 40px 12px 14px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: isRTL ? 'auto' : '12px', left: isRTL ? '12px' : 'auto', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#888' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ accentColor: 'var(--amber-primary)' }}
              />
              <label htmlFor="remember" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                {t('auth_remember_me', 'Keep me signed in')}
              </label>
            </div>

            {loginSuccess && (
              <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', padding: '12px', borderRadius: '6px', color: '#065F46', fontSize: '13px', fontWeight: 600, textAlign: 'center' }}>
                ✓ Authentication verified! Redirecting to workspace...
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              style={{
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
                gap: '8px',
                transition: 'all 0.2s ease'
              }}
              data-cursor="pointer"
            >
              <span>{isLoading ? 'Verifying Credentials...' : t('auth_btn_login', 'Sign In to Workspace')}</span>
              <ArrowRight size={16} className={isRTL ? 'icon-flip-rtl' : ''} />
            </button>
          </form>

          <div style={{ marginTop: '28px', textAlign: 'center', fontSize: '14px', color: 'var(--text-secondary)' }}>
            <span>{t('auth_no_account', "Don't have an account?")} </span>
            <button
              onClick={() => onNavigate('signup')}
              style={{ background: 'none', border: 'none', color: 'var(--amber-dark)', fontWeight: 700, cursor: 'pointer' }}
            >
              {t('auth_create_account', 'Register Free Today')}
            </button>
          </div>
        </div>

        {/* Right Info Section */}
        <div style={{ background: '#0D0D0D', color: '#FFFFFF', padding: 'var(--gutter)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ maxWidth: '480px', margin: '0 auto' }}>
            <div className="badge-amber" style={{ marginBottom: '16px', display: 'inline-flex' }}>
              <ShieldCheck size={13} />
              <span>SECURE OPERATIONS</span>
            </div>
            <h2 className="font-display" style={{ fontSize: '30px', fontWeight: 800, marginBottom: '16px' }}>
              Construction Site Records, Stamped PDF & Verified Labour
            </h2>
            <p style={{ color: '#A1A1AA', fontSize: '15px', lineHeight: 1.6, marginBottom: '24px' }}>
              Return to one clear workspace for your site: daily logs, voice updates, PDF reports, WhatsApp sharing, and job connections.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle2 size={16} style={{ color: '#10B981' }} /> Direct WhatsApp log delivery in &lt; 3 seconds
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle2 size={16} style={{ color: '#10B981' }} /> Official stamped PDF reports compliant with municipal audits
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle2 size={16} style={{ color: '#10B981' }} /> Find and connect with workers by trade and location
              </div>
            </div>
            <BuildingPhases compact dark label="LOG IN / PICK UP THE DAY / KEEP THE BUILD MOVING" />
          </div>
        </div>
      </div>
    </div>
  );
}
