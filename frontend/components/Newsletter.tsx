'use client';

import { useEffect, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import Split from './Split';

const points = Array.from({ length: 24 }, (_, i) => {
  const angle = i * Math.PI / 12;
  const radius = i % 2 ? 36 : 50;
  return `${50 + radius * Math.cos(angle)},${50 + radius * Math.sin(angle)}`;
}).join(' ');

export default function Newsletter() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const animation = gsap.to('.blob', {
      rotate: 360,
      duration: 24,
      ease: 'none',
      repeat: -1,
      transformOrigin: '50% 50%',
    });
    return () => { animation.kill(); };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = event.currentTarget;
    const email = String(new FormData(form).get('email') || '');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: 'Newsletter subscriber',
          email,
          subject: 'Newsletter signup',
          message: 'Please add this email address to the SiteBridge newsletter list.',
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not save your request.');
      setSent(true);
      form.reset();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'A network error occurred. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <section className="grain mx-3 grid items-center gap-8 overflow-hidden rounded-[2rem] p-8 md:mx-6 md:grid-cols-2 md:p-16">
    <div>
      <p className="font-mono text-xs tracking-widest text-amber">NEWSLETTER</p>
      <Split text="Site notes, in your inbox." className="mt-4 text-4xl font-semibold md:text-6xl" />
      <p className="mt-4 max-w-md text-white/60">Short, practical notes on running sites and hiring crews. No spam.</p>
      <form onSubmit={submit} className="mt-6 flex max-w-md gap-2">
        <input name="email" required type="email" placeholder="you@company.com" className="inp !rounded-full !border-white/30 !bg-white/10 !text-white placeholder:text-white/40" />
        <button disabled={busy} className="btn shrink-0">{busy ? 'Sending…' : 'Join'}</button>
      </form>
      {sent && <p role="status" className="mt-3 text-amber">Thanks. Your signup request has been received.</p>}
      {error && <p role="alert" className="mt-3 text-amber">{error}</p>}
    </div>
    <svg viewBox="0 0 100 100" className="mx-auto w-3/4 max-w-xs" aria-hidden>
      <polygon className="blob" points={points} fill="#FFAB00" stroke="#fff" strokeWidth="1" />
    </svg>
  </section>;
}
