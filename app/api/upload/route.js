import { randomUUID } from 'node:crypto';
import { getSession, setSession } from '@/lib/session';
import { isConfigured, sendForReview } from '@/lib/telegram';

const MAX = 20 * 1024 * 1024;
const fail = (error, status) => Response.json({ ok: false, error }, { status });

export async function POST(req) {
  const s = await getSession();
  if (s.stage < 3) return fail('failed', 403);
  if (!isConfigured()) {
    console.error('[upload] задайте TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID');
    return fail('failed', 503);
  }
  if (Number(req.headers.get('content-length')) > MAX + 100000) return fail('tooBig', 413);
  const file = (await req.formData().catch(() => null))?.get('image');
  if (!file || typeof file === 'string' || !file.size) return fail('notImage', 400);
  if (file.size > MAX) return fail('tooBig', 413);
  if (!file.type.startsWith('image/') && !/\.(heic|heif)$/i.test(file.name)) return fail('notImage', 415);

  const id = randomUUID();
  try {
    await sendForReview(id, file);
  } catch (e) {
    console.error('[upload]', e.message);
    return fail('failed', 502);
  }
  await setSession({ ...s, submission: id });
  return Response.json({ ok: true });
}
