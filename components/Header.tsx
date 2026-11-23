'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

import { createSupabaseBrowserClient } from '@/lib/supabase-browser';

export default function Header(){
  const [signedIn,setSignedIn]=useState(false);
  const supabase=createSupabaseBrowserClient();

  useEffect(()=>{
    supabase.auth.getUser().then(({data})=>setSignedIn(!!data.user));
    const {data}=supabase.auth.onAuthStateChange((_e,s)=>setSignedIn(!!s));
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
        <a href="/sell">SELL YOUR EXCURSION</a>
        <a href="/services">SERVICES</a>
        <a href="/about">ABOUT</a>
        <a href="/contact">CONTACT</a>
      </nav>
      <div className="header-actions">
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
