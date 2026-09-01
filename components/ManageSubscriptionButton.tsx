'use client';
import {useState} from 'react';
export default function ManageSubscriptionButton(){const[busy,setBusy]=useState(false);const[error,setError]=useState('');async function go(){setBusy(true);setError('');const r=await fetch('/api/stripe/portal',{method:'POST'});const d=await r.json();if(!r.ok){setError(d.error||'Unable to open billing.');setBusy(false);return}location.href=d.url}return <div><button className="btn secondary" onClick={go} disabled={busy}>{busy?'OPENING…':'MANAGE BILLING'}</button>{error&&<div className="error" style={{marginTop:8}}>{error}</div>}</div>}
