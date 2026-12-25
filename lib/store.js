import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

// Решения лежат в памяти процесса и дублируются в файл, чтобы пережить перезапуск.
const dir = process.env.DATA_DIR || './data';
const file = path.join(/* turbopackIgnore: true */ dir, 'decisions.json');

function load() {
  try { return new Map(Object.entries(JSON.parse(readFileSync(file, 'utf8')))); } catch { return new Map(); }
}
const db = (globalThis.__decisions ??= load());

export const getStatus = (id) => db.get(id) || 'pending';

export function setStatus(id, status) {
  db.set(id, status);
  try {
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${file}.tmp`, JSON.stringify(Object.fromEntries(db)));
    renameSync(`${file}.tmp`, file);
  } catch (e) {
    console.error('[store] решение не записано на диск:', e.message);
  }
}
