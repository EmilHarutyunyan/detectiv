'use client';
import { useRouter } from 'next/navigation';
import { text } from '@/content';
import { leave } from '@/lib/leave';

const PAGES = ['/', '/film', '/verse', '/key'];

// page: номер текущей страницы (1-4), stage: до какой страницы дошло расследование.
// Вперёд пускает только на уже открытые страницы, чтобы нельзя было пропустить загадку.
export default function PageNav({ page, stage }) {
  const router = useRouter();
  const go = (n) => leave(() => router.push(PAGES[n - 1]));
  return (
    <nav className="pages">
      <button type="button" className="button quiet" disabled={page === 1} onClick={() => go(page - 1)}>{text.nav.prev}</button>
      <button type="button" className="button quiet" disabled={page === PAGES.length || page >= stage} onClick={() => go(page + 1)}>{text.nav.next}</button>
    </nav>
  );
}
