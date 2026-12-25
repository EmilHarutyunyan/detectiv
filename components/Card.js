'use client';
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

export default function Card({ children, wide }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(ref.current, { y: window.innerHeight, rotation: 6, duration: 1.1, delay: 0.5, ease: 'power3.out', clearProps: 'transform' });
    });
    return () => mm.revert();
  }, []);
  return <article ref={ref} className={wide ? 'card wide' : 'card'}>{children}</article>;
}
