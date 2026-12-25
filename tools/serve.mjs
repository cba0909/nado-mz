// 이 PC에서 열어 보기: npm start → http://localhost:8790
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { makeEnv, worker } from './local.mjs';
import { readKey } from './key.mjs';

const root = join(import.meta.dirname, '..'); const pub = join(root, 'public');
const TYPES = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png' };

export function serve({ port = Number(process.env.PORT) || 8790, file, key = readKey() } = {}) {
  if (!file) { mkdirSync(join(root, 'data'), { recursive: true }); file = join(root, 'data', 'local.db'); }
  const { env } = makeEnv({ file, key: key || undefined });
  const server = createServer(async (q, s) => {
    try {
      const url = new URL(q.url, `http://${q.headers.host}`);
      const f = normalize(join(pub, decodeURIComponent(url.pathname)));
      if (f.startsWith(pub) && TYPES[extname(f)] && existsSync(f) && statSync(f).isFile()) { s.writeHead(200, { 'Content-Type': TYPES[extname(f)] }); s.end(readFileSync(f)); return; }
      const chunks = []; for await (const c of q) chunks.push(c);
      const res = await worker.fetch(new Request(url, { method: q.method, headers: q.headers, ...(q.method === 'POST' && { body: Buffer.concat(chunks) }) }), env);
      s.writeHead(res.status, Object.fromEntries(res.headers)); s.end(q.method === 'HEAD' ? undefined : Buffer.from(await res.arrayBuffer()));
    } catch (e) { console.error(e); s.writeHead(500).end(); }
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok(server)));
}
if (process.argv[1] === import.meta.filename) { const s = await serve(); console.log(`열렸습니다: http://localhost:${s.address().port}`); }
