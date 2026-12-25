import { getStatus, setStatus } from './store.js';

const base = () => `${process.env.TELEGRAM_API_BASE || 'https://api.telegram.org'}/bot${process.env.TELEGRAM_BOT_TOKEN}`;
export const isConfigured = () => Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);

async function call(method, body, timeout = 30000) {
  const form = body instanceof FormData;
  const res = await fetch(`${base()}/${method}`, {
    method: 'POST',
    headers: form ? undefined : { 'content-type': 'application/json' },
    body: form ? body : JSON.stringify(body || {}),
    signal: AbortSignal.timeout(timeout),
    cache: 'no-store',
  });
  const json = await res.json();
  if (!json.ok) throw new Error(`${method}: ${json.description}`);
  return json.result;
}

export async function sendForReview(id, file) {
  const build = (field) => {
    const f = new FormData();
    f.set('chat_id', process.env.TELEGRAM_CHAT_ID);
    f.set('caption', 'Она прислала фото. Это тот предмет?');
    f.set(field, file, file.name || 'image.jpg');
    f.set('reply_markup', JSON.stringify({
      inline_keyboard: [[
        { text: 'Accept', callback_data: `ok:${id}` },
        { text: 'Decline', callback_data: `no:${id}` },
      ]],
    }));
    return f;
  };
  try {
    await call('sendPhoto', build('photo'), 60000);
  } catch (e) {
    // HEIC и очень большие картинки Telegram не принимает как фото, шлём файлом
    console.warn('[telegram]', e.message, '-> отправляю документом');
    await call('sendDocument', build('document'), 60000);
  }
}

async function handle(update) {
  const msg = update.message;
  if (msg?.text?.startsWith('/start')) {
    await call('sendMessage', { chat_id: msg.chat.id, text: `TELEGRAM_CHAT_ID=${msg.chat.id}` });
    return;
  }
  const q = update.callback_query;
  if (!q) return;
  // Решение принимает только ваш чат
  if (String(q.message?.chat?.id) !== String(process.env.TELEGRAM_CHAT_ID)) return;
  const [verdict, id] = (q.data || '').split(':');
  if (!id || !['ok', 'no'].includes(verdict)) return;
  if (getStatus(id) === 'pending') setStatus(id, verdict === 'ok' ? 'approved' : 'declined');
  const label = getStatus(id) === 'approved' ? 'Принято' : 'Отклонено';
  await call('answerCallbackQuery', { callback_query_id: q.id, text: label }).catch(() => {});
  // Без reply_markup кнопки исчезают
  await call('editMessageCaption', {
    chat_id: q.message.chat.id, message_id: q.message.message_id, caption: label,
  }).catch((e) => console.warn('[telegram]', e.message));
}

// Long polling: не нужен ни webhook, ни публичный адрес, работает и на localhost.
export async function startPolling() {
  if (globalThis.__polling) return;
  globalThis.__polling = true;
  if (!process.env.TELEGRAM_BOT_TOKEN) {
    console.warn('[telegram] TELEGRAM_BOT_TOKEN не задан, отправка картин выключена');
    return;
  }
  let offset = 0;
  let ready = false;
  for (;;) {
    try {
      if (!ready) { await call('deleteWebhook'); ready = true; }
      const updates = await call('getUpdates', {
        offset, timeout: 25, allowed_updates: ['message', 'callback_query'],
      }, 40000);
      for (const u of updates) {
        offset = u.update_id + 1;
        await handle(u).catch((e) => console.error('[telegram]', e.message));
      }
    } catch (e) {
      console.error('[telegram]', e.message);
      await new Promise((r) => setTimeout(r, 4000));
    }
  }
}
