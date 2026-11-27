'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import gsap from 'gsap';

const links = [['Features','/#capabilities'],['How it works','/#how-it-works'],['Marketplace','/#marketplace'],['Free','/pricing'],['Contact','/#contact']];

export function SiteHeader() {
  const [open,setOpen] = useState(false);
  const [scrolled,setScrolled]=useState(false);
  const path = usePathname();
  const nav = useRef<HTMLElement>(null);
  const header=useRef<HTMLElement>(null);
  useEffect(()=>{
    let previous=window.scrollY;
    const onScroll=()=>{
      const current=window.scrollY;
      setScrolled(current>18);
      if(header.current&&!open){
        const hide=current>150&&current>previous+3;
        const show=current<previous-3||current<80;
        if(hide)gsap.to(header.current,{yPercent:-105,duration:.28,ease:'power2.out',overwrite:true});
        else if(show)gsap.to(header.current,{yPercent:0,duration:.32,ease:'power2.out',overwrite:true});
      }
      previous=current;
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
  return <header className={`site-header ${scrolled?'is-scrolled':''}`} ref={header}>
    <Link href="/" className="wordmark" onClick={close} aria-label="SiteBridge home"><span className="brand-bridge">S</span>iteBridge</Link>
    <span className="header-context">PROJECTS · PEOPLE · PROGRESS</span>
    <button className="menu-button" aria-expanded={open} aria-label={open?'Close navigation':'Open navigation'} onClick={()=>setOpen(!open)}><span>{open?'CLOSE':'MENU'}</span><i>{open?'−':'+'}</i></button>
    <nav ref={nav} className={open?'nav-open':''} aria-label="Main navigation">{links.map(([label,href])=><Link className="nav-item" key={href} href={href} aria-current={path===href?'page':undefined} onClick={close} onMouseEnter={event=>underline(event,1)} onMouseLeave={event=>underline(event,0)}><span>{label}</span><i className="nav-rule" aria-hidden="true"/></Link>)}<Link href="/login" className="nav-login nav-item" onClick={close}>Sign in <span>↗</span></Link><Link href="/signup" className="nav-signup nav-item" data-magnetic onClick={close}>Get started <span>↗</span></Link></nav>
  </header>;
}

export function SiteFooter() {
  return <footer className="site-footer" id="contact"><div className="footer-top"><Link href="/" className="wordmark"><span className="brand-bridge">S</span>iteBridge</Link><p>Clearer site records.<br/>Better connections for construction.</p><a href="mailto:hello@sitebridge.tech">Talk to our team ↗</a></div><div className="footer-bottom"><span>© 2026 SITEBRIDGE</span><div><Link href="/about">ABOUT</Link><Link href="/#marketplace">MARKETPLACE</Link><Link href="/features">PLATFORM</Link><Link href="/pricing">PLANS</Link><Link href="/legal">PRIVACY & DISCLAIMER</Link></div><span>BUILT FOR THE WORK ON SITE</span></div></footer>;
}
