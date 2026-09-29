import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CustomCursor from './components/CustomCursor';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import FeaturesPage from './pages/FeaturesPage';
import PricingPage from './pages/PricingPage';
import ContactPage from './pages/ContactPage';
import DisclaimerPage from './pages/DisclaimerPage';
import PrivacyPage from './pages/PrivacyPage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import gsap from 'gsap';

function MainLayout({ currentPage, setCurrentPage, navigateTo, isTransitioning, transitionCurtainRef, renderPage, isAuthPage }) {
  const { direction, isRTL } = useLanguage();

  return (
    <div
      dir={direction}
      className={`app-root ${isRTL ? 'is-rtl' : ''}`}
      style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}
    >
      {/* 1. Custom GSAP Magnetic Cursor */}
      <CustomCursor />

      {/* 2. Page Transition Wipe Curtain */}
      {isTransitioning && (
        <div
          ref={transitionCurtainRef}
          style={{
            position: 'fixed',
            inset: 0,
            background: '#0D0D0D',
            zIndex: 100000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '20px', height: '20px', background: 'var(--amber-primary)', transform: 'rotate(45deg)' }} />
            <span className="font-display" style={{ color: '#FFFFFF', fontSize: '20px', fontWeight: 800 }}>
              SITE<span style={{ color: 'var(--amber-primary)' }}>BRIDGE</span>
            </span>
          </div>
        </div>
      )}

      {/* 3. Global Sticky Header */}
      <Navbar currentPage={currentPage} onNavigate={navigateTo} />

      {/* 4. Main Page Content */}
      <main style={{ flex: 1, width: '100%' }}>
        {renderPage()}
      </main>

      {/* 5. Footer (rendered on non-auth views) */}
      {!isAuthPage && <Footer onNavigate={navigateTo} />}
    </div>
  );
}

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitionCurtainRef = useRef(null);

  // Sync with URL hash on initial load and popstate
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      const validPages = ['home', 'about', 'features', 'pricing', 'contact', 'disclaimer', 'privacy', 'login', 'signup'];
      if (validPages.includes(hash)) {
        setCurrentPage(hash);
      } else {
        setCurrentPage('home');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (pageId) => {
    if (pageId === currentPage) return;

    window.location.hash = pageId;
    setIsTransitioning(true);

    // Simple smooth transition
    setTimeout(() => {
      setCurrentPage(pageId);
      window.scrollTo({ top: 0, behavior: 'instant' });
      setIsTransitioning(false);
    }, 250);
  };

  // Render current view
  const renderPage = () => {
    switch (currentPage) {
      case 'about':
        return <AboutPage onNavigate={navigateTo} />;
      case 'features':
        return <FeaturesPage onNavigate={navigateTo} />;
      case 'pricing':
        return <PricingPage onNavigate={navigateTo} />;
      case 'contact':
        return <ContactPage onNavigate={navigateTo} />;
      case 'disclaimer':
        return <DisclaimerPage onNavigate={navigateTo} />;
      case 'privacy':
        return <PrivacyPage onNavigate={navigateTo} />;
      case 'login':
        return <LoginPage onNavigate={navigateTo} />;
      case 'signup':
        return <SignUpPage onNavigate={navigateTo} />;
      case 'home':
      default:
        return <HomePage onNavigate={navigateTo} />;
    }
  };

  const isAuthPage = currentPage === 'login' || currentPage === 'signup';

  return (
    <LanguageProvider>
      <MainLayout
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        navigateTo={navigateTo}
        isTransitioning={isTransitioning}
        transitionCurtainRef={transitionCurtainRef}
        renderPage={renderPage}
        isAuthPage={isAuthPage}
      />
    </LanguageProvider>
  );
}
