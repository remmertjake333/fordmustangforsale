'use client';
import { FormEvent, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';

export default function Login() {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  async function submit(e:FormEvent){e.preventDefault();setBusy(true);setError('');const supabase=createSupabaseBrowserClient();const {error}=await supabase.auth.signInWithPassword({email,password});if(error)setError(error.message);else window.location.href='/dashboard';setBusy(false);}
  return <main className="auth-shell"><div className="auth-card"><a href="/" className="brand-mini">FORD <span>EXCURSION</span> FOR SALE.COM</a><h1>WELCOME <span className="lime">BACK</span></h1><p>Log in to manage your Excursion listings.</p><form onSubmit={submit} className="stack"><label>Email<input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label><label>Password<input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>{error&&<div className="error">{error}</div>}<button className="btn primary" disabled={busy}>{busy?'LOGGING IN…':'LOG IN'}</button></form><p className="muted">Don't have an account? <a href="/signup">Create one</a></p></div></main>;
}
