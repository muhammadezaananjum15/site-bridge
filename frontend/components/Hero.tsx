"use client";
import {useEffect,useRef} from "react";import Link from "next/link";import gsap from "gsap";import {ScrollTrigger} from "gsap/ScrollTrigger";import Magnetic from "./Magnetic";
const T=Array.from({length:41},(_,i)=>i*4-80);
const Star=({c="#FFAB00"}:{c?:string})=><svg viewBox="0 0 40 40" className="h-7 w-7 md:h-9 md:w-9"><path d="M20 2C22 14 26 18 38 20 26 22 22 26 20 38 18 26 14 22 2 20 14 18 18 14 20 2z" fill={c} stroke="#26231f" strokeWidth="2.5" strokeLinejoin="round"/></svg>;
const Hat=()=><svg viewBox="0 0 80 80" className="h-14 w-14 md:h-28 md:w-28"><path d="M12 52a28 28 0 0156 0z" fill="#FFAB00" stroke="#26231f" strokeWidth="3"/><rect x="8" y="50" width="64" height="9" rx="4" fill="#FFAB00" stroke="#26231f" strokeWidth="3"/><path d="M40 24v26" stroke="#26231f" strokeWidth="3"/><circle cx="30" cy="68" r="2.5" fill="#26231f"/><circle cx="50" cy="68" r="2.5" fill="#26231f"/><path d="M33 73q7 5 14 0" stroke="#26231f" strokeWidth="3" fill="none" strokeLinecap="round"/></svg>;
const Chip=({t,cls,d}:{t:string;cls:string;d:number})=><span data-f data-d={d} className={`absolute hidden items-center gap-1 md:flex ${cls}`}><svg viewBox="0 0 16 16" className="h-4 w-4"><path d="M2 1l11 6-5 1.5L6 14z" fill="#26231f"/></svg><span className="rounded-full bg-ink px-3 py-1 text-xs font-medium text-amber">{t}</span></span>;
export default function Hero(){const r=useRef<HTMLElement>(null);
useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const c=gsap.context(()=>{
gsap.from(".hw",{yPercent:115,stagger:.1,duration:1.3,ease:"expo.out",delay:.1});gsap.from(".hf",{opacity:0,y:24,stagger:.12,duration:1,delay:.7,ease:"power3.out"});
gsap.to(".badge",{rotate:360,duration:18,ease:"none",repeat:-1});gsap.to(".ar",{x:()=>gsap.utils.random(-innerWidth*.3,innerWidth*.3),y:()=>gsap.utils.random(-120,120),rotate:()=>gsap.utils.random(-35,35),duration:()=>gsap.utils.random(2.5,4.5),ease:"power2.inOut",repeat:-1,yoyo:true,stagger:.4});
gsap.from("[data-f]",{scale:0,rotate:-30,stagger:.1,duration:1.1,delay:.9,ease:"back.out(2)"});
gsap.to("[data-f]",{y:"+=14",rotate:"+=5",duration:2.4,ease:"sine.inOut",yoyo:true,repeat:-1,stagger:{each:.3,from:"random"}});
gsap.fromTo(".needle",{rotate:-40,svgOrigin:"400 400"},{rotate:40,svgOrigin:"400 400",ease:"none",scrollTrigger:{trigger:r.current,start:"top top",end:"bottom top",scrub:true}});
gsap.to(".dial",{rotate:-8,svgOrigin:"400 400",ease:"none",scrollTrigger:{trigger:r.current,start:"top top",end:"bottom top",scrub:true}});
},r);
const m=(e:MouseEvent)=>gsap.to("[data-d]",{x:(i:number,el:any)=>(e.clientX/innerWidth-.5)*Number(el.dataset.d),duration:1.2,ease:"power3.out",overwrite:"auto"});
addEventListener("mousemove",m);return()=>{removeEventListener("mousemove",m);c.revert()}},[]);
return <section ref={r} className="mesh relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 pb-44 pt-32 text-center">
<span data-f data-d="40" className="absolute left-[4%] top-[17%] md:left-[6%] md:top-[28%]"><Hat/></span><span data-f data-d="-30" className="absolute right-[5%] top-[16%] md:right-[8%] md:top-[24%]"><Star/></span><span data-f data-d="25" className="absolute bottom-[40%] right-[6%] md:bottom-[34%] md:right-[14%]"><Star c="#fff"/></span>
<svg data-d="-20" aria-hidden viewBox="0 0 120 120" className="badge absolute bottom-[30%] left-[5%] h-16 w-16 md:bottom-[27%] md:left-[9%] md:h-28 md:w-28"><circle cx="60" cy="60" r="58" fill="#26231f"/><defs><path id="bp" d="M60 60m-42 0a42 42 0 1184 0a42 42 0 11-84 0"/></defs><text className="fill-white font-mono text-[10px]"><textPath href="#bp" textLength="258">SITEBRIDGE · BUILT FOR SITES · </textPath></text><path d="M60 46l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1z" fill="#FFAB00"/></svg>
{[["left-[30%] top-[16%]","#FFAB00"],["right-[18%] top-[32%]","#26231f"],["left-[46%] top-[62%]","#FFAB00"]].map(([p,c])=><svg key={p} aria-hidden viewBox="0 0 90 30" className={`ar absolute h-6 w-16 md:h-8 md:w-24 ${p}`}><path d="M2 20Q30 28 60 14" fill="none" stroke={c} strokeDasharray="4 4"/><path d="M58 4l24 8-24 8 5-8z" fill={c}/></svg>)}
<Chip t="Foreman" cls="left-[22%] top-[22%]" d={50}/><Chip t="You" cls="right-[26%] top-[40%]" d={-45}/>
<p className="hf font-mono text-[11px] tracking-[.2em] text-ink/60">SITEBRIDGE · CONSTRUCTION MANAGEMENT FOR WHAT COMES NEXT</p>
<h1 aria-label="From a blueprint to a finished site." className="mt-6 text-[clamp(3rem,9.5vw,8.5rem)] font-semibold leading-[.95] tracking-tighter">
<span aria-hidden className="block overflow-hidden pb-2"><span className="hw inline-block">From a</span>{" "}<span className="hw inline-block rounded-full bg-amber px-[.25em] pb-[.06em]">blueprint</span></span>
<span aria-hidden className="block overflow-hidden pb-2"><span className="hw inline-block">to a</span>{" "}<span className="hw inline-block text-[#e08800]">finished site.</span></span></h1>
<p className="hf mt-6 max-w-xl text-lg text-ink/70">You bring the project. We give you the logs, the attendance and the paperwork, and a free market to hire the people who build it.</p>
<div className="hf mt-8 flex flex-wrap justify-center gap-3"><Magnetic><Link href="/signup" className="btn">I run a company</Link></Magnetic><Magnetic><Link href="/signup" className="btn o">I need work</Link></Magnetic></div>
<a href="#intro" className="hf mt-6 rounded-full bg-ink px-5 py-2 font-mono text-[11px] tracking-widest text-white">SCROLL</a>
<svg aria-hidden viewBox="0 0 800 400" className="absolute inset-x-0 bottom-0 mx-auto w-[min(1000px,150vw)]"><g className="dial"><circle cx="400" cy="400" r="360" fill="none" stroke="#26231f" strokeOpacity=".25"/>{T.map(a=><line key={a} x1="400" y1="40" x2="400" y2={a%20?50:60} stroke="#26231f" strokeOpacity=".5" transform={`rotate(${a} 400 400)`}/>)}
{[["MANAGE",-45],["HIRE",0],["BUILD",45]].map(([t,a])=><text key={t} x="400" y="95" textAnchor="middle" className="fill-ink/50 font-mono text-[11px]" transform={`rotate(${a} 400 400)`}>{t}</text>)}</g><line className="needle" x1="400" y1="400" x2="400" y2="40" stroke="#FFAB00" strokeWidth="3"/><circle cx="400" cy="40" r="6" fill="#fff" stroke="#26231f" strokeWidth="2" className="needle"/></svg></section>}
