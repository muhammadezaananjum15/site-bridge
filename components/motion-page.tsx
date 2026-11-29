'use client';
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function MotionPage({children,animateHero=true}:{children:React.ReactNode;animateHero?:boolean}){
  const root=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    if(!root.current)return;
    const mm=gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)',()=>{
      const cleanups:Array<()=>void>=[];
      const ctx=gsap.context(()=>{
        if (animateHero) {
          const hero = gsap.timeline({ defaults: { ease: 'power3.out' } });
          const spans = root.current?.querySelectorAll('.hero-copy h1 > span');
          if (spans && spans.length > 0) {
            hero.from(spans, { y: 12, opacity: 0, duration: 0.58, stagger: 0.07, clearProps: 'transform' }, 0.06);
          }
          const textItems = root.current?.querySelectorAll('.hero-kicker, .hero-copy > p, .hero-actions, .hero-promise');
          if (textItems && textItems.length > 0) {
            hero.from(textItems, { y: 8, opacity: 0, duration: 0.48, stagger: 0.06, clearProps: 'transform' }, 0.16);
          }
          const stage = root.current?.querySelector('.hero-building-stage, .hero-product-stage, .hero-workspace-preview');
          if (stage) {
            hero.from(stage, { y: 14, opacity: 0, duration: 0.64, ease: 'power2.out', clearProps: 'transform' }, 0.18);
          }
          const floats = root.current?.querySelectorAll('.hero-float-report, .hero-float-share');
          if (floats && floats.length > 0) {
            hero.from(floats, { y: 16, opacity: 0, duration: 0.62, stagger: 0.1 }, 0.65);
          }
        }
        const marquee=root.current?.querySelector<HTMLElement>('.marquee > div');
        if(marquee)gsap.to(marquee,{xPercent:-50,duration:34,ease:'none',repeat:-1});
        const trust=root.current?.querySelector<HTMLElement>('.trust-marquee-track');
        if(trust)gsap.to(trust,{xPercent:-50,duration:32,ease:'none',repeat:-1});
        gsap.utils.toArray<HTMLElement>('.section-meta,.intro-grid,.work-heading,.project-row,.statement > p,.note-list > a,.page-hero,.editorial-grid,.values article,.capabilities article,.offers article,.legal article,.pricing-faq details,.auth-story,.auth-form-wrap,.featured-product-copy,.perspectives-grid > h2,.operating-intro,.operating-row,.sitework-gallery-head,.sitework-figure,.about-photo-essay,.about-stage,.feature-detail-copy,.feature-detail-board,.feature-field-story,.feature-audiences article,.about-commitment,.story-featured,.story-support,.platform-capabilities-head,.capability-row,.sitebridge-story-image,.sitebridge-story-copy,.site-mission-meta,.site-mission-body > *, .workflow-heading,.workflow-row,.sticky-feature-intro,.sticky-feature-steps article,.how-heading,.how-step,.stories-heading,.closing-cta > *,.pointer-site-copy,.pointer-site-canvas,.feature-film-heading,.feature-film-device').forEach((el)=>gsap.from(el,{opacity:0,y:10,duration:.52,ease:'power2.out',immediateRender:false,scrollTrigger:{trigger:el,start:'top 90%',once:true}}));
        gsap.utils.toArray<HTMLElement>('.project-row,.operating-row,.about-stage,.feature-audiences article,.capability-row').forEach(row=>{
          const arrow=row.querySelector<HTMLElement>('.project-arrow')??row.querySelector<HTMLElement>(':scope > b');
          if(!arrow)return;
          const hoverIn=()=>gsap.to(arrow,{x:5,y:-5,duration:.24,ease:'power2.out'});
          const hoverOut=()=>gsap.to(arrow,{x:0,y:0,duration:.24,ease:'power2.out'});
          row.addEventListener('mouseenter',hoverIn);row.addEventListener('mouseleave',hoverOut);
          cleanups.push(()=>{row.removeEventListener('mouseenter',hoverIn);row.removeEventListener('mouseleave',hoverOut);});
        });
        gsap.utils.toArray<HTMLDetailsElement>('.pricing-faq details').forEach(detail=>{
          const icon=detail.querySelector<HTMLElement>('summary b');
          if(!icon)return;
          const toggle=()=>gsap.to(icon,{rotation:detail.open?45:0,duration:.24,ease:'power2.out'});
          detail.addEventListener('toggle',toggle);
          cleanups.push(()=>detail.removeEventListener('toggle',toggle));
        });
        gsap.utils.toArray<HTMLElement>('.sitework-image,.about-photo-essay figure,.feature-field-story figure,.workflow-row figure,.sitebridge-story-image').forEach(frame=>{
          const image=frame.querySelector<HTMLElement>('img');
          if(!image)return;
          const enter=()=>gsap.to(image,{scale:1.035,duration:.65,ease:'power3.out'});
          const leave=()=>gsap.to(image,{scale:1,duration:.8,ease:'power3.out'});
          frame.addEventListener('mouseenter',enter);frame.addEventListener('mouseleave',leave);
          cleanups.push(()=>{frame.removeEventListener('mouseenter',enter);frame.removeEventListener('mouseleave',leave);});
        });
      },root);
      return ()=>{cleanups.forEach(cleanup=>cleanup());ctx.revert();};
    });
    return ()=>mm.revert();
  },[animateHero]);
  return <div ref={root} className="motion-page">{children}</div>;
}
