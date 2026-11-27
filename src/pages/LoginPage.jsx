/**
 * LoginPage.jsx — Clean, Production-Grade Authentication
 *
 * Provides Firebase-backed sign-in without local demo credentials.
 *
 * Human-crafted editorial design with zero artificial glow or neon blobs.
 */

import React, { useState } from 'react';
import {
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function LoginPage({ onNavigate }) {
  const { t, isRTL } = useLanguage();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setErrorMsg('Please enter your email and password.');
      return;
    }

    setIsLoading(true);

    try {
      const { profile } = await login(cleanEmail, password);
      if (!profile || !['contractor', 'labour', 'admin'].includes(profile.role)) {
        throw new Error('Your account does not have an assigned workspace role. Contact your administrator.');
      }
      setIsLoading(false);
      setSuccessMsg('Login successful. Redirecting to dashboard...');
      setTimeout(() => {
        const destination = profile?.role === 'admin' ? 'demo-admin' : profile?.role === 'labour' ? 'demo-labour' : 'demo-contractor';
        onNavigate(destination);
      }, 800);
    } catch (err) {
      setIsLoading(false);
      setErrorMsg(err?.message || 'Unable to sign in. Check your details and try again.');
    }
  };

  return (
    <div
      className="site-page auth-page page-login"
      data-route="login"
      style={{
        paddingTop: 'var(--header-height)',
        minHeight: '100vh',
        background: '#FAF9F6',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: '60px'
      }}
    >
      <div
        className="container"
        style={{
          maxWidth: '1060px',
          margin: '40px auto 0',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))',
          gap: '32px',
          alignItems: 'stretch'
        }}
      >
        {/* Left Column: Form */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 'var(--r-md)',
            border: '1px solid rgba(10,10,10,0.08)',
            boxShadow: '0 4px 24px rgba(0,0,0,0.03)',
            padding: 'clamp(28px, 4vw, 44px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}
        >
          <div style={{ marginBottom: '28px', textAlign: isRTL ? 'right' : 'left' }}>
            <span
              className="font-mono"
              style={{
                fontSize: '11px',
                fontWeight: 800,
                color: 'var(--accent-dim)',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                display: 'inline-block',
                marginBottom: '8px'
              }}
            >
              SECURE WORKSPACE ACCESS
            </span>
            <h1
              className="font-display"
              style={{
                fontSize: 'clamp(26px, 3.2vw, 36px)',
                fontWeight: 800,
                letterSpacing: '-0.025em',
                color: 'var(--ink)',
                lineHeight: 1.15
              }}
            >
              Sign in to SiteBridge
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginTop: '6px' }}>
              Enter the email address and password for your account.
            </p>
          </div>

          {/* Feedback Alerts */}
          {errorMsg && (
            <div
              style={{
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#991B1B',
                padding: '12px 14px',
                borderRadius: 'var(--r-sm)',
                fontSize: '13px',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              style={{
                background: '#F0FDF4',
                border: '1px solid #BBF7D0',
                color: '#166534',
                padding: '12px 14px',
                borderRadius: 'var(--r-sm)',
                fontSize: '13px',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <CheckCircle2 size={16} color="#16A34A" style={{ flexShrink: 0 }} />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: 700,
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--ink)',
                  marginBottom: '6px',
                  letterSpacing: '0.04em',
                  textAlign: isRTL ? 'right' : 'left'
                }}
              >
                EMAIL ADDRESS
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 'var(--r-sm)',
                    border: '1px solid rgba(10,10,10,0.14)',
                    fontSize: '14px',
                    background: '#FFFFFF',
                    color: 'var(--ink)',
                    outline: 'none',
                    transition: 'border-color 0.2s ease'
                  }}
                  onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; }}
                  onBlur={(e) => { e.target.style.borderColor = 'rgba(10,10,10,0.14)'; }}
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--ink)',
                    letterSpacing: '0.04em'
                  }}
                >
                  PASSWORD
                </label>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%',
                    padding: '12px 42px 12px 14px',
                    borderRadius: 'var(--r-sm)',
                    border: '1px solid rgba(10,10,10,0.14)',
                    fontSize: '14px',
                    background: '#FFFFFF',
                    color: 'var(--ink)',
                    outline: 'none'
                  }}
                  onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; }}
                  onBlur={(e) => { e.target.style.borderColor = 'rgba(10,10,10,0.14)'; }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: isRTL ? 'auto' : '12px',
                    left: isRTL ? '12px' : 'auto',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer'
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-amber"
              style={{
                width: '100%',
                padding: '14px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.75 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '6px'
              }}
            >
              <span>{isLoading ? 'Verifying Credentials...' : 'Sign In'}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          {/* Switch to Sign Up */}
          <div
            style={{
              marginTop: '24px',
              paddingTop: '20px',
              borderTop: '1px solid rgba(10,10,10,0.06)',
              textAlign: 'center',
              fontSize: '14px',
              color: 'var(--text-secondary)'
            }}
          >
            Don't have an account yet?{' '}
            <button
              onClick={() => onNavigate('signup')}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--accent-dim)',
                fontWeight: 700,
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              Create Free Account
            </button>
          </div>
        </div>

        <aside style={{ padding: 'clamp(28px, 4vw, 40px)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <span className="font-mono" style={{ fontSize: '11px', color: 'var(--accent-dim)', letterSpacing: '0.12em' }}>ROLE-BASED ACCESS</span>
          <h2 className="font-display" style={{ fontSize: 'clamp(24px, 3vw, 34px)', fontWeight: 700, lineHeight: 1.15, margin: '16px 0' }}>Your workspace, securely connected.</h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.7 }}>Sign in with the account provided by your organization. Your assigned role determines which workspace you can access.</p>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.7, marginTop: '22px' }}>If you cannot access your account, contact your workspace administrator for help.</p>
        </aside>      </div>
    </div>
  );
}
