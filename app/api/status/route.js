import { getSession, setSession } from '@/lib/session';
import { getStatus } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const s = await getSession();
  if (!s.submission) return Response.json({ status: 'none' });
  const status = getStatus(s.submission);
  if (status === 'approved' && s.stage < 4) await setSession({ ...s, stage: 4 });
  return Response.json({ status });
}
