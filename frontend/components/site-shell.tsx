'use client';
import {usePathname} from 'next/navigation';
import {SiteHeader,SiteFooter,PageProgress} from './site-chrome';
import {SiteAssistant} from './site-assistant';
import {SmoothScroll} from './smooth-scroll';
export function SiteShell({children}:{children:React.ReactNode}){const path=usePathname();if(path.startsWith('/dashboard/'))return <>{children}<SiteAssistant/></>;return <><SmoothScroll/><a className="skip-link" href="#main-content">Skip to content</a><SiteHeader/><PageProgress/><main id="main-content">{children}</main><SiteFooter/><SiteAssistant/></>}
