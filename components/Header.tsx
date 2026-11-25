'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

import { createSupabaseBrowserClient } from '@/lib/supabase-browser';

export default function Header(){
  const [signedIn,setSignedIn]=useState(false);
  const [requestCount,setRequestCount]=useState<number | null>(null);
  const supabase=createSupabaseBrowserClient();

  useEffect(()=>{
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
    supabase.auth.getUser().then(({data})=>sync(data.user));
    const {data}=supabase.auth.onAuthStateChange((_e,session)=>sync(session?.user ?? null));
    return()=>data.subscription.unsubscribe();
  },[]);

  async function signOut(){
    await supabase.auth.signOut();
    window.location.href='/';
  }

  return <header className="header">
    <div className="container header-inner">
      <a className="brand-logo" href="/" aria-label="Ford Excursion For Sale">
        <Image src="/images/logo.webp" alt="Ford Excursion For Sale" width={480} height={337} sizes="(max-width: 600px) 100px, 180px" priority />
      </a>
      <nav className="nav">
        <a href="/">HOME</a>
        <a href="/browse">FIND EXCURSIONS</a>
        <a href="/sold">SOLD</a>
        <a href="/sell">SELL YOUR EXCURSION</a>
        <a href="/services">SERVICES</a>
        <a href="/about">ABOUT</a>
        <a href="/contact">CONTACT</a>
      </nav>
      <div className="header-actions">
        {requestCount !== null && <a className="request-badge" href="/admin#requests">REQUESTS{requestCount > 0 && <span>{requestCount}</span>}</a>}
        {signedIn
          ? <>
              <a className="btn" href="/dashboard">MY ACCOUNT</a>
              <button className="btn" onClick={signOut}>LOG OUT</button>
            </>
          : <>
              <a href="/login">LOG IN</a>
              <a className="btn primary" href="/signup">SIGN UP</a>
            </>
        }
      </div>
    </div>
  </header>
}
