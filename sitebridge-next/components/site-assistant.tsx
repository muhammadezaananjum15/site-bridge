'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import gsap from 'gsap';

type Message = { role: 'user' | 'assistant'; content: string };

export function SiteAssistant() {
  const panel = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useLayoutEffect(() => {
    if (!open || !panel.current) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(panel.current, { autoAlpha: 0, y: 16, scale: 0.98 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.32, ease: 'power3.out' });
    });
    return () => mm.revert();
  }, [open]);

  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!text || busy) return;
    setError('');
    setQuestion('');
    setMessages(previous => [...previous, { role: 'user', content: text }]);
    setBusy(true);
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data: unknown = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message = data && typeof data === 'object' && 'error' in data && typeof data.error === 'string' ? data.error : 'The assistant is unavailable right now.';
        throw new Error(message);
      }
      const answer = data && typeof data === 'object' && 'answer' in data && typeof data.answer === 'string' ? data.answer : '';
      if (!answer) throw new Error('The assistant returned an empty response. Please try again.');
      setMessages(previous => [...previous, { role: 'assistant', content: answer }]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Connection error. Please try again.');
      setQuestion(text);
    } finally {
      setBusy(false);
    }
  }

  return <aside className="assistant" aria-label="SiteBridge AI assistant">
    {open && <section ref={panel} className="assistant-panel" aria-label="Ask SiteBridge AI">
      <header><div><span className="eyebrow">SITEBRIDGE / SUPPORT</span><h2>How can we help?</h2></div><button type="button" aria-label="Close assistant" onClick={() => setOpen(false)}>×</button></header>
      <div className="assistant-messages" aria-live="polite">
        {messages.length === 0 && <p className="assistant-intro">Ask about site logs, attendance, reports, pricing, or finding work.</p>}
        {messages.map((message, index) => <p className={`assistant-message ${message.role}`} key={index}>{message.content}</p>)}
        {busy && <p className="assistant-intro" role="status">Thinking…</p>}
        {error && <p className="assistant-error" role="alert">{error}</p>}
      </div>
      <form onSubmit={ask}><label className="sr-only" htmlFor="assistant-question">Your question</label><input id="assistant-question" value={question} onChange={event => setQuestion(event.target.value)} maxLength={1200} placeholder="Write a question…"/><button disabled={busy || !question.trim()} aria-label="Send question">↗</button></form>
      <p className="assistant-disclosure">AI responses may be imperfect. Do not share passwords or sensitive personal data.</p>
    </section>}
    <button className="assistant-launch" type="button" aria-expanded={open} aria-label={open ? 'Close AI assistant' : 'Open AI assistant'} onClick={() => setOpen(value => !value)}><span className="assistant-orbit" aria-hidden="true">+</span>{open ? 'CLOSE' : 'ASK SITEBRIDGE AI'}</button>
  </aside>;
}
