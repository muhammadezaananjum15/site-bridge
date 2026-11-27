import React, { useEffect, useRef, useState, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import PricingPage from './pages/PricingPage';
import ContactPage from './pages/ContactPage';
import DisclaimerPage from './pages/DisclaimerPage';
import MaterialsPage from './pages/MaterialsPage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import ScrollProgressBar from './components/ScrollProgressBar';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';

// Demo pages — lazy-loaded so Three.js only loads when the demo is visited
const ContractorDemoPage = lazy(() => import('./pages/ContractorDemoPage'));
const LabourDemoPage = lazy(() => import('./pages/LabourDemoPage'));
const AdminDemoPage = lazy(() => import('./pages/AdminDemoPage'));

const routes = [
  'home', 'about', 'pricing', 'materials', 'contact', 'disclaimer',
  'login', 'signup',
  'demo-contractor', 'demo-labour', 'demo-admin',
];

function Shell() {
  const { direction, isRTL } = useLanguage();
  const [page, setPage] = useState('home');
  const currentPage = useRef('home');

  useEffect(() => {
    const readHash = () => {
      const next = window.location.hash.replace('#', '').toLowerCase();
      const resolved = routes.includes(next) ? next : next === 'features' ? 'home' : 'home';
      currentPage.current = resolved;
      setPage(resolved);
      if (next === 'features') requestAnimationFrame(() => document.getElementById('log-simulator-section')?.scrollIntoView({ behavior: 'smooth' }));
    };
    readHash();
    window.addEventListener('hashchange', readHash);
    return () => window.removeEventListener('hashchange', readHash);
  }, []);

  const navigateTo = (target) => {
    if (target === 'features') {
      if (currentPage.current !== 'home') window.location.hash = 'home';
      requestAnimationFrame(() => document.getElementById('log-simulator-section')?.scrollIntoView({ behavior: 'smooth' }));
      return;
    }
    const next = routes.includes(target) ? target : target === 'marketplace' || target === 'platform' || target === 'start' ? 'home' : 'home';
    if (next === currentPage.current && next === 'home' && ['marketplace', 'platform', 'start'].includes(target)) {
      const section = { marketplace: 'marketplace-section', platform: 'platform-section', start: 'start-section' }[target];
      document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    window.location.hash = next;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const content = {
    home: <HomePage onNavigate={navigateTo} />,
    about: <AboutPage onNavigate={navigateTo} />,
    pricing: <PricingPage onNavigate={navigateTo} />,
    materials: <MaterialsPage onNavigate={navigateTo} />,
    contact: <ContactPage onNavigate={navigateTo} />,
    disclaimer: <DisclaimerPage onNavigate={navigateTo} />,
    login: <LoginPage onNavigate={navigateTo} />,
    signup: <SignUpPage onNavigate={navigateTo} />,
    'demo-contractor': (
      <Suspense fallback={<DemoSkeleton />}>
        <ContractorDemoPage onNavigate={navigateTo} />
      </Suspense>
    ),
    'demo-labour': (
      <Suspense fallback={<DemoSkeleton />}>
        <LabourDemoPage onNavigate={navigateTo} />
      </Suspense>
    ),
    'demo-admin': (
      <Suspense fallback={<DemoSkeleton />}>
        <AdminDemoPage onNavigate={navigateTo} />
      </Suspense>
    ),
  }[page];

  return (
    <div dir={direction} className={`app-root ${isRTL ? 'is-rtl' : ''}`}>
      <ScrollProgressBar />
      <Navbar currentPage={page} onNavigate={navigateTo} />
      <main>{content}</main>
      <Footer onNavigate={navigateTo} />
    </div>
  );
}

/** Minimal loading skeleton shown while the demo page chunk loads */
function DemoSkeleton() {
  return (
    <div
      style={{
        paddingTop: 'var(--header-h)',
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0D0C0B',
        color: '#a09d98',
        fontFamily: 'var(--font-mono)',
        fontSize: 13,
        letterSpacing: '0.08em',
      }}
    >
      LOADING DEMO…
    </div>
  );
}

export default function App() { return <LanguageProvider><AuthProvider><Shell /></AuthProvider></LanguageProvider>; }
