// 유행마다 지난 아홉 주의 AI 답변 원문에서 낱말을 세어 src/nine.js를 만든다: node tools/nine.mjs
// GenRank 답변은 data/nine에 한 번만 받아 두고(질문과 주마다 한 번 호출), 공개하는 것은 센 수뿐이다. 답변 글은 올리지 않는다.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readKey } from './key.mjs';

const LAST = '2026-12-27'; const WEEKS = 9;
const weeks = (n) => Array.from({ length: n }, (_, i) => new Date(Date.parse(LAST) - (n - 1 - i) * 7 * 86_400_000).toISOString().slice(0, 10));
const PLAY = ['social-best-general', '보드게임', /보드게임/]; const FACE = ['baby-dolls-best-character-figure', '포켓몬', /포켓몬|피카츄/];
const SNACK = ['food-snacks-best-general-2', '감자칩', /감자칩|포카칩/]; const SONG = ['music-best-general-2', '임영웅', /임영웅/];
// 질문, AI가 많이 말한 것의 이름, 그것을 세는 낱말, 유행을 세는 낱말, 화면에 적을 낱말. 빈칸을 없앤 글에서 찾는다.
const COUNT = {
  'ear-hat': ['warm-winter-hats-ear-coverage', '귀덮개 모자', /군밤|트루퍼|트래퍼/, /이어햇/, '이어햇', 1], // 이 질문은 GenRank가 12월 27일 주에 처음 쟀다
  'short-fur': ['brands-make-outerwear-jackets-ko', '아크테릭스', /아크테릭스|arc.?teryx/i, /(?<![퍼푸])퍼(재킷|자켓)|털재킷|털자켓/, '퍼 재킷, 털 재킷'], // 퍼퍼, 푸퍼 재킷은 패딩이라 뺀다
  'detachable-padding': ['fashion-outerwear-best-padding', '노스페이스', /노스페이스|northface/i, /이이\(|\(EE\)|디태처블|누마레|소매(가)?(분리|떼)/, '이이(EE), 디태처블, 소매 분리'],
  chiikawa: [...FACE, /치이카와|먼작귀/, '치이카와, 먼작귀'], 'cabbage-radish-wizards': [...FACE, /배추도사|무도사/, '배추도사, 무도사'], ganadi: [...FACE, /가나디/, '가나디'],
  'meringue-roll': [...SNACK, /머랭/, '머랭'], 'hoppang-pizza': [...SNACK, /호빵피자/, '호빵 피자'],
  'paper-dog': [...PLAY, /종이강아지/, '종이 강아지'], 'copy-the-doll': [...PLAY, /인형(을)?따라|카피더몽키|융엘스코그/, '인형 따라 하기, 카피 더 몽키'],
  gotgam: [...PLAY, /곶감/, '곶감'], 'haru-haru': [...PLAY, /하루하루/, '하루하루'], 'love-conditions': [...SONG, /연애의조건/, '연애의 조건'],
  // 기사에 났던 놀이. 같은 질문의 답에서 찾는다
  'cops-and-robbers': [...PLAY, /경찰과도둑|경찰과도적|술래잡기/, '경찰과 도둑, 술래잡기'], 'pen-deco': [...PLAY, /볼펜|볼꾸/, '볼펜, 볼꾸'], 'keycap-keyring': [...PLAY, /키캡/, '키캡'],
  'cham-cham-cham': [...PLAY, /참참참/, '참참참'], 'pizza-rice-cake': [...SNACK, /설기/, '설기'],
  'village-chief': [...PLAY, /이장님|이마을에서는/, '이장님, 이 마을에서는'], raura: [...SONG, /라우럴/, '라우럴'],
};

const dir = join(import.meta.dirname, '..', 'data', 'nine'); mkdirSync(dir, { recursive: true }); let last = 0;
async function texts(q, week) {
  const f = join(dir, `${q}_${week}.json`);
  if (!existsSync(f)) {
    await new Promise((r) => setTimeout(r, Math.max(0, last + 6500 - Date.now()))); last = Date.now();
    const res = await fetch(`https://www.genrank.com/api/v2/questions/${q}/results?language=ko&week=${week}`, { headers: { Authorization: `Bearer ${readKey()}` } });
    if (!res.ok) throw new Error(`${q} ${week}: HTTP ${res.status}`);
    const j = await res.json(); if (j.week_start !== week) throw new Error(`${q}: ${week} 대신 ${j.week_start}`);
    writeFileSync(f, JSON.stringify(j.responses.map((r) => r.response_text).filter((t) => t?.trim())));
  }
  return JSON.parse(readFileSync(f, 'utf8')).map((t) => t.replace(/\s/g, ''));
}
// AI 쪽을 이름과 다른 낱말로 셌으면 그 낱말도 화면에 적는다
const ALSO = { '귀덮개 모자': '군밤, 트루퍼, 트래퍼', 감자칩: '감자칩, 포카칩', 포켓몬: '포켓몬, 피카츄' };
const out = {};
for (const [slug, [q, ai, aiRe, re, words, n = WEEKS]] of Object.entries(COUNT)) {
  const w = weeks(n); const each = []; for (const x of w) each.push(await texts(q, x)); const all = each.flat();
  const hit = (r) => all.filter((t) => r.test(t)).length;
  out[slug] = { q, from: w[0], to: LAST, weeks: n, total: all.length, n: hit(re), words, ai, aiWords: ALSO[ai] ?? ai, aiN: hit(aiRe), by: each.map((l) => l.filter((t) => re.test(t)).length) };
  console.log(slug, all.length, `${ai} ${out[slug].aiN}`, out[slug].n);
}
writeFileSync(join(import.meta.dirname, '..', 'src', 'nine.js'), `// tools/nine.mjs가 만든 파일. GenRank의 AI 답변 글에서 센 수만 적는다. n은 유행, aiN은 AI가 많이 말한 것이 나온 답의 수, by는 유행이 나온 답을 주마다 센 수.
export const HAT = { 'warm-winter-hats-ear-coverage': '한겨울에 귀까지 덮는 방한 모자 어느 브랜드가 따뜻해?' };
export const NINE = {\n${Object.entries(out).map(([k, v]) => `  '${k}': ${JSON.stringify(v)},`).join('\n')}\n};\n`);
