import { Book } from './book.js';
import { SNAPSHOT } from './snapshot.js';
import { QUESTIONS, isWeek } from './genrank.js';
import { HOMEWORK, find, kindOf } from './homework.js';
import { KINDS } from './cards.js';
import { DEFAULTS, missedByAi, ofKind, pick, readChoice, todayStar, trending } from './pick.js';
import { ADULTS, EXAMS, aiAnswer, isAnswer, makeExam, readAnswer, score, sheetId } from './exam.js';
import { calendar, today } from './roll.js';
import { TOKEN, WORDS, choices, pickedNext } from './letter.js';
import { risingOf } from './rising.js';
import { SITUATIONS, findSituation } from './situations.js';
import { officeTube, whoseNow } from './survey.js';
import * as V from './views.js';

export { Book };

const HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Content-Security-Policy': "default-src 'none'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self'; img-src 'self' data:; connect-src 'self'; frame-src https://www.youtube-nocookie.com https://www.instagram.com; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Cache-Control': 'private, no-store',
};
const DEVICE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const deviceOf = (req) => { const v = /(?:^|;\s*)mz=([^;]+)/.exec(req.headers.get('Cookie') ?? '')?.[1]; return DEVICE.test(v ?? '') ? v : null; };

async function ask(env, msg) {
  const res = await env.BOOK.get(env.BOOK.idFromName('book')).fetch('https://book/', { method: 'POST', body: JSON.stringify(msg) });
  if (!res.ok) throw new Error(`저장소 ${res.status}`);
  return res.json();
}
/** 저장소가 멈춰도 화면은 나온다. 대신 쓸 값을 함께 받는다. */
const tryAsk = (env, msg, other) => ask(env, msg).catch((e) => { console.log('저장소 오류:', e.message); return other; });
const getMine = async (env, device) => (device ? await tryAsk(env, { op: 'mine', device }, null) : []);
const getLetters = async (env, device) => (device ? await tryAsk(env, { op: 'letters', device }, []) : []);
/** 그 숙제를 처음 한 날 */
const firstDay = (mine, hw) => { const m = mine?.find((x) => x.hw === hw.slug); return m ? today(m.first ?? m.at) : today(); };
/** 내일 첫 화면에 오를 숙제 */
const tomorrowOf = (today) => { const n = todayStar(Date.now() + 86_400_000); return n && n !== today ? n : null; };
const getData = (env) => tryAsk(env, { op: 'data' }, SNAPSHOT);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      return await route(req, env, url);
    } catch (e) {
      console.error('처리하지 못한 오류:', e.message);
      return page(url, { title: '잠시 쉬는 시간입니다 | MZ지망생노트', desc: '잠시 뒤에 다시 열어 주세요.', noindex: true, body: V.message({ h: '잠시 쉬는 시간입니다', p: '화면을 만들다가 문제가 생겼습니다. 잠시 뒤에 다시 열어 주세요.' }) }, 500);
    }
  },
  async scheduled(_event, env) { await ask(env, { op: 'refresh' }); },
};

function page(url, view, status = 200, extra = {}) {
  return new Response(V.layout({ origin: url.origin, path: url.pathname + url.search, ...view }), { status, headers: { ...HEADERS, ...extra } });
}
const go = (url, to) => new Response(null, { status: 303, headers: { Location: new URL(to, url.origin).href, 'Cache-Control': 'no-store' } });
const missing = (url, h = '그런 쪽은 없습니다', p = '주소가 바뀌었거나 잘못 적힌 것 같습니다.', status = 404) => page(url, { title: `${h} | MZ지망생노트`, desc: p, noindex: true, canonical: '/', body: V.message({ h, p }) }, status);

async function route(req, env, url) {
  const parts = url.pathname.split('/').filter(Boolean);
  const q = url.searchParams;
  const path = `/${parts.join('/')}`;
  if (req.method === 'POST') return post(req, env, url, parts);
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD, POST' } });
  if (path !== url.pathname) return Response.redirect(url.origin + path + url.search, 301);

  // 도장을 셀 수 있게 번호를 미리 준다. 쿠키를 받지 않는 브라우저의 도장은 세지 않는다.
  const device = deviceOf(req);
  const cookie = device ? {} : { 'Set-Cookie': `mz=${crypto.randomUUID()}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${url.protocol === 'https:' ? '; Secure' : ''}` };

  if (path === '/robots.txt') return new Response(`User-agent: *\nAllow: /\nSitemap: ${url.origin}/sitemap.xml\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  if (path === '/sitemap.xml') {
    const all = ['/', ...Object.keys(KINDS).map((k) => `/kind/${k}`), '/roll', '/found', '/assign', '/about', ...Object.keys(EXAMS).flatMap((k) => [`/ask/${k}`, `/exam/${k}`]), ...SITUATIONS.map((s) => `/when/${s.slug}`), ...HOMEWORK.map((h) => `/h/${h.slug}`)];
    return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${all.map((p) => `<url><loc>${url.origin}${p}</loc></url>`).join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
  }
  if (path === '/api/stats') { const s = await tryAsk(env, { op: 'stats' }, null); return Response.json(s ?? { error: '지금은 셀 수 없습니다' }, { status: s ? 200 : 503, headers: { 'Cache-Control': 'no-store' } }); }

  if (path === '/') {
    const [data, mine, letters] = await Promise.all([getData(env), getMine(env, device), getLetters(env, device)]); const picked = pickedNext(letters, mine ?? []); const star = picked ?? todayStar();
    return page(url, {
      title: trending().length ? 'MZ지망생노트: 요즘 유행은 어른이 숙제로, 검사는 아이가' : 'MZ지망생노트: 오늘은 어른이 숙제를 받습니다', desc: trending().length ? '요즘 10대·20대 유행을 어른이 하루 하나씩 숙제로 합니다. 누가 해서 떴는지, 어디서 얼마인지, 오늘 해 보는 법을 한 장에 적었습니다. 검사지를 보내면 아이가 도장을 찍어 줍니다.' : '10대·20대가 좋아하는 놀이를 어른이 숙제로 받습니다. 아이와 같이 해 보고 검사 도장은 아이에게 받으세요.',
      canonical: '/', ld: { '@context': 'https://schema.org', '@type': 'WebSite', name: 'MZ지망생노트', url: `${url.origin}/`, inLanguage: 'ko' }, body: V.home({ choice: DEFAULTS, data, star, mine: mine ?? [], failed: mine === null, tomorrow: tomorrowOf(star), letters, picked }),
    }, 200, cookie);
  }
  if (parts[0] === 'kind' && parts.length === 2) {
    const k = parts[1]; if (!Object.hasOwn(KINDS, k)) return missing(url);
    const list = ofKind(k); const [data, mine] = await Promise.all([getData(env), getMine(env, device)]);
    return page(url, { title: `요즘 애들이 ${V.DOING[k]} | MZ지망생노트`, desc: `${list.length ? `${list.map((h) => h.title).join(', ')}. ` : ''}${V.eul(KINDS[k])} 한 장씩, 누가 해서 떴고 어디서 얼마인지와 돈 안 들이고 해 보는 법을 적었습니다.`, og: 'kind', canonical: path, body: V.kindPage({ k, list, mine: mine ?? [], data }) }, 200, cookie);
  }
  if (path === '/today') {
    const choice = readChoice(q); const data = await getData(env);
    const res = pick(choice, data, /^\d{1,3}$/.test(q.get('n') ?? '') ? Number(q.get('n')) : 0);
    const next = `/today?${new URLSearchParams({ ...choice, n: (res.turn + 1) % res.turns })}`;
    return page(url, { title: `오늘의 숙제: ${res.list.map((x) => x.hw.title).join(', ')} | MZ지망생노트`, desc: '고른 조건에 맞는 숙제 세 개와 아이에게 건넬 첫마디.', noindex: true, canonical: '/', body: V.today({ choice, res, data, next }) }, 200, cookie);
  }
  if (parts[0] === 'when' && parts.length === 2) {
    const s = findSituation(parts[1]); if (!s) return missing(url);
    const data = await getData(env);
    return page(url, { title: `${s.title} | MZ지망생노트`, desc: s.desc, og: `when-${s.slug}`, canonical: path, body: V.situation({ s, res: pick(s.choice, data), data }) }, 200, cookie);
  }
  if (parts[0] === 'h' && parts.length <= 3 && parts.length > 1) {
    const hw = find(parts[1]); if (!hw) return missing(url);
    if (parts.length === 2) {
      const [data, book] = await Promise.all([getData(env), tryAsk(env, { op: 'hw', hw: hw.slug, device }, null)]);
      const near = (l) => l.filter((h) => h !== hw && h.place.some((p) => hw.place.includes(p)));
      const at = HOMEWORK.indexOf(hw); const turn = (l) => l.map((_, i) => l[(i + at) % l.length]);
      const nearby = [...turn(near(trending())).slice(0, 2), ...turn(near(HOMEWORK.filter((h) => kindOf(h) === 'steady')))].slice(0, 3);
      return page(url, { title: `${hw.title}: ${hw.short} | MZ지망생노트`, desc: `${hw.title} 하는 법 세 단계와 준비물, 아이에게 건넬 첫마디 "${hw.say}"`, og: hw.slug, canonical: path, body: V.homework({ hw, data, book, nearby, pose: /^(\d|1[01])$/.test(q.get('p') ?? '') ? Number(q.get('p')) : 1 }) }, 200, cookie);
    }
    if (parts[2] === 'done') {
      const s = q.get('s'); if (!/^[0-3]$/.test(s ?? '')) return go(url, `/h/${hw.slug}`);
      const d = q.get('d'); const day = isWeek(d) && d <= today() ? d : today(); const grade = Number(s); const me = q.get('me') === '1'; const [data, mine] = await Promise.all([getData(env), me ? getMine(env, device) : null]);
      return page(url, { title: `${hw.title} 숙제, "${V.GRADE[grade].label}" | MZ지망생노트`, desc: `${hw.short}. 나도 같은 숙제를 받아 보세요.`, og: `${hw.slug}-${grade}`, noindex: true, canonical: `/h/${hw.slug}`, body: V.checked({ hw, grade, me, mine, origin: url.origin, tomorrow: tomorrowOf(hw), data, day: me ? firstDay(mine, hw) : day }) });
    }
  }
  // 검사지: 보낸 기기에는 기다리는 화면, 다른 기기에는 검사하는 화면, 도장이 찍힌 뒤에는 결과
  if (parts[0] === 'r' && parts.length === 2) {
    const l = TOKEN.test(parts[1]) ? await ask(env, { op: 'letter', t: parts[1], device }) : null; const hw = l && find(l.hw);
    if (!hw) return missing(url, '검사지를 찾지 못했습니다', '보낸 지 두 주가 지났거나 주소가 잘린 것 같습니다. 어른에게 검사지를 다시 보내 달라고 해 주세요.', 410);
    const mine = l.own && l.done ? await getMine(env, device) : null;
    const title = l.done ? `${hw.title} 숙제, "${V.GRADE[l.grade].label}"` : l.own ? `${hw.title} 검사지` : `${hw.title} 숙제를 검사해 주세요`;
    return page(url, { title: `${title} | MZ지망생노트`, desc: '어른이 요즘 유행을 숙제로 했습니다. 보고 도장을 찍어 주세요.', og: hw.slug, noindex: true, bare: !l.own, canonical: `/h/${hw.slug}`, body: V.letter({ l, hw, mine, next: l.next ? find(l.next) : null, list: choices(hw, l.did), url: `${url.origin}/r/${l.t}` }) }, 200, cookie);
  }
  if (parts[0] === 'ask' && parts.length === 2) {
    const e = Object.hasOwn(EXAMS, parts[1]) ? EXAMS[parts[1]] : null; if (!e) return missing(url);
    const data = await getData(env); const rising = risingOf(parts[1]);
    return page(url, { title: `지금 뜨는 ${e.subject}, AI도 알까 | MZ지망생노트`, desc: `${rising.length ? `요즘 SNS에서 뜨는 ${rising.slice(0, 3).map((x) => x.name).join(', ')}. ` : ''}"${QUESTIONS[e.q]}"라고 물었을 때 여러 AI가 말한 이름과 견줍니다.`, og: `ask-${parts[1]}`, canonical: path, body: V.asked({ id: parts[1], e, data, rising }) }, 200, cookie);
  }
  if (path === '/found') {
    const data = await getData(env); const f = whoseNow(data) ?? whoseNow(SNAPSHOT);
    return page(url, { title: 'AI가 말한 요즘 가수, 누구의 요즘일까 | MZ지망생노트', desc: `"요즘 가장 인기 있는 가수"를 물은 AI 답변 ${f.trials}개를 한국갤럽의 13~39세, 40대 이상 조사와 견줬습니다.`, og: 'found', canonical: path, body: V.found({ f, tube: officeTube(data), missed: missedByAi(data), hot: trending().length, data }) }, 200, cookie);
  }
  if (path === '/roll') {
    const data = await getData(env);
    return page(url, { title: 'AI 출석부: 유행이 뜨면 AI는 며칠 만에 올까 | MZ지망생노트', desc: '지금 SNS에서 퍼지는 유행이 여러 AI의 답변에 나왔는지 아홉 주 동안 출석을 불렀습니다. 아직 결석인 유행을 먼저 해 보세요.', og: 'roll', canonical: path, body: V.rollPage({ data, star: todayStar() }) }, 200, cookie);
  }
  if (path === '/next.ics') return new Response(calendar(url.origin), { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'attachment; filename="mz-roll.ics"', 'Cache-Control': 'no-store' } });
  if (path === '/stamps') {
    const [data, mine, letters] = await Promise.all([getData(env), getMine(env, device), getLetters(env, device)]);
    return page(url, { title: '내 도장 | MZ지망생노트', desc: '지금까지 받은 숙제 도장을 모아 봅니다.', noindex: true, body: V.stamps({ mine: mine ?? [], failed: mine === null, data, letters }) }, 200, cookie);
  }
  if (path === '/honor') {
    const me = q.get('me') === '1'; const mine = me ? await getMine(env, device) : null;
    return page(url, { title: '명예MZ 임명장 | MZ지망생노트', desc: '유행 숙제 10개를 하고 아이에게 도장을 모두 받은 어른에게 드립니다.', og: 'honor', noindex: true, body: V.honor({ me, mine, origin: url.origin }) }, 200, cookie);
  }
  if (path === '/assign') return page(url, { title: '어른에게 숙제 내기 | MZ지망생노트', desc: '10대·20대가 부모, 이모, 삼촌에게 숙제를 골라 보내는 알림장. 가입 없이 주소만 보내면 됩니다.', og: 'assign', canonical: path, body: V.assign({}) });
  if (path === '/notice') {
    const list = [...new Set(q.getAll('h'))].map(find).filter(Boolean);
    const from = V.FROM.includes(q.get('from')) ? q.get('from') : '조카'; const due = Object.hasOwn(V.DUE, q.get('due') ?? '') ? q.get('due') : 'weekend';
    if (!list.length || list.length > 3) return page(url, { title: '어른에게 숙제 내기 | MZ지망생노트', desc: '숙제를 한 개에서 세 개까지 골라 주세요.', noindex: true, canonical: '/assign', body: V.assign({ error: list.length ? `숙제를 ${list.length}개 골랐습니다. 세 개까지만 남겨 주세요.` : '숙제를 하나 이상 골라 주세요.', from, due, picked: list.map((h) => h.slug) }) }, 400);
    const link = new URL('/notice', url.origin); link.searchParams.set('from', from); link.searchParams.set('due', due); list.forEach((h) => link.searchParams.append('h', h.slug));
    return page(url, { title: `${V.ga(from)} 숙제를 냈습니다 | MZ지망생노트`, desc: `${V.DUE[due]} 해 올 숙제: ${list.map((h) => h.title).join(', ')}`, og: 'assign', noindex: true, canonical: '/assign', body: V.notice({ from, due, list, me: q.get('me') === '1', url: link.href }) });
  }
  if (parts[0] === 'exam' && Object.hasOwn(EXAMS, parts[1] ?? '') && (parts.length === 2 || (parts.length === 3 && ['kid', 'result'].includes(parts[2])))) {
    const id = parts[1]; const e = EXAMS[id];
    const who = ADULTS.includes(q.get('me')) ? q.get('me') : '엄마';
    if (parts.length === 2) {
      const exam = makeExam((await getData(env))[e.q]) ?? makeExam(SNAPSHOT[e.q]);
      return page(url, { title: `우리 애 ${e.subject} 시험: 어른과 AI 중 누가 더 잘 알까 | MZ지망생노트`, desc: `아이가 고를 ${V.eul(e.subject)} 맞히는 네 문제. 정답은 아이가 정하고 AI도 같은 시험을 봅니다.`, og: `exam-${id}`, canonical: path, body: V.examPage({ id, e, exam, who }) }, 200, cookie);
    }
    // 채점하는 동안 주가 바뀌어도 시험지가 바뀌지 않게, 시험을 시작한 주의 자료를 다시 읽는다.
    const w = q.get('w') ?? ''; if (!isWeek(w.replace(/-0$/, ''))) return go(url, `/exam/${id}`);
    const exam = makeExam(w === sheetId(SNAPSHOT[e.q]) ? SNAPSHOT[e.q] : isWeek(w) ? await ask(env, { op: 'week', q: e.q, week: w }) : null);
    if (!exam) return missing(url, '그 주의 시험지가 없습니다', '오래된 시험지는 치웁니다. 이번 주 시험을 새로 봐 주세요.', 410);
    if (parts[2] === 'kid') {
      const a = readAnswer(q); if (!a) return go(url, `/exam/${id}`);
      return page(url, { title: `${e.subject} 시험, 아이 차례 | MZ지망생노트`, desc: '정답은 아이가 정합니다.', og: `exam-${id}`, noindex: true, canonical: `/exam/${id}`, body: V.kidPage({ id, e, exam, who, a }) });
    }
    if (parts[2] === 'result') {
      const a = q.get('a'); const k = readAnswer(q) ?? q.get('k');
      if (!isAnswer(a) || !isAnswer(k)) return go(url, `/exam/${id}`);
      const ai = aiAnswer(exam); const scores = { adult: score(k, a), ai: score(k, ai) };
      const link = new URL(`/exam/${id}/result`, url.origin); for (const [x, y] of Object.entries({ w, me: who, a, k })) link.searchParams.set(x, y);
      return page(url, { title: `${e.subject} 시험: ${who} ${scores.adult}점, AI ${scores.ai}점 | MZ지망생노트`, desc: V.verdict(scores.adult, scores.ai, who), og: `score-${scores.adult}-${scores.ai}`, noindex: true, canonical: `/exam/${id}`, body: V.resultPage({ id, e, exam, who, a, k, ai, scores, own: q.get('own') === '1', url: link.href }) });
    }
  }
  if (path === '/about') return page(url, { title: '자료와 개인정보 | MZ지망생노트', desc: '유행이라고 적는 기준, GenRank 자료를 쓰는 곳, 남기는 기록을 설명합니다.', canonical: path, body: V.about({ data: await getData(env), stats: await tryAsk(env, { op: 'stats' }, null) }) });
  return missing(url);
}

/** 단추 하나의 값이면 충분하므로 1,000바이트를 넘으면 읽다가 그만둔다 */
async function readForm(req) {
  const read = req.body?.getReader(); let text = ''; const d = new TextDecoder();
  for (let n = 0; read;) {
    const { done, value } = await read.read(); if (done) break;
    n += value.length; if (n > 1000) { await read.cancel(); return new URLSearchParams(); }
    text += d.decode(value, { stream: true });
  }
  return new URLSearchParams(text);
}

async function post(req, env, url, parts) {
  const from = req.headers.get('Origin');
  if (from !== url.origin) return missing(url, '다른 곳에서 온 요청입니다', '이 화면에서 직접 눌러 주세요.', 403);
  const seen = parts.length === 1 && parts[0] === 'seen';
  const hw = parts[0] === 'h' && parts.length === 3 ? find(parts[1]) : null;
  const letter = parts[0] === 'r' && parts.length === 2 && TOKEN.test(parts[1]) ? parts[1] : null;
  if (!seen && !letter && !(hw && ['check', 'vote', 'send'].includes(parts[2]))) return missing(url);
  const device = deviceOf(req);
  if (!device) return seen ? new Response(null, { status: 204 }) : missing(url, '도장을 찍지 못했습니다', '이 브라우저가 쿠키를 받지 않아 도장을 한 번만 셀 수 없습니다. 쿠키를 켜거나 다른 브라우저로 열어 주세요.', 400);
  if (env.LIMIT && !(await env.LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') ?? 'local' })).success) return missing(url, '너무 빨리 눌렀습니다', '1분만 쉬었다가 다시 눌러 주세요.', 429);
  if (seen) { await tryAsk(env, { op: 'seen', device }); return new Response(null, { status: 204 }); }
  if (letter) return judge(req, env, url, letter, device);
  if (parts[2] === 'send') { const l = await tryAsk(env, { op: 'send', hw: hw.slug, device }, null); return l ? go(url, `/r/${l.t}`) : missing(url, '검사지를 만들지 못했습니다', '저장하는 곳이 잠시 답하지 않습니다. 조금 뒤에 다시 눌러 주세요.', 503); }
  const v = (await readForm(req)).get(parts[2] === 'check' ? 'grade' : 'v');
  if (!(parts[2] === 'check' ? /^[0-3]$/ : /^(yes|no)$/).test(v ?? '')) return missing(url, '고른 것을 읽지 못했습니다', '앞 화면으로 돌아가 다시 눌러 주세요.', 400);
  const ok = await tryAsk(env, parts[2] === 'check' ? { op: 'mark', hw: hw.slug, device, grade: Number(v) } : { op: 'vote', hw: hw.slug, device, v }, null);
  if (!ok) return missing(url, '도장이 찍히지 않았습니다', '저장하는 곳이 잠시 답하지 않습니다. 조금 뒤에 다시 눌러 주세요.', 503);
  return go(url, parts[2] === 'check' ? `/h/${hw.slug}/done?s=${v}&me=1` : `/h/${hw.slug}#check`);
}

/** 아이가 다른 기기에서 찍은 도장. 한마디와 다음 숙제는 고르지 않아도 된다. */
async function judge(req, env, url, t, device) {
  const f = await readForm(req); const g = f.get('grade'); const w = f.get('word') ?? ''; const n = f.get('next') ?? '';
  if (!/^[1-3]$/.test(g ?? '') || !/^\d?$/.test(w) || (w && !WORDS[w]) || (n && !find(n))) return missing(url, '고른 것을 읽지 못했습니다', '앞 화면으로 돌아가 다시 눌러 주세요.', 400);
  const r = await tryAsk(env, { op: 'judge', t, device, grade: Number(g), word: w ? Number(w) : null, next: trending().some((h) => h.slug === n) ? n : null }, null);
  if (!r) return missing(url, '도장이 찍히지 않았습니다', '저장하는 곳이 잠시 답하지 않습니다. 조금 뒤에 다시 눌러 주세요.', 503);
  return go(url, `/r/${t}`); // 이미 찍혔거나 보낸 기기라면 그 검사지의 지금 모습을 보여 준다
}
