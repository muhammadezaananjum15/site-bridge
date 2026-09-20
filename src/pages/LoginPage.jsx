import React, { useState } from 'react';
import { 
  Eye, 
  EyeOff, 
  Lock, 
  Mail, 
  ArrowRight, 
  ArrowUpRight, 
  ShieldCheck, 
  GitBranch, 
  Sparkles,
  Key,
  CheckCircle2
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';

export default function LoginPage({ onNavigate }) {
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
      }, 1500);
    }, 1200);
  };

  return (
    <div className="site-page auth-page page-login" style={{ paddingTop: 'var(--header-height)', minHeight: '100vh', background: '#FAFAFA' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', minHeight: 'calc(100vh - var(--header-height))' }}>
        {/* Left Form Section */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 'var(--gutter)', maxWidth: '560px', margin: '0 auto', width: '100%' }}>
          <div style={{ marginBottom: '32px', textAlign: isRTL ? 'right' : 'left' }}>
            <div className="badge-amber" style={{ marginBottom: '16px', display: 'inline-flex' }}>
              <Lock size={12} />
              <span>AUTHENTICATION CONSOLE</span>
            </div>

            <h1 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 800, letterSpacing: '-0.025em', marginBottom: '8px' }}>
              Welcome back.
            </h1>

            <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
              Sign in to pick up where the work left off.
            </p>
          </div>

          {/* Social OAuth Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
            <button
              onClick={() => {}}
              className="btn-outline"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '12px',
                fontSize: '13px',
                background: '#FFFFFF'
              }}
              data-cursor="pointer"
            >
              <GitBranch size={16} />
              <span>GitHub</span>
            </button>

            <button
              onClick={() => {}}
              className="btn-outline"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '12px',
                fontSize: '13px',
                background: '#FFFFFF'
              }}
              data-cursor="pointer"
            >
              <Key size={16} />
              <span>Enterprise SSO</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
            <div style={{ flex: 1, height: '1px', background: 'var(--border-light)' }} />
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>OR CREDENTIALS</span>
            <div style={{ flex: 1, height: '1px', background: 'var(--border-light)' }} />
          </div>

          {/* Login Form */}
          {loginSuccess ? (
            <div style={{ background: '#FFFFFF', border: '1px solid var(--amber-primary)', padding: '36px', textAlign: 'center' }}>
              <div style={{ width: '48px', height: '48px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <CheckCircle2 size={28} color="var(--amber-dark)" />
              </div>
              <h3 className="font-display" style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>
                Session Authenticated
              </h3>
              <p className="font-mono" style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                Connecting to primary edge cluster...
              </p>
            </div>
          ) : (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: isRTL ? 'right' : 'left' }}>
              <div>
                <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                  WORK EMAIL
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@enterprise.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <label className="font-mono" style={{ fontSize: '12px', fontWeight: 600 }}>
                    PASSWORD
                  </label>
                  <button
                    type="button"
                    onClick={() => alert('Password recovery link has been dispatched to your email.')}
                    className="font-mono"
                    style={{ fontSize: '11px', color: 'var(--amber-dark)', textDecoration: 'underline' }}
                    data-cursor="pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{
                      width: '100%',
                      padding: isRTL ? '14px 16px 14px 44px' : '14px 44px 14px 16px',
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
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      [isRTL ? 'left' : 'right']: '14px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#71717A'
                    }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    data-cursor="pointer"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{ accentColor: 'var(--amber-primary)', width: '16px', height: '16px' }}
                />
                <label htmlFor="remember" className="font-mono" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Remember this workstation for 30 days
                </label>
              </div>

              <MagneticButton
                variant="amber"
                type="submit"
                cursorText="ENTER"
                disabled={isLoading}
                icon={<ArrowRight size={18} className={isRTL ? 'icon-flip-rtl' : ''} />}
                style={{ width: '100%', textAlign: 'center' }}
              >
                {isLoading ? 'Verifying Credentials...' : t('nav_login', 'Sign In To Console')}
              </MagneticButton>
            </form>
          )}

          {/* Switch to Sign Up */}
          <div style={{ marginTop: '28px', textAlign: 'center' }}>
            <span className="font-mono" style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Don't have an enterprise account?{' '}
            </span>
            <button
              onClick={() => onNavigate('signup')}
              className="font-mono"
              style={{ fontSize: '13px', fontWeight: 700, color: '#0D0D0D', textDecoration: 'underline' }}
              data-cursor="pointer"
            >
              {t('nav_signup', 'Sign up free')}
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
              <span>SOC2 TYPE II CERTIFIED</span>
            </div>

            <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, lineHeight: 1.15, marginBottom: '20px' }}>
              Sub-millisecond compute. Quantum-grade security.
            </h2>

            <p style={{ color: '#A1A1AA', fontSize: '15px', lineHeight: 1.6, maxWidth: '440px' }}>
              Join over 14,000 engineering organizations scaling edge applications with deterministic state consistency.
            </p>
          </div>

          <div style={{ position: 'relative', zIndex: 1, borderTop: '1px solid #27272A', paddingTop: '24px' }}>
            <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-primary)', textTransform: 'uppercase', marginBottom: '8px' }}>
              CURRENT CLUSTER STATUS
            </div>
            <div className="font-mono" style={{ fontSize: '13px', color: '#E4E4E7' }}>
              ● 284/284 GLOBAL EDGES HEALTHY (0.38ms P99)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
