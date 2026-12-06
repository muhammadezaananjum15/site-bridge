"use client";
import {useEffect,useState} from "react";import gsap from "gsap";import Split from "./Split";
const P=Array.from({length:24},(_,i)=>{const a=i*Math.PI/12,r=i%2?36:50;return `${50+r*Math.cos(a)},${50+r*Math.sin(a)}`}).join(" ");
export default function Newsletter(){const[m,s]=useState(false);
useEffect(()=>{const a=gsap.to(".blob",{rotate:360,duration:24,ease:"none",repeat:-1,transformOrigin:"50% 50%"});return()=>{a.kill()}},[]);
return <section className="grain mx-3 grid items-center gap-8 overflow-hidden rounded-[2rem] p-8 md:mx-6 md:grid-cols-2 md:p-16"><div><p className="font-mono text-xs tracking-widest text-amber">NEWSLETTER</p><Split text="Site notes, in your inbox." className="mt-4 text-4xl font-semibold md:text-6xl"/><p className="mt-4 max-w-md text-white/60">Short, practical notes on running sites and hiring crews. No spam.</p>
<form onSubmit={e=>{e.preventDefault();s(true);e.currentTarget.reset()}} className="mt-6 flex max-w-md gap-2"><input required type="email" placeholder="you@company.com" className="inp !rounded-full !border-white/30 !bg-white/10 !text-white placeholder:text-white/40"/><button className="btn shrink-0">Join</button></form>{m&&<p role="status" className="mt-3 text-amber">Demo only. Connect this form to your email tool.</p>}</div>
<svg viewBox="0 0 100 100" className="mx-auto w-3/4 max-w-xs" aria-hidden><polygon className="blob" points={P} fill="#FFAB00" stroke="#fff" strokeWidth="1"/></svg></section>}
