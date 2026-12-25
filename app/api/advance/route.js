import { getSession, setSession } from '@/lib/session';

export async function POST() {
  const s = await getSession();
  if (s.stage < 2) return Response.json({ ok: false }, { status: 403 });
  await setSession({ ...s, stage: Math.max(s.stage, 3) });
  return Response.json({ ok: true });
}
