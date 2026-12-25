import { checkPassword } from '@/lib/password';
import { getSession, setSession } from '@/lib/session';

export async function POST(req) {
  const { value = '' } = await req.json().catch(() => ({}));
  const result = checkPassword(value);
  if (result.ok) {
    const s = await getSession();
    await setSession({ ...s, stage: Math.max(s.stage, 2) });
  }
  return Response.json(result);
}
