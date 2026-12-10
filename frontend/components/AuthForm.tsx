"use client";

import { useState, type FormEvent } from "react";
import Icon from "./Icon";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

const R = [["building", "Company contractor", "Run projects, logs, attendance and hiring."], ["tools", "Local contractor", "Hire crews and manage subcontractors."], ["hat", "Company laborer", "Work with an affiliated company and find site jobs."], ["hat", "Local laborer", "Find work and build a record employers trust."]];
const sc = (p: string) => [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter(r => r.test(p)).length;
const L = ["Too short", "Weak", "Okay", "Good", "Strong"];
const F = ({ l, children }: { l: string; children: React.ReactNode }) => <label className="grid gap-1 text-sm font-semibold">{l}{children}</label>;

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const login = mode === "login";
  const [step, setStep] = useState(0), [role, setRole] = useState(""), [pw, setPw] = useState("");
  const [show, setShow] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const s = sc(pw);

  const go = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setError(""); setBusy(true);
    const data = new FormData(e.currentTarget);
    const selectedRole = role.includes("labor") ? "labor" : "contractor";
    const isCompany = role.startsWith("Company");
    const payload = login
      ? { email: String(data.get("email") ?? ""), password: pw }
      : { name: String(data.get("name") ?? ""), email: String(data.get("email") ?? ""), password: pw, role: selectedRole,
          contractorType: selectedRole === "contractor" ? (isCompany ? "company" : "local") : undefined,
          laborType: selectedRole === "labor" ? (isCompany ? "company" : "local") : undefined,
          companyName: String(data.get("companyName") ?? ""), phone: String(data.get("phone") ?? ""), city: String(data.get("city") ?? ""), trade: String(data.get("trade") ?? "") };
    try {
      const response = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "Please check your details and try again.");
      router.push(typeof result.redirect === "string" ? result.redirect : "/dashboard"); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "A network error occurred. Please try again."); }
    finally { setBusy(false); }
  };

  const Pw = <F l="Password"><span className="relative block"><input name="password" required type={show ? "text" : "password"} minLength={12} value={pw} onChange={e => setPw(e.target.value)} className="inp pr-16" autoComplete={login ? "current-password" : "new-password"}/><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold">{show ? "Hide" : "Show"}</button></span></F>;

  return <div className="max-w-md"><p className="font-mono text-[11px] tracking-[.2em] text-ink/50">{login ? "WELCOME BACK" : "JOIN SITEBRIDGE"}</p><h1 className="mt-2 text-5xl font-semibold tracking-tight">{login ? "Log in to your site." : "Create your account."}</h1><p className="mt-3 text-ink/60">{login ? "Pick up your logs, crews and job feed where you left them." : "Free to start. Companies, contractors and laborers all welcome."}</p>
    {!login && <div className="mt-8 flex gap-2">{["Role", "Details"].map((t, i) => <div key={t} className="flex-1"><div className="h-1.5 overflow-hidden rounded bg-ink/10"><motion.div animate={{ width: step >= i ? "100%" : "0%" }} className="h-full bg-amber"/></div><p className="mt-1 font-mono text-[10px] text-ink/50">{String(i + 1).padStart(2, "0")} {t.toUpperCase()}</p></div>)}</div>}
    <div className="mt-6 grid grid-cols-2 gap-3">{["Google", "Microsoft"].map(n => <button key={n} type="button" className="rounded-xl border-2 border-ink bg-white py-3 font-semibold transition hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#FFAB00]">{n}</button>)}</div>
    <p className="my-5 flex items-center gap-3 font-mono text-[11px] text-ink/40"><i className="h-px flex-1 bg-ink/15"/>OR WITH EMAIL<i className="h-px flex-1 bg-ink/15"/></p>
    <AnimatePresence mode="wait"><motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: .3 }}>
      {!login && step === 0 ? <div className="grid gap-3">{R.map(([i, t, d]) => <button key={t} type="button" onClick={() => setRole(t)} className={`flex items-center gap-4 rounded-2xl border-2 border-ink p-4 text-left transition hover:-translate-y-0.5 ${role === t ? "bg-amber shadow-[4px_4px_0_#26231f]" : "bg-white"}`}><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ink text-amber"><Icon n={i}/></span><span><b className="block">{t}</b><span className="text-sm text-ink/70">{d}</span></span></button>)}<button type="button" disabled={!role} onClick={() => setStep(1)} className="btn justify-center disabled:opacity-40">Continue</button></div>
        : <form onSubmit={go} className="grid gap-4" noValidate>
      {!login && <><F l="Full name"><input name="name" autoComplete="name" required className="inp"/></F>{role.includes("labor") ? <div className="grid grid-cols-2 gap-3"><F l="Trade"><select name="trade" className="inp">{["Mason", "Electrician", "Steel fixer", "Plumber", "Carpenter", "Painter", "Other"].map(x => <option key={x}>{x}</option>)}</select></F><F l="City"><input name="city" required className="inp"/></F></div> : role.startsWith("Company") ? <F l="Company name"><input name="companyName" required className="inp"/></F> : <F l="City"><input name="city" required className="inp"/></F>}<F l="Phone"><input name="phone" required type="tel" className="inp"/></F></>}
          <F l="Email"><input name="email" required type="email" autoComplete="email" className="inp"/></F>{Pw}
          {!login && pw && <div><div className="flex gap-1">{[0, 1, 2, 3].map(i => <i key={i} className={`h-1.5 flex-1 rounded transition-colors ${i < s ? "bg-amber" : "bg-ink/10"}`}/>)}</div><p className="mt-1 text-xs text-ink/60">{L[s]}</p></div>}
          {login ? <div className="flex justify-between text-sm"><label className="flex items-center gap-2"><input type="checkbox" className="accent-amber"/>Remember me</label><Link href="/contact" className="font-semibold underline decoration-amber decoration-2">Forgot password?</Link></div> : <label className="flex items-start gap-2 text-sm"><input required type="checkbox" className="mt-1 accent-amber"/><span>I agree to the <Link href="/privacy" className="font-semibold underline decoration-amber decoration-2">privacy policy</Link>.</span></label>}
          {error && <p role="alert" className="rounded-xl bg-amber p-3 font-semibold text-ink">{error}</p>}
          <div className="flex gap-3">{!login && <button type="button" onClick={() => setStep(0)} className="btn o">Back</button>}<button disabled={busy} className="btn flex-1 justify-center">{busy ? "Please wait…" : login ? "Log in" : "Create account"}</button></div>
        </form>}
    </motion.div></AnimatePresence>
    <p className="mt-6 text-ink/60">{login ? "New here? " : "Already registered? "}<Link href={login ? "/signup" : "/login"} className="font-semibold text-ink underline decoration-amber decoration-2">{login ? "Create a free account" : "Log in"}</Link></p></div>;
}
