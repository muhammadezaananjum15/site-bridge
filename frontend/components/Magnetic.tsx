"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";
export default function Magnetic({children}:{children:React.ReactNode}){const r=useRef<HTMLSpanElement>(null);
useEffect(()=>{const e=r.current!,o={duration:.7,ease:"elastic.out(1,.4)"},x=gsap.quickTo(e,"x",o),y=gsap.quickTo(e,"y",o);
const mv=(v:MouseEvent)=>{const b=e.getBoundingClientRect();x((v.clientX-b.left-b.width/2)*.35);y((v.clientY-b.top-b.height/2)*.35)},lv=()=>{x(0);y(0)};
e.addEventListener("mousemove",mv);e.addEventListener("mouseleave",lv);return()=>{e.removeEventListener("mousemove",mv);e.removeEventListener("mouseleave",lv)}},[]);
return <span ref={r} className="inline-block">{children}</span>}
