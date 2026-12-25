'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { leave } from '@/lib/leave';

export default function NextButton({ children }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    const res = await fetch('/api/advance', { method: 'POST' }).catch(() => null);
    if (res?.ok) leave(() => router.push('/verse'));
    else setBusy(false);
  }
  return <button className="button" onClick={go} disabled={busy}>{children}</button>;
}
