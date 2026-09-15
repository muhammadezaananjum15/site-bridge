import React, { useState, useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import MagneticButton from './MagneticButton';

export default function Navbar({ currentPage, onNavigate }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [mobileMenuOpen]);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'features', label: 'Features' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'contact', label: 'Contact' },
    { id: 'disclaimer', label: 'Disclaimer' }
  ];

  const handleLinkClick = (pageId) => {
    onNavigate(pageId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header
        className="site-header"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: 'var(--header-height)',
          zIndex: 1000,
          background: isScrolled ? 'rgba(255, 255, 255, 0.94)' : 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: isScrolled ? '1px solid var(--border-light)' : '1px solid rgba(0,0,0,0.04)',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        <div
          className="container"
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          {/* Logo Mark */}
          <div
            className="navbar-brand"
            onClick={() => handleLinkClick('home')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '12px',
              cursor: 'pointer',
              userSelect: 'none'
            }}
            data-cursor="pointer"
            data-cursor-text="HOME"
          >
            <div
              className="navbar-mark"
              style={{
                width: '36px',
                height: '36px',
                background: '#0D0D0D',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative'
              }}
            >
              <div
                style={{
                  width: '14px',
                  height: '14px',
                  background: 'var(--amber-primary)',
                  transform: 'rotate(45deg)'
                }}
              />
            </div>
            <span className="font-display navbar-wordmark" style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.045em', color: '#0D0D0D' }}>
              SITE<span style={{ color: 'var(--amber-primary)' }}>BRIDGE</span>
            </span>
          </div>

          {/* Desktop Nav Items */}
          <nav
            style={{
              display: 'none',
              alignItems: 'center',
              gap: '32px'
            }}
            className="desktop-nav"
          >
            {navLinks.map((link) => {
              const isActive = currentPage === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleLinkClick(link.id)}
                  className="font-mono nav-link"
                  style={{
                    fontSize: '13px',
                    fontWeight: isActive ? 700 : 500,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: isActive ? '#0D0D0D' : 'var(--text-secondary)',
                    position: 'relative',
                    padding: '6px 0',
                    transition: 'color 0.2s ease'
                  }}
                  data-cursor="pointer"
                  data-cursor-text="GOTO"
                >
                  {link.label}
                  {isActive && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        width: '100%',
                        height: '2px',
                        background: 'var(--amber-primary)'
                      }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Desktop Auth / CTA */}
          <div
            style={{
              display: 'none',
              alignItems: 'center',
              gap: '14px'
            }}
            className="desktop-actions"
          >
            <button
              onClick={() => handleLinkClick('login')}
              className="font-mono"
              style={{
                fontSize: '13px',
                fontWeight: 600,
                textTransform: 'uppercase',
                padding: '10px 18px',
                color: currentPage === 'login' ? 'var(--amber-dark)' : '#0D0D0D',
                border: '1px solid transparent',
                transition: 'all 0.2s ease'
              }}
              data-cursor="pointer"
            >
              Log In
            </button>

            <MagneticButton
              variant="amber"
              onClick={() => handleLinkClick('signup')}
              cursorText="START"
              icon={<ArrowUpRight size={16} />}
              style={{ padding: '10px 20px', fontSize: '13px' }}
            >
              Sign Up Free
            </MagneticButton>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`mobile-menu-btn premium-menu-toggle ${mobileMenuOpen ? 'is-open' : ''}`}
            style={{
              width: '44px',
              height: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#0D0D0D',
              color: '#FFFFFF',
              border: '1px solid #27272A'
            }}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            data-cursor="pointer"
          >
            <span className="hamburger-lines" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      {/* Fullscreen Mobile Drawer Overlay */}
      <div
        className={`mobile-nav-drawer ${mobileMenuOpen ? 'is-open' : ''}`}
        style={{
          position: 'fixed',
          inset: 0,
          background: '#0D0D0D',
          color: '#FFFFFF',
          zIndex: 999,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 'calc(var(--header-height) + 30px) var(--gutter) 40px',
          transform: mobileMenuOpen ? 'translateY(0%)' : 'translateY(-100%)',
          transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
          pointerEvents: mobileMenuOpen ? 'auto' : 'none'
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="mobile-nav-overline">
            Explore SiteBridge
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {navLinks.map((link, idx) => (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className="font-display mobile-nav-link"
                style={{
                  fontSize: 'clamp(28px, 6vw, 42px)',
                  fontWeight: 700,
                  textAlign: 'left',
                  color: currentPage === link.id ? 'var(--amber-primary)' : '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid #27272A'
                }}
              >
                <span>{link.label}</span>
                <span className="font-mono" style={{ fontSize: '14px', color: '#71717A' }}>
                  0{idx + 1}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Auth Buttons & Footer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <button
              onClick={() => handleLinkClick('login')}
              className="font-mono btn-outline"
              style={{
                color: '#FFFFFF',
                borderColor: '#3F3F46',
                padding: '14px',
                textAlign: 'center',
                justifyContent: 'center'
              }}
            >
              Log In
            </button>
            <button
              onClick={() => handleLinkClick('signup')}
              className="font-mono btn-amber"
              style={{
                padding: '14px',
                textAlign: 'center',
                justifyContent: 'center'
              }}
            >
              Sign Up Free
            </button>
          </div>

          <div className="mobile-nav-signoff">
            <span>Build without compromise.</span>
            <span>SiteBridge</span>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 900px) {
          .desktop-nav { display: flex !important; }
          .desktop-actions { display: flex !important; }
          .mobile-menu-btn { display: none !important; }
        }
      `}</style>
    </>
  );
}
