"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";import {ScrollTrigger} from "gsap/ScrollTrigger";
const T=["Masons","Electricians","Steel fixers","Plumbers","Carpenters","Site engineers","Painters","Tile setters","Crane operators","Surveyors","Welders","Foremen"];
export default function Marquee(){const r=useRef<HTMLDivElement>(null);
useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const a=gsap.to(r.current,{xPercent:-50,duration:30,ease:"none",repeat:-1});
const st=ScrollTrigger.create({onUpdate:s=>{a.timeScale(s.direction*(1+Math.min(Math.abs(s.getVelocity())/200,10)))}});
const k=()=>{const c=a.timeScale();a.timeScale(c+(Math.sign(c||1)-c)*.06)};gsap.ticker.add(k);
return()=>{gsap.ticker.remove(k);st.kill();a.kill()}},[]);
return <div className="overflow-hidden border-y-2 border-ink bg-amber py-4"><div ref={r} className="flex w-max gap-10 font-display text-2xl font-bold">{[...T,...T].map((t,i)=><span key={i}>{t} <span className="ml-10">✦</span></span>)}</div></div>}
