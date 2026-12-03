"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";import {ScrollTrigger} from "gsap/ScrollTrigger";import Split from "./Split";
const K:[string,string[],string,number][]=[["Attendance",["Mon 94%","Tue 91%","Wed 96%"],"left-[3%] top-[6%] w-56",1],["Daily log",["Poured 38 m³","Cement 120 bags"],"right-[5%] top-[10%] w-60",.6],["Material vault",["Invoice_Nov.pdf","Steel_cert.pdf","Challan_0412.pdf"],"left-[8%] top-[48%] w-64",1.4],["Open job",["Mason · Lahore","PKR 3,200 / day"],"right-[8%] top-[46%] w-56",.8],["Payroll",["312 approved days","PKR 1.1M"],"left-[40%] top-[70%] w-56",1.2],["Rating",["★★★★★ Foreman","42 reviews"],"left-[36%] top-[4%] w-48",.4]];
export default function Labs(){const r=useRef<HTMLElement>(null);
useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const c=gsap.context(()=>{gsap.set(".stage",{transformPerspective:1400});
gsap.utils.toArray<HTMLElement>(".lc").forEach(el=>{const d=Number(el.dataset.d);gsap.set(el,{z:d*90});gsap.fromTo(el,{y:160*d,rotateX:20,rotateY:-14},{y:-160*d,rotateX:-8,rotateY:10,ease:"none",scrollTrigger:{trigger:r.current,start:"top bottom",end:"bottom top",scrub:true}})});
gsap.from(".gh",{opacity:0,scale:.8,filter:"blur(20px)",scrollTrigger:{trigger:r.current,start:"top 70%",end:"top 20%",scrub:true}})},r);
const m=(e:MouseEvent)=>gsap.to(".stage",{rotateY:(e.clientX/innerWidth-.5)*12,rotateX:-(e.clientY/innerHeight-.5)*8,duration:1.4,ease:"power3.out"});
addEventListener("mousemove",m);return()=>{removeEventListener("mousemove",m);c.revert()}},[]);
return <section ref={r} className="relative h-[130vh] overflow-hidden bg-soft"><div className="stage absolute inset-0" style={{transformStyle:"preserve-3d"}}>
<p aria-hidden className="gh absolute inset-x-0 top-1/3 text-center font-display text-[22vw] font-extrabold leading-none text-ink/[.06]">SITE LAB</p>
{K.map(([t,rows,pos,d])=><div key={t} data-d={d} className={`lc grain absolute rounded-2xl p-4 shadow-2xl ${pos}`} style={{transformStyle:"preserve-3d"}}><p className="font-mono text-[10px] tracking-widest text-amber">{t.toUpperCase()}</p>{rows.map(x=><p key={x} className="mt-2 border-b border-white/15 pb-1 text-sm">{x}</p>)}</div>)}</div>
<div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 px-5 text-center"><Split text="Everything on site, floating into place." className="mx-auto max-w-3xl text-4xl font-semibold md:text-6xl"/></div></section>}
