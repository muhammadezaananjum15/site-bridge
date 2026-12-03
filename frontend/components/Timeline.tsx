"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";import {ScrollTrigger} from "gsap/ScrollTrigger";
const M=[["Logs and attendance","Daily, monthly and yearly logs with worker check-in."],["Labor marketplace","Job posts, bids, profiles and ratings."],["Material vault","PDF storage searchable by project and material."],["Payroll","Approve attendance and release pay."],["Offline mode","Fill logs on site without signal and sync later."]];
export default function Timeline(){const r=useRef<HTMLDivElement>(null);
useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const c=gsap.context(()=>{gsap.fromTo(".ln",{scaleY:0},{scaleY:1,ease:"none",scrollTrigger:{trigger:r.current,start:"top 70%",end:"bottom 70%",scrub:true}});
gsap.utils.toArray<HTMLElement>(".ti").forEach((el,i)=>gsap.from(el,{x:i%2?80:-80,opacity:0,duration:1,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 88%"}}))},r);return()=>c.revert()},[]);
return <div ref={r} className="relative mx-auto max-w-3xl"><div className="absolute left-4 top-0 h-full w-1 bg-ink/10 md:left-1/2"/><div className="ln absolute left-4 top-0 h-full w-1 origin-top bg-amber md:left-1/2"/>
{M.map(([t,d],i)=><div key={t} className={`ti relative mb-12 pl-14 md:w-1/2 md:pl-0 ${i%2?"md:ml-auto md:pl-10":"md:pr-10 md:text-right"}`}><span className={`absolute left-[9px] top-2 h-4 w-4 rounded-full border-2 border-ink bg-amber ${i%2?"md:left-[-8px]":"md:left-auto md:right-[-8px]"}`}/><h3 className="text-2xl font-bold">{t}</h3><p className="mt-1 text-ink/70">{d}</p></div>)}</div>}
