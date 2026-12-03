"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";import {ScrollTrigger} from "gsap/ScrollTrigger";
const F=["Payroll","Material PDFs","Attendance","Daily log","Hire labor"];
export default function Hero3D(){const r=useRef<HTMLDivElement>(null);
useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const c=gsap.context(()=>{
gsap.set(".scene",{rotateX:58,rotateZ:-38});
gsap.fromTo(".fl",{z:700,opacity:0},{z:(i)=>i*34,opacity:1,duration:1.6,stagger:.14,ease:"expo.out"});
gsap.to(".fl",{z:(i)=>i*110,scrollTrigger:{trigger:r.current,start:"top 15%",end:"bottom top",scrub:1}});
gsap.to(".scene",{rotateZ:-110,scrollTrigger:{trigger:r.current,start:"top 15%",end:"bottom top",scrub:1}});
},r);
const m=(e:MouseEvent)=>gsap.to(".scene",{rotateX:58+(e.clientY/innerHeight-.5)*10,duration:1,overwrite:"auto"});
addEventListener("mousemove",m);return()=>{removeEventListener("mousemove",m);c.revert()}},[]);
return <div ref={r} className="relative mx-auto h-[360px] w-full max-w-md sm:h-[460px]" style={{perspective:1100}} aria-hidden>
<div className="scene absolute left-1/2 top-1/2 -ml-32 -mt-32 h-64 w-64 sm:-ml-36 sm:-mt-36 sm:h-72 sm:w-72" style={{transformStyle:"preserve-3d"}}>
{F.map((t,i)=><div key={t} className={`fl absolute inset-0 flex items-end rounded-2xl border-2 border-ink p-4 font-display text-lg font-bold shadow-[8px_8px_0_rgba(38,35,31,.25)] ${i%2?"grain":"bg-amber"}`} style={{transformStyle:"preserve-3d"}}>{t}</div>)}</div></div>}
