"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";import {ScrollTrigger} from "gsap/ScrollTrigger";
export default function Counter({to,suffix="",label}:{to:number;suffix?:string;label:string}){const r=useRef<HTMLElement>(null);
useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const o={v:0},a=gsap.to(o,{v:to,duration:2,ease:"power3.out",scrollTrigger:{trigger:r.current,start:"top 85%"},onUpdate(){if(r.current)r.current.textContent=Math.round(o.v).toLocaleString()+suffix}});return()=>{a.scrollTrigger?.kill();a.kill()}},[to,suffix]);
return <div><b ref={r} className="block font-display text-5xl font-bold text-amber md:text-6xl">0</b><span className="text-white/70">{label}</span></div>}
