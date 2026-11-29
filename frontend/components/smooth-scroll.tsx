'use client';

import { useLayoutEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function SmoothScroll(){
  useLayoutEffect(()=>{
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const lenis=new Lenis({autoRaf:false,smoothWheel:true,lerp:.12});
    const raf=(time:number)=>lenis.raf(time*1000);
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(raf);
    return()=>{gsap.ticker.remove(raf);lenis.destroy();};
  },[]);
  return null;
}
