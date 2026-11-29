'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import gsap from 'gsap';

const links = [['Features','/features'],['How it works','/features#daily-workflow'],['Marketplace','/features#worker-marketplace'],['Pricing','/pricing'],['About','/about'],['Contact','/#contact']];

export function SiteHeader() {
  const [open,setOpen] = useState(false);
  const [scrolled,setScrolled]=useState(false);
  const path = usePathname();
  const nav = useRef<HTMLElement>(null);
  useEffect(()=>{
    const onScroll=()=>{
      setScrolled(window.scrollY>18);
    };
    window.addEventListener('scroll',onScroll,{passive:true});
    return()=>window.removeEventListener('scroll',onScroll);
  },[open]);
  useLayoutEffect(()=>{
    if(!open||!nav.current||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const ctx=gsap.context(()=>gsap.fromTo('.nav-item',{y:9,opacity:0},{y:0,opacity:1,duration:.38,ease:'power3.out',stagger:.045}),nav);
    return ()=>ctx.revert();
  },[open]);
  useEffect(()=>{
    if(!open)return;
    const onKeyDown=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false);};
    const previousOverflow=document.body.style.overflow;
    if(window.matchMedia('(max-width: 760px)').matches)document.body.style.overflow='hidden';
    window.addEventListener('keydown',onKeyDown);
    return()=>{document.body.style.overflow=previousOverflow;window.removeEventListener('keydown',onKeyDown);};
  },[open]);
  const close=()=>setOpen(false);
  const underline=(event:MouseEvent<HTMLAnchorElement>,to:number)=>{
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const rule=event.currentTarget.querySelector('.nav-rule');
    if(rule)gsap.to(rule,{scaleX:to,duration:.28,ease:'power2.out',transformOrigin:'left'});
  };
  return <header className={`site-header ${scrolled?'is-scrolled':''}`}>
    <Link href="/" className="wordmark" onClick={close} aria-label="SiteBridge home"><span className="brand-bridge">S</span>iteBridge</Link>
    <span className="header-context">PROJECTS · PEOPLE · PROGRESS</span>
    <button className="menu-button" aria-expanded={open} aria-label={open?'Close navigation':'Open navigation'} onClick={()=>setOpen(!open)}><span>{open?'CLOSE':'MENU'}</span><i>{open?'−':'+'}</i></button>
    <nav ref={nav} className={open?'nav-open':''} aria-label="Main navigation">{links.map(([label,href])=><Link className="nav-item" key={href} href={href} aria-current={path===href?'page':undefined} onClick={close} onMouseEnter={event=>underline(event,1)} onMouseLeave={event=>underline(event,0)}><span>{label}</span><i className="nav-rule" aria-hidden="true"/></Link>)}<Link href="/login" className="nav-login nav-item" onClick={close}>Sign in <span>↗</span></Link><Link href="/signup" className="nav-signup nav-item" onClick={close}>Get started <span>↗</span></Link></nav>
  </header>;
}

export function PageProgress() {
  const progress = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const range = document.documentElement.scrollHeight - window.innerHeight;
        const value = range > 0 ? Math.min(100, Math.max(0, window.scrollY / range * 100)) : 0;
        progress.current?.style.setProperty('--page-progress', `${value}%`);
        progress.current?.setAttribute('aria-valuenow', String(Math.round(value)));
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return <div className="site-progress-ticks" ref={progress} role="progressbar" aria-label="Page scroll progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
    <span className="site-progress-fill" />
    {Array.from({ length: 24 }, (_, index) => <i key={index} />)}
  </div>;
}

export function SiteFooter() {
  return <footer className="site-footer" id="contact">
    <div className="footer-feature">
      <div><span>YOUR NEXT PROJECT STARTS HERE</span><h2>Keep the whole site<br/><i>moving forward.</i></h2></div>
      <a href="mailto:hello@sitebridge.tech">Talk to our team <b>↗</b></a>
    </div>
    <div className="footer-top">
      <Link href="/" className="wordmark"><span className="brand-bridge">S</span>iteBridge</Link>
      <p>Clearer site records.<br/>Better connections for construction.</p>
      <Link href="/signup">Get started <b>↗</b></Link>
    </div>
    <div className="footer-bottom"><span>© 2026 SITEBRIDGE</span><div><Link href="/about">ABOUT</Link><Link href="/features#worker-marketplace">MARKETPLACE</Link><Link href="/features">PLATFORM</Link><Link href="/pricing">PLANS</Link><Link href="/legal">PRIVACY & DISCLAIMER</Link></div><span>BUILT FOR THE WORK ON SITE</span></div>
  </footer>;
}
