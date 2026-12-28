// 카카오톡 등에 보이는 그림(1200x630)을 만든다. 숙제나 시험 이름을 고치면 다시 돌린다: npm run og
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { HOMEWORK } from '../src/homework.js';
import { SITUATIONS } from '../src/situations.js';
import { EXAMS } from '../src/exam.js';
import { QUESTIONS } from '../src/genrank.js';
import { cells, stamp } from '../src/views.js';

const pw = process.env.PLAYWRIGHT_MJS; if (!pw) { console.log('PLAYWRIGHT_MJS 에 playwright index.mjs 자리를 적어 주세요.'); process.exit(1); }
const { chromium } = await import(pathToFileURL(pw).href);
const out = join(import.meta.dirname, '..', 'public', 'og'); mkdirSync(out, { recursive: true });
const css = readFileSync(join(import.meta.dirname, '..', 'public', 'style.css'), 'utf8');
const extra = `body{width:1200px;height:630px;padding:34px;overflow:hidden}.p{background:#fff;height:562px;padding:44px 60px 40px 92px;position:relative;display:flex;flex-direction:column;justify-content:space-between}
.p::before{content:"";position:absolute;inset:0 auto 0 50px;width:7px;border:solid #d4213d;border-width:0 2px}.top{display:flex;justify-content:space-between;font-size:30px;font-weight:800;color:#17683f;margin:0;max-width:none}.big2{font:800 80px/1.28 var(--title);letter-spacing:-.04em;margin:0;max-width:none}.sub{font-size:38px;line-height:1.45;margin:0;font-weight:600;max-width:none}
.cells{--cell:var(--c,120px)!important;margin:0}.cells>span:last-child{gap:16px 46px}.word{border-width:4px}.word i+i{border-left-width:4px}.st{position:absolute;right:46px;bottom:30px;width:290px;transform:rotate(-9deg)}.p:has(.up){justify-content:flex-start;gap:34px}.p:has(.up) .sub{margin-top:auto}.s{display:flex;align-items:baseline;gap:90px;font-size:56px;font-weight:800}.s b{font:400 230px/.9 var(--pen);color:#d4213d}`;
const size = (t) => `${Math.min(124, Math.floor(1000 / ([...t.replace(/ /g, '')].length + 0.45 * (t.split(' ').length - 1))))}px`;
const wrap = (top, mid, sub, more = '') => `<div class="p"><p class="top"><span>${top}</span><span>MZ지망생노트</span></p>${mid}<p class="sub">${sub}</p>${more}</div>`;
const cell = (t) => `<div style="--c:${size(t)}">${cells(t, 'div')}</div>`;

const jobs = { home: wrap('알림장', '<p class="big2">요즘 애들이 뭘 입고<br>사고 먹고 하는지<br>하루 한 장</p>', '검사 도장은 아이가 찍습니다', `<div class="st">${stamp(3)}</div>`), kind: wrap('갈래별 유행', '<p class="big2">누가 해서 떴고<br>어디서 얼마인지,<br>오늘 해 보는 법까지</p>', '입는 것, 모으는 것, 먹는 것, 노는 것, 하는 말'), roll: wrap('유행이 뜨면 AI는 며칠 만에 올까', '<p class="big2">AI 출석부</p>', '아직 결석인 유행을 어른이 먼저 해 봅니다'), found: wrap('AI 답변과 조사를 견줬더니', '<p class="big2">AI가 말한<br>요즘 가수,<br>누구의 요즘일까요</p>', '13~39세와 40대 이상의 조사와 견줬습니다'), honor: wrap('임명장', cell('명예MZ'), '유행 숙제 10개, 아이 도장 10개', `<div class="st up">${stamp(3, '', ['명예', 'MZ'])}</div>`), assign: wrap('알림장', '<p class="big2">선생님이<br>숙제를 냈습니다</p>', '어른은 열어서 확인하세요') };
for (const h of HOMEWORK) {
  jobs[h.slug] = wrap('오늘의 숙제', cell(h.title), h.short);
  for (const g of [0, 1, 2, 3]) jobs[`${h.slug}-${g}`] = wrap('숙제 검사 결과', cell(h.title), '나도 이 숙제 하기', `<div class="st up">${stamp(g)}</div>`);
}
for (const s of SITUATIONS) jobs[`when-${s.slug}`] = wrap('이런 날의 숙제', cell(s.cell), s.title);
for (const [k, e] of Object.entries(EXAMS)) jobs[`exam-${k}`] = wrap('우리 애 입맛 시험', cell(`${e.subject} 시험`), '정답은 아이가 정합니다. AI도 같은 시험을 봅니다.');
for (const [k, e] of Object.entries(EXAMS)) jobs[`ask-${k}`] = wrap(`지금 뜨는 ${e.subject}`, `<p class="big2">${QUESTIONS[e.q]}</p>`, 'AI의 대답과 요즘 뜨는 것을 견줍니다');
for (const a of [0, 25, 50, 75, 100]) for (const b of [0, 25, 50, 75, 100]) jobs[`score-${a}-${b}`] = wrap('우리 애 입맛 시험 성적표', `<div class="s"><span>어른 <b>${a}</b>점</span><span>AI <b>${b}</b>점</span></div>`, a > b ? '어른이 AI를 이겼습니다' : a === b ? '어른과 AI가 비겼습니다' : 'AI가 이겼습니다. 나머지 공부 필요');

const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
let n = 0; const only = process.argv.slice(2); // 이름을 적으면 그 그림만: node tools/og.mjs home kind
for (const [name, body] of Object.entries(jobs)) {
  if (only.length && !only.some((o) => name === o || name.startsWith(`${o}-`))) continue;
  await p.setContent(`<!DOCTYPE html><html lang="ko"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hahmlet:wght@800&family=Nanum+Pen+Script&display=block"><style>${css}${extra}</style><body>${body}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: join(out, `${name}.png`) }); n++;
}
await b.close(); console.log(`그림 ${n}장`);
