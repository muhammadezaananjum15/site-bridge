"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";import {ScrollTrigger} from "gsap/ScrollTrigger";
export type Item={t:string;d:string;p:string[]};
export default function Stack({items}:{items:Item[]}){const r=useRef<HTMLDivElement>(null);
useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const c=gsap.context(()=>{const cs=gsap.utils.toArray<HTMLElement>(".sc");cs.forEach((el,i)=>{if(i<cs.length-1)gsap.to(el,{scale:.93,opacity:.55,ease:"none",scrollTrigger:{trigger:cs[i+1],start:"top 90%",end:"top 20%",scrub:true}})})},r);return()=>c.revert()},[]);
return <div ref={r} className="mx-auto max-w-5xl px-5">{items.map((it,i)=><div key={it.t} className={`sc sticky top-24 mb-10 grid gap-8 rounded-3xl border-2 border-ink p-8 shadow-[8px_8px_0_rgba(38,35,31,.2)] md:grid-cols-2 md:p-12 ${i%2?"grain":"bg-white"}`}><div><span className="font-display text-7xl font-bold text-amber">{i+1}</span><h3 className="mt-2 text-4xl font-bold">{it.t}</h3><p className="mt-3 opacity-75">{it.d}</p></div><ul className="grid content-center gap-3">{it.p.map(x=><li key={x} className="rounded-xl border-2 border-current/20 px-4 py-3">◆ {x}</li>)}</ul></div>)}</div>}
