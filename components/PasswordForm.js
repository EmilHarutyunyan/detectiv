'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { text } from '@/content';
import { leave } from '@/lib/leave';

const t = text.start;

export default function PasswordForm() {
  const router = useRouter();
  const form = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const value = new FormData(e.currentTarget).get('password');
    setBusy(true);
    setError('');
    const res = await fetch('/api/password', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ value }),
    }).then((r) => r.json()).catch(() => ({ ok: false, message: t.offline }));
    if (res.ok) return leave(() => router.push('/film'));
    setBusy(false);
    setError(res.message || t.wrong);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(form.current, { x: -9 }, { x: 0, duration: 0.6, ease: 'elastic.out(1.4, 0.25)', clearProps: 'transform' });
    }
  }

  return (
    <form ref={form} onSubmit={submit} className="password">
      <label htmlFor="password">{t.label}</label>
      <div className="field">
        <input id="password" name="password" autoComplete="off" autoCapitalize="none" spellCheck={false} required maxLength={60}
          aria-describedby="password-error" aria-invalid={Boolean(error)} />
        <button className="button" disabled={busy}>{busy ? t.checking : t.submit}</button>
      </div>
      <p id="password-error" className="error" role="alert">{error}</p>
    </form>
  );
}
