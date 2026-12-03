"use client";
import {useState} from "react";import {AnimatePresence,motion} from "framer-motion";import Hero3D from "./Hero3D";import Split from "./Split";
const D:Record<string,string[]>={Management:["Daily logs","Monthly and yearly logs","Attendance by worker","Material PDFs","Projects and budgets","Payroll"],Marketplace:["Job posts","Worker profiles","Bids and rates","Direct messaging","Ratings","Attendance history"]};
export default function Capabilities(){const[t,s]=useState("Management");
return <section className="grain mx-3 grid items-center gap-8 overflow-hidden rounded-[2rem] p-8 md:mx-6 md:grid-cols-2 md:p-16"><div>
<p className="font-mono text-xs tracking-widest text-amber">CAPABILITIES</p><Split text="Capabilities that scale with your site." className="mt-4 text-4xl font-semibold md:text-6xl"/>
<div className="mt-8 flex gap-2">{Object.keys(D).map(k=><button key={k} onClick={()=>s(k)} className={`relative rounded-full border border-white/30 px-5 py-2 text-sm ${t==k?"text-ink":""}`}>{t==k&&<motion.span layoutId="cap" className="absolute inset-0 rounded-full bg-amber"/>}<span className="relative">{k}</span></button>)}</div>
<AnimatePresence mode="wait"><motion.ul key={t} initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">{D[t].map((x,i)=><motion.li key={x} initial={{opacity:0,x:-12}} animate={{opacity:1,x:0}} transition={{delay:i*.05}} className="border-b border-white/15 pb-2"><span className="mr-2 text-amber">✓</span>{x}</motion.li>)}</motion.ul></AnimatePresence></div>
<div className="rounded-3xl bg-white/[.06] py-6"><Hero3D/></div></section>}
