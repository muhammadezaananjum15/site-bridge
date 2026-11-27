import React, { useState, useEffect, useRef } from 'react';
import { ArrowUpRight, LogOut, HardHat, Building2, ChevronDown, Shield } from 'lucide-react';
import MagneticButton from './MagneticButton';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

/** Demo panel nav items — shown as a dropdown under "Demo" in the desktop nav */
const DEMO_LINKS = [
  {
    id: 'demo-contractor',
    label: 'Contractor Panel',
    desc: 'Logs, PDFs & job posting',
    icon: <Building2 size={15} />,
  },
  {
    id: 'demo-labour',
    label: 'Labour Panel',
    desc: 'Job search & worker profile',
    icon: <HardHat size={15} />,
  },
  {
    id: 'demo-admin',
    label: 'Admin / Governance',
    desc: 'Verification & oversight',
    icon: <Shield size={15} />,
  },
];

export default function Navbar({ currentPage, onNavigate }) {
  const { user, userProfile, logout } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoDropdownOpen, setDemoDropdownOpen] = useState(false);
  const demoDropdownRef = useRef(null);
  const { t, isRTL } = useLanguage();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  // Close demo dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (demoDropdownRef.current && !demoDropdownRef.current.contains(e.target)) {
        setDemoDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const navLinks = [
    { id: 'home',      label: t('nav_home', 'Home') },
    { id: 'about',     label: t('nav_about', 'About') },
    { id: 'features',  label: t('nav_features', 'Features') },
    { id: 'materials', label: t('nav_materials', 'Material Rates') },
    { id: 'pricing',   label: t('nav_pricing', 'Pricing') },
    { id: 'contact',   label: t('nav_contact', 'Contact') },
  ];

  const handleLinkClick = (pageId) => {
    onNavigate(pageId);
    setMobileMenuOpen(false);
    setDemoDropdownOpen(false);
  };

  const isDemoPage = currentPage?.startsWith('demo-');

  return (
    <>
      <header
        className={`site-header${isScrolled ? ' is-scrolled' : ''}`}
        role="banner"
      >
        <div className="container" style={{ maxWidth: '1520px' }}>
          {/* Logo */}
          <button
            className="navbar-brand"
            onClick={() => handleLinkClick('home')}
            aria-label="SiteBridge home"
            data-cursor="pointer"
            data-cursor-text="HOME"
          >
            <div className="navbar-mark" aria-hidden="true">
              <div style={{ width: 13, height: 13, background: 'var(--accent)', transform: 'rotate(45deg)' }} />
            </div>
            <span className="navbar-wordmark">
              SITE<span style={{ color: 'var(--accent)' }}>BRIDGE</span>
            </span>
          </button>

          {/* Desktop nav */}
          <nav
            className="desktop-nav"
            style={{ display: 'none', alignItems: 'center', gap: 'clamp(18px,2.2vw,32px)' }}
            aria-label="Primary navigation"
          >
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className={`nav-link${currentPage === link.id ? ' is-active' : ''}`}
                data-cursor="pointer"
              >
                {link.label}
              </button>
            ))}

            {/* Demo dropdown */}
            <div ref={demoDropdownRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setDemoDropdownOpen((v) => !v)}
                className={`nav-link${isDemoPage ? ' is-active' : ''}`}
                aria-haspopup="true"
                aria-expanded={demoDropdownOpen}
                style={{ display: 'flex', alignItems: 'center', gap: 5 }}
                data-cursor="pointer"
              >
                {t('nav_demo', 'Demo')}
                <ChevronDown
                  size={13}
                  style={{
                    transition: 'transform 220ms ease',
                    transform: demoDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  }}
                />
              </button>

              {/* Dropdown panel */}
              {demoDropdownOpen && (
                <div
                  role="menu"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 12px)',
                    left: isRTL ? 'auto' : '50%',
                    right: isRTL ? '50%' : 'auto',
                    transform: isRTL ? 'translateX(50%)' : 'translateX(-50%)',
                    minWidth: 260,
                    background: '#fff',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--r-md)',
                    boxShadow: 'var(--shadow-lg)',
                    padding: 8,
                    zIndex: 'var(--z-overlay)',
                    animation: 'dropdownIn 180ms var(--ease-out) both',
                  }}
                >
                  {DEMO_LINKS.map((demo) => (
                    <button
                      key={demo.id}
                      role="menuitem"
                      onClick={() => handleLinkClick(demo.id)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '10px 12px',
                        border: 'none',
                        background: currentPage === demo.id ? 'var(--accent-pale)' : 'transparent',
                        borderRadius: 'var(--r-sm)',
                        cursor: 'pointer',
                        textAlign: isRTL ? 'right' : 'left',
                        transition: 'background 150ms ease',
                      }}
                      onMouseEnter={(e) => { if (currentPage !== demo.id) e.currentTarget.style.background = '#F4F4F5'; }}
                      onMouseLeave={(e) => { if (currentPage !== demo.id) e.currentTarget.style.background = 'transparent'; }}
                    >
                      <span style={{
                        color: currentPage === demo.id ? 'var(--accent-dim)' : 'var(--text-muted)',
                        flexShrink: 0,
                      }}>
                        {demo.icon}
                      </span>
                      <span>
                        <span style={{
                          display: 'block',
                          fontSize: 13,
                          fontWeight: 700,
                          color: 'var(--ink)',
                          lineHeight: 1.2,
                        }}>
                          {demo.label}
                        </span>
                        <span style={{
                          display: 'block',
                          fontSize: 11,
                          color: 'var(--text-muted)',
                          marginTop: 2,
                        }}>
                          {demo.desc}
                        </span>
                      </span>
                    </button>
                  ))}

                  {/* Footer note */}
                  <div style={{
                    margin: '8px 12px 4px',
                    paddingTop: 8,
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: 11,
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)',
                    letterSpacing: '0.04em',
                  }}>
                    INTERACTIVE DEMOS — NO SIGN-IN REQUIRED
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Desktop actions */}
          <div
            className="desktop-actions"
            style={{ display: 'none', alignItems: 'center', gap: 10 }}
          >
            <LanguageSelector variant="navbar" />

            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '6px 12px',
                  background: 'var(--accent-pale)',
                  border: '1px solid rgba(255,170,0,0.35)',
                  borderRadius: 'var(--r-full)',
                  fontSize: 13, fontWeight: 700, color: 'var(--ink)'
                }}>
                  {userProfile?.role === 'labour'
                    ? <HardHat size={14} color="var(--accent-dim)" />
                    : <Building2 size={14} color="var(--accent-dim)" />}
                  <span>{user.displayName || userProfile?.name || user.email?.split('@')[0]}</span>
                  <span style={{ fontSize: 10, textTransform: 'uppercase', background: 'var(--ink)', color: '#fff', padding: '2px 6px', borderRadius: 4 }}>
                    {userProfile?.role || 'User'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => logout()}
                  title="Sign out"
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '8px 12px',
                    background: 'transparent',
                    border: '1px solid var(--ink-12)',
                    borderRadius: 'var(--r-full)',
                    fontSize: 12, fontWeight: 600, color: 'var(--text-muted)',
                    transition: 'color 180ms ease, border-color 180ms ease',
                  }}
                  onMouseOver={(e) => { e.currentTarget.style.color = '#EF4444'; e.currentTarget.style.borderColor = '#FCA5A5'; }}
                  onMouseOut={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--ink-12)'; }}
                >
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => handleLinkClick('login')}
                  style={{ fontSize: 13, fontWeight: 600, padding: '9px 14px', color: 'var(--ink)', borderRadius: 'var(--r-full)', border: '1.5px solid transparent', transition: 'border-color 180ms ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--ink-12)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.borderColor = 'transparent'; }}
                  data-cursor="pointer"
                >
                  {t('nav_login', 'Log In')}
                </button>
                <MagneticButton
                  variant="amber"
                  onClick={() => handleLinkClick('signup')}
                  cursorText="START"
                  icon={<ArrowUpRight size={15} className={isRTL ? 'icon-flip-rtl' : ''} />}
                  style={{ padding: '9px 18px', fontSize: 13 }}
                >
                  {t('nav_signup', 'Sign Up Free')}
                </MagneticButton>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`mobile-menu-btn premium-menu-toggle${mobileMenuOpen ? ' is-open' : ''}`}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            data-cursor="pointer"
          >
            <span className="hamburger-lines" aria-hidden="true">
              <span /><span /><span />
            </span>
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        className={`mobile-nav-drawer${mobileMenuOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-modal={mobileMenuOpen}
        aria-label="Mobile navigation"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="mobile-nav-overline">Explore SiteBridge</div>

          <div style={{ marginBottom: 8 }}>
            <LanguageSelector variant="drawer" />
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {navLinks.map((link, idx) => (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className={`mobile-nav-link${currentPage === link.id ? ' is-active' : ''}`}
                style={{ textAlign: isRTL ? 'right' : 'left' }}
              >
                <span>{link.label}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>
                  0{idx + 1}
                </span>
              </button>
            ))}

            {/* Demo links in mobile drawer */}
            <div style={{ padding: '10px 0 4px', borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: 4 }}>
              <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--accent)', letterSpacing: '0.1em', padding: '0 0 8px' }}>
                DEMO PANELS
              </div>
              {DEMO_LINKS.map((demo) => (
                <button
                  key={demo.id}
                  onClick={() => handleLinkClick(demo.id)}
                  className={`mobile-nav-link${currentPage === demo.id ? ' is-active' : ''}`}
                  style={{ textAlign: isRTL ? 'right' : 'left' }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {demo.icon}
                    {demo.label}
                  </span>
                </button>
              ))}
            </div>
          </nav>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 20 }}>
          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--r-md)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                  {(user.displayName || userProfile?.name || user.email || 'U')[0].toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.displayName || userProfile?.name || user.email}
                  </div>
                  <div style={{ color: 'var(--accent)', fontSize: 11, textTransform: 'uppercase', fontWeight: 600 }}>
                    {userProfile?.role || 'Member'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { logout(); setMobileMenuOpen(false); }}
                style={{ padding: '12px', background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--r-md)', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button
                onClick={() => handleLinkClick('login')}
                className="btn-outline-light"
                style={{ justifyContent: 'center' }}
              >
                {t('nav_login', 'Log In')}
              </button>
              <button
                onClick={() => handleLinkClick('signup')}
                className="btn-amber"
                style={{ justifyContent: 'center' }}
              >
                {t('nav_signup', 'Sign Up')}
              </button>
            </div>
          )}

          <div className="mobile-nav-signoff">
            <span>Build without compromise.</span>
            <span>SiteBridge</span>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 900px) {
          .desktop-nav     { display: flex !important; }
          .desktop-actions { display: flex !important; }
          .mobile-menu-btn { display: none !important; }
        }
        @keyframes dropdownIn {
          from { opacity: 0; transform: translateX(-50%) translateY(-6px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>
    </>
  );
}
