import { html, raw } from './html.js';
import { HOMEWORK, KIND, MONEY, TIME, find, kindOf } from './homework.js';
import { FORM, aiSays, lookUp } from './pick.js';
import { ADULTS, EXAMS, distinct } from './exam.js';
import { SITUATIONS } from './situations.js';
import { QUESTIONS, isOld, nameUrl, questionUrl, weekLabel } from './genrank.js';

export const GRADE = [
  { id: 'self', label: '해 봤어요', cap: '혼자 확인' },
  { id: 'again', label: '다시 해 오세요', cap: '선생님이 웃으며 돌려보냄' },
  { id: 'good', label: '잘했어요', cap: '선생님 확인' },
  { id: 'best', label: '참 잘했어요', cap: '선생님 확인' },
];
export const FROM = ['아들', '딸', '조카', '동생', '손주', '학생', '친구'];
export const DUE = { today: '오늘 안에', weekend: '이번 주말까지', vacation: '방학이 끝나기 전까지' };

// 받침이 있으면 이/을/은, 없으면 가/를/는
const tail = (w, a, b) => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b);
export const ga = (w) => w + tail(w, '이', '가');
const dateDot = (d) => d.replaceAll('-', '. ') + '.';

/** 국어 공책의 네모 칸에 한 글자씩. 읽어 주는 프로그램에는 한 낱말로 들린다. */
export const cells = (text, tag = 'h1', cls = '') => raw(`<${tag} class="cells ${cls}"><span class="sr">${String(html`${text}`)}</span><span aria-hidden="true">${text.split(' ').map((w) => `<span class="word">${[...w].map((c) => `<i>${String(html`${c}`)}</i>`).join('')}</span>`).join('')}</span></${tag}>`);

/** 빨간 도장. 꽃잎 모양 테두리는 원 열두 개를 겹쳐 그린다. */
export function stamp(grade, cls = '') {
  const g = GRADE[grade];
  const [a, b] = { best: ['참', '잘했어요'], good: ['', '잘했어요'], again: ['다시', '해 오세요'], self: ['', '해 봤어요'] }[g.id];
  const petals = Array.from({ length: 12 }, (_, i) => { const t = (i * Math.PI) / 6; return `<circle cx="${(100 + 74 * Math.cos(t)).toFixed(1)}" cy="${(100 + 74 * Math.sin(t)).toFixed(1)}" r="21"/>`; }).join('');
  const rim = g.id === 'again' ? '<rect x="14" y="44" width="172" height="112" rx="6" fill="none" stroke="currentColor" stroke-width="7"/>'
    : g.id === 'best' ? `<g fill="currentColor">${petals}<circle cx="100" cy="100" r="80"/></g><circle cx="100" cy="100" r="68" fill="none" stroke="#fff" stroke-width="3"/>`
      : '<circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" stroke-width="7"/><circle cx="100" cy="100" r="76" fill="none" stroke="currentColor" stroke-width="2"/>';
  const ink = g.id === 'best' ? '#fff' : 'currentColor';
  const text = a ? `<text x="100" y="${g.id === 'best' ? 92 : 92}" font-size="${a.length > 1 ? 36 : 44}">${a}</text><text x="100" y="132" font-size="${b.length > 4 ? 32 : 32}">${b}</text>` : `<text x="100" y="112" font-size="34">${b}</text>`;
  return raw(`<svg class="stamp ${cls}" viewBox="0 0 200 200" role="img" aria-label="${g.label} 도장">${rim}<g fill="${ink}" text-anchor="middle" font-weight="800">${text}</g></svg>`);
}

const source = (q, d) => html`<p class="source">출처: <a href="${questionUrl(q)}">GenRank.com "${QUESTIONS[q]}"</a><br>측정 주: ${weekLabel(d.week)}. 답변 수는 여러 AI에게 4주 동안 물어 모은 것을 모두 센 것입니다.${!d.complete ? html` <b>지금은 새 자료를 받지 못해, 저장해 둔 일부 이름만 보여 줍니다.</b>` : isOld(d.week) && html` <b>이번 주 자료를 아직 받지 못해 지난번 자료를 보여 줍니다.</b>`}</p>`;
/** GenRank의 그 이름 쪽으로 가는 링크. 주소를 모르면 글자만. */
const name = (x) => (x.slug ? html`<a href="${nameUrl(x.slug)}">${x.name}</a>` : x.name);
const aiLine = (ai) => html`AI 답변 ${ai.trials}개 가운데 <b>${ai.mentions}개</b>에 "${name(ai)}" 이야기가 나왔습니다`;
/** 기사로 확인한 유행을 AI도 말했는지 */
const lookLine = (l) => (l.mentions ? html`AI 답변 ${l.trials}개 가운데 <b>${l.mentions}개</b>에만 "${name(l.top)}" 이야기가 나왔습니다`
  : l.complete ? html`AI 답변 ${l.trials}개 가운데 <b class="zero">한 번도</b> 나오지 않았습니다` : html`저장해 둔 AI 답변의 이름 ${l.names}개에는 없습니다`);

export function layout({ title, desc, path, origin, og = 'home', body, noindex = false, canonical, ld }) {
  const url = origin + (canonical ?? path);
  return `<!DOCTYPE html>${html`<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${url}">${noindex && html`<meta name="robots" content="noindex">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="나도MZ"><meta property="og:locale" content="ko_KR"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${origin + path}"><meta property="og:image" content="${origin}/og/${og}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffcf33"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/style.css">${ld && raw(`<script type="application/ld+json">${JSON.stringify(ld).replaceAll('<', '\\u003c')}</script>`)}</head>
<body><a class="skip" href="#main">본문으로</a><header class="cover"><a class="label" href="/"><b>알림장</b><span>나도MZ</span></a><nav aria-label="주요 메뉴"><a href="/ask/play">AI의 대답</a><a href="/assign">숙제 내기</a><a href="/stamps">내 도장</a></nav></header>
<main id="main">${body}</main><p class="wait" role="status" hidden></p>
<footer><p>부모, 이모, 삼촌이 10대·20대에게 배우는 숙제장입니다.</p><p>순위 자료 출처: <a href="https://www.genrank.com/ko-kr">GenRank.com</a> · <a href="/about">자료와 개인정보</a></p></footer>
<script src="/app.js" defer></script></body></html>`}`;
}

const radios = (name, options, picked, legend) => html`<fieldset class="ring"><legend class="sr">${legend}</legend>${Object.entries(options).map(([v, t]) => html`<label><input type="radio" name="${name}" value="${v}" ${v === picked && raw('checked')}><span>${t}</span></label>`)}</fieldset>`;

const pickForm = (c) => html`<form action="/today" method="get" class="lines pick">
<div class="row"><span class="q">누구랑</span>${radios('who', FORM.who, c.who, '누구랑')}</div>
<div class="row"><span class="q">어디서</span>${radios('place', FORM.place, c.place, '어디서')}</div>
<div class="row"><span class="q">얼마 동안</span>${radios('time', Object.fromEntries(['30', '120', '240'].map((k) => [k, FORM.time[k]])), c.time, '얼마 동안')}</div>
<div class="row"><span class="q">돈은</span>${radios('money', FORM.money, c.money, '돈은')}</div>
<button class="pencil" type="submit">숙제 받기</button></form>`;

/** 오늘의 한 쌍: AI가 시킨 것과 AI가 빠뜨린 것 */
const pairBox = ({ q, d, top, hw, topHw }) => html`<div class="pair"><p class="asked">여러 AI에게 "${QUESTIONS[q]}"라고 물었더니</p>
<p class="said"><span>AI가 가장 많이 말한 것</span><b>${topHw ? html`<a href="/h/${topHw.slug}">${top.name}</a>` : top.name}</b><em>답변 ${top.trials}개 중 ${top.mentions}개</em></p>
<p class="said miss"><span>기사나 조사에 나온 10대·20대 놀이</span><b><a href="/h/${hw.slug}">${hw.title}</a></b><em>답변 ${top.trials}개 중 <strong>0개</strong></em></p>
<p><a class="pencil" href="/h/${hw.slug}">오늘의 숙제 펴기</a></p></div>`;

const toc = () => ['young', 'trend', 'steady'].map((k) => html`<h3>${KIND[k]}</h3><ol class="toc">${HOMEWORK.filter((h) => kindOf(h) === k).map((h) => html`<li><a href="/h/${h.slug}"><b>${h.title}</b><span>${h.short}</span></a></li>`)}</ol>`);

/** 날마다 다른 자리에서 시작해 n개 */
const someOf = (list, n, now = Date.now()) => { const k = Math.floor((now + 9 * 3_600_000) / 86_400_000) % (list.length || 1); return [...list.slice(k), ...list.slice(0, k)].slice(0, n); };

export const home = ({ choice, data, pair, missed }) => html`
<div class="spread"><section class="page">${pair ? html`<h1 class="big">AI가 빠뜨린<br>요즘 놀이, 어른이<br>숙제로 받습니다</h1>${pairBox(pair)}
<p>아이와 같이 해 보고, 검사 도장은 아이에게 받아 오세요. 오늘의 숙제는 날마다 바뀝니다.</p><p class="note">근거: <a href="${pair.hw.news.url}">${pair.hw.news.name}, ${dateDot(pair.hw.news.date)}</a> AI가 가장 많이 말한 이름은 GenRank의 ${name(pair.top)} 쪽에서 볼 수 있습니다. 숙제와 견준 것은 저희가 한 일이고 GenRank의 순위가 아닙니다.</p>${source(pair.q, pair.d)}` : html`<h1 class="big">오늘은 어른이<br>숙제를 받습니다</h1>
<p class="lead">선생님은 우리 집 10대·20대. 요즘 아이들이 하는 것을 하나 해 보고, 검사 도장을 받아 오세요.</p>${source('social-best-general', data['social-best-general'])}`}</section>
<section class="page"><h2>우리 집에 맞는 숙제 받기</h2>${pickForm(choice)}<div class="inspect">${stamp(3)}<p><b>검사란</b><br>다 하고 나면 아이가 여기에 도장을 찍어 줍니다.</p></div></section></div>
<div class="spread"><section class="page">${missed.length ? html`<h2>AI가 빠뜨린 유행 ${missed.length}가지</h2><p>${missed.length === HOMEWORK.filter((h) => h.news).length ? `기사나 조사로 확인한 유행 ${missed.length}가지가 저희가 읽은 AI 답변에는 한 번도 나오지 않았습니다.` : `기사나 조사로 확인한 유행 ${HOMEWORK.filter((h) => h.news).length}가지 가운데 ${missed.length}가지가 저희가 읽은 AI 답변에 한 번도 나오지 않았습니다.`} 몇 가지만 먼저 보여 드립니다.</p><ul class="toc one">${someOf(missed, 5).map((h) => html`<li><a href="/h/${h.slug}"><b>${h.title}</b><span>${h.short}</span></a></li>`)}</ul><p><a class="go" href="/ask/play">AI가 말한 것과 빠뜨린 것 견줘 보기</a></p>` : html`<h2>AI는 뭐라고 할까</h2><p>같은 질문을 받은 여러 AI의 대답을 모아 두었습니다.</p>`}</section>
<section class="page"><h2>AI에게 물은 네 가지</h2><ul class="plain">${Object.entries(EXAMS).map(([k, e]) => html`<li><a href="/ask/${k}">${QUESTIONS[e.q]}</a></li>`)}</ul><h2>이런 날에</h2><ul class="plain">${SITUATIONS.map((s) => html`<li><a href="/when/${s.slug}">${s.title}</a></li>`)}</ul>
<h2>쉬는 시간: 우리 애 입맛 시험</h2><p>아이가 둘 중 뭘 고를지 맞혀 보세요. AI도 같은 시험을 봅니다. <a href="/exam/snack">과자 네 문제 풀기</a></p></section></div>
<section class="page wide"><h2>숙제장 차례</h2>${toc()}</section>`;

/** 질문 하나에 AI가 한 말과 하지 않은 말. 이름마다 GenRank 쪽으로, 숙제가 있으면 숙제로 이어진다. */
export function asked({ id, e, data, missed }) {
  const d = data[e.q]; const top = distinct(d.items).slice(0, 8);
  const linked = (x) => HOMEWORK.find((h) => h.ai?.q === e.q && h.ai.names?.includes(x.name));
  return html`<section class="page wide"><p class="date">AI에게 물은 ${e.subject}</p><h1>"${QUESTIONS[e.q]}"</h1><p class="tabs">${Object.entries(EXAMS).map(([k, x]) => (k === id ? html`<b aria-current="page">${x.subject}</b>` : html`<a href="/ask/${k}">${x.subject}</a>`))}</p>
<p class="lead">여러 AI에게 이렇게 물어 답변 ${top[0].trials}개를 모았습니다.</p>${missed.length > 0 && html`<h2>AI가 한 번도 말하지 않은 유행</h2><p>기사나 조사에서 확인한 유행인데, 답변 ${top[0].trials}개에서 나온 이름 ${d.items.length + (d.rest?.length ?? 0)}개를 모두 찾아봐도 없었습니다. 그래서 숙제로 냅니다.</p><ul class="toc">${missed.map((h) => html`<li><a href="/h/${h.slug}"><b>${h.title}</b><span>${h.short}</span></a></li>`)}</ul>`}
<h2>AI가 많이 말한 이름</h2><ul class="plain">${top.map((x) => { const h = linked(x); return html`<li>${name(x)} 답변 ${x.mentions}개${h && html` · <a href="/h/${h.slug}">이걸로 숙제 하기</a>`}</li>`; })}</ul>
${d.fresh?.items.length > 0 && html`<h2>이번에 새로 나온 이름</h2><p>${weekLabel(d.fresh.since)} 자료에는 없던 이름입니다.</p><ul class="plain">${d.fresh.items.map((x) => html`<li>${name(x)}</li>`)}</ul>`}
<p class="acts"><a class="pencil" href="/h/${(someOf(missed, 1)[0] ?? HOMEWORK.find((h) => h.slug === e.home)).slug}">${missed.length ? '빠뜨린 숙제 하나 해 보기' : '이걸로 숙제 하기'}</a> <a class="go" href="/exam/${id}">${e.subject} 시험 보기</a></p>
<p class="note">AI가 추천한 기록이지 인기나 품질의 순위가 아닙니다. 아이와 함께 보는 화면이라 술에 관한 이름 같은 것은 뺐습니다. 유행과 견준 것은 저희가 한 일입니다.</p>${source(e.q, d)}</section>`;
}

const entry = ({ hw, ai, look, missed }, i) => html`<li class="entry"><p class="no">숙제 ${i + 1}</p><a class="celllink" href="/h/${hw.slug}">${cells(hw.title, 'h2')}</a><p class="short">${hw.short}</p>
<p class="quote"><span>첫마디</span> "${hw.say}"</p><p class="why">${hw.news ? html`${KIND[kindOf(hw)]}. ${hw.news.name} ${dateDot(hw.news.date)}${look && html` ${lookLine(look)}.`}` : html`${KIND.steady}. ${ai ? aiLine(ai) : ''}`}</p>
<p class="meta">${TIME[hw.time]} · 돈은 ${MONEY[hw.money]}${missed.map((m) => html` · <strong>${m}</strong>`)}</p><p><a class="go" href="/h/${hw.slug}">이 숙제 펴기</a></p></li>`;

export const homeworkList = (res) => html`<ol class="entries" data-seen>${res.list.map(entry)}</ol>`;
/** 세 숙제에 쓴 자료마다 출처를 하나씩. 기사만 쓴 때에도 순서를 정한 놀거리 자료는 적는다. */
const used = (res, data) => [...new Set(['social-best-general', ...res.list.map((x) => x.ai?.q ?? x.look?.q).filter(Boolean)])].map((q) => source(q, data[q]));
const order = html`<p class="note">순서는 AI가 빠뜨린 유행과 AI 답변에 많이 나온 놀거리를 번갈아 놓아 정합니다. 이 순서는 GenRank의 순위가 아니라 저희가 정한 것입니다.</p>`;

export const today = ({ choice, res, data, next }) => html`<section class="page wide"><p class="date">${FORM.who[choice.who]} · ${FORM.place[choice.place]} · ${FORM.time[choice.time]} · ${FORM.money[choice.money]}</p><h1>오늘의 숙제 세 가지</h1><p>하나만 고르면 됩니다. 셋 다 하면 아이가 지칩니다.</p>
${homeworkList(res)}<p class="acts">${res.turns > 1 && html`<a class="pencil" href="${next}">다른 숙제 보기</a>`} <a class="go" href="/">조건 바꾸기</a></p>${order}${used(res, data)}</section>`;

export const situation = ({ s, res, data }) => html`<section class="page wide">${cells(s.cell, 'p', 'small')}<h1>${s.title}</h1><p class="lead">${s.intro}</p>${homeworkList(res)}
<p class="acts"><a class="pencil" href="/">조건을 직접 고르기</a></p>${order}${used(res, data)}<h2>다른 날에는</h2><ul class="plain">${SITUATIONS.filter((x) => x !== s).map((x) => html`<li><a href="/when/${x.slug}">${x.title}</a></li>`)}</ul></section>`;

/** 숙제 안에서 쓰는 이번 주 이름 목록 */
export function gameItems(spec, data) {
  const d = data[spec.q]; if (!d) return [];
  const list = spec.only ? d.items.filter((x) => spec.only.includes(x.name)) : d.items;
  return [...list].sort((a, b) => b.mentions - a.mentions).slice(0, spec.n ?? 8);
}

export function homework({ hw, data, book, nearby }) {
  const ai = aiSays(hw, data); const items = hw.game.items ? gameItems(hw.game.items, data) : [];
  const look = lookUp(hw, data); const q = (hw.ai ?? hw.look).q; const d = data[q];
  return html`<article class="spread"><section class="page"><p class="date">숙제 ${HOMEWORK.indexOf(hw) + 1}번</p>${cells(hw.title)}<p class="lead">${hw.short}</p>
<p class="quote large"><span>아이에게 건넬 첫마디</span> "${hw.say}"</p>
<h2>숙제 하는 법</h2><ol class="steps">${hw.steps.map((s) => html`<li>${s}</li>`)}</ol>
<dl class="facts"><dt>준비물</dt><dd>${hw.bring}</dd><dt>시간</dt><dd>${TIME[hw.time]}</dd><dt>돈</dt><dd>${MONEY[hw.money]}.${hw.money > 0 && ' 값은 가게마다 다릅니다.'}</dd></dl>${hw.care && html`<p class="care"><b>조심할 것</b> ${hw.care}</p>`}</section>
<section class="page"><h2>왜 이 숙제인가요</h2>${hw.news ? html`<p class="tag">${KIND[kindOf(hw)]}</p><p>${hw.news.say}</p><p class="source">근거: <a href="${hw.news.url}">${hw.news.name}, ${dateDot(hw.news.date)}</a> ${hw.news.kind ?? '기사'}. 아직도 하는지는 아이에게 물어보세요. 그것도 숙제입니다.</p><h2>AI에게 물어보면 나올까</h2><p>여러 AI에게 "${QUESTIONS[q]}"라고 물었습니다. ${lookLine(look)}. ${look.near && html`비슷한 이름으로는 "${name(look.near)}" 이야기가 ${look.near.mentions}개에 있습니다. `}${look.complete && !look.mentions && 'AI만 믿었으면 몰랐을 숙제입니다.'}</p>${source(q, d)}` : html`<p class="tag">${KIND.steady}</p><p>요즘 갑자기 뜬 유행이라는 근거는 찾지 못해 그렇게 적지 않았습니다. ${ai ? html`${aiLine(ai)}.` : html`AI 답변에서는 이 이름이 보이지 않습니다.`}</p>${source(q, d)}`}
<h2>오늘의 놀이: ${hw.game.title}</h2><p>${hw.game.text}</p>${items.length > 0 && html`<ul class="names">${items.map((x) => html`<li>${name(x)}</li>`)}</ul>`}${hw.exam && html`<p><a class="pencil" href="/exam/${hw.exam}">${EXAMS[hw.exam].subject} 시험지 펴기</a></p>`}
<h2>알아 두면 덜 어색한 말</h2><dl class="words">${hw.words.map(([w, m]) => html`<dt>${w}</dt><dd>${m}</dd>`)}</dl><p class="dont"><b>선생님이 싫어해요</b> ${hw.dont}</p></section></article>
<section class="page wide check" id="check"><h2>숙제 검사</h2><p>오늘은 아이가 선생님입니다. 다 했으면 휴대폰을 넘겨 도장을 받으세요.</p>
<form method="post" action="/h/${hw.slug}/check" class="stamps">${[3, 2, 1].map((g) => html`<button name="grade" value="${g}" aria-label="${GRADE[g].label} 도장 찍기" ${book?.mine === g && raw('aria-current="true"')}>${stamp(g)}</button>`)}<button class="text" name="grade" value="0">선생님 없이 해 보기만 했어요</button></form>
${!book ? html`<p class="note">지금은 도장 수를 불러오지 못했습니다.</p>` : book.done ? html`<p class="note">지금까지 ${book.done}명이 이 숙제를 했고, ${book.best}명이 "참 잘했어요"를 받았습니다. 같은 기기는 한 명으로 셉니다.${book.mine != null && ' 이 기기의 도장도 들어 있고, 다시 누르면 도장만 바뀝니다.'}</p>` : html`<p class="note">아직 도장을 받은 사람이 없습니다. 첫 번째가 되어 보세요.</p>`}
<div class="teens"><p><b>10대·20대만 눌러 주세요.</b> 이 숙제, 요즘도 하나요?</p><form method="post" action="/h/${hw.slug}/vote"><button class="line" name="v" value="yes" ${book?.myVote === 'yes' && raw('aria-current="true"')}>우리도 해요</button><button class="line" name="v" value="no" ${book?.myVote === 'no' && raw('aria-current="true"')}>이제 안 해요</button></form>
${book?.myVote && html`<p class="note">답을 적어 두었습니다. ${book.yes + book.no >= 5 ? '' : '다섯 명이 넘으면 결과를 보여 줍니다.'}</p>`}${book && book.yes + book.no >= 5 && html`<p class="note">10대·20대라고 누른 ${book.yes + book.no}명 가운데 ${book.yes}명이 "우리도 해요"라고 했습니다. 나이를 확인하지는 않습니다.</p>`}</div>
<h2>다음 숙제</h2><ul class="plain">${nearby.map((h) => html`<li><a href="/h/${h.slug}">${h.title}</a> ${h.short}</li>`)}</ul></section>`;
}

const share = (url, text, label) => html`<div class="share"><button class="pencil" type="button" data-share="${url}" data-text="${text}" hidden>${label}</button><label>보낼 주소<input readonly value="${url}"></label><p class="note" role="status" data-said></p></div>`;

export const checked = ({ hw, grade, me, origin }) => html`<section class="page wide center"><p class="date">${me ? '숙제 검사 결과' : '친구가 받은 숙제 검사'}</p>${cells(hw.title)}${stamp(grade, 'huge')}
<p class="lead">${[`선생님 없이 혼자 해 봤습니다. 다음에는 검사도 받아 보세요.`, '선생님이 한 번 더 하자고 합니다. 재미있었다는 뜻일지도 모릅니다.', '선생님이 고개를 끄덕였습니다.', '선생님이 가장 큰 도장을 찍어 주었습니다.'][grade]}</p>
${me ? html`${share(`${origin}/h/${hw.slug}/done?s=${grade}`, `"${hw.title}" 숙제를 하고 "${GRADE[grade].label}" 도장을 받았어요.`, '받은 도장 자랑하기')}<p class="acts"><a class="go" href="/stamps">내 도장 모아 보기</a> <a class="go" href="/">숙제 하나 더</a></p>` : html`<p class="acts"><a class="pencil" href="/h/${hw.slug}">나도 이 숙제 하기</a> <a class="go" href="/">다른 숙제 받기</a></p>`}</section>`;

export const stamps = ({ mine, failed }) => {
  const got = new Map(mine.map((m) => [m.hw, m.grade]));
  return html`<section class="page wide"><h1>내 도장</h1><p>${failed ? '지금은 도장을 불러오지 못했습니다. 잠시 뒤에 다시 열어 주세요. 찍은 도장은 그대로 있습니다.' : got.size ? `숙제 ${HOMEWORK.length}개 가운데 ${got.size}개를 했습니다.` : '아직 도장이 없습니다. 숙제를 하나 하고 아이에게 검사를 받아 오세요.'}</p>
<ol class="board">${HOMEWORK.map((h, i) => html`<li><a href="/h/${h.slug}">${got.has(h.slug) ? stamp(got.get(h.slug)) : html`<span class="blank">${i + 1}</span>`}<span>${h.title}</span></a></li>`)}</ol><p class="note">이 기기의 이 브라우저에만 모입니다. 쿠키를 지우면 사라집니다.</p></section>`;
};

export const assign = ({ error, from = '조카', due = 'weekend', picked = [] }) => html`<section class="page wide"><h1>숙제 내기</h1><p class="lead">여기는 선생님 자리입니다. 10대·20대가 어른에게 숙제를 내 주세요.</p>${error && html`<p class="care" role="alert">${error}</p>`}
<form action="/notice" method="get" class="lines assign"><input type="hidden" name="me" value="1"><div class="row"><span class="q">나는</span>${radios('from', Object.fromEntries(FROM.map((f) => [f, f])), from, '나는')}</div><div class="row"><span class="q">언제까지</span>${radios('due', DUE, due, '언제까지')}</div>
<fieldset class="choose"><legend>숙제는 세 개까지</legend>${HOMEWORK.map((h) => html`<label><input type="checkbox" name="h" value="${h.slug}" ${picked.includes(h.slug) && raw('checked')}><span><b>${h.title}</b> ${h.short}</span></label>`)}</fieldset><button class="pencil" type="submit">알림장 쓰기</button></form></section>`;

export const notice = ({ from, due, list, me, url }) => html`<section class="page wide"><p class="date">${me ? '이렇게 보입니다' : '가정 통신문'}</p><h1>${ga(from)} 숙제를 냈습니다</h1><p class="lead">${DUE[due]} 해 오세요. 검사는 선생님이 직접 합니다.</p>
<ol class="entries">${list.map((h, i) => html`<li class="entry"><p class="no">숙제 ${i + 1}</p><a class="celllink" href="/h/${h.slug}">${cells(h.title, 'h2')}</a><p class="short">${h.short}</p><p class="meta">${TIME[h.time]} · 돈은 ${MONEY[h.money]}</p><p><a class="go" href="/h/${h.slug}">하는 법 보기</a></p></li>`)}</ol>
${me ? share(url, `알림장: ${DUE[due]} 해 올 숙제가 있습니다.`, '어른에게 보내기') : html`<p class="acts"><a class="pencil" href="/h/${list[0].slug}">첫 숙제 시작하기</a> <a class="go" href="/assign">나도 숙제 내기</a></p>`}</section>`;

const examTabs = (id) => html`<p class="tabs">${Object.entries(EXAMS).map(([k, e]) => (k === id ? html`<b aria-current="page">${e.subject}</b>` : html`<a href="/exam/${k}">${e.subject}</a>`))}</p>`;
const questions = (exam, ask) => html`<ol class="exam">${exam.pairs.map((p, i) => html`<li><fieldset><legend>${ask}</legend>${['a', 'b'].map((s) => html`<label><input type="radio" name="q${i + 1}" value="${s}" required><span>${p[s].name}</span></label>`)}</fieldset></li>`)}</ol>`;

export const examPage = ({ id, e, exam, who }) => html`<section class="page wide paper"><p class="date">우리 애 입맛 시험 · ${weekLabel(exam.week)}</p><h1>${e.subject} 시험지</h1>${examTabs(id)}<p>아이가 고를 것 같은 쪽을 고르세요. 채점은 아이가 하고, AI도 같은 시험을 봅니다. 한 문제에 25점입니다.</p>
<form action="/exam/${id}/kid" method="get"><input type="hidden" name="w" value="${exam.sheet}"><div class="row"><span class="q">시험 보는 사람</span>${radios('me', Object.fromEntries(ADULTS.map((a) => [a, a])), who, '시험 보는 사람')}</div>${questions(exam, e.ask)}<button class="pencil" type="submit">답안지 내고 아이에게 넘기기</button></form><p class="note">문제에 나온 이름: ${exam.pairs.flatMap((p) => [p.a, p.b]).map((x, i) => html`${i > 0 && ', '}${name(x)}`)}. <a href="/ask/${id}">AI가 말한 다른 ${e.subject}</a></p>${source(e.q, exam)}</section>`;

export const kidPage = ({ id, e, exam, who, a }) => html`<section class="page wide paper kid"><p class="date">여기부터는 아이가 봅니다</p><h1>정답은 내가 정한다</h1><p>${ga(who)} 뭘 골랐는지는 아직 비밀입니다. ${e.kidAsk}.</p>
<form action="/exam/${id}/result" method="get"><input type="hidden" name="w" value="${exam.sheet}"><input type="hidden" name="me" value="${who}"><input type="hidden" name="a" value="${a}"><input type="hidden" name="own" value="1">${questions(exam, e.kidAsk)}<button class="pencil" type="submit">채점하기</button></form></section>`;

export function verdict(adult, ai, who) {
  if (adult === 100) return `만점입니다. ${ga(who)} 우리 애를 제일 잘 압니다.`;
  if (adult > ai) return `${ga(who)} AI를 이겼습니다. 같이 산 보람이 있습니다.`;
  if (adult === ai) return adult === 0 ? '둘 다 0점입니다. 아이에게 직접 물어보는 수밖에 없습니다.' : '비겼습니다. 한 과목 더 봐야겠습니다.';
  return `AI가 이겼습니다. ${who}에게는 나머지 공부가 필요합니다.`;
}
export const resultPage = ({ id, e, exam, who, a, k, ai, scores, own, url }) => html`<section class="page wide paper"><p class="date">${e.subject} 시험 채점 · ${weekLabel(exam.week)}</p>
<h1 class="score"><span>${who} <b>${scores.adult}</b>점</span><span>AI <b>${scores.ai}</b>점</span></h1><p class="lead">${verdict(scores.adult, scores.ai, who)}</p>
<ol class="marks">${exam.pairs.map((p, i) => html`<li><p>아이의 정답 <b>${p[k[i]].name}</b></p><p class="${a[i] === k[i] ? 'ok' : 'no'}">${who}: ${p[a[i]].name} <span>${a[i] === k[i] ? '맞음' : '틀림'}</span></p><p class="${ai[i] === k[i] ? 'ok' : 'no'}">AI: ${p[ai[i]].name} <span>${ai[i] === k[i] ? '맞음' : '틀림'}</span></p><p class="note">AI 답변 ${p.a.trials}개 가운데 ${name(p.a)} ${p.a.mentions}개, ${name(p.b)} ${p.b.mentions}개</p></li>`)}</ol>
<p class="note">AI의 답은 GenRank에서 AI 답변에 더 많이 나온 쪽입니다. 점수는 저희가 매긴 것입니다.</p>${own ? share(url, `${e.subject} 시험에서 ${who} ${scores.adult}점, AI ${scores.ai}점. 우리 애 입맛은 누가 더 잘 알까요?`, '성적표 보내기') : ''}
<p class="acts">${own ? html`<a class="go" href="/h/${e.home}">이걸로 숙제 하기</a>` : html`<a class="pencil" href="/exam/${id}">나도 시험 보기</a>`} ${Object.entries(EXAMS).filter(([x]) => x !== id).map(([x, y]) => html`<a class="go" href="/exam/${x}">${y.subject} 시험</a> `)}</p>${source(e.q, exam)}</section>`;

export const about = ({ data }) => html`<section class="page wide"><h1>자료와 개인정보</h1>
<h2>유행이라고 적는 기준</h2><p>기사나 조사에서 확인한 것만 유행이라고 적습니다. 10대·20대나 Z세대가 한다고 나온 것과 그렇지 않은 것을 나눠 둡니다. 나머지는 "꾸준한 놀거리"입니다. 가격과 영업 시간은 바뀌므로 적지 않습니다.</p>
<h2>GenRank 자료를 쓰는 곳</h2><p>GenRank는 여러 AI에게 같은 질문을 하고 답에 나온 이름을 모읍니다. 10대·20대의 인기 순위가 아니라 AI가 추천한 기록입니다. 저희는 이 자료에서 기사로 확인한 유행을 찾아봅니다. 답변에서 나온 이름을 모두 뒤져도 없으면 "AI가 빠뜨린 유행"이라고 적습니다. 저희가 읽는 네 질문에서 찾은 것이므로, AI에게 다르게 물으면 나올 수도 있습니다. 숙제의 순서와 입맛 시험 문제도 이 자료로 정합니다. 한 주에 한 번 새로 받으며, 받지 못하면 지난번 자료를 그렇다고 적고 보여 줍니다.</p>
<ul class="plain">${Object.entries(QUESTIONS).map(([q, t]) => html`<li><a href="${questionUrl(q)}">${t}</a> ${weekLabel(data[q].week)}</li>`)}</ul><p>아이와 함께 보는 화면이라 술과 도박에 관한 이름, 과자가 아닌 편의점 이름, 콜라겐·곤약 젤리, 청소년이 들어가기 어려운 곳은 뺍니다. 출처: GenRank.com</p>
<h2>만든 방법</h2><p>숙제 글과 프로그램은 사람이 방향을 정하고 AI 도구 클로드(Anthropic)로 만들었습니다. ChatGPT(OpenAI)와 제미나이(Google)로 글과 코드를 검토했습니다. 도장과 네모 칸, 공유 그림은 프로그램으로 직접 그렸고 다른 사람의 그림이나 음악은 쓰지 않았습니다. 글꼴은 보는 기기에 있는 것을 씁니다. 기사는 직접 열어 확인한 뒤 짧게 요약하고 주소를 적었습니다.</p>
<h2>개인정보</h2><p>이름, 연락처, 나이, 위치를 묻지 않습니다. 도장을 한 기기에 한 번만 세려고 브라우저에 임의의 번호 하나(쿠키 mz)를 1년 동안 둡니다. 서버에는 이 번호, 숙제 이름, 도장 종류, 누른 시각이 남습니다. 쿠키를 지우면 저희도 누구의 도장인지 알 수 없습니다. 시험의 답은 저장하지 않고 주소에만 담깁니다.</p></section>`;

export const message = ({ h, p }) => html`<section class="page wide center"><h1>${h}</h1><p class="lead">${p}</p><p class="acts"><a class="pencil" href="/">숙제 받으러 가기</a></p></section>`;
export { find };
