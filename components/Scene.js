'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const STAGES = { '/': 0, '/film': 1, '/verse': 2, '/key': 3 };

export default function Scene() {
  const canvas = useRef(null);
  const api = useRef(null);
  const stage = STAGES[usePathname()] ?? 0;
  const latest = useRef(stage);

  useEffect(() => {
    let dead = false;
    import('./scene/createScene')
      .then(({ createScene }) => (dead ? null : createScene(canvas.current, latest.current)))
      .then((s) => {
        if (!s) return;
        if (dead) return s.dispose();
        api.current = s;
        s.goTo(latest.current);
        canvas.current.dataset.ready = '1';
      })
      .catch((e) => console.warn('3D недоступно:', e.message));
    return () => { dead = true; api.current?.dispose(); api.current = null; };
  }, []);

  useEffect(() => { latest.current = stage; api.current?.goTo(stage); }, [stage]);

  return <canvas ref={canvas} className="scene" aria-hidden="true" />;
}
