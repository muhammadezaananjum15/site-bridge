'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

type FormMode = 'login' | 'signup' | 'contact';
type Field = [label: string, type: string, name?: string];

export default function Form({
  fields,
  btn,
  mode,
}: {
  fields: Field[];
  btn: string;
  mode: FormMode;
}) {
  const router = useRouter();
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState('contractor');
  const [contractorType, setContractorType] = useState('local');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('');
    setBusy(true);
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());

    try {
      const payload = mode === 'contact'
        ? values
        : {
            ...values,
            ...(mode === 'signup' ? { role: values.role || 'contractor' } : {}),
          };
      const response = await fetch(mode === 'contact' ? '/api/contact' : `/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Please check your details and try again.');
      }

      if (mode === 'contact') {
        form.reset();
        setStatus(data.message || 'Thanks. Your message has been sent.');
      } else {
        router.push(typeof data.redirect === 'string' ? data.redirect : '/dashboard');
        router.refresh();
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'A network error occurred. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <form onSubmit={submit} className="grid gap-4" noValidate>
    {fields.map(([label, type, explicitName]) => {
      const name = explicitName || label.toLowerCase().replace(/[^a-z]+/g, '');
      if (mode === 'signup' && type === 'contractorType' && role !== 'contractor') return null;
      if (mode === 'signup' && type === 'companyName' && (role !== 'contractor' || contractorType !== 'company')) return null;
      return <label key={name} className="grid gap-1 text-sm font-semibold">
        {label}
        {type === 'area'
          ? <textarea name={name} required minLength={5} maxLength={3000} rows={5} className="inp" />
          : type === 'role'
            ? <select name={mode === 'contact' ? 'subject' : 'role'} defaultValue={mode === 'contact' ? 'General Inquiry' : 'contractor'} onChange={event => { if (mode === 'signup') setRole(event.target.value); }} className="inp">
                {mode === 'contact' ? <>
                  <option value="General Inquiry">General inquiry</option>
                  <option value="Contractor Onboarding">Contractor</option>
                  <option value="Workforce & Hiring">Laborer / worker</option>
                </> : <>
                  <option value="contractor">Contractor</option>
                  <option value="labor">Laborer</option>
                </>}
              </select>
            : type === 'contractorType'
              ? <select name="contractorType" value={contractorType} onChange={event => setContractorType(event.target.value)} className="inp">
                  <option value="local">Local contractor</option>
                  <option value="company">Company contractor</option>
                </select>
            : <input name={name} required type={type} minLength={type === 'password' ? 12 : undefined} maxLength={type === 'password' ? 128 : 254} autoComplete={name === 'email' ? 'email' : name === 'password' ? (mode === 'login' ? 'current-password' : 'new-password') : name === 'name' ? 'name' : undefined} className="inp" />}
      </label>;
    })}
    <button className="btn justify-center" disabled={busy}>
      {busy ? 'Please wait…' : btn}
    </button>
    {status && <p role={mode === 'contact' ? 'status' : 'alert'} className="rounded-xl bg-amber p-3 font-semibold text-ink">{status}</p>}
  </form>;
}
