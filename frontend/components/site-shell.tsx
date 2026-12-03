'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Cursor from './Cursor';
import Footer from './Footer';
import Nav from './Nav';
import Smooth from './Smooth';
import Ticks from './Ticks';
import { SiteAssistant } from './site-assistant';

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith('/dashboard');

  useEffect(() => {
    if (isDashboard) document.body.classList.add('dashboard-page');
    else document.body.classList.remove('dashboard-page');
    return () => document.body.classList.remove('dashboard-page');
  }, [isDashboard]);

  if (isDashboard) return <>{children}<SiteAssistant /></>;

  return <>
    <Smooth />
    <Cursor />
    <Ticks />
    <Nav />
    <main>{children}</main>
    <Footer />
  </>;
}
