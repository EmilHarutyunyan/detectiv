'use client';
import { useState } from 'react';
import { text } from '@/content';
import { emit } from '@/lib/bus';

const { lines } = text.verse;

// Пасхалка: нажатие на любую первую букву подсвечивает акростих.
export default function Poem() {
  const [lit, setLit] = useState(false);
  function reveal() {
    setLit(true);
    emit('secret', { id: 'verse', extra: lines.map((l) => l[0]).join('') });
  }
  return (
    <p className={lit ? 'poem lit' : 'poem'}>
      {lines.map((l) => (
        <span className="verse" key={l}><span className="initial" onClick={reveal}>{l[0]}</span>{l.slice(1)}</span>
      ))}
    </p>
  );
}
