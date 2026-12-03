'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, MessageSquare, RotateCcw, Sparkles, X } from 'lucide-react';

type Message = {
  role: 'user' | 'assistant';
  content: string;
  provider?: string;
  fallback?: boolean;
};

const QUICK_PROMPTS = [
  'How does QR attendance work?',
  'What can contractors manage?',
  'How do workers find jobs?',
];

export function SiteAssistant() {
  const panel = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useLayoutEffect(() => {
    if (!open || !panel.current) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        panel.current,
        { autoAlpha: 0, y: 16, scale: 0.98 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.28, ease: 'power3.out' }
      );
    });
    return () => mm.revert();
  }, [open]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, busy]);

  async function submitQuestion(rawText: string) {
    const text = rawText.trim();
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
        const message =
          data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
            ? data.error
            : 'The assistant is unavailable right now.';
        throw new Error(message);
      }
      const record = data && typeof data === 'object' ? (data as Record<string, unknown>) : {};
      const answer = typeof record.answer === 'string' ? record.answer : '';
      if (!answer) throw new Error('The assistant returned an empty response. Please try again.');
      setMessages(previous => [
        ...previous,
        {
          role: 'assistant',
          content: answer,
          provider: typeof record.provider === 'string' ? record.provider : 'gemini',
          fallback: Boolean(record.fallback),
        },
      ]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Connection error. Please try again.');
      setQuestion(text);
    } finally {
      setBusy(false);
    }
  }

  function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitQuestion(question);
  }

  return (
    <aside className="assistant" aria-label="SiteBridge AI assistant">
      {open && (
        <section ref={panel} className="assistant-panel" aria-label="Ask SiteBridge AI">
          <header>
            <div>
              <span className="eyebrow">
                <Sparkles size={11} aria-hidden="true" /> SITEBRIDGE / GEMINI SUPPORT
              </span>
              <h2>How can we help?</h2>
            </div>
            <div className="assistant-head-actions">
              {messages.length > 0 && (
                <button
                  type="button"
                  aria-label="Clear conversation"
                  title="Clear conversation"
                  onClick={() => {
                    setMessages([]);
                    setError('');
                  }}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                </button>
              )}
              <button type="button" aria-label="Close assistant" onClick={() => setOpen(false)}>
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div ref={listRef} className="assistant-messages" aria-live="polite">
            {messages.length === 0 && (
              <div className="assistant-welcome">
                <p className="assistant-intro">
                  Ask about daily site logs, QR attendance, worker verification, pricing, or role workspaces.
                </p>
                <div className="assistant-chips">
                  {QUICK_PROMPTS.map(prompt => (
                    <button
                      key={prompt}
                      type="button"
                      className="assistant-chip"
                      onClick={() => void submitQuestion(prompt)}
                      disabled={busy}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((message, index) => (
              <div className={`assistant-message ${message.role}`} key={index}>
                <p>{message.content}</p>
                {message.role === 'assistant' && (
                  <span className="assistant-meta">
                    {message.fallback ? 'Offline FAQ fallback' : 'Gemini AI'}
                  </span>
                )}
              </div>
            ))}
            {busy && (
              <p className="assistant-intro" role="status">
                Thinking with Gemini…
              </p>
            )}
            {error && (
              <p className="assistant-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <form onSubmit={ask}>
            <label className="sr-only" htmlFor="assistant-question">
              Your question
            </label>
            <input
              id="assistant-question"
              value={question}
              onChange={event => setQuestion(event.target.value)}
              maxLength={1200}
              placeholder="Ask SiteBridge AI…"
            />
            <button disabled={busy || !question.trim()} aria-label="Send question">
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </form>
          <p className="assistant-disclosure">
            AI responses may be imperfect. Do not share passwords, CNIC numbers, or API keys.
          </p>
        </section>
      )}
      <button
        className="assistant-launch"
        type="button"
        aria-expanded={open}
        aria-label={open ? 'Close AI assistant' : 'Open AI assistant'}
        onClick={() => setOpen(value => !value)}
      >
        <span className="assistant-orbit" aria-hidden="true">
          {open ? <X size={14} /> : <MessageSquare size={14} />}
        </span>
        {open ? 'CLOSE' : 'ASK SITEBRIDGE AI'}
      </button>
    </aside>
  );
}
