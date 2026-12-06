"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";import {ScrollTrigger} from "gsap/ScrollTrigger";import Split from "./Split";
const N=[[12000,"+","Workers on the market"],[850,"+","Companies"],[94,"%","Average attendance logged"],[19490,"","Labor days tracked"]];
export default function Numbers(){const r=useRef<HTMLElement>(null);
useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const c=gsap.context(()=>{gsap.utils.toArray<HTMLElement>(".nb").forEach(el=>{const o={v:0},t=Number(el.dataset.n),sf=el.dataset.s||"",tr={trigger:el,start:"top 95%",end:"top 55%",scrub:true};
gsap.fromTo(el,{filter:"blur(18px)",opacity:.2,y:60},{filter:"blur(0px)",opacity:1,y:0,ease:"none",scrollTrigger:tr});
gsap.to(o,{v:t,ease:"none",scrollTrigger:tr,onUpdate(){el.textContent=Math.round(o.v).toLocaleString()+sf}})})},r);return()=>c.revert()},[]);
return <section ref={r} className="mx-auto max-w-6xl px-5 py-28"><p className="font-mono text-xs tracking-widest text-ink/60">BY THE NUMBERS · SAMPLE DATA</p><Split text="Numbers that define us." className="mt-3 text-5xl font-semibold md:text-8xl"/>
<div className="mt-14 grid gap-x-10 md:grid-cols-2">{N.map(([n,s,l])=><div key={l} className="border-t-2 border-ink py-8"><b className="nb block font-display text-7xl font-semibold md:text-9xl" data-n={n} data-s={s}>0</b><p className="mt-2 font-mono text-xs tracking-widest">{String(l).toUpperCase()}</p></div>)}</div></section>}
