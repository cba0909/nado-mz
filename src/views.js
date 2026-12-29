import { html, raw } from './html.js';
import { HOMEWORK, KIND, MONEY, TIME, find, kindOf, latest } from './homework.js';
import { CHECKED, FRESH, VIEWED } from './trends.js';
import { KINDS, oldPrice, open, won } from './cards.js';
import { HAT, NINE } from './nine.js';
import { ART, POSES, dollSvg } from './art.js';
import { FORM, aiSays, dayNo, lookUp, ofKind, trending } from './pick.js';
import { ahead, aheadList, nextCheck, oldAbsent, roll, rollBook } from './roll.js';
import { risingOf } from './rising.js';
import { GOAL, TREND, rankOf } from './rank.js';
import { ADULTS, EXAMS, distinct } from './exam.js';
import { KEEP, WORDS } from './letter.js';
import { SITUATIONS } from './situations.js';
import { SURVEY, officeTube, whoseNow } from './survey.js';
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
export const eul = (w) => w + tail(w, '을', '를');
const dateDot = (d) => d.replaceAll('-', '. ') + '.';

/** 국어 공책의 네모 칸에 한 글자씩. 읽어 주는 프로그램에는 한 낱말로 들린다. */
export const cells = (text, tag = 'h1', cls = '') => raw(`<${tag} class="cells ${cls}"><span class="sr">${String(html`${text}`)}</span><span aria-hidden="true">${text.split(' ').map((w) => `<span class="word">${[...w].map((c) => `<i>${String(html`${c}`)}</i>`).join('')}</span>`).join('')}</span></${tag}>`);

/** 빨간 도장. 꽃잎 모양 테두리는 원 열두 개를 겹쳐 그린다. */
export function stamp(grade, cls = '', words) {
  const g = GRADE[grade];
  const [a, b] = { best: ['참', '잘했어요'], good: ['', '잘했어요'], again: ['다시', '해 오세요'], self: ['', '해 봤어요'] }[g.id];
  const petals = Array.from({ length: 12 }, (_, i) => { const t = (i * Math.PI) / 6; return `<circle cx="${(100 + 74 * Math.cos(t)).toFixed(1)}" cy="${(100 + 74 * Math.sin(t)).toFixed(1)}" r="21"/>`; }).join('');
  const rim = g.id === 'again' ? '<rect x="14" y="44" width="172" height="112" rx="6" fill="none" stroke="currentColor" stroke-width="7"/>'
    : g.id === 'best' ? `<g fill="currentColor">${petals}<circle cx="100" cy="100" r="80"/></g><circle cx="100" cy="100" r="68" fill="none" stroke="#fff" stroke-width="3"/>`
      : '<circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" stroke-width="7"/><circle cx="100" cy="100" r="76" fill="none" stroke="currentColor" stroke-width="2"/>';
  const ink = g.id === 'best' ? '#fff' : 'currentColor';
  const text = words ? `<text x="100" y="94" font-size="42">${words[0]}</text><text x="100" y="142" font-size="46">${words[1]}</text>` : a ? `<text x="100" y="92" font-size="${a.length > 1 ? 36 : 46}">${a}</text><text x="100" y="${g.id === 'best' ? 127 : 132}" font-size="${g.id === 'best' ? 27 : 32}">${b}</text>` : `<text x="100" y="112" font-size="34">${b}</text>`;
  return raw(`<svg class="stamp ${cls}" viewBox="0 0 200 200" role="img" aria-label="${words ? words.join('') : g.label} 도장">${rim}<g fill="${ink}" text-anchor="middle" font-weight="800">${text}</g></svg>`);
}

/** 검사표에 찍는 작은 도장. 멀리서도 읽히게 한 글자만 새긴다. */
const MINI = ['함', '또', '잘', '참'];
const mini = (grade) => raw(`<svg class="mini g${grade}" viewBox="0 0 48 48" role="img" aria-label="${GRADE[grade].label}">${grade === 3 ? `<g fill="currentColor">${Array.from({ length: 10 }, (_, i) => `<circle cx="${(24 + 17 * Math.cos(i * Math.PI / 5)).toFixed(1)}" cy="${(24 + 17 * Math.sin(i * Math.PI / 5)).toFixed(1)}" r="6"/>`).join('')}<circle cx="24" cy="24" r="18"/></g>` : '<circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" stroke-width="3"/>'}<text x="24" y="32" font-size="23" font-weight="800" text-anchor="middle" fill="${grade === 3 ? '#fff' : 'currentColor'}">${MINI[grade]}</text></svg>`);

/** AI 답변 수만큼 공책 칸을 긋고, 그 이름이 나온 답의 수만큼 색연필로 칠한다. 수는 GenRank의 값 그대로다. */
export const tally = (n, total, label) => { const per = 12; const rows = Math.ceil(total / per); const c = 25;
  return raw(`<svg class="tally" viewBox="-1 -1 ${per * c + 2} ${rows * c + 2}" role="img" aria-label="${String(html`${label}: AI 답변 ${total}개 가운데 ${n}개`)}"><g fill="#fff" stroke="#17683f" stroke-width="1.4">${Array.from({ length: total }, (_, i) => `<path d="M${(i % per) * c} ${Math.floor(i / per) * c}h${c}v${c}h-${c}z"/>`).join('')}</g><g fill="none" stroke="#d4213d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${Array.from({ length: Math.min(n, total) }, (_, i) => { const X = (i % per) * c; const Y = Math.floor(i / per) * c; const k = (i * 7) % 4; return `<path d="M${X + 5} ${Y + 8 + k}L${X + 13 + k} ${Y + 5}L${X + 6} ${Y + 17}L${X + 20} ${Y + 8 + k}L${X + 10 + k} ${Y + 20}L${X + 21} ${Y + 17}"/>`; }).join('')}</g></svg>`); };
/** 숫자 자체가 GenRank 원문으로 가는 링크다. 이름 쪽이 있으면 그 이름, 없으면 물은 질문으로 간다. */
const tallyRow = (label, l, q) => html`<div class="count"><p><b>${label}</b> <a class="num ${l.mentions ? '' : 'zero'}" href="${l.slug ? nameUrl(l.slug) : questionUrl(q)}">${l.trials}개 중 ${l.mentions}개<small>GenRank 원문 ↗</small></a></p>${tally(l.mentions, l.trials, l.plain)}</div>`;
/** 가장 많이 나온 이름과 이 숙제를 같은 칸 수로 나란히 놓는다. 저장분처럼 일부만 있으면 0개라고 할 수 없으니 그리지 않는다. */
const versus = (hw, look, top) => look?.complete && html`<div class="versus">${tallyRow(html`${name(top)}<small>AI가 가장 많이 말한 이름</small>`, { ...top, plain: top.name }, look.q)}${tallyRow(html`${hw.title}<small>이 숙제</small>`, { mentions: look.mentions, trials: look.trials, slug: look.top?.slug, plain: hw.title }, look.q)}</div>`;

const DAYS = [...'일월화수목금토'];
const kst = (t) => new Date(t + 9 * 3_600_000);
const todayText = (now = Date.now()) => { const d = kst(now); return html`${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 <span>${DAYS[d.getUTCDay()]}요일</span>`; };
/** 일요일부터 토요일까지 이번 주 검사표. 그날 받은 도장 가운데 가장 좋은 것을 찍는다. */
const weekStrip = (mine, now = Date.now()) => { const day = dayNo(now); const w = kst(now).getUTCDay(); const by = new Map(); for (const m of mine) { const k = dayNo(m.at); by.set(k, Math.max(by.get(k) ?? 0, m.grade)); }
  return html`<ol class="week">${DAYS.map((d, i) => { const k = day - w + i; return html`<li${i === w && raw(' class="now" aria-current="date"')}><span>${d}</span>${by.has(k) ? mini(by.get(k)) : html`<i>${kst(k * 86_400_000).getUTCDate()}</i>`}</li>`; })}</ol>`; };
const thisWeek = (mine, now = Date.now()) => mine.filter((m) => dayNo(m.at) >= dayNo(now) - kst(now).getUTCDay()).length;
const nextUp = (hw) => hw && html`<p class="next"><span class="pen">내일 숙제</span> <b>${hw.title}</b></p>`;

/** 명예MZ까지 온 자리. 열 칸 가운데 받은 만큼 색연필로 칠한다. */
const rankBox = (mine, tag = 'h2') => { const r = rankOf(mine);
  return html`<div class="rankbox"><${raw(tag)}>나는 지금 <b>${r.name}</b></${raw(tag)}><ol class="rung" role="img" aria-label="유행 도장 ${GOAL}칸 중 ${r.n}칸">${Array.from({ length: GOAL }, (_, i) => html`<li>${i < r.n && mini(r.got[i])}</li>`)}</ol><p class="rungs" aria-hidden="true"><span>3칸 연습생</span><span>6칸 예비MZ</span><span>10칸 명예MZ</span></p><p>${r.done ? html`유행 숙제 ${GOAL}개에 도장을 다 받았습니다. <a class="go" href="/honor?me=1">임명장 보기</a>` : html`유행 숙제에 "잘했어요" 이상을 <b>${r.next.left}개</b> 더 받으면 ${r.next.name}입니다.${r.next.name !== '명예MZ' && ` ${GOAL}개를 다 모으면 명예MZ가 됩니다.`}`}</p></div>`; };

const source = (q, d) => html`<p class="source">출처: <a href="${questionUrl(q)}">GenRank.com "${QUESTIONS[q]}"</a><br>측정 주: ${weekLabel(d.week)}. 답변 수는 여러 AI에게 4주 동안 물어 모은 것을 모두 센 것입니다.${!d.complete ? html` <b>지금은 새 자료를 받지 못해, 저장해 둔 일부 이름만 보여 줍니다.</b>` : isOld(d.week) && html` <b>지난번 자료입니다. 이번 주 자료는 GenRank에서 받는 대로 바꿉니다.</b>`}</p>`;
/** GenRank의 그 이름 쪽으로 가는 링크. 주소를 모르면 글자만. */
/** 이름만 보면 오타나 문장 같은 것에 무엇인지 덧붙인다. 이름 자체는 바꾸지 않는다 */
const WHAT = { 안녕하세요원이입니다잘부탁드립니다: ' (유튜브 채널 이름)' };
const name = (x) => html`${x.slug ? html`<a href="${nameUrl(x.slug)}">${x.name}</a>` : x.name}${WHAT[x.name]}`;
const aiLine = (ai) => html`AI 답변 ${ai.trials}개 가운데 <b>${ai.mentions}개</b>에 "${name(ai)}" 이야기가 나왔습니다`;
/** 확인한 놀이를 AI도 말했는지 */
const lookLine = (l) => (l.mentions ? html`AI 답변 ${l.trials}개 가운데 <b>${l.mentions}개</b>에${l.mentions <= 3 && '만'} "${name(l.top)}" 이야기가 나왔습니다${l.more > 0 && ` (같은 말이 든 이름이 ${l.more}개 더 있습니다)`}`
  : l.complete ? html`AI 답변 ${l.trials}개 가운데 <b class="zero">한 번도</b> 나오지 않았습니다` : html`저장해 둔 AI 답변의 이름 ${l.names}개에는 없습니다`);

/** 다른 질문의 답에 나온 것도 숨기지 않는다 */
const elseLine = (l) => html`다른 질문 "<a href="${questionUrl(l.elsewhere.q)}">${QUESTIONS[l.elsewhere.q]}</a>"의 답에서는 ${l.elsewhere.top.mentions}개에 "${name(l.elsewhere.top)}" 이야기가 있었습니다`;
const monthDay = (d) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8))}일`;
const count = (n) => (n >= 10000 ? `${Math.floor(n / 10000).toLocaleString()}만` : n.toLocaleString());
/** 근거 한 줄: 어디에, 누가, 언제 올렸고, 몇 번 재생됐는지 */
const seenLine = (s) => html`<a href="${s.url}">${s.at}, ${s.by}</a> ${monthDay(s.date)}${s.views && html`, ${count(s.views)} 번 재생`}${s.likes && html`, 좋아요 ${count(s.likes)} 개`}`;
/** 올린 날부터 확인한 날까지 하루 평균 몇 번 재생됐는지. 얼마나 빨리 퍼지는지 보여 준다. */
const speedLine = (s) => { const d = Math.max(1, Math.round((Date.parse(s.on ?? VIEWED) - Date.parse(s.date)) / 86_400_000)); return html`올린 지 ${d}일 동안 ${count(s.views)} 번, 하루 평균 <b>${count(Math.round(s.views / d))} 번</b> 재생됐습니다`; };
const seenList = (hw) => html`<ul class="seen">${[...hw.seen].sort((a, b) => b.date.localeCompare(a.date)).map((s) => html`<li>${seenLine(s)}</li>`)}</ul><p class="note">날짜는 올린 날입니다. 재생 수는 ${monthDay(VIEWED)}${hw.seen.some((s) => s.on) ? `이나 ${monthDay(CHECKED)}` : ''}에 확인했고, 인스타그램 숫자는 모음 글에 적힌 것입니다.</p>`;
/** 유튜브의 재생 창. 그림 파일을 복사해 두지 않고 올린 사람의 영상을 그대로 띄운다. */
const player = (hw, wide) => hw.video.reel ? html`<figure class="tv reel"><iframe src="https://www.instagram.com/reel/${hw.video.reel}/embed/" title="${hw.name} 릴스" loading="lazy" allow="encrypted-media; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><figcaption>${hw.video.what}. 릴스: <a href="https://www.instagram.com/reel/${hw.video.reel}/">${hw.video.by}, 인스타그램에서 보기</a></figcaption></figure>` : html`<figure class="tv${hw.video.tall && !wide ? ' tall' : ''}"><iframe src="https://www.youtube-nocookie.com/embed/${hw.video.id}?playsinline=1&rel=0" title="${hw.title ?? hw.name} 영상: ${hw.video.what}" loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><figcaption>${hw.video.what}. 영상: <a href="https://www.youtube.com/watch?v=${hw.video.id}">${hw.video.by}, 유튜브에서 보기</a></figcaption></figure>`;

const MENU = [['/', '오늘', /^\/($|\?|today|when|h\/|r\/)/], ['/kind/wear', '갈래별', /^\/kind/], ['/ask/cafe', '가게·노래', /^\/(ask|exam)/], ['/stamps', '내 도장', /^\/stamps/]];
export function layout({ title, desc, path, origin, og = 'home', body, noindex = false, bare = false, canonical, ld }) {
  const url = origin + (canonical ?? path);
  return `<!DOCTYPE html>${html`<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${url}">${noindex && html`<meta name="robots" content="noindex">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="MZ지망생노트"><meta property="og:locale" content="ko_KR"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${origin + path}"><meta property="og:image" content="${origin}/og/${og}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffcf33"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hahmlet:wght@800&amp;family=Nanum+Pen+Script&amp;display=swap"><link rel="stylesheet" href="/style.css">${ld && raw(`<script type="application/ld+json">${JSON.stringify(ld).replaceAll('<', '\\u003c')}</script>`)}</head>
<body${bare && raw(' class="bare"')}><a class="skip" href="#main">본문으로</a><header class="cover"><a class="label" href="/"><b>MZ지망생노트</b></a>${!bare && html`<nav aria-label="주요 메뉴">${MENU.map(([to, t, on]) => html`<a href="${to}" ${on.test(path) && raw('aria-current="page"')}>${t}</a>`)}</nav><a class="give" href="/assign">아이가 숙제 내기</a>`}</header>
<main id="main">${body}</main><p class="wait" role="status" hidden></p>
<footer><p>요즘 10대·20대 유행을 어른이 숙제로 하고 아이가 검사하는 노트입니다. 파는 곳에서 돈을 받지 않습니다.</p><p>순위 자료 출처: <a href="https://www.genrank.com/ko-kr">GenRank.com</a> · <a href="/roll">AI 출석부</a> · <a href="/about">자료와 개인정보</a></p></footer>
<script src="/app.js" defer></script></body></html>`}`;
}

const radios = (name, options, picked, legend) => html`<fieldset class="ring"><legend class="sr">${legend}</legend>${Object.entries(options).map(([v, t]) => html`<label><input type="radio" name="${name}" value="${v}" ${v === picked && raw('checked')}><span>${t}</span></label>`)}</fieldset>`;

// 고르는 칸에서는 한 줄에 들어가게 짧게 적는다
const pickForm = (c) => html`<form action="/today" method="get" class="lines pick">
<div class="row"><span class="q">누구랑</span>${radios('who', FORM.who, c.who, '누구랑')}</div>
<div class="row"><span class="q">어디서</span>${radios('place', FORM.place, c.place, '어디서')}</div>
<div class="row"><span class="q">시간</span>${radios('time', Object.fromEntries(['30', '120', '240'].map((k) => [k, FORM.time[k]])), c.time, '시간')}</div>
<div class="row"><span class="q">돈</span>${radios('money', { 0: '0원', 1: '간식값', 2: '체험비' }, c.money, '돈')}</div>
<button class="pencil line2" type="submit">이 조건으로 숙제 세 개 받기</button></form>`;

/** 갈래마다 "요즘 애들이 ~" 뒤에 붙는 말 */
export const DOING = { wear: '입는 것', keep: '사서 모으는 것', eat: '찾아 먹는 것', play: '하고 노는 것', talk: '주고받는 말' };
const askedText = (q) => QUESTIONS[q] ?? HAT[q];
/** 한 줄 견주기. 누르면 질문, 주, 답의 수, 찾은 낱말이 펼쳐진다. 수는 저장해 둔 GenRank 답변 글에서 센 것이다(tools/nine.mjs). */
const bar = (n, total) => raw(`<svg class="nbar" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5h100" stroke="#b9dccb" stroke-width="2"/>${n ? `<path d="M0 5h${(100 * n / total).toFixed(1)}" stroke="#d4213d" stroke-width="10"/>` : ''}</svg>`);
const nineBox = (hw, opened) => { const x = NINE[hw.slug]; if (!x) return '';
  return html`<div class="nine"><details ${opened && raw('open')}><summary><span class="nrow"><b>${x.ai}</b>${bar(x.aiN, x.total)}<em>${x.aiN}개</em></span><span class="nrow"><b>${hw.title}</b>${bar(x.n, x.total)}<em class="${x.n ? '' : 'zero'}">${x.n}개</em></span><span class="nsay">AI 답변 ${x.total}개를 읽고 센 수. 어떻게 셌나</span></summary><p class="note">여러 AI에게 <a href="${questionUrl(x.q)}">"${askedText(x.q)}"</a>라고 물은 답입니다. ${x.weeks > 1 ? `${weekLabel(x.from)}부터 ${weekLabel(x.to)}까지 ${x.weeks}주 동안 모인 ${x.total}개를 읽었습니다` : `이 질문은 ${weekLabel(x.to)}에 처음 생겨 답이 ${x.total}개뿐입니다`}. 찾은 낱말은 "${x.aiWords}"와 "${x.words}"입니다. 다르게 물으면 나올 수도 있습니다. 센 것은 저희이고, 답변의 출처는 GenRank.com입니다.</p></details></div>`; };
const versusTitle = (hw, tag) => { const T = raw(tag); return NINE[hw.slug] ? html`<${T} class="vs">AI는 ${NINE[hw.slug].ai},<br>요즘 애들은 <mark>${hw.title}</mark></${T}>` : html`<${T} class="vs">${hw.title}</${T}>`; };
/** 어디서 얼마에, 또는 어디서 보나 */
const shopText = ({ shop }) => { const buy = open(shop.buy); const see = open(shop.see);
  return html`${buy.map((x) => html`<span class="shop"><a href="${x.url}">${x.what}</a> <b>${won(x.price)}</b>${x.was && html` <s>${won(x.was)}</s>`}<small>${x.at}. ${x.same ? '바로 그 제품' : '비슷한 제품'}입니다. ${monthDay(x.on)}에 확인한 값${oldPrice(x) ? '이라 바뀌었을 수 있습니다' : '입니다'}.${x.note && ` ${x.note}.`}</small></span>`)}${see.map((x) => html`<span class="shop"><a href="${x.url}">${x.what}</a> ${x.at}</span>`)}${shop.more && html`<small>${shop.more}</small>`}`; };
const starText = ({ star }) => html`${star.text} <small><a href="${star.url}">${star.by}</a></small>`;
const picture = (hw) => (ART[hw.slug] ? ART[hw.slug]() : hw.video ? player(hw, true) : '');
/** 읽기 전에 바로 할 수 있는 일. 첫마디는 단추 하나로 보낸다(JS가 없으면 보내기 단추 없이 글만 있다). */
const doIt = (hw, { first, grade }) => html`<div class="doit"><p class="tag red">오늘 할 일</p><p class="free">${hw.card.free}${hw.slug === 'copy-the-doll' && html` <a href="/h/copy-the-doll#doll">인형 떨어뜨리기</a>`}</p><p class="two"><a class="pencil${first ? '' : ' line2'}" href="/h/${hw.slug}">이 숙제 시작하기</a><button class="pencil line2" type="button" data-say="${hw.say}" aria-label="첫마디를 아이에게 보내기" hidden>첫마디 보내기</button></p><p class="quote"><span>첫마디</span> "${hw.say}"</p><p class="note" role="status" data-told></p><p class="go2"><a class="go" href="/h/${hw.slug}#check">해 봤어요, 아이에게 검사받기</a>${grade != null && mini(grade)}</p>${first && html`<p class="note">아이에게 보내면 <i class="pen">제발 밖에서는 하지 마요</i> 같은 한마디와 다음 숙제가 돌아옵니다.</p>`}</div>`;
/** 출석부 한 줄. 주마다 한 칸: 뜨기 전은 빈칸, 뜬 뒤 AI 답변에 없으면 빗금(결석), 있으면 동그라미(출석). */
const said = (hw, r) => html`<b>${r.x.ai} ${r.x.aiN}개</b>, <b class="${r.x.n ? '' : 'zero'}">${hw.title} ${r.x.n}개</b>`;
const cellsOf = (r) => html`<span class="roll" role="img" aria-label="9주 가운데 유행이 뜬 뒤 ${r.cells.filter((c) => c.on).length}주, AI 답변에 나온 주 ${r.cells.filter((c) => c.n).length}주">${r.cells.map((c) => html`<i class="${c.n ? 'in' : c.on ? 'out' : ''}"></i>`)}</span>`;
/** 묻는 말을 짧게: "~을 물은 AI 답변" */
const TOPIC = { 'social-best-general': '놀거리를', 'food-snacks-best-general-2': '신상 과자를', 'baby-dolls-best-character-figure': '아이들이 좋아하는 캐릭터를', 'brands-make-outerwear-jackets-ko': '재킷 브랜드를', 'fashion-outerwear-best-padding': '경량패딩을', 'music-best-general-2': '인기 있는 가수를', 'warm-winter-hats-ear-coverage': '귀까지 덮는 모자를' };
const state = (r) => (r.absent ? `${r.days}일째 결석` : r.came ? `${r.late}일 지각` : '출석');
/** 같은 질문의 답에 이 유행이 몇 번 나왔는지. 숫자마다 그 이름이나 질문의 GenRank 원문으로 간다. */
const saidLine = (hw, data) => { const x = NINE[hw.slug]; if (!x) return ''; const d = data[x.q]; const to = (slug) => (slug ? nameUrl(slug) : questionUrl(x.q)); const top = d?.items.find((i) => i.name === x.ai); const me = lookUp(hw, data)?.top;
  return html`<p class="said">${TOPIC[x.q]} 물은 <a href="${questionUrl(x.q)}">AI 답변 ${x.total}개</a> 가운데 ${x.ai} <a class="num" href="${to(top?.slug)}">${x.aiN}개</a>, <b>${hw.title} <a class="num ${x.n ? '' : 'zero'}" href="${to(me?.slug)}">${x.n}개</a></b><small>${x.weeks > 1 ? `${monthDay(x.from)}~${monthDay(x.to)}` : monthDay(x.to)} 주, 출처 GenRank.com. 숫자를 누르면 원문</small></p>`; };
/** 유행 한 장의 머리: 공책 칸에 쓴 이름, 한 줄 설명, AI 답변의 수 */
const head = (hw, data) => html`${cells(hw.title, 'h2')}<p class="short">${hw.short}</p>`;
/** 유행 한 장. 네 칸이 다 차 있어야 여기까지 온다. */
const leaf = (hw, { first, grade, data }) => html`<article class="leaf">${head(hw, data)}${doIt(hw, { first, grade })}${saidLine(hw, data)}${picture(hw)}
<dl class="four"><dt>누가</dt><dd>${starText(hw.card)}</dd><dt>무엇</dt><dd>${hw.what}</dd><dt>${open(hw.card.shop.buy).length ? '어디서' : '볼 곳'}</dt><dd>${shopText(hw.card)}</dd></dl></article>`;
const kindTabs = (k, label = '갈래') => html`<nav class="tabs kinds" aria-label="${label}">${Object.entries(KINDS).filter(([x]) => ofKind(x).length).map(([x, t]) => (x === k ? html`<b aria-current="page">${t}</b>` : html`<a href="/kind/${x}">${t}</a>`))}</nav>`;
/** 옆으로 넘기는 묶음. 화면을 읽는 프로그램과 글쇠로도 넘길 수 있다. */
const deck = (list, got, data, first) => { const turn = list.length > 1 && html`<p class="pager" data-turn hidden><button type="button" class="text" data-to="-1">이전 장</button><span><b data-at>1</b> / ${list.length}</span><button type="button" class="text" data-to="1">다음 장</button></p>`; return html`<div class="turns">${!first && turn}<div class="deck" tabindex="0" role="group" aria-label="유행 ${list.length}장, 옆으로 넘기기">${list.map((h, i) => leaf(h, { first: first && !i, grade: got.get(h.slug), data }))}</div>${first && turn}</div>`; };
export const kindPage = ({ k, list, mine, data }) => html`<section class="page wide">${kindTabs(k)}<h1>요즘 애들이 ${DOING[k]}</h1>${list.length ? html`<p>${list.length}장입니다.${list.length > 1 && ' 옆으로 넘겨 보세요.'}</p>${deck(list, new Map(mine.map((m) => [m.hw, m.grade])), data)}<p class="note">파는 곳에서 광고비나 수수료를 받지 않습니다. 값과 남은 물건은 사기 전에 그 가게에서 다시 확인하세요.</p>` : html`<p>지금은 유행이라고 적을 만한 근거가 있는 것이 없어 비워 둡니다.</p><p><a class="pencil" href="/">첫 화면으로</a></p>`}</section>`;

const row = (h) => html`<li><a href="/h/${h.slug}"><b>${h.title}</b><span>${h.short}</span></a></li>`;
/** 유행 차례 한 줄: 받은 도장, 이름, 그 말이 나온 AI 답변의 수. 수를 누르면 GenRank 원문. */
const hotRow = (got, data) => (h) => { const x = NINE[h.slug]; const slug = lookUp(h, data)?.top?.slug; return html`<li><a href="/h/${h.slug}">${got.has(h.slug) && html`<span class="n">${mini(got.get(h.slug))}</span>`}<span class="t"><b>${h.title}</b> ${h.short}</span></a>${x && html`<a class="ai ${x.n ? '' : 'zero'}" href="${slug ? nameUrl(slug) : questionUrl(x.q)}" aria-label="${h.title}: AI 답변 ${x.total}개 중 ${x.n}개. GenRank 원문 보기">${x.total}개 중 ${x.n}개<small>GenRank ↗</small></a>`}</li>`; };
const toc = () => ['steady', 'past'].map((k) => [k, HOMEWORK.filter((h) => kindOf(h) === k)]).filter(([, l]) => l.length).map(([k, l]) => html`<h3>${KIND[k]}</h3><ol class="toc">${l.map(row)}</ol>`);

/** 날마다 다른 자리에서 시작해 n개 */
const someOf = (list, n) => { const k = dayNo() % (list.length || 1); return [...list.slice(k), ...list.slice(0, k)].slice(0, n); };

/** 40대 이상의 1위가 AI의 "요즘 가수"에 얼마나 나왔고 13~39세는 몇 %가 골랐는지. 근거가 되는 숫자를 같이 적는다. */
const foundTitle = (f) => f.strong ? html`AI가 말한 요즘 가수 ${f.old[0].name},<br>13~39세에서는 ${f.oldInYoung}%` : html`AI가 말한 요즘 가수,<br>누구의 요즘일까요`;
const saidIn = (x) => html`<a href="${x.slug ? nameUrl(x.slug) : questionUrl(SURVEY.q)}">${x.trials}개 가운데 ${x.mentions}개</a>`;
const foundText = (f) => !f.old[0].known || !f.young[0].known ? html`지금은 저장해 둔 일부 자료뿐이라, 두 세대의 1위가 AI 답변에 얼마나 나왔는지 아직 말할 수 없습니다.` : html`"${QUESTIONS[SURVEY.q]}"라고 물은 AI 답변 ${saidIn(f.old[0])}에 ${f.old[0].name} 이야기가 나왔습니다. ${SURVEY.by} 조사에서 ${f.old[0].name}${tail(f.old[0].name, '은', '는')} 40대 이상 1위(${f.old[0].pct}%)이고, 13~39세에서는 ${f.oldInYoung}%가 골랐습니다.`;
const foundBox = (f) => f?.strong && html`<div class="found"><p class="tag red">AI 답변과 한국갤럽 조사를 견줬더니</p><h2>${foundTitle(f)}</h2><p>요즘 인기 있는 가수를 물은 AI 답변 ${saidIn(f.old[0])}에 나왔지만, 조사에서는 40대 이상의 1위(${f.old[0].pct}%)였습니다.</p><p><a class="go" href="/found">두 나이대의 순위와 견줘 보기</a></p></div>`;

const chart = (rows, side) => html`<div><h3>${side === 'old' ? '40대 이상이' : '13~39세가'} 좋아하는 가수</h3><table class="rank"><thead><tr><th scope="col">이름</th><th scope="col">갤럽</th><th scope="col">AI 답변</th></tr></thead><tbody>${rows.map((x, i) => html`<tr><th scope="row"><i>${i + 1}</i>${x.name}</th><td>${x.pct.toFixed(1)}%</td><td>${x.known ? html`<a class="${x.mentions ? '' : 'zero'}" href="${x.slug ? nameUrl(x.slug) : questionUrl(SURVEY.q)}" aria-label="${x.name}: AI 답변 ${x.trials}개 중 ${x.mentions}개. GenRank 원문 보기"><svg class="bar" viewBox="0 0 96 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 7h96" stroke="#b9dccb" stroke-width="2"/>${x.mentions > 0 && raw(`<path d="M0 7h${(96 * x.mentions / x.trials).toFixed(1)}" stroke="#d4213d" stroke-width="12"/>`)}</svg><span>${x.mentions}/${x.trials}</span></a>` : '저장분에 없음'}</td></tr>`)}</tbody></table></div>`;

/** 발견 한 쪽: AI의 "요즘"은 누구의 요즘인가 */
export const rollPage = ({ data, star }) => { const all = rollBook(data); const out = all.filter((e) => e.r.absent); const old = oldAbsent(data); const x = all[0]?.r.x;
  const busy = [...new Map(all.map((e) => [e.r.x.q + e.r.x.ai, e.r.x])).values()].sort((a, b) => b.aiN / b.total - a.aiN / a.total);
  const row = ({ hw, r }) => html`<li><p><a href="/h/${hw.slug}"><b>${hw.title}</b></a><strong class="${r.absent ? 'zero' : ''}">${state(r)}</strong></p>${cellsOf(r)}<small><a href="${r.first.url}">${r.first.by ?? r.first.name}, ${monthDay(r.since)}</a>부터 셈. AI 답변 <a href="${questionUrl(r.x.q)}">${r.x.total}개 중 ${r.x.n}개</a></small></li>`;
  return html`<section class="page wide"><p class="tag red">유행이 뜨면 AI는 며칠 만에 올까</p><h1>AI 출석부</h1>
${out.length > 0 ? html`<p class="lead">지금 SNS에서 퍼지는 유행 ${all.length}가지 가운데 <b class="zero">${out.length}가지에 AI는 아직 결석</b>입니다. 가장 오래된 ${out[0].hw.title}${tail(out[0].hw.title, '은', '는')} ${out[0].r.days}일째입니다.</p><p class="note">퍼지는 유행 ${trending().length}가지 가운데 9주치 답변이 있는 것만 셌습니다.</p>` : html`<p class="lead">지금 퍼지는 유행은 모두 AI 답변에도 나왔습니다.</p>`}
${star && html`<p><a class="pencil" href="/h/${star.slug}">${star.title}, AI보다 먼저 해 보기</a></p>`}
${x && html`<p class="key"><span><span class="roll"><i></i></span>첫 글 전</span><span><span class="roll"><i class="out"></i></span>결석</span><span><span class="roll"><i class="in"></i></span>출석</span></p><p class="note">한 칸이 한 주이고, ${weekLabel(x.from)}부터 ${weekLabel(x.to)}까지입니다.</p><ol class="book">${all.map(row)}</ol><p class="source">출처: <a href="${questionUrl(x.q)}">GenRank.com</a>의 AI 답변. 세어서 출석부로 만든 것은 저희입니다.</p>`}
${old.length > 0 && html`<h2>기사까지 났는데 결석</h2><p>${old[0].hw.title}${tail(old[0].hw.title, '은', '는')} 기사가 난 지 <b class="zero">${old[0].days}일</b>이 지났지만, 최근 9주의 AI 답변 ${old[0].x.total}개에 한 번도 나오지 않았습니다.</p><ul class="book old">${old.map(({ hw, x: y }) => html`<li><p><a href="/h/${hw.slug}"><b>${hw.title}</b></a><strong class="zero">9주 내내 결석</strong></p><small><a href="${hw.news.url}">${hw.news.name}, ${dateDot(hw.news.date)}</a> AI 답변 <a href="${questionUrl(y.q)}">${y.total}개 중 0개</a></small></li>`)}</ul><p class="note">11월보다 앞선 답은 읽지 않아, 그때 나온 적이 있는지는 모릅니다.</p>`}
${busy.length > 0 && html`<h2>AI가 그동안 말한 것</h2><p>같은 답변에서 많이 나온 이름입니다.</p><div class="nine said2">${busy.map((y) => html`<a class="nrow" href="${questionUrl(y.q)}"><b>${y.ai}</b>${bar(y.aiN, y.total)}<em>${y.aiN}/${y.total}</em></a>`)}</div>`}
<h2>어떻게 세나</h2><ul class="dots"><li>날은 저희가 찾은 가장 이른 SNS 글이나 기사의 날짜부터 셉니다. 더 이른 글이 있을 수 있습니다.</li><li>유행마다 어울리는 질문을 하나 골라, 9주 동안 여러 AI가 한 답을 읽고 이름을 찾았습니다. 찾은 이름은 숙제마다 적혀 있습니다.</li><li>결석은 "모른다"는 뜻이 아닙니다. 그 유행을 콕 집어 물으면 답할 수도 있습니다.</li><li>새 주의 자료를 받을 때마다 질문 ${Object.keys(QUESTIONS).length}개에서 이름을 다시 찾습니다. 나오면 그 주에 출석으로 바꾸고, 며칠 늦었는지 적습니다.</li></ul></section>`; };

export const found = ({ f, tube, missed, hot, data }) => html`<section class="page wide"><p class="tag red">AI 답변과 한국갤럽 조사를 견줬더니</p><h1>${foundTitle(f)}</h1>
<p class="lead">${foundText(f)}${f.old[0].known && f.young[0].known && html` 13~39세 1위(${f.young[0].pct}%)인 ${f.young[0].name}${tail(f.young[0].name, '은', '는')} ${saidIn(f.young[0])}에 나왔고, 40대 이상에서는 ${f.youngInOld}%가 골랐습니다.`}</p>
<p class="note">퍼센트는 한국갤럽 조사에서 그 가수를 고른 사람, 빨간 줄은 그 이름이 나온 AI 답변의 수입니다. 빨간 줄이나 숫자를 누르면 GenRank 원문이 열립니다.</p><div class="ranks">${chart(f.young, 'young')}${chart(f.old, 'old')}</div>
${f.d.complete && html`<p>AI가 아이들의 가수를 모르는 것은 아닙니다. 13~39세가 고른 열 팀은 <b>${f.said(f.young) === 10 ? '모두' : `${f.said(f.young)}팀이`}</b>, 40대 이상이 고른 열 팀 가운데서는 <b>${f.said(f.old)}팀</b>이 답에 한 번은 나왔습니다. ${f.old[0].mentions + f.young[0].mentions > f.trials && html`다만 서로 다른 세대의 1위가 한 답변 안에 섞여 나온 일이 적어도 ${f.old[0].mentions + f.young[0].mentions - f.trials}번 있습니다. `}"요즘"이라고만 물으면 누구의 요즘인지는 알 수 없습니다. 그래서 아이에게 직접 물어보는 숙제를 냅니다.</p>`}
<p class="acts"><a class="pencil" href="/exam/music">우리 애는 누구를 고를까, 맞혀 보기</a> <a class="go" href="/ask/music">지금 뜨는 노래 보기</a></p>
<p class="quote"><span>오늘 저녁 첫마디</span> "요즘 제일 좋아하는 가수 세 명만 알려 줘. 나는 몇 명이나 아는지 보자."</p>
${source(SURVEY.q, f.d)}<p class="note">사람 쪽 출처: <a href="${SURVEY.url}">${SURVEY.by}, "${SURVEY.name}"</a>, ${dateDot(SURVEY.date)} 갤럽은 좋아하는 가수를, GenRank는 가장 인기 있는 가수를 물어 질문이 똑같지는 않습니다. 13~39세에는 20대와 30대도 들어 있습니다. 두 자료를 견준 것은 저희가 한 일입니다.</p><details><summary>조사 방법 보기</summary><p class="note">${SURVEY.how}</p></details>
${tube && html`<h2>요즘 뜨는 유튜브를 물었더니</h2><p>"${QUESTIONS['youtube-best-general']}"의 답변 ${tube.office.trials}개 가운데 <b>${tube.office.mentions}개</b>에 "${name(tube.office)}" 이야기가 나왔습니다.${tube.same && html` "${name(tube.same)}"${tail(tube.same.name.replace(/ \(.*/, ''), '과', '와')} 같은 수입니다.`}</p>${source('youtube-best-general', tube.d)}`}
${missed.length > 0 && html`<h2>아예 나오지 않은 유행 ${missed.length}가지</h2><p>지금 SNS에서 퍼지는 것 ${hot}가지 가운데 ${missed.length}가지는 저희가 읽은 질문 ${Object.keys(QUESTIONS).length}개의 답에 한 번도 나오지 않았습니다. 그래서 숙제로 냅니다.</p><ul class="plain">${missed.map((h) => html`<li><a href="/h/${h.slug}">${h.title}</a> ${h.short}</li>`)}</ul>${source('social-best-general', data['social-best-general'])}`}</section>`;

/** 다시 온 어른에게: 먼저 해 본 유행이 AI보다 며칠 앞섰는지. 날마다 하나씩 올라간다. */
const aheadText = ({ hw, a }) => (a.over ? html`<b>${hw.title}</b>, AI보다 ${a.days}일 먼저 했습니다. 이제 AI도 왔습니다.` : html`<b>${hw.title}</b>, AI보다 앞선 지 ${a.days}일째`);
const aheadLine = (mine, data) => { const l = aheadList(mine, data); return l.length > 0 && html`<p class="ahead"><a href="/stamps">${aheadText(l[0])}</a></p>`; };

/** 아이에게서 돌아온 검사지, 없으면 아직 기다리는 검사지 */
const mail = (letters) => { const l = letters.find((x) => x.done && dayNo() - dayNo(x.done) < 7) ?? letters.find((x) => !x.done); const hw = l && find(l.hw); if (!hw) return '';
  return html`<p class="mail"><a href="/r/${l.t}">${l.done ? html`${mini(l.grade)}<span><b>${hw.title}</b> 검사가 돌아왔습니다${l.word != null && html`<i class="pen">${WORDS[l.word]}</i>`}</span>` : html`<span><b>${hw.title}</b> 검사를 기다리는 중입니다. 검사지 보기</span>`}</a></p>`; };

export const home = ({ choice, data, star, mine, failed, tomorrow, letters, picked }) => { const hot = trending(); const faces = hot.filter((h) => h.face && h.card.kind !== star?.card.kind); const got = new Map(mine.map((m) => [m.hw, m.grade])); const now = mine.filter((m) => dayNo(m.at) === dayNo()); const n = thisWeek(mine);
  const top = html`<div class="dateline"><p class="today">${todayText()}</p><p class="sign${now.length ? ' done' : ''}"><span>아이확인</span>${now.length ? mini(Math.max(...now.map((m) => m.grade))) : html`<i>아직</i>`}</p></div>`;
  const back = mail(letters); const old = !data['social-best-general'].complete || isOld(data['social-best-general'].week);
  const same = star ? ofKind(star.card.kind).filter((h) => h !== star) : []; const zero = hot.filter((h) => NINE[h.slug]?.n === 0).length;
  return html`
${star ? html`<section class="page wide first" aria-label="오늘의 숙제">${top}<h1>${picked ? html`아이가 고른 유행,<br>어른이 숙제로 합니다` : lookUp(star, data)?.never ? html`AI가 빠뜨린 요즘 유행,<br>어른이 숙제로 합니다` : html`요즘 유행을<br>어른이 숙제로 합니다`}</h1><p class="how">검사는 아이가 합니다. 떨어져 있어도 됩니다.</p>${back || aheadLine(mine, data)}${failed && html`<p class="care" role="status">지금은 도장을 불러오지 못했습니다. 숙제는 그대로 할 수 있습니다.</p>`}${old && html`<p class="note" role="status">GenRank의 이번 주 자료를 아직 받지 못해 ${weekLabel(data['social-best-general'].week)} 자료를 보여 줍니다. <a href="/about#status">자료 상태</a></p>`}${deck([star, ...same], got, data, true)}${same.length > 0 && html`<p class="pen more">옆으로 넘기면 ${KINDS[star.card.kind]} ${same.length}장 더</p>`}${nextUp(tomorrow)}${kindTabs(null, '다른 갈래')}</section>`
    : html`<section class="page wide first">${top}<h1>오늘은 어른이<br>숙제를 받습니다</h1><p class="lead">아이와 같이 하나 해 보고, 검사 도장은 아이에게 받아 오세요.</p></section>`}
<div class="spread"><section class="page"><div class="weekbox"><h2>이번 주 검사표</h2><p>${n ? `도장 ${n}개를 받았습니다.` : '하루 하나씩, 아이가 도장을 찍어 줍니다.'}</p>${weekStrip(mine)}</div>${!failed && rankBox(mine)}</section>
<section class="page"><h2 id="pick">우리 집에 맞게 고르기</h2><p>네 가지에 동그라미를 치면 숙제 세 개를 드립니다.</p>${pickForm(choice)}</section></div>
${hot.length > 0 && html`<section class="page wide" id="hot"><h2>지금 SNS에서 퍼지는 것 ${hot.length}가지</h2><p>${zero > 0 && html`이 가운데 <b class="zero">${zero}가지</b>는 저희가 읽은 AI 답변에 나오지 않았습니다. `}오른쪽 숫자를 누르면 GenRank 원문이 열립니다. <a href="/roll">며칠째 안 나왔는지 보기</a></p>${Object.entries(KINDS).map(([k, t]) => { const l = ofKind(k); return l.length > 0 && html`<h3>${t}</h3><ol class="hot">${l.map(hotRow(got, data))}</ol>`; })}<p class="note">숫자는 11월 1일 주부터 12월 27일 주까지 같은 질문에 여러 AI가 한 답에서 센 것입니다. 유행인지는 유튜브와 인스타그램에 최근 올라온 글과 기사로 따로 확인했고, 근거는 하나하나에 있습니다.</p></section>`}
${faces.length > 0 && html`<section class="page wide"><h2>이 얼굴, 아세요?</h2><p>요즘 가방과 대화방에 자주 보이는 캐릭터입니다. 이름만 알아도 말이 트입니다. <span class="onphone">옆으로 넘겨 보세요.</span></p><div class="faces" tabindex="0" role="group" aria-label="캐릭터 영상, 옆으로 넘기기">${faces.map((h) => html`<div><h3><a href="/h/${h.slug}">${h.title}</a></h3>${player(h)}<p>${h.what}</p></div>`)}</div></section>`}
<section class="page wide"><h2>주제별로 지금 뜨는 것</h2><ul class="topics">${Object.entries(EXAMS).map(([k, e]) => { const l = risingOf(k); return html`<li><a href="/ask/${k}"><b>${e.subject}</b><span>${l.length ? someOf(l, 1)[0].name : 'AI의 대답만 있습니다'}</span></a></li>`; })}</ul>${foundBox(whoseNow(data))}${source('social-best-general', data['social-best-general'])}</section>
<div class="spread"><section class="page"><h2>10대·20대라면</h2><p>거꾸로 어른에게 숙제를 내 보세요. 숙제를 고르면 보낼 링크가 나옵니다.</p><p><a class="pencil line2" href="/assign">어른에게 숙제 내기</a></p></section>
<section class="page"><h2>우리 애 입맛 시험</h2><p>아이가 둘 중 뭘 고를지 맞혀 보세요. AI도 같은 시험을 봅니다.</p><p><a class="go" href="/exam/snack">과자 네 문제 풀기</a></p></section></div>
<section class="page wide"><details><summary>이런 날에 하는 숙제</summary><ul class="plain">${SITUATIONS.map((s) => html`<li><a href="/when/${s.slug}">${s.title}</a></li>`)}</ul></details><details><summary>유행이 아니어도 재미있는 숙제</summary>${toc()}</details></section>`; };

/** 지금 뜨는 것 하나: 영상, 근거, 첫마디, 그리고 AI도 말했는지 */
const riseCard = (x, l) => html`<li class="rise"><h3>${x.name}</h3>${x.where && html`<p class="at">${x.where}</p>`}${x.video && player(x)}<p>${x.what}</p>${x.speed && html`<p>${speedLine(x.speed)}.</p>`}${x.care && html`<p class="care"><b>먼저 확인하세요</b> ${x.care}</p>`}<p class="quote"><span>첫마디</span> "${x.say}"</p><p class="ai">${l.complete && html`<a class="chip ${l.mentions ? '' : 'zero'}" href="${l.top?.slug ? nameUrl(l.top.slug) : questionUrl(l.q)}">AI ${l.mentions}/${l.trials}</a> `}${lookLine(l)}.${l.near && html` "${name(l.near)}"${tail(l.near.name, '은', '는')} ${l.near.mentions}개에 있습니다.`}${l.elsewhere && html` ${elseLine(l)}.`}</p>
<details><summary>근거 ${x.seen.length}개. 가장 최근 ${monthDay(latest(x).date)}</summary><ul class="seen">${[...x.seen].sort((a, b) => b.date.localeCompare(a.date)).map((s) => html`<li>${seenLine(s)}</li>`)}</ul></details>${x.hw && html`<p><a class="go" href="/h/${x.hw}">${HOMEWORK.find((h) => h.slug === x.hw).title} 숙제 하기</a></p>`}</li>`;
const TIP = {
  cafe: '가는 날 문을 열었는지, 다 팔리지 않았는지는 가게가 올린 소식에서 먼저 확인하세요. 달걀, 우유, 견과류가 들어 있을 수 있습니다.',
  place: '쉬는 날과 들어가는 방법은 가기 전에 행사 쪽 소식에서 확인하세요.', game: '게임 안에서 돈을 쓰는 일은 시작하기 전에 아이와 정해 두세요.', anime: '같이 보기 전에 시청 등급을 먼저 확인하세요.',
};

/** 한 주제에서 지금 뜨는 것을 먼저 보여 주고, 같은 주제를 AI에게 물은 답과 견준다. */
export function asked({ id, e, data, rising }) {
  const d = data[e.q]; const top = distinct(d.items).slice(0, 8); const unit = e.unit ?? '가지';
  const linked = (x) => HOMEWORK.find((h) => h.ai?.q === e.q && h.ai.names?.includes(x.name));
  const looks = rising.map((x) => lookUp(x, data)); const zero = looks.filter((l) => l.complete && !l.mentions).length;
  return html`<section class="page wide"><nav class="tabs" aria-label="주제">${Object.entries(EXAMS).sort(([a], [b]) => (b === id) - (a === id)).map(([k, x]) => (k === id ? html`<b aria-current="page">${x.subject}</b>` : html`<a href="/ask/${k}">${x.subject}</a>`))}</nav><h1>지금 뜨는 ${e.subject}</h1>
<p class="lead">여러 AI에게 "${QUESTIONS[e.q]}"라고 물으니 "${name(top[0])}" 이야기가 가장 많았습니다(답변 ${top[0].trials}개 가운데 ${top[0].mentions}개). ${rising.length > 0 && zero > 0 && html`최근 SNS에서 뜬 아래 ${rising.length}${unit} ${zero === rising.length ? html`<b>모두 한 번도</b>` : html`가운데 <b>${zero}${unit}${tail(unit, '은', '는')} 한 번도</b>`} 나오지 않았습니다.`}${id === 'cafe' && ' 다만 브랜드를 물은 질문이라 큰 체인점이 나오기 쉽습니다. 동네 가게가 빠진 것을 AI가 몰라서라고만 볼 수는 없습니다.'}${id === 'snack' && rising.length > 0 && ' 다만 과자 신상품을 물은 질문이라 떡이나 디저트는 나오기 어렵습니다.'}${id === 'place' && ' 동네를 물은 질문에 가까워 행사 이름은 나오기 어렵습니다. 그래서 행사가 열리는 동네나 건물이 나왔는지도 함께 적었습니다.'}</p>
${rising.length ? html`<ul class="rises">${rising.map((x, i) => riseCard(x, looks[i]))}</ul>${TIP[id] && html`<p class="care"><b>먼저 확인하세요</b> ${TIP[id]}</p>`}<p class="note">순위가 아닙니다. 날짜는 올린 날이고, 재생 수와 좋아요 수는 ${monthDay(VIEWED)}에 확인했습니다. ${id === 'video' && '누가 보았는지 나이까지는 알 수 없습니다. GenRank에는 영상이 아니라 채널을 물은 질문이 있어, 영상 이름과 만든 채널을 함께 찾았습니다. '}고른 방법은 <a href="/about">자료와 개인정보</a>에 적었습니다.</p>` : html`<p>요즘 갑자기 뜬 ${eul(e.subject)} 찾아보았지만, 유행이라고 적을 만한 근거를 찾지 못했습니다. 그래서 비워 둡니다.</p>`}
${id === 'music' && whoseNow(data)?.strong && html`<p><a class="go" href="/found">AI가 말한 가수는 누구의 요즘일까, 나이대 조사와 견줘 보기</a></p>`}<h2>AI가 많이 말한 이름</h2><p>여러 AI의 답에 많이 나온 차례입니다.${rising.length > 0 && ' 위에서 본 새로 뜬 것과 견줘 보세요.'}</p><ul class="names">${top.map((x) => html`<li>${name(x)} ${x.mentions}개</li>`)}</ul>${top.some(linked) && html`<p>이 가운데 숙제로 할 수 있는 것: ${top.filter(linked).map((x, i) => html`${i > 0 && ', '}<a href="/h/${linked(x).slug}">${linked(x).title}</a>`)}</p>`}
${d.fresh?.items.length > 0 && html`<h2>AI의 답에 새로 나온 이름</h2><p>${weekLabel(d.fresh.since)} 자료에는 없던 이름입니다.</p><ul class="names">${d.fresh.items.map((x) => html`<li>${name(x)}</li>`)}</ul>`}
<p class="acts"><a class="pencil" href="/exam/${id}">${e.subject} 시험 보기</a>${e.home && html` <a class="go" href="/h/${e.home}">${HOMEWORK.find((h) => h.slug === e.home).title} 숙제 하기</a>`}</p>
<p class="note">AI가 추천한 기록이지 인기나 품질의 순위가 아닙니다. 아이와 함께 보는 화면이라 술에 관한 이름 같은 것은 뺐습니다. 유행과 견준 것은 저희가 한 일입니다.</p>${source(e.q, d)}</section>`;
}

const entry = ({ hw, ai, look, missed }, i) => html`<li class="entry"><p class="no">숙제 ${i + 1}</p><a class="celllink" href="/h/${hw.slug}">${cells(hw.title, 'h2')}</a><p class="short">${hw.short}</p>
<p class="quote"><span>첫마디</span> "${hw.say}"</p><p class="why">${hw.seen ? html`${KIND[kindOf(hw)]}. ${latest(hw).at} ${dateDot(latest(hw).date)}${look && html` ${lookLine(look)}.`}` : hw.news ? html`${KIND[kindOf(hw)]}. ${hw.news.name} ${dateDot(hw.news.date)}` : html`${KIND.steady}. ${ai ? aiLine(ai) : ''}`}</p>
<p class="meta">${TIME[hw.time]} · 돈은 ${MONEY[hw.money]}${missed.map((m) => html` · <strong>${m}</strong>`)}</p><p><a class="pencil${i ? ' line2' : ''}" href="/h/${hw.slug}">이 숙제 하기</a></p></li>`;

export const homeworkList = (res) => html`<ol class="entries" data-seen>${res.list.map(entry)}</ol>`;
/** 세 숙제에 쓴 자료마다 출처를 하나씩. GenRank 이름이 없는 숙제만 나온 때에도 순서를 정한 놀거리 자료는 적는다. */
const used = (res, data) => [...new Set(['social-best-general', ...res.list.map((x) => x.ai?.q ?? x.look?.q).filter(Boolean)])].map((q) => source(q, data[q]));
const order = html`<p class="note">순서는 지금 SNS에서 퍼지는 것과 AI 답변에 많이 나온 놀거리를 번갈아 놓아 정합니다. 이 순서는 GenRank의 순위가 아니라 저희가 정한 것입니다.</p>`;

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

/** 인형 떨어뜨리기. 자세 열두 개를 모두 그려 두고 하나만 보인다. JS가 없으면 단추가 다른 자세의 주소로 간다. */
const dollBox = (hw, pose) => html`<div class="doll" id="doll"><h2>인형 떨어뜨리기</h2><p><span class="onphone">단추를 누르거나, 흔들기를 켜고 휴대폰을 흔드세요.</span><span class="onpc">단추를 누르세요.</span> 인형이 떨어진 모양대로 바닥에 눕습니다. <b>둘레를 먼저 치우고, 휴대폰은 꼭 쥐고 흔드세요.</b></p><div class="fall">${POSES.map((p, i) => html`<div data-pose="${p[0]}" ${i !== pose && raw('hidden')}>${dollSvg(i)}</div>`)}</div><p class="pen" role="status" data-name>${POSES[pose][0]}</p><p class="acts"><a class="pencil" data-drop href="/h/${hw.slug}?p=${(pose + 5) % POSES.length}#doll">떨어뜨리기</a> <button class="pencil line2" type="button" data-shake hidden>흔들기 켜기</button></p></div>`;

export function homework({ hw, data, book, nearby, pose }) {
  const ai = aiSays(hw, data); const items = hw.game.items ? gameItems(hw.game.items, data) : [];
  const look = lookUp(hw, data); const q = (hw.ai ?? hw.look)?.q; const d = data[q]; const card = kindOf(hw) === 'now' && hw.card;
  const seen = hw.seen?.length;
  const why = html`<h2>왜 이 숙제인가요</h2>${look || hw.seen ? html`<p class="tag">${KIND[kindOf(hw)]}</p>${hw.seen ? html`<p>${hw.say2}</p><details><summary>근거 ${seen}개. 가장 최근 ${monthDay(latest(hw).date)}</summary>${seenList(hw)}</details>` : html`<p>${hw.news.say}</p><p class="source">근거: <a href="${hw.news.url}">${hw.news.name}, ${dateDot(hw.news.date)}</a> ${hw.news.kind ?? '기사'}. 기사에 나올 때쯤이면 유행이 지났을 수 있어, 지금 유행이라고 하지 않습니다.</p>`}` : html`<p class="tag">${KIND.steady}</p><p>요즘 갑자기 뜬 유행이라는 근거는 찾지 못해 그렇게 적지 않았습니다. ${ai ? html`${aiLine(ai)}.` : html`AI 답변에서는 이 이름이 보이지 않습니다.`}</p>${ai && html`<div class="versus">${tallyRow(name(ai), { ...ai, plain: ai.name }, q)}</div>`}${source(q, d)}`}`;
  return html`<article class="spread"><section class="page"><p class="date">숙제 ${HOMEWORK.indexOf(hw) + 1}번</p>${cells(hw.title)}<p class="short">${hw.short}</p>${card ? html`${picture(hw)}<dl class="four"><dt>누가</dt><dd>${starText(card)}</dd><dt>무엇</dt><dd>${hw.what}</dd><dt>${open(card.shop.buy).length ? '어디서' : '볼 곳'}</dt><dd>${shopText(card)}</dd><dt class="do">돈 없이</dt><dd class="do">${card.free}</dd></dl>` : ''}
<div class="say"><p class="tag red">아이에게 건넬 첫마디</p><p>"${hw.say}"</p></div>${!card && html`${hw.what && html`<p>${hw.what}</p>`}${hw.video && player(hw)}`}${card && ART[hw.slug] && hw.video && player(hw)}
${hw.slug === 'copy-the-doll' && dollBox(hw, pose)}<h2>숙제 하는 법</h2><ol class="steps">${hw.steps.map((s) => html`<li>${s}</li>`)}</ol>
<dl class="facts"><dt>준비물</dt><dd>${hw.bring}</dd><dt>시간</dt><dd>${TIME[hw.time]}</dd><dt>돈</dt><dd>${MONEY[hw.money]}.${hw.money > 0 && ' 값은 가게마다 다릅니다.'}</dd></dl>${hw.care && html`<p class="care"><b>조심할 것</b> ${hw.care}</p>`}</section>
<section class="page check" id="check"><h2>아이에게 검사받기</h2><p>오늘은 아이가 선생님입니다. <span class="onphone">다 했으면 휴대폰을 사이에 놓고, 검사판을 아이 쪽으로 돌려 주세요.</span><span class="onpc">다 했으면 아이에게 마우스를 넘겨 주세요.</span></p>
<input class="flip sr" type="checkbox" id="flip"><label class="turn" for="flip"><span>아이 쪽으로 돌리기</span><span>어른 쪽으로 되돌리기</span></label>
<div class="judge"><p class="pen">선생님, 이 어른 숙제 어땠어요?</p><form method="post" action="/h/${hw.slug}/check" class="stamps" id="give">${[3, 2, 1].map((g) => html`<button name="grade" value="${g}" aria-label="${GRADE[g].label} 도장 찍기" ${book?.mine === g && raw('aria-current="true"')}>${stamp(g)}</button>`)}</form></div><button class="text" form="give" name="grade" value="0">혼자 해 봤어요</button>
<div class="far"><h3>아이가 옆에 없으면</h3><p>검사지 링크를 보내세요. 아이가 자기 휴대폰에서 도장과 한마디를 찍으면 이 노트로 돌아옵니다. 다음 숙제도 아이가 골라 줍니다.</p><form method="post" action="/h/${hw.slug}/send"><button class="pencil" type="submit">검사지 보내기</button></form></div>
${!book ? html`<p class="note">지금은 도장 수를 불러오지 못했습니다.</p>` : book.done ? html`<p class="note">지금까지 ${book.done}명이 이 숙제를 했고, ${book.best}명이 "참 잘했어요"를 받았습니다. 같은 기기는 한 명으로 셉니다.${book.mine != null && ' 이 기기의 도장도 들어 있고, 다시 누르면 도장만 바뀝니다.'}</p>` : html`<p class="note">아직 도장을 받은 사람이 없습니다. 첫 번째가 되어 보세요.</p>`}
<h2>오늘의 놀이: ${hw.game.title}</h2><p>${hw.game.text}</p>${items.length > 0 && html`<ul class="names">${items.map((x) => html`<li>${name(x)}</li>`)}</ul>`}${hw.exam && html`<p><a class="pencil line2" href="/exam/${hw.exam}">${EXAMS[hw.exam].subject} 시험지 펴기</a></p>`}${hw.ask && html`<p><a class="go" href="/ask/${hw.ask}">지금 뜨는 ${EXAMS[hw.ask].subject} 보기</a></p>`}
<h2>알아 두면 덜 어색한 말</h2><dl class="words">${hw.words.map(([w, m]) => html`<dt>${w}</dt><dd>${m}</dd>`)}</dl><p class="dont"><b>선생님이 싫어해요</b> ${hw.dont}</p></section></article>
<div class="spread"><section class="page">${look || card ? html`<h2>AI에게 물어보면 나올까</h2>${card && nineBox(hw, true)}${look && html`<p>${card && '위는 9주 동안의 답이고, 아래는 GenRank가 최근 4주의 답에서 뽑아 둔 이름입니다. '}여러 AI에게 "${QUESTIONS[q]}"라고 물었습니다. ${lookLine(look)}. ${look.near && html`비슷한 이름으로는 "${name(look.near)}" 이야기가 ${look.near.mentions}개에 있습니다. `}${look.elsewhere && html`${elseLine(look)}. `}${look.never && 'AI만 믿었으면 몰랐을 숙제입니다.'}</p>${versus(hw, look, distinct(d.items)[0])}${source(q, d)}`}` : why}</section>
<section class="page">${(look || card) && why}<div class="teens"><p><b>10대·20대만 눌러 주세요.</b> 이 숙제, 요즘도 하나요?</p><form method="post" action="/h/${hw.slug}/vote"><button class="line" name="v" value="yes" ${book?.myVote === 'yes' && raw('aria-current="true"')}>우리도 해요</button><button class="line" name="v" value="no" ${book?.myVote === 'no' && raw('aria-current="true"')}>이제 안 해요</button></form>
${book?.myVote && html`<p class="note">답을 적어 두었습니다. ${book.yes + book.no >= 5 ? '' : '다섯 명이 넘으면 결과를 보여 줍니다.'}</p>`}${book && book.yes + book.no >= 5 && html`<p class="note">10대·20대라고 누른 ${book.yes + book.no}명 가운데 ${book.yes}명이 "우리도 해요"라고 했습니다. 나이를 확인하지는 않습니다.</p>`}</div><h2>다음 숙제</h2><ul class="plain">${nearby.map((h) => html`<li><a href="/h/${h.slug}">${h.title}</a> ${h.short}</li>`)}</ul></section></div>`;
}

const share = (url, text, label) => html`<div class="share"><button class="pencil" type="button" data-share="${url}" data-text="${text}" hidden>${label}</button><label>공유할 링크<input readonly value="${url}"></label><p class="note" role="status" data-said></p></div>`;

/** 도장을 찍은 바로 그때 무엇이 달라졌는지 */
const moved = (hw, grade, mine) => { const r = rankOf(mine); const counts = TREND.includes(hw) && grade >= 2;
  return html`${counts && r.n === r.since && r.n > 0 && html`<p class="pen up">${r.done ? '축하합니다, 명예MZ입니다' : `이제 ${r.name}입니다`}</p>`}${rankBox(mine)}${!counts && html`<p class="note">${TREND.includes(hw) ? '"잘했어요"나 "참 잘했어요"를 받아야 명예MZ 칸이 채워집니다.' : '명예MZ 칸은 유행 숙제의 도장으로 채워집니다.'}</p>`}`; };

/** 명예MZ 임명장. 받은 사람과, 보내 준 주소로 들어온 사람이 보는 글이 다르다. */
export const honor = ({ me, mine, origin }) => { const r = me ? rankOf(mine ?? []) : null;
  if (me && !r.done) return html`<section class="page wide center"><h1>아직 임명장이 없습니다</h1>${mine ? rankBox(mine) : html`<p>지금은 도장을 불러오지 못했습니다. 잠시 뒤에 다시 열어 주세요.</p>`}<p class="acts"><a class="pencil" href="/">유행 숙제 하러 가기</a></p></section>`;
  return html`<section class="page wide center"><p class="date">${me ? '임명장' : '친구가 받은 임명장'}</p>${cells('명예MZ')}${stamp(3, 'huge', ['명예', 'MZ'])}<p class="lead">위 어른은 요즘 유행 숙제 ${GOAL}개를 해내고<br>아이에게 도장을 모두 받았기에<br>명예MZ로 임명합니다.</p>
${me ? html`${share(`${origin}/honor`, `유행 숙제 ${GOAL}개에 도장을 다 받고 명예MZ가 됐어요.`, '임명장 자랑하기')}<p class="acts"><a class="go" href="/stamps">내 도장 보기</a></p>` : html`<p>MZ지망생으로 시작해 유행 숙제를 하나씩 하면 누구나 받을 수 있습니다.</p><p class="acts"><a class="pencil" href="/">나도 MZ지망생 되기</a></p>`}</section>`; };

/** AI가 결석한 사이에 먼저 해 본 사람. 보내 준 주소에는 놀이 이름과 날짜만 들어 있다. */
const early = (hw, day, data, me) => { const r = roll(hw, data); const a = ahead(hw, r, day); if (!a) return '';
  return html`<div class="early"><p class="pen up">AI보다 먼저 해 본 사람</p><p>${dateDot(day)} AI가 ${Math.round((Date.parse(day) - Date.parse(r.since)) / 86_400_000)}일째 결석한 날이었습니다.</p><p class="count2">${a.over ? html`<b>${a.days}</b>일 먼저였습니다` : html`AI보다 앞선 지 <b>${a.days}</b>일째`}</p>${cellsOf(r)}<p class="note">${TOPIC[r.x.q]} 물은 AI 답변 <a href="${questionUrl(r.x.q)}">${r.x.total}개</a> 가운데 ${r.x.n}개. 측정 주: ${weekLabel(r.x.from)}~${weekLabel(r.x.to)}. 출처: GenRank.com. <a href="/roll">AI 출석부 보기</a></p>${me && !a.over && html`<p>내일 열면 ${a.days + 1}일째가 됩니다. AI가 이 유행을 말하기 시작하면 그 주에서 멈춥니다.</p><p><a class="go" href="/next.ics">다음 출석 확인 ${monthDay(nextCheck())}, 달력에 넣기</a></p>`}</div>`; };

export const checked = ({ hw, grade, me, mine, origin, tomorrow, data, day }) => html`<section class="page wide center"><p class="date">${me ? '숙제 검사 결과' : '친구가 받은 숙제 검사'}</p>${cells(hw.title)}${stamp(grade, 'huge')}
<p class="lead">${[`선생님 없이 혼자 해 봤습니다. 다음에는 검사도 받아 보세요.`, '선생님이 한 번 더 하자고 합니다. 재미있었다는 뜻일지도 모릅니다.', '선생님이 된 아이가 고개를 끄덕였습니다.', '선생님이 된 아이가 가장 큰 도장을 찍어 주었습니다.'][grade]}</p>${early(hw, day, data, me)}
${me ? html`${mine && moved(hw, grade, mine)}${share(`${origin}/h/${hw.slug}/done?s=${grade}&d=${day}`, ahead(hw, roll(hw, data), day) ? `"${hw.title}", 내가 AI보다 먼저 해 봤어요.` : `"${hw.title}" 숙제를 하고 "${GRADE[grade].label}" 도장을 받았어요.`, '자랑하기')}<p class="acts"><a class="go" href="/stamps">내 도장 모아 보기</a> <a class="go" href="/">숙제 하나 더</a></p>${nextUp(tomorrow)}` : html`<p class="acts"><a class="pencil" href="/h/${hw.slug}">나도 이 숙제 하기</a> <a class="go" href="/">다른 숙제 받기</a></p>`}</section>`;

/** 검사지 한 장. 보낸 기기, 검사하는 아이, 도장이 찍힌 뒤가 서로 다르게 보인다. */
export const letter = ({ l, hw, mine, next, list, url }) => {
  if (l.done) return html`<section class="page wide center"><p class="date">${l.own ? '아이에게서 돌아온 검사지' : '검사를 마친 숙제'}</p><h1>${l.own ? '도장이 돌아왔습니다' : '도장을 보냈습니다'}</h1>${cells(hw.title, 'h2')}${stamp(l.grade, 'huge')}${l.word != null && html`<p class="pen up">"${WORDS[l.word]}"</p>`}
${l.own ? html`${next && html`<div class="say"><p class="tag red">아이가 고른 다음 숙제</p><p>${next.title}</p><p class="acts"><a class="pencil" href="/h/${next.slug}">다음 숙제 시작하기</a></p></div>`}${mine && moved(hw, l.grade, mine)}<p class="acts"><a class="go" href="/stamps">내 도장 보기</a> <a class="go" href="/">첫 화면으로</a></p>` : html`<p class="lead">어른의 노트에 이 도장이 찍혔습니다.${next && ` 다음 숙제는 ${next.title}입니다.`}</p><p class="acts"><a class="pencil" href="/assign">숙제 더 내 주기</a></p>`}</section>`;
  if (l.own) return html`<section class="page wide center"><p class="date">검사지</p><h1>아이에게 보낼 차례입니다</h1>${cells(hw.title, 'h2')}${share(url, `"${hw.title}" 숙제를 했어. 보고 도장 찍어 줘.`, '아이에게 검사지 보내기')}<ol class="steps loop"><li>대화방에 링크를 보냅니다. 해 본 사진도 같이 보내면 검사하기 쉽습니다.</li><li>아이가 도장과 한마디, 다음 숙제를 고릅니다.</li><li>도장이 첫 화면의 "아이확인" 칸에 찍힙니다.</li></ol><p class="acts"><a class="go" href="/r/${l.t}">도장이 왔나 다시 보기</a> <a class="go" href="/">첫 화면으로</a></p><p class="note">사진은 저희에게 올리지 않습니다. 링크는 ${KEEP}일 동안 열리고, 링크를 가진 사람은 누구나 한 번 찍을 수 있습니다.</p></section>`;
  return html`<section class="page wide exam-in"><p class="date">오늘은 내가 선생님</p><h1>어른이 숙제를 했습니다.<br>검사해 주세요</h1>${cells(hw.title, 'h2')}<p class="short">${hw.short}</p><p>${hw.what}</p>
<form method="post" action="/r/${l.t}" class="lines letter"><fieldset class="ring"><legend>빨간펜 한마디</legend>${WORDS.map((w, i) => html`<label><input type="radio" name="word" value="${i}"><span>${w}</span></label>`)}</fieldset>
${list.length > 0 && html`<fieldset class="choose"><legend>다음 숙제도 골라 주세요</legend>${list.map((h) => html`<label><input type="radio" name="next" value="${h.slug}"><span><b>${h.title}</b> ${h.short}</span></label>`)}</fieldset>`}
<h2>도장을 누르면 바로 보내집니다</h2><div class="stamps">${[3, 2, 1].map((g) => html`<button name="grade" value="${g}" aria-label="${GRADE[g].label} 도장 찍어 보내기">${stamp(g)}</button>`)}</div></form><p class="note">한 번만 찍을 수 있습니다. 한마디와 다음 숙제는 고르지 않아도 됩니다. 이름은 묻지 않습니다. 숙제한 어른은 여기서 찍지 말고 처음 숙제한 화면의 "내 도장"을 보세요.</p></section>`;
};

export const stamps = ({ mine, failed, data, letters }) => {
  const first = aheadList(mine, data);
  const got = new Map(mine.map((m) => [m.hw, m.grade])); const hot = trending(); const rest = HOMEWORK.filter((h) => !hot.includes(h));
  const board = (l) => html`<ol class="board">${l.map((h) => html`<li><a href="/h/${h.slug}">${got.has(h.slug) ? stamp(got.get(h.slug)) : html`<span class="blank" aria-hidden="true"></span>`}<span>${h.title}</span></a></li>`)}${[[3, 'onphone'], [5, 'onpc']].map(([k, on]) => Array.from({ length: (k - (l.length % k)) % k }, () => html`<li class="${on}" aria-hidden="true"></li>`))}</ol>`;
  return html`<section class="page wide"><h1>내 도장</h1><p>${failed ? '지금은 도장을 불러오지 못했습니다. 잠시 뒤에 다시 열어 주세요. 찍은 도장은 그대로 있습니다.' : got.size ? `숙제 ${HOMEWORK.length}개 가운데 ${got.size}개를 했습니다.` : '아직 도장이 없습니다. 숙제를 하나 하고 아이에게 검사를 받아 오세요.'}</p>
${letters.length > 0 && html`<h2>주고받은 검사지</h2><ul class="plain">${letters.map((l) => ({ l, hw: find(l.hw) })).filter((e) => e.hw).map(({ l, hw }) => html`<li><a href="/r/${l.t}">${hw.title}</a> ${l.done ? `${GRADE[l.grade].label}${l.word != null ? `. "${WORDS[l.word]}"` : ''}` : '기다리는 중'}</li>`)}</ul>`}${first.length > 0 && html`<h2>AI보다 먼저 해 본 유행 ${first.length}가지</h2><ul class="plain aheads">${first.map((e) => html`<li>${aheadText(e)}</li>`)}</ul><p class="note">처음 도장을 받은 날부터 셉니다. 매주 새 GenRank 자료에 그 이름이 나오면 숫자가 멈춥니다. <a href="/next.ics">다음 출석 확인 ${monthDay(nextCheck())}, 달력에 넣기</a></p>`}${!failed && rankBox(mine)}<div class="weekbox"><h2>이번 주 검사표</h2>${weekStrip(mine)}</div>${!got.size && !failed && html`<p class="acts"><a class="pencil" href="/">첫 숙제 하러 가기</a></p>`}
${hot.length > 0 && html`<h2>지금 유행 ${hot.length}가지 가운데 ${hot.filter((h) => got.has(h.slug)).length}개</h2>${board(hot)}`}<details ${rest.some((h) => got.has(h.slug)) && raw('open')}><summary>나머지 숙제 ${rest.length}개</summary>${board(rest)}</details><p class="note">이 기기의 이 브라우저에만 모입니다. 쿠키를 지우면 사라집니다.</p></section>`;
};

export const assign = ({ error, from = '조카', due = 'weekend', picked = [] }) => html`<section class="page wide"><h1>숙제 내기</h1><p class="lead">여기는 선생님 자리입니다. 10대·20대가 어른에게 숙제를 내 주세요.</p>${error && html`<p class="care" role="alert">${error}</p>`}
<form action="/notice" method="get" class="lines assign"><input type="hidden" name="me" value="1"><div class="row"><span class="q">나는</span>${radios('from', Object.fromEntries(FROM.map((f) => [f, f])), from, '나는')}</div><div class="row"><span class="q">언제까지</span>${radios('due', DUE, due, '언제까지')}</div>
<fieldset class="choose"><legend>숙제는 세 개까지</legend>${HOMEWORK.map((h) => html`<label><input type="checkbox" name="h" value="${h.slug}" ${picked.includes(h.slug) && raw('checked')}><span><b>${h.title}</b> ${h.short}</span></label>`)}</fieldset><button class="pencil" type="submit">알림장 쓰기</button></form></section>`;

export const notice = ({ from, due, list, me, url }) => html`<section class="page wide"><p class="date">${me ? '이렇게 보입니다' : '가정 통신문'}</p><h1>${ga(from)} 숙제를 냈습니다</h1><p class="lead">${DUE[due]} 해 오세요. 검사는 선생님이 직접 합니다.</p>
<ol class="entries">${list.map((h, i) => html`<li class="entry"><p class="no">숙제 ${i + 1}</p><a class="celllink" href="/h/${h.slug}">${cells(h.title, 'h2')}</a><p class="short">${h.short}</p><p class="meta">${TIME[h.time]} · 돈은 ${MONEY[h.money]}</p><p><a class="go" href="/h/${h.slug}">하는 법 보기</a></p></li>`)}</ol>
${me ? share(url, `알림장: ${DUE[due]} 해 올 숙제가 있습니다.`, '어른에게 보내기') : html`<p class="acts"><a class="pencil" href="/h/${list[0].slug}">첫 숙제 시작하기</a> <a class="go" href="/assign">나도 숙제 내기</a></p>`}</section>`;

const examTabs = (id) => html`<nav class="tabs" aria-label="주제">${Object.entries(EXAMS).sort(([a], [b]) => (b === id) - (a === id)).map(([k, x]) => (k === id ? html`<b aria-current="page">${x.subject}</b>` : html`<a href="/exam/${k}">${x.subject}</a>`))}</nav>`;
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
<p class="acts">${own ? html`<a class="go" href="${e.home ? `/h/${e.home}` : `/ask/${id}`}">${e.home ? '이걸로 숙제 하기' : `지금 뜨는 ${e.subject} 보기`}</a>` : html`<a class="pencil" href="/exam/${id}">나도 시험 보기</a>`} ${Object.entries(EXAMS).filter(([x]) => x !== id).map(([x, y]) => html`<a class="go" href="/exam/${x}">${y.subject} 시험</a> `)}</p>${source(e.q, exam)}</section>`;

export const about = ({ data, stats }) => html`<section class="page wide"><h1>자료와 개인정보</h1>
<h2 id="status">지금 자료 상태</h2><p role="status">${!stats ? html`<b class="zero">저장소가 답하지 않습니다.</b> 함께 올려 둔 ${weekLabel(data[SURVEY.q].week)} 저장분을 보여 줍니다. 도장은 잠시 뒤에 찍어 주세요.` : !stats.genrankOk ? html`<b class="zero">GenRank에서 새 자료를 받지 못했습니다.</b> 마지막으로 받은 ${weekLabel(data[SURVEY.q].week)} 자료를 보여 주고, 12시간 뒤에 다시 받습니다.` : Object.keys(QUESTIONS).every((q) => data[q].complete) ? html`${weekLabel(data[SURVEY.q].week)} 자료를 정상으로 받아 보여 주고 있습니다.` : '새 자료를 기다리는 동안 저장해 둔 일부 이름만 보여 줍니다.'}</p><p class="note">새 자료를 받지 못하면 이 자리와 출처 옆에 그렇다고 적습니다. 다음 쪽이 늦거나 인터넷이 끊겨도 화면 아래에 알립니다.</p>
<h2>유행이라고 적는 기준</h2><p>뉴스에 나올 때쯤이면 이미 지난 유행인 경우가 많습니다. 늘 인기 있는 큰 상표도 유행이라고 하지 않습니다. 그래서 유튜브와 인스타그램에 최근 올라온 글과 그것을 모은 글을 먼저 봅니다. 올린 날짜와 재생 수를 하나씩 열어 확인하고 숙제마다 적었습니다. 가장 최근 근거가 ${FRESH}일을 넘기면 저절로 "전에 뜬 놀이"로 내려갑니다. 주제별로 적은 가게, 노래, 행사도 같은 때에 화면에서 빠지고, 행사는 끝나는 날이 지나면 빠집니다. 예전에 기사로 나온 놀이도 그쪽에 둡니다. 나머지는 "꾸준한 놀거리"입니다.</p><p>재생 수가 많다고 우리 집 아이도 좋아한다는 뜻은 아닙니다. 누가 보았는지 나이까지는 알 수 없습니다. 그래서 숙제마다 10대·20대가 직접 "우리도 해요"나 "이제 안 해요"를 누르는 자리를 두었습니다. 마지막으로 확인한 날은 ${dateDot(CHECKED)}</p>
<h2>AI 답변을 세는 방법</h2><p>유행마다 맞는 질문을 하나 고르고, 그 질문에 여러 AI가 9주 동안 한 답을 GenRank에서 받아 한 번씩 읽었습니다. 답 하나에 그 낱말이 여러 번 나와도 1개로 셉니다. 띄어쓰기는 무시합니다. 귀덮개 모자 질문만 12월 27일 주에 생겨 답이 6개입니다. 답변 글은 옮기지 않고 센 수만 적습니다. 저희가 고른 질문에서 센 것이라, 0개라고 해서 AI가 그 유행을 모른다는 뜻은 아닙니다. 숙제 쪽 아래에는 GenRank가 매주 새로 뽑는 이름으로 센 수도 함께 있습니다.</p>
<h2>파는 곳과 값</h2><p>광고비나 수수료를 받지 않고, 저희가 파는 것도 없습니다. 값은 파는 쪽이나 기사를 열어 확인한 날과 함께 적고, 일주일이 지나면 바뀌었을 수 있다고 적습니다. "바로 그 제품"은 기사나 만든 곳이 그렇다고 밝힌 것에만 쓰고, 나머지는 "비슷한 제품"이라고 적습니다. 연예인이 입은 사진은 옮기지 않고 기사로 잇습니다. 옷 그림은 AI 도구 안티그래비티(Google)가 그렸고, 파는 옷과 모양이 다를 수 있습니다.</p>
<h2>가게를 고른 방법</h2><p>지금 뜨는 디저트 카페는 큰 체인점 대신, 최근 머랭롤이나 찹쌀떡으로 이름이 퍼진 가게를 유튜브 후기와 잡지 기사에서 찾아 적었습니다. 저희가 먹어 보고 매긴 순위가 아니고, 돈이나 상품을 받지 않았습니다. 영상을 올린 사람이 협찬을 받았는지는 저희가 모두 알 수 없지만, 유튜브에 유료 광고라고 표시된 영상은 근거로 쓰지 않았습니다.</p>
<h2>뜨는 영상을 고른 방법</h2><p>재생 수를 올린 뒤 지난 날수로 나눠 하루 평균을 냈습니다. 한 주 동안 많이 본 쇼츠와 화제의 릴스를 모은 글에서 후보를 찾고, 원래 영상을 열어 날짜와 숫자를 확인했습니다. 광고 영상과 아기용 동요는 뺐습니다. 릴스 원문에는 재생 수가 보이지 않아 좋아요 수를 적고, 모음 글에 재생 수가 있으면 그 글의 숫자라고 밝힙니다. 근거마다 만 번 넘게 재생된 영상, 좋아요가 만 개 넘은 릴스, 기사 가운데 하나는 있어야 싣습니다.</p>
<h2>영상과 캐릭터</h2><p>화면 속 영상은 올린 사람의 유튜브 영상을 유튜브의 재생 창으로, 릴스는 인스타그램의 재생 창으로 띄운 것입니다. 캐릭터 그림을 복사해 두지 않았습니다. 캐릭터와 노래의 권리는 각 주인에게 있고, 저희는 그 회사들과 관계가 없습니다.</p>
<h2>GenRank 자료를 쓰는 곳</h2><p>GenRank는 여러 AI에게 같은 질문을 하고 답에 나온 이름을 모읍니다. 10대·20대의 인기 순위가 아니라 AI가 추천한 기록입니다. 저희는 이 자료에서 지금 SNS에서 퍼지는 것을 찾아봅니다. 답변에서 나온 이름을 모두 뒤져도 없으면 "AI가 빠뜨린 유행"이라고 적습니다. 저희가 읽는 질문에서 찾은 것이므로, AI에게 다르게 물으면 나올 수도 있습니다. 질문을 하나만 읽지 않고 ${Object.keys(QUESTIONS).length}개를 읽어, 다른 질문의 답에 나왔으면 그것도 적습니다. 숙제의 순서와 입맛 시험 문제도 이 자료로 정합니다. 한 주에 한 번 새로 받으며, 받지 못하면 지난번 자료를 그렇다고 적고 보여 줍니다.</p>
<ul class="plain">${Object.entries(QUESTIONS).map(([q, t]) => html`<li><a href="${questionUrl(q)}">${t}</a> ${weekLabel(data[q].week)}</li>`)}</ul><p>아이와 함께 보는 화면이라 술과 도박에 관한 이름, 과자가 아닌 편의점 이름, 콜라겐·곤약 젤리, 청소년이 들어가기 어려운 곳은 뺍니다. 캐릭터 질문에서는 상품 이름과 영어로 묶인 이름을, 게임에서는 포커를 쓰는 게임을, 애니에서는 보는 서비스 이름과 아이가 보기 어려워 보이는 작품을, 유튜브 채널에서는 술 마시는 방송이나 돈벌이를 다루는 곳처럼 아이와 함께 보기 어려워 보이는 채널을 뺍니다. 출처: GenRank.com</p>
<h2>만든 방법</h2><p>숙제 글과 프로그램은 사람이 방향을 정하고 AI 도구 클로드(Anthropic)로 만들었습니다. ChatGPT(OpenAI)와 제미나이(Google)로 글과 코드를 검토했습니다. 화면을 새로 짤 때는 제미나이, 안티그래비티(Google), 코파일럿(GitHub)의 의견을 받았습니다. 옷 그림은 안티그래비티가, 떨어지는 인형은 제미나이가 그렸습니다. 도장과 네모 칸, 공유 그림은 프로그램으로 그렸습니다. 제목 글꼴은 함렛, 색연필 글씨는 나눔손글씨 펜이며 둘 다 누구나 쓸 수 있는 글꼴(SIL OFL)입니다. 구글 글꼴 서비스에서 불러오고, 본문은 보는 기기에 있는 글꼴을 씁니다. SNS 글과 기사는 자동으로 긁지 않고 하나씩 열어 확인한 뒤, 짧게 요약하고 주소를 적었습니다.</p>
<h2>개인정보</h2><p>이름, 연락처, 나이, 위치를 묻지 않습니다. 도장을 한 기기에 한 번만 세려고 브라우저에 임의의 번호 하나(쿠키 mz)를 1년 동안 둡니다. 서버에는 이 번호, 숙제 이름, 도장 종류, 누른 시각이 남습니다. 검사지를 보내면 임의로 만든 주소와 아이가 고른 도장, 한마디, 다음 숙제가 함께 남고, 한 달 뒤부터 다른 검사지를 만들 때 지웁니다. 한마디는 정해 둔 말에서 고르고 이름과 사진은 받지 않습니다. 쿠키를 지우면 저희도 누구의 도장인지 알 수 없습니다. 시험의 답은 저장하지 않고 주소에만 담깁니다. 인형 떨어뜨리기에서 흔들기를 켜면 휴대폰의 움직임을 그 화면 안에서만 쓰고 어디에도 보내지 않습니다. 글꼴을 불러올 때 기기의 접속 정보가 구글 글꼴 서비스에 전해집니다. 유튜브 영상이 있는 화면을 열면 기기의 접속 정보가 유튜브(구글)에도 전해집니다. 쿠키를 덜 쓰는 재생 창(youtube-nocookie.com)을 씁니다. 릴스가 있는 "영상과 릴스" 화면에서는 인스타그램(메타)에도 접속 정보가 전해지고, 인스타그램이 쿠키를 둘 수 있습니다.</p></section>`;

export const message = ({ h, p }) => html`<section class="page wide center"><h1>${h}</h1><p class="lead">${p}</p><p class="acts"><a class="pencil" href="/">숙제 받으러 가기</a></p></section>`;
export { find };
