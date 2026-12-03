"use client";
import {useEffect,useState} from "react";
export default function Legal({S}:{S:string[][]}){const[a,s]=useState(0);
useEffect(()=>{const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)s(Number((e.target as HTMLElement).dataset.i))}),{rootMargin:"-40% 0px -55% 0px"});document.querySelectorAll("[data-i]").forEach(e=>o.observe(e));return()=>o.disconnect()},[]);
return <div className="mx-auto grid max-w-5xl gap-10 px-5 py-14 md:grid-cols-[220px_1fr]"><aside className="hidden md:block"><ul className="sticky top-24 grid gap-1">{S.map(([t],i)=><li key={t}><a href={`#s${i}`} className={`block border-l-4 py-1 pl-3 transition-colors ${a==i?"border-amber font-semibold":"border-transparent text-ink/50"}`}>{t}</a></li>)}</ul></aside>
<div>{S.map(([t,d],i)=><section key={t} id={`s${i}`} data-i={i} className="mb-12 scroll-mt-24"><h3 className="text-3xl font-bold">{t}</h3><p className="mt-3 text-ink/75">{d}</p></section>)}</div></div>}
