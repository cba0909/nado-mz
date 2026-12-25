// Cloudflare 없이 이 PC에서 같은 코드를 돌리는 흉내. 저장소는 Node에 든 SQLite를 쓴다.
import { DatabaseSync } from 'node:sqlite';
import worker, { Book } from '../src/index.js';

export function makeEnv({ file = ':memory:', key, fetcher, limit } = {}) {
  const db = new DatabaseSync(file); const waits = [];
  const sql = { exec(q, ...b) { const s = db.prepare(q); const rows = /^\s*select/i.test(q) ? s.all(...b) : (s.run(...b), []); return { toArray: () => rows }; } };
  const env = { GENRANK_API_KEY: key, FETCHER: fetcher, ...(limit && { LIMIT: limit }) };
  const book = new Book({ storage: { sql }, waitUntil: (p) => waits.push(p) }, env);
  env.BOOK = { idFromName: (n) => n, get: () => ({ fetch: (u, init) => book.fetch(new Request(u, init)) }) };
  return { env, book, db, settle: () => Promise.all(waits) };
}
export { worker };
