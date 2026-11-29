'use client';

import { useState } from 'react';

export function ReportStatusButton({ id, status }: { id: string; status: string }) {
  const [busy, setBusy] = useState(false);
  const [current, setCurrent] = useState(status);

  async function update(next: 'reviewed' | 'dismissed' | 'open') {
    setBusy(true);
    const res = await fetch('/api/admin/reports', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reportId: id, status: next }),
    });
    if (res.ok) setCurrent(next);
    setBusy(false);
  }

  return (
    <div className="admin-controls">
      <span className="status">{current.toUpperCase()}</span>
      {current !== 'reviewed' && <button className="btn secondary" type="button" disabled={busy} onClick={() => update('reviewed')}>REVIEWED</button>}
      {current !== 'dismissed' && <button className="btn secondary" type="button" disabled={busy} onClick={() => update('dismissed')}>DISMISS</button>}
      {current !== 'open' && <button className="btn secondary" type="button" disabled={busy} onClick={() => update('open')}>REOPEN</button>}
    </div>
  );
}

export function SellerFlagButtons({
  id,
  verified,
  phoneVerified,
}: {
  id: string;
  verified: boolean;
  phoneVerified: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [flags, setFlags] = useState({ verified, phoneVerified });

  async function update(patch: { verified?: boolean; phone_verified?: boolean }) {
    setBusy(true);
    const res = await fetch('/api/admin/sellers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sellerId: id, ...patch }),
    });
    if (res.ok) {
      setFlags((current) => ({
        verified: patch.verified ?? current.verified,
        phoneVerified: patch.phone_verified ?? current.phoneVerified,
      }));
    }
    setBusy(false);
  }

  return (
    <div className="admin-controls">
      <button className="btn secondary" type="button" disabled={busy} onClick={() => update({ verified: !flags.verified })}>
        {flags.verified ? 'VERIFIED' : 'MARK VERIFIED'}
      </button>
      <button className="btn secondary" type="button" disabled={busy} onClick={() => update({ phone_verified: !flags.phoneVerified })}>
        {flags.phoneVerified ? 'PHONE VERIFIED' : 'MARK PHONE'}
      </button>
    </div>
  );
}
