"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";
export default function Cursor(){const r=useRef<SVGSVGElement>(null);
useEffect(()=>{if(!matchMedia("(hover:hover) and (pointer:fine)").matches)return;const e=r.current!;document.documentElement.classList.add("has-site-cursor");gsap.set(e,{x:0,y:0,transformOrigin:"0 0"});
const x=gsap.quickTo(e,"x",{duration:.4,ease:"power3"}),y=gsap.quickTo(e,"y",{duration:.4,ease:"power3"});
const m=(v:MouseEvent)=>{x(v.clientX);y(v.clientY);gsap.to(e,{scale:(v.target as HTMLElement).closest("a,button")?1.18:1,duration:.3,overwrite:"auto"})};
addEventListener("mousemove",m);return()=>{removeEventListener("mousemove",m);document.documentElement.classList.remove("has-site-cursor")}},[]);
return <svg ref={r} aria-hidden viewBox="0 0 52 52" className="pointer-events-none fixed left-0 top-0 z-[70] hidden h-12 w-8 overflow-visible [@media(hover:hover)_and_(pointer:fine)]:block"><path d="M2 2 48 24 30 27 24 47Z" fill="#FFAB00" stroke="#26231f" strokeWidth="2.8" strokeLinejoin="round"/></svg>}
