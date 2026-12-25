'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { text } from '@/content';
import { on } from '@/lib/bus';

const t = text.secrets;
const IDS = ['lamp', 'film', 'verse', 'key'];

export default function Secrets() {
  const [found, setFound] = useState([]);
  const [msg, setMsg] = useState('');
  const slip = useRef(null);
  const path = usePathname();
  useEffect(() => setMsg(''), [path]);

  useEffect(() => {
    let list = [];
    try { list = JSON.parse(localStorage.getItem('secrets') || '[]'); } catch {}
    setFound(list);
    let timer;
    const off = on('secret', ({ id, extra = '' }) => {
      const fresh = !list.includes(id);
      if (fresh) list = [...list, id];
      try { localStorage.setItem('secrets', JSON.stringify(list)); } catch {}
      setFound(list);
      setMsg(t[id] + extra + (fresh && list.length === IDS.length ? ` ${t.all}` : ''));
      clearTimeout(timer);
      timer = setTimeout(() => setMsg(''), 7000);
    });
    return () => { off(); clearTimeout(timer); };
  }, []);

  useEffect(() => {
    if (msg && slip.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.from(slip.current, { yPercent: -160, rotation: -4, duration: 0.6, ease: 'back.out(1.4)' });
    }
  }, [msg]);

  return (
    <>
      <div aria-live="polite">{msg && <p ref={slip} className="slip">{msg}</p>}</div>
      <p className="counter">{t.counter}՝ {found.length} / {IDS.length}</p>
    </>
  );
}
