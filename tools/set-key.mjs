// GenRank API 키를 이 PC에 저장하고 한 번 불러 본다. 키는 화면에 나오지 않는다.
// 쓰는 법: node tools/set-key.mjs   (이미 넣은 키로 다시 시험만: node tools/set-key.mjs --test)
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { API, QUESTIONS, parseResult } from '../src/genrank.js';
import { KEY_FILE, readKey } from './key.mjs';

function askHidden(text) {
  return new Promise((done) => {
    const { stdin, stdout } = process; let v = '';
    stdout.write(text); stdin.setRawMode(true); stdin.resume(); stdin.setEncoding('utf8');
    const end = (r) => { stdin.setRawMode(false); stdin.pause(); stdin.off('data', on); stdout.write('\n'); done(r); };
    const on = (s) => {
      for (const c of s.replace(/\x1b\[20[01]~/g, '')) {
        if (c === '\r' || c === '\n') return end(v);
        if (c === '\x03') return end('');
        if (c === '\b' || c === '\x7f') { if (v) { v = v.slice(0, -1); stdout.write('\b \b'); } } else if (c > ' ' && c <= '~') { v += c; stdout.write('*'); }
      }
    };
    stdin.on('data', on);
  });
}

if (!process.argv.includes('--test')) {
  if (!process.stdin.isTTY) { console.log('터미널 창에서 직접 실행해 주세요.'); process.exit(1); }
  const key = await askHidden('GenRank API 키를 붙여 넣고 Enter를 누르세요(글자는 *로 보입니다): ');
  if (key.length < 8) { console.log('키가 비었거나 너무 짧아서 저장하지 않았습니다. 다시 실행해 주세요.'); process.exit(1); }
  writeFileSync(KEY_FILE, key, { mode: 0o600 });
  console.log('저장했습니다. GenRank에 한 번 물어봅니다...');
}
const key = readKey();
if (!key) { console.log('저장된 키가 없습니다.'); process.exit(1); }
try {
  const res = await fetch(`${API}?slugs=${Object.keys(QUESTIONS).join(',')}&language=ko`, { headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' }, signal: AbortSignal.timeout(20_000) });
  const text = await res.text();
  if (!res.ok) console.log(`GenRank가 받아 주지 않았습니다(번호 ${res.status}). ${res.status === 401 ? '키를 다시 확인해 주세요.' : '클로드에게 이 번호를 알려 주세요.'}`);
  else {
    // 모양을 확인하려고 답만 남긴다. data 폴더는 공개 저장소에 올라가지 않는다. 키는 답에 들어 있지 않다.
    const dir = join(import.meta.dirname, '..', 'data'); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'genrank-last.json'), text);
    for (const r of JSON.parse(text).results ?? []) {
      try { const { slug, data } = parseResult(r); console.log(`읽음: ${QUESTIONS[slug]} (${data.week} 주, 이름 ${data.items.length}개)`); } catch (e) { console.log(`모양이 예상과 다름: ${r?.question?.slug} ${e.message}`); }
    }
    console.log('끝났습니다. 클로드에게 "넣었어"라고 말해 주세요.');
  }
} catch (e) { console.log('연결하지 못했습니다:', e.name); }
