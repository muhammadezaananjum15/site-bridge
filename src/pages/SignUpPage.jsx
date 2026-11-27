/**
 * SignUpPage.jsx — Clean, Production-Grade Registration
 *
 * Allows contractors and skilled workers to create Firebase-backed accounts.
 *
 * Clean architectural styling with zero AI-vibe neon glow.
 */

import React, { useState } from 'react';
import {
  Building2,
  HardHat,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Users,
  MapPin,
  Lock,
  Mail,
  Phone
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function SignUpPage({ onNavigate }) {
  const { isRTL } = useLanguage();
  const { signup } = useAuth();

  const [role, setRole] = useState('contractor');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    companyOrTrade: '',
    city: 'Lahore',
    password: '',
    agreeTerms: true
  });

  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setErrorMsg('Please enter your full name, email, and mobile number.');
      return;
    }

    if (!formData.password || formData.password.length < 12) {
      setErrorMsg('Use a password with at least 12 characters.');
      return;
    }

    setIsLoading(true);

    const targetRoute = role === 'labour' ? 'demo-labour' : 'demo-contractor';

    try {
      // Try real signup if Firebase is connected
      await signup({
        email: formData.email,
        password: formData.password,
        name: formData.name,
        phone: formData.phone,
        role: role,
        companyOrTrade: formData.companyOrTrade,
        city: formData.city
      });
      setIsLoading(false);
      setSuccessMsg('Account created successfully! Opening your workspace...');
      setTimeout(() => {
        onNavigate(targetRoute);
      }, 800);
    } catch (err) {
      setIsLoading(false);
      setErrorMsg(err?.message || 'Unable to create your account. Check your details and try again.');
    }
  };

  return (
    <div
      className="site-page auth-page page-signup"
      data-route="signup"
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
        {/* Left Column: Registration Form */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 'var(--r-md)',
            border: '1px solid rgba(10,10,10,0.08)',
            boxShadow: '0 4px 24px rgba(0,0,0,0.03)',
            padding: 'clamp(28px, 4vw, 40px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}
        >
          <div style={{ marginBottom: '24px', textAlign: isRTL ? 'right' : 'left' }}>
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
              CREATE FREE SITEBRIDGE ACCOUNT
            </span>
            <h1
              className="font-display"
              style={{
                fontSize: 'clamp(24px, 3.2vw, 34px)',
                fontWeight: 800,
                letterSpacing: '-0.025em',
                color: 'var(--ink)',
                lineHeight: 1.15
              }}
            >
              Get started in under 2 minutes
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '6px' }}>
              Free forever for trade workers. 14-day free trial for contractors.
            </p>
          </div>

          {/* Role Toggle Selector */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '6px',
              background: '#F4F4F2',
              padding: '4px',
              borderRadius: 'var(--r-sm)',
              marginBottom: '20px'
            }}
          >
            {[
              { id: 'contractor', label: 'Contractor', icon: Building2 },
              { id: 'labour', label: 'Labourer', icon: HardHat }
            ].map(r => {
              const IconComp = r.icon;
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  style={{
                    padding: '8px 10px',
                    borderRadius: '4px',
                    border: 'none',
                    background: active ? '#FFFFFF' : 'transparent',
                    color: active ? 'var(--ink)' : 'var(--text-muted)',
                    fontWeight: active ? 800 : 600,
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    boxShadow: active ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <IconComp size={13} color={active ? 'var(--accent-dim)' : 'currentColor'} />
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>

          {/* Feedback Alerts */}
          {errorMsg && (
            <div
              style={{
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#991B1B',
                padding: '10px 14px',
                borderRadius: 'var(--r-sm)',
                fontSize: '13px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              style={{
                background: '#F0FDF4',
                border: '1px solid #BBF7D0',
                color: '#166534',
                padding: '10px 14px',
                borderRadius: 'var(--r-sm)',
                fontSize: '13px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <CheckCircle2 size={15} color="#16A34A" style={{ flexShrink: 0 }} />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Registration Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, fontFamily: 'var(--font-mono)', marginBottom: '5px' }}>
                  FULL NAME
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Engr. Bilal Farooq"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 'var(--r-sm)',
                    border: '1px solid rgba(10,10,10,0.14)',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, fontFamily: 'var(--font-mono)', marginBottom: '5px' }}>
                  PHONE / WHATSAPP
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+92 300 1234567"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 'var(--r-sm)',
                    border: '1px solid rgba(10,10,10,0.14)',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, fontFamily: 'var(--font-mono)', marginBottom: '5px' }}>
                EMAIL ADDRESS
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="bilal@company.com"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--r-sm)',
                  border: '1px solid rgba(10,10,10,0.14)',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, fontFamily: 'var(--font-mono)', marginBottom: '5px' }}>
                  {role === 'labour' ? 'PRIMARY TRADE' : 'COMPANY / FIRM'}
                </label>
                <input
                  type="text"
                  value={formData.companyOrTrade}
                  onChange={(e) => setFormData({ ...formData, companyOrTrade: e.target.value })}
                  placeholder={role === 'labour' ? 'Master Mason' : 'Apex Builders & Co.'}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 'var(--r-sm)',
                    border: '1px solid rgba(10,10,10,0.14)',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, fontFamily: 'var(--font-mono)', marginBottom: '5px' }}>
                  CITY / REGION
                </label>
                <select
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 'var(--r-sm)',
                    border: '1px solid rgba(10,10,10,0.14)',
                    fontSize: '13px',
                    outline: 'none',
                    background: '#FFFFFF'
                  }}
                >
                  <option value="Lahore">Lahore</option>
                  <option value="Karachi">Karachi</option>
                  <option value="Islamabad">Islamabad</option>
                  <option value="Rawalpindi">Rawalpindi</option>
                  <option value="Faisalabad">Faisalabad</option>
                  <option value="Multan">Multan</option>
                  <option value="Peshawar">Peshawar</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, fontFamily: 'var(--font-mono)', marginBottom: '5px' }}>
                PASSWORD
              </label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Choose a password"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--r-sm)',
                  border: '1px solid rgba(10,10,10,0.14)',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-amber"
              style={{
                width: '100%',
                padding: '13px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.75 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '4px'
              }}
            >
              <span>{isLoading ? 'Creating Account...' : `Register as ${role === 'labour' ? 'Labourer' : 'Contractor'}`}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          {/* Switch to Login */}
          <div
            style={{
              marginTop: '20px',
              paddingTop: '16px',
              borderTop: '1px solid rgba(10,10,10,0.06)',
              textAlign: 'center',
              fontSize: '13px',
              color: 'var(--text-secondary)'
            }}
          >
            Already have an account?{' '}
            <button
              onClick={() => onNavigate('login')}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--accent-dim)',
                fontWeight: 700,
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              Sign In
            </button>
          </div>
        </div>

        <aside style={{ padding: 'clamp(28px, 4vw, 40px)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <span className="font-mono" style={{ fontSize: '11px', color: 'var(--accent-dim)', letterSpacing: '0.12em' }}>ACCOUNT SECURITY</span>
          <h2 className="font-display" style={{ fontSize: 'clamp(24px, 3vw, 34px)', fontWeight: 700, lineHeight: 1.15, margin: '16px 0' }}>Start with your own details.</h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.7 }}>Use an email address you control and create a strong password. Your organization assigns administrator access separately.</p>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.7, marginTop: '22px' }}>Contractor and labour profiles can be updated after the account is connected to a workspace.</p>
        </aside>      </div>
    </div>
  );
}
