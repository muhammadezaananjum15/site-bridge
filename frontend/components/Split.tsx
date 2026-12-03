"use client";
import {useEffect,useRef} from "react";import gsap from "gsap";import {ScrollTrigger} from "gsap/ScrollTrigger";
export default function Split({text,as="h2",className=""}:{text:string;as?:"h1"|"h2";className?:string}){
const r=useRef<HTMLHeadingElement>(null),T=as as any;
useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const c=gsap.context(()=>{gsap.from(".w",{yPercent:120,rotate:7,opacity:0,filter:"blur(10px)",stagger:.06,duration:1.1,ease:"power4.out",scrollTrigger:{trigger:r.current,start:"top 88%"}})},r);return()=>c.revert()},[]);
return <T ref={r} aria-label={text} className={className}>{text.split(" ").map((w,i)=><span key={i} aria-hidden className="mr-[.22em] inline-block overflow-hidden pb-1 align-bottom"><span className="w inline-block">{w}</span></span>)}</T>}
