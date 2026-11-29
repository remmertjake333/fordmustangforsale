'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import { safeInternalPath } from '@/lib/navigation';

const OTP_TYPES = ['signup', 'invite', 'magiclink', 'recovery', 'email_change', 'email'] as const;

export default function AuthCallback() {
  const [message, setMessage] = useState('Confirming your email…');

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    const url = new URL(window.location.href);
    const next = safeInternalPath(url.searchParams.get('next'), '/dashboard?confirmed=1');
    const code = url.searchParams.get('code');
    const tokenHash = url.searchParams.get('token_hash');
    const type = url.searchParams.get('type');
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const accessToken = hash.get('access_token');
    const refreshToken = hash.get('refresh_token');

    async function finish(error: { message: string } | null, hadCredential: boolean) {
      if (!error) {
        window.location.replace(next);
        return;
      }
      setMessage(hadCredential ? 'Email confirmed. Taking you to log in…' : 'This confirmation link is invalid or expired.');
      window.location.replace(hadCredential ? '/login?confirmed=1' : '/login?error=confirm');
    }

    async function run() {
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        await finish(error, true);
        return;
      }
      if (accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
        await finish(error, true);
        return;
      }
      if (tokenHash && type && (OTP_TYPES as readonly string[]).includes(type)) {
        const { error } = await supabase.auth.verifyOtp({ type: type as EmailOtpType, token_hash: tokenHash });
        await finish(error, true);
        return;
      }
      setMessage('This confirmation link is invalid or expired.');
      window.location.replace('/login?error=confirm');
    }

    void run();
  }, []);

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <Link href="/" className="brand-logo" aria-label="FordMustangForSale.com"><img src="/images/wordmark.svg" alt="" width={420} height={78} /></Link>
        <h1>{message}</h1>
        <p className="muted">You will be returned to FordMustangForSale.com.</p>
      </div>
    </main>
  );
}
