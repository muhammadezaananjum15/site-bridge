import type { Metadata } from 'next';
import './tailwind.css';
import './site.css';
import './landing.css';
import './workspace-extra.css';
import { SiteShell } from '../components/site-shell';

export const metadata: Metadata = {
  title: 'SiteBridge — Construction Site Operations & Workforce',
  description: 'Daily site records, clear project reporting, and better job connections for construction teams and skilled workers.',
  openGraph: {
    title: 'SiteBridge — Construction Site Operations & Workforce',
    description: 'Daily site records, clear project reporting, and better job connections for construction teams and skilled workers.',
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet"/></head><body><SiteShell>{children}</SiteShell></body></html>;
}
