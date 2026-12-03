"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";import {ScrollTrigger} from "gsap/ScrollTrigger";
export default function BigBand({text}:{text:string}){const r=useRef<HTMLDivElement>(null);
useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const c=gsap.context(()=>{gsap.fromTo(".bb",{xPercent:5},{xPercent:-45,ease:"none",scrollTrigger:{trigger:r.current,scrub:true,start:"top bottom",end:"bottom top"}})},r);return()=>c.revert()},[]);
return <div ref={r} className="overflow-hidden py-6" aria-hidden><div className="bb whitespace-nowrap font-display text-[16vw] font-extrabold leading-none text-transparent [-webkit-text-stroke:2px_#26231f]">{text.repeat(3)}</div></div>}
