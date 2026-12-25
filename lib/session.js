import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const NAME = 'case';
export const ROUTES = { 1: '/', 2: '/film', 3: '/verse', 4: '/key' };

function secret() {
  const s = process.env.SESSION_SECRET || process.env.TELEGRAM_BOT_TOKEN;
  if (s) return s;
  if (process.env.NODE_ENV === 'production') throw new Error('Задайте SESSION_SECRET');
  return 'dev-only';
}
const sign = (body) => createHmac('sha256', secret()).update(body).digest('base64url');

// Cookie хранит шаг и id отправленной картины, подпись не даёт перескочить страницу.
export async function getSession() {
  const [body, mac] = ((await cookies()).get(NAME)?.value || '').split('.');
  if (body && mac) {
    const a = Buffer.from(mac);
    const b = Buffer.from(sign(body));
    if (a.length === b.length && timingSafeEqual(a, b)) {
      return JSON.parse(Buffer.from(body, 'base64url').toString());
    }
  }
  return { stage: 1 };
}

export async function setSession(data) {
  const body = Buffer.from(JSON.stringify(data)).toString('base64url');
  (await cookies()).set(NAME, `${body}.${sign(body)}`, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 60,
  });
}

export async function requireStage(n) {
  const s = await getSession();
  if (s.stage < n) redirect(ROUTES[s.stage]);
  return s;
}
