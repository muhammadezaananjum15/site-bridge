"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";
export default function Cursor(){const r=useRef<HTMLDivElement>(null);
useEffect(()=>{if(!matchMedia("(hover:hover) and (pointer:fine)").matches)return;const e=r.current!;gsap.set(e,{xPercent:-50,yPercent:-50});
const x=gsap.quickTo(e,"x",{duration:.4,ease:"power3"}),y=gsap.quickTo(e,"y",{duration:.4,ease:"power3"});
const m=(v:MouseEvent)=>{x(v.clientX);y(v.clientY);gsap.to(e,{scale:(v.target as HTMLElement).closest("a,button")?2.6:1,duration:.3,overwrite:"auto"})};
addEventListener("mousemove",m);return()=>removeEventListener("mousemove",m)},[]);
return <div ref={r} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[70] hidden h-4 w-4 rounded-full bg-amber mix-blend-multiply [@media(hover:hover)_and_(pointer:fine)]:block"/>}
