"use client";
import Link from "next/link";import {usePathname} from "next/navigation";import {useState} from "react";import {motion,AnimatePresence} from "framer-motion";
const L=[["Features","/features"],["Pricing","/pricing"],["About","/about"],["Contact","/contact"],["Log in","/login"]];
export default function Nav(){const p=usePathname(),[o,s]=useState(false),[h,sh]=useState("");
return <header className="fixed inset-x-0 top-0 z-50 flex items-start justify-between px-4 pt-4 md:px-6">
<Link href="/" className="font-display text-xl tracking-tight"><span className="font-light">site</span><b>bridge</b><span className="text-amber">.</span></Link>
<nav onMouseLeave={()=>sh("")} className="hidden items-center gap-1 rounded-full bg-ink/[.07] p-1.5 backdrop-blur-xl md:flex">
{L.map(([t,u])=><Link key={u} href={u} onMouseEnter={()=>sh(u)} className={`relative rounded-full px-4 py-2 text-sm ${p===u?"font-semibold":""}`}>{h===u&&<motion.span layoutId="nv" className="absolute inset-0 rounded-full bg-white shadow-sm"/>}<span className="relative">{t}</span></Link>)}
<Link href="/signup" className="ml-1 rounded-full bg-ink px-5 py-2 text-sm font-medium text-white transition hover:bg-amber hover:text-ink">Start free</Link></nav>
<button className="rounded-full bg-ink/[.07] px-4 py-2 backdrop-blur-xl md:hidden" onClick={()=>s(!o)} aria-label="Menu">{o?"Close":"Menu"}</button>
<AnimatePresence>{o&&<motion.nav initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="absolute left-4 right-4 top-16 grid gap-1 rounded-3xl border-2 border-ink bg-white p-4 md:hidden">{[...L,["Start free","/signup"]].map(([t,u])=><Link key={u} href={u} onClick={()=>s(false)} className="rounded-xl px-3 py-3 text-lg font-medium hover:bg-amber/30">{t}</Link>)}</motion.nav>}</AnimatePresence></header>}
