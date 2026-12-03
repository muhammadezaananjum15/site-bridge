'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { z } from 'zod';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address.').max(254),
  password: z.string().min(12, 'Use at least 12 characters.').max(128),
  name: z.string().trim().min(2, 'Enter your name.').max(80).optional(),
  role: z.enum(['contractor', 'labor']).optional(),
  contractorType: z.enum(['local', 'company']).optional(),
  companyName: z.string().trim().max(120).optional(),
  phone: z.string().max(30).optional(),
  city: z.string().max(100).optional(),
  trade: z.string().max(100).optional(),
});

export function AuthForm({ mode, notice }: { mode: 'login' | 'signup'; notice?: string }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [role, setRole] = useState('contractor');
  const [contractorType, setContractorType] = useState('local');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    const fd = new FormData(e.currentTarget);
    const values = {
      email: String(fd.get('email') ?? ''),
      password: String(fd.get('password') ?? ''),
      ...(mode === 'signup'
        ? {
            name: String(fd.get('name') ?? ''),
            role: String(fd.get('role') ?? 'contractor'),
            contractorType: String(fd.get('contractorType') ?? 'local'),
            companyName: String(fd.get('companyName') ?? ''),
            phone: String(fd.get('phone') ?? ''),
            city: String(fd.get('city') ?? ''),
            trade: String(fd.get('trade') ?? ''),
          }
        : {}),
    };

    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check your details and try again.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'We couldn’t complete that request. Please try again.');
      }
      router.push(data.redirect ?? '/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'A network error occurred. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <div>
        <span className="eyebrow">{mode === 'login' ? 'YOUR ACCOUNT' : 'GET STARTED'}</span>
        <h2>{mode === 'login' ? 'Sign in' : 'Create your account'}</h2>
        <p>{mode === 'login' ? 'Enter your details to continue.' : 'Set up secure access to your SiteBridge workspace.'}</p>
      </div>

      {notice && (
        <p role="status" className="form-error">
          {notice}
        </p>
      )}

      {mode === 'signup' && (
        <>
          <label>
            Full name
            <input name="name" autoComplete="name" required maxLength={80} placeholder="Tariq Mahmood" />
          </label>
          <label>
            Workspace role
            <select name="role" value={role} onChange={event => setRole(event.target.value)}>
              <option value="contractor">Contractor</option>
              <option value="labor">Labourer</option>
            </select>
          </label>
          {role === 'contractor' ? (
            <>
              <label>
                Contractor account type
                <select
                  name="contractorType"
                  value={contractorType}
                  onChange={event => setContractorType(event.target.value)}
                >
                  <option value="local">Local contractor</option>
                  <option value="company">Company contractor</option>
                </select>
              </label>
              {contractorType === 'company' && (
                <label>
                  Company name
                  <input name="companyName" required maxLength={120} placeholder="Registered company name" />
                </label>
              )}
            </>
          ) : (
            <label>
              Primary trade
              <input name="trade" maxLength={100} placeholder="Mason, electrician, carpenter…" />
            </label>
          )}
          <div className="auth-two-fields">
            <label>
              City
              <input name="city" maxLength={100} placeholder="Lahore" />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" maxLength={30} placeholder="+92 300 1234567" />
            </label>
          </div>
        </>
      )}

      <label>
        Email address
        <input type="email" name="email" autoComplete="email" required maxLength={254} placeholder="name@company.com" />
      </label>

      <label>
        Password
        <span className="password-input">
          <input
            type={show ? 'text' : 'password'}
            name="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
            minLength={12}
            maxLength={128}
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
          </button>
        </span>
        <small>At least 12 characters.</small>
      </label>

      {error && (
        <div role="alert" className="form-error">
          {error}
        </div>
      )}

      <button className="submit-button" type="submit" disabled={busy}>
        {busy ? 'PLEASE WAIT…' : mode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'} <span>↗</span>
      </button>

      <p className="auth-switch">
        {mode === 'login' ? (
          <>
            New here? <Link href="/signup">Create an account</Link>
          </>
        ) : (
          <>
            Already registered? <Link href="/login">Sign in</Link>
          </>
        )}
      </p>
      <small className="auth-privacy">
        By continuing, you agree to use this workspace in line with your organization’s policies.
      </small>
    </form>
  );
}
