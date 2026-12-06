"use client";

import { useState } from "react";

// Account forms use the same backend contract at /api/auth/{mode}; this component owns contact submissions.

export default function Form({ fields, btn, ok }: { fields: [string, string][]; btn: string; ok: string }) {
  const [status, setStatus] = useState(""), [busy, setBusy] = useState(false);
  const nameFor = (label: string) => label === "I am a" ? "subject" : label.toLowerCase().replace(/[^a-z]+/g, "");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setStatus(""); setBusy(true);
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(values) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "Please check your details and try again.");
      form.reset(); setStatus(data.message || ok);
    } catch (error) { setStatus(error instanceof Error ? error.message : "A network error occurred. Please try again."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="grid gap-4">{fields.map(([l, t]) => { const name = nameFor(l); return <label key={l} className="grid gap-1 text-sm font-semibold">{l}{t === "area" ? <textarea name={name} required rows={5} className="inp"/> : t === "role" ? <select name={name} className="inp"><option>Construction company</option><option>Contractor</option><option>Laborer</option></select> : <input name={name} required type={t} className="inp"/>}</label>; })}
    <button disabled={busy} className="btn justify-center">{busy ? "Please wait…" : btn}</button>{status && <p role="status" className="rounded-xl bg-amber p-3 font-semibold text-ink">{status}</p>}</form>;
}
