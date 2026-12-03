"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";import {ScrollTrigger} from "gsap/ScrollTrigger";
export default function Ticks(){const r=useRef<HTMLDivElement>(null);
useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const l=Array.from(r.current!.children) as HTMLElement[];
const st=ScrollTrigger.create({start:0,end:"max",onUpdate:s=>{const p=s.progress*(l.length-1);l.forEach((e,i)=>{e.style.width=8+22*Math.max(0,1-Math.abs(i-p)/3)+"px";e.style.opacity=String(.25+.75*Math.max(0,1-Math.abs(i-p)/3))})}});return()=>st.kill()},[]);
return <div ref={r} aria-hidden className="pointer-events-none fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-1.5 md:flex">{Array.from({length:26}).map((_,i)=><i key={i} className="block h-px w-2 bg-ink opacity-25"/>)}</div>}
