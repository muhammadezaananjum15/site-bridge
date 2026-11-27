'use client';

import { useLayoutEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function SmoothScroll(){
  useLayoutEffect(()=>{
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const lenis=new Lenis({autoRaf:false,smoothWheel:true,lerp:.09});
    lenis.on('scroll',ScrollTrigger.update);
    const tick=(time:number)=>lenis.raf(time*1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return()=>{gsap.ticker.remove(tick);lenis.destroy();};
  },[]);
  return null;
}
