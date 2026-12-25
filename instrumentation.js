export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.NEXT_PHASE !== 'phase-production-build') {
    // Нажатие кнопки в Telegram получает только один процесс. Локальный dev не должен отбирать решения у сайта.
    if (process.env.NODE_ENV !== 'production' && process.env.TELEGRAM_POLLING !== '1') {
      console.warn('[telegram] dev: кнопки Accept/Decline не слушаю, включить: TELEGRAM_POLLING=1');
      return;
    }
    const { startPolling } = await import('./lib/telegram.js');
    startPolling();
  }
}
