"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";import {ScrollTrigger} from "gsap/ScrollTrigger";import Split from "./Split";
const K:[string,string,string,number][]=[["Daily progress","site","left-[3%] top-[6%] w-56 sm:w-64",1],["Attendance","dashboard","right-[4%] top-[8%] w-56 sm:w-72",.6],["Material PDFs","docs","left-[5%] top-[54%] w-48 sm:w-60",1.4],["Worker profile","worker","right-[6%] top-[52%] w-48 sm:w-60",.8],["Blueprints","blueprint","left-[40%] top-[3%] w-40 sm:w-52",.4],["Deliveries","truck","left-[38%] top-[74%] w-44 sm:w-56",1.2]];
export default function Labs(){const r=useRef<HTMLElement>(null);
useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const c=gsap.context(()=>{gsap.set(".stage",{transformPerspective:1400});
gsap.utils.toArray<HTMLElement>(".lc").forEach(el=>{const d=Number(el.dataset.d);gsap.set(el,{z:d*90});gsap.fromTo(el,{y:160*d,rotateX:20,rotateY:-14},{y:-160*d,rotateX:-8,rotateY:10,ease:"none",scrollTrigger:{trigger:r.current,start:"top bottom",end:"bottom top",scrub:true}})});
gsap.from(".gh",{opacity:0,scale:.8,filter:"blur(20px)",scrollTrigger:{trigger:r.current,start:"top 70%",end:"top 20%",scrub:true}});if(matchMedia("(hover:none)").matches)gsap.to(".stage",{rotateY:9,rotateX:-5,duration:4,ease:"sine.inOut",yoyo:true,repeat:-1});},r);
const m=(e:MouseEvent)=>gsap.to(".stage",{rotateY:(e.clientX/innerWidth-.5)*12,rotateX:-(e.clientY/innerHeight-.5)*8,duration:1.4,ease:"power3.out"});
addEventListener("mousemove",m);return()=>{removeEventListener("mousemove",m);c.revert()}},[]);
return <section ref={r} className="relative h-[130vh] overflow-hidden bg-soft"><div className="stage absolute inset-0" style={{transformStyle:"preserve-3d"}}>
<p aria-hidden className="gh absolute inset-x-0 top-1/3 text-center font-display text-[22vw] font-extrabold leading-none text-ink/[.06]">SITE LAB</p>
{K.map(([t,img,pos,d])=><div key={t} data-d={d} className={`lc absolute overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-2xl ${pos}`} style={{transformStyle:"preserve-3d"}}><img src={`/img/${img}.svg`} alt={t} className="block w-full"/><p className="bg-ink px-3 py-1.5 font-mono text-[10px] tracking-widest text-amber">{t.toUpperCase()}</p></div>)}</div>
<div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 px-5 text-center"><Split text="Everything on site, floating into place." className="mx-auto max-w-3xl text-4xl font-semibold md:text-6xl"/></div></section>}
