"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";import {ScrollTrigger} from "gsap/ScrollTrigger";
export default function Scrub({text,className=""}:{text:string;className?:string}){const r=useRef<HTMLParagraphElement>(null);
useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const c=gsap.context(()=>{gsap.to(".sw",{opacity:1,stagger:.12,ease:"none",scrollTrigger:{trigger:r.current,start:"top 80%",end:"bottom 50%",scrub:true}})},r);return()=>c.revert()},[]);
return <p ref={r} className={className}>{text.split(" ").map((w,i)=><span key={i} className="sw opacity-[.14]">{w} </span>)}</p>}
