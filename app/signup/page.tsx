'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import { authCallbackUrl } from '@/lib/navigation';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const supabase = createSupabaseBrowserClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: name },
        emailRedirectTo: authCallbackUrl(window.location.origin),
      },
    });
    if (signUpError) {
      setError(signUpError.message);
      setBusy(false);
      return;
    }
    if (data.session) {
      window.location.href = '/sell';
      return;
    }
    setPassword('');
    setSentTo(email);
    setBusy(false);
  }

  if (sentTo) {
    return (
      <main className="auth-shell">
        <div className="auth-card">
          <Link href="/" className="brand-logo" aria-label="FordMustangForSale.com"><img src="/images/wordmark.svg" alt="" width={420} height={78} /></Link>
          <h1>CHECK YOUR <span className="lime">EMAIL</span></h1>
          <div className="success">We sent a confirmation link to <strong>{sentTo}</strong>.</div>
          <p>Open that email and confirm your account. The link brings you back to this site. If you open it in this browser, you will be signed in.</p>
          <div className="stack">
            <a className="btn primary" href="/login">GO TO LOGIN</a>
            <button className="btn" type="button" onClick={() => { setSentTo(''); setError(''); }}>USE A DIFFERENT EMAIL</button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <Link href="/" className="brand-logo" aria-label="FordMustangForSale.com"><img src="/images/wordmark.svg" alt="" width={420} height={78} /></Link>
        <h1>CREATE <span className="lime">ACCOUNT</span></h1>
        <p>Confirm your email, then list a Mustang. The monthly price is shown before checkout.</p>
        <form onSubmit={submit} className="stack">
          <label>Name<input className="input" value={name} onChange={(e) => setName(e.target.value)} required /></label>
          <label>Email<input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label>Password<input className="input" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" /></label>
          {error && <div className="error">{error}</div>}
          <button className="btn primary" disabled={busy}>{busy ? 'CREATING…' : 'CREATE ACCOUNT'}</button>
        </form>
        <p className="muted">Already have an account? <a href="/login">Log in</a></p>
      </div>
    </main>
  );
}
