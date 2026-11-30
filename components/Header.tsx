'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import { SITE_NAME } from '@/lib/site';

export default function Header() {
  const [signedIn, setSignedIn] = useState(false);
  const [requestCount, setRequestCount] = useState<number | null>(null);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;
    const supabase = createSupabaseBrowserClient();
    async function sync(user: { app_metadata?: Record<string, unknown> } | null) {
      setSignedIn(!!user);
      if (user?.app_metadata?.role !== 'admin') {
        setRequestCount(null);
        return;
      }
      const res = await fetch('/api/admin/service-requests');
      if (!res.ok) return;
      const data = await res.json().catch(() => ({}));
      setRequestCount(typeof data.newCount === 'number' ? data.newCount : 0);
    }
    supabase.auth.getUser().then(({ data }) => sync(data.user));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => sync(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  async function signOut() {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    window.location.href = '/';
  }

  return (
    <header className="header">
      <div className="container header-inner">
        <Link className="brand-logo" href="/" aria-label={SITE_NAME}>
          <img src="/images/wordmark.svg" alt={SITE_NAME} width={420} height={78} />
        </Link>
        <nav className="nav">
          <Link href="/">HOME</Link>
          <Link href="/browse">FIND MUSTANGS</Link>
          <Link href="/sold">SOLD</Link>
          <Link href="/sell">SELL</Link>
          <Link href="/blog">BLOG</Link>
          <Link href="/guide">BUYER&apos;S GUIDE</Link>
          <Link href="/services">SERVICES</Link>
          <Link href="/about">ABOUT</Link>
          <Link href="/contact">CONTACT</Link>
        </nav>
        <div className="header-actions">
          {requestCount !== null && <Link className="request-badge" href="/admin#requests">REQUESTS{requestCount > 0 && <span>{requestCount}</span>}</Link>}
          {signedIn ? (
            <>
              <Link className="btn" href="/dashboard">MY ACCOUNT</Link>
              <button className="btn" onClick={signOut}>LOG OUT</button>
            </>
          ) : (
            <>
              <Link href="/login">LOG IN</Link>
              <Link className="btn primary" href="/signup">SIGN UP</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
