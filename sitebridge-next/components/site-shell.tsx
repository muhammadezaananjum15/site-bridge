'use client';
import {usePathname} from 'next/navigation';
import {SiteHeader,SiteFooter} from './site-chrome';
import {SiteAssistant} from './site-assistant';
import {SmoothScroll} from './smooth-scroll';
import {SiteCursor} from './site-cursor';
export function SiteShell({children}:{children:React.ReactNode}){const path=usePathname();if(path.startsWith('/dashboard/'))return <>{children}<SiteAssistant/></>;return <><SmoothScroll/><SiteCursor/><a className="skip-link" href="#main-content">Skip to content</a><SiteHeader/><main id="main-content">{children}</main><SiteFooter/><SiteAssistant/></>}
