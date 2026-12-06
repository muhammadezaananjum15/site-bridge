import Scene from "./Scene";import Icon from "./Icon";
export default function AuthPanel(){return <div className="relative order-first h-64 overflow-hidden md:order-none md:h-auto"><Scene className="absolute inset-0"/>
<span className="absolute left-4 top-20 rounded bg-ink px-2 py-1 font-mono text-[10px] tracking-widest text-amber md:left-8 md:top-24">SITE 04 · BLOCK C</span>
<div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/80 to-transparent p-5 pt-20 text-white md:p-10 md:pt-32"><p className="font-display text-2xl font-semibold leading-tight md:text-5xl">Every day on site,<br/><span className="text-amber">on the record.</span></p>
<ul className="mt-4 hidden gap-5 font-mono text-[11px] tracking-widest sm:flex">{[["log","DAILY LOGS"],["check","ATTENDANCE"],["doc","PDF VAULT"]].map(([i,t])=><li key={t} className="flex items-center gap-2"><Icon n={i} className="h-4 w-4 text-amber"/>{t}</li>)}</ul></div></div>}
