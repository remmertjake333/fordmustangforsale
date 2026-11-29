'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import { safeInternalPath } from '@/lib/navigation';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('confirmed') === '1') {
      setNotice('Your email is confirmed. Log in to continue.');
    } else if (params.get('error') === 'confirm') {
      setError('That confirmation link is invalid or expired. If you already confirmed your email, log in below.');
    }
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const supabase = createSupabaseBrowserClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      setError(signInError.message);
      setBusy(false);
      return;
    }
    const next = safeInternalPath(new URLSearchParams(window.location.search).get('next'), '/dashboard');
    window.location.href = next;
  }

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <Link href="/" className="brand-logo" aria-label="FordMustangForSale.com"><img src="/images/wordmark.svg" alt="" width={420} height={78} /></Link>
        <h1>WELCOME <span className="lime">BACK</span></h1>
        <p>Log in to manage your Mustang listings.</p>
        <form onSubmit={submit} className="stack">
          <label>Email<input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label>Password<input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
          {notice && <div className="success">{notice}</div>}
          {error && <div className="error">{error}</div>}
          <button className="btn primary" disabled={busy}>{busy ? 'LOGGING IN…' : 'LOG IN'}</button>
        </form>
        <p className="muted">Don&apos;t have an account? <a href="/signup">Create one</a></p>
      </div>
    </main>
  );
}
