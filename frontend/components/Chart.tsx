"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";import {ScrollTrigger} from "gsap/ScrollTrigger";
const V=[62,78,85,91,88,70,45,82,90,94,89,96],M="JFMAMJJASOND";
export default function Chart(){const r=useRef<HTMLDivElement>(null);
useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const c=gsap.context(()=>{gsap.from(".bar",{scaleY:0,transformOrigin:"bottom",stagger:.06,duration:1.2,ease:"elastic.out(1,.6)",scrollTrigger:{trigger:r.current,start:"top 80%"}})},r);return()=>c.revert()},[]);
return <div ref={r} className="grain rounded-3xl p-6"><p className="font-semibold">Attendance by month, % <span className="font-normal text-white/50">(sample data)</span></p><div className="mt-6 flex h-56 items-end gap-2">{V.map((v,i)=><div key={i} className="flex h-full flex-1 flex-col justify-end gap-2"><div title={`${v}%`} className="bar rounded-t-lg bg-amber transition-colors hover:bg-white" style={{height:`${v}%`}}/><span className="text-center text-xs text-white/60">{M[i]}</span></div>)}</div></div>}
