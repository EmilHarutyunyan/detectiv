'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { text } from '@/content';
import { emit } from '@/lib/bus';
import { leave } from '@/lib/leave';

const t = text.verse;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Фото с телефона уменьшаем до 2560px. Если браузер не умеет открыть формат (HEIC), шлём оригинал.
async function shrink(file) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 2560 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9));
    return { file: new File([blob], 'image.jpg', { type: 'image/jpeg' }), preview: URL.createObjectURL(blob) };
  } catch {
    return { file, preview: '' };
  }
}

export default function Upload({ solved }) {
  const router = useRouter();
  const input = useRef(null);
  const stamp = useRef(null);
  const [state, setState] = useState('idle'); // idle | ready | sending | waiting | declined | approved
  const [picked, setPicked] = useState(null);
  const [error, setError] = useState('');
  const [over, setOver] = useState(false);

  const check = useCallback(async () => {
    const r = await fetch('/api/status', { cache: 'no-store' }).then((x) => x.json()).catch(() => null);
    if (!r) return;
    if (r.status === 'approved') setState('approved');
    else if (r.status === 'declined') setState('declined');
    else if (r.status === 'pending') setState('waiting');
  }, []);

  // После перезагрузки страницы возвращаемся к ожиданию
  useEffect(() => { check(); }, [check]);

  useEffect(() => {
    if (state !== 'waiting') return;
    const timer = setInterval(check, 2500);
    return () => clearInterval(timer);
  }, [state, check]);

  useEffect(() => {
    if (state !== 'approved' && state !== 'declined') return;
    if (stamp.current && !calm()) {
      gsap.fromTo(stamp.current, { scale: 3, opacity: 0, rotation: 6 }, { scale: 1, opacity: 1, rotation: -7, duration: 0.35, ease: 'power4.in' });
    }
    // Если загадка уже решена и сюда вернулись кнопкой «назад», не перебрасываем вперёд
    if (state === 'approved' && !solved) {
      const timer = setTimeout(() => leave(() => router.push('/key')), 1900);
      return () => clearTimeout(timer);
    }
  }, [state, router, solved]);

  async function pick(file) {
    if (!file) return;
    if (!file.type.startsWith('image/') && !/\.(heic|heif)$/i.test(file.name)) return setError(t.notImage);
    if (file.size > 40 * 1024 * 1024) return setError(t.tooBig);
    setError('');
    const next = await shrink(file);
    if (next.file.size > 20 * 1024 * 1024) return setError(t.tooBig);
    if (picked?.preview) URL.revokeObjectURL(picked.preview);
    setPicked(next);
    setState('ready');
    emit('image', next.preview);
  }

  async function send() {
    setState('sending');
    setError('');
    const body = new FormData();
    body.set('image', picked.file);
    const r = await fetch('/api/upload', { method: 'POST', body }).then((x) => x.json()).catch(() => ({ error: 'failed' }));
    if (r.ok) return setState('waiting');
    setState('ready');
    setError(t[r.error] || t.failed);
  }

  const locked = ['sending', 'waiting', 'approved'].includes(state);
  const verdict = state === 'approved' ? t.stampOk : state === 'declined' ? t.stampNo : '';

  return (
    <div className="upload">
      <button type="button" className={`drop${over ? ' over' : ''}${picked?.preview ? ' has' : ''}`} disabled={locked}
        onClick={() => input.current.click()}
        onDragOver={(e) => { e.preventDefault(); if (!locked) setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); if (!locked) pick(e.dataTransfer.files[0]); }}>
        {picked?.preview && <img src={picked.preview} alt="" />}
        {!locked && <span>{picked ? t.change : t.drop}</span>}
        {picked && !picked.preview && <span className="filename">{picked.file.name}</span>}
        {verdict && <strong ref={stamp} className={`stamp ${state}`}>{verdict}</strong>}
      </button>
      <input ref={input} type="file" accept="image/*,.heic,.heif" hidden
        onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />
      {(state === 'ready' || state === 'sending') && (
        <button className="button" onClick={send} disabled={state === 'sending'}>{state === 'sending' ? t.sending : t.send}</button>
      )}
      <p className={state === 'declined' || error ? 'error' : 'note'} role="status">
        {error || (state === 'waiting' && t.waiting) || (state === 'declined' && t.declined) || ''}
      </p>
    </div>
  );
}
