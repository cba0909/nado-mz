import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { makeEnv, worker } from '../tools/local.mjs';
import { HOMEWORK, kindOf, latest } from '../src/homework.js';
import { CHECKED, FRESH, TRENDS } from '../src/trends.js';
import { RISING, risingOf } from '../src/rising.js';
import { FORM, lookUp, missedByAi, pick, rank, todayStar, trending } from '../src/pick.js';
import { EXAMS, aiAnswer, distinct, makeExam, score } from '../src/exam.js';
import { SNAPSHOT } from '../src/snapshot.js';
import { QUESTIONS, fetchAll, nameUrl, parseResult, thisWeek, usable } from '../src/genrank.js';
import { SURVEY, whoseNow } from '../src/survey.js';
import { SITUATIONS } from '../src/situations.js';
import { GOAL, TREND } from '../src/rank.js';
import { found, tally, verdict } from '../src/views.js';
import { CARDS, KINDS, oldPrice, open } from '../src/cards.js';
import { ahead, nextCheck, roll } from '../src/roll.js';
import { HAT, NINE } from '../src/nine.js';
import { ART, POSES } from '../src/art.js';

const root = join(import.meta.dirname, '..');
const O = 'https://mz.example';
const ID = '11111111-1111-4111-8111-111111111111'; const ID2 = '22222222-2222-4222-8222-222222222222';
const get = (env, p, id) => worker.fetch(new Request(O + p, { headers: id ? { Cookie: `mz=${id}` } : {} }), env);
const send = (env, p, body, id, headers = {}) => worker.fetch(new Request(O + p, { method: 'POST', body: new URLSearchParams(body), headers: { ...(id && { Cookie: `mz=${id}` }), Origin: O, ...headers } }), env);

const NAMES = ['새 과자 하나', '새 과자 둘', '바삭 셋', '달콤 넷', '매콤 다섯', '짭짤 여섯', '고소 일곱', '새콤 여덟', '아삭 아홉'];
const result = (slug, week = '2026-12-27', names = NAMES) => ({
  question: { slug }, week_start: week, models: [{ model_id: 'm1' }, { model_id: 'm2' }], responses: [], entities: names.map((name, i) => ({ id: `e${i}`, slug: `s${i}`, name })),
  cells_4w: { from_week: '2026-12-06', to_week: week, cells: names.flatMap((_, i) => [{ model_id: 'm1', entity_id: `e${i}`, trials: 12, mentions: Math.max(1, 11 - i) }, { model_id: 'm2', entity_id: `e${i}`, trials: 12, mentions: 1 }]) },
});
const NOW = Date.parse('2026-12-28T01:00:00Z');
const answer = (body, status = 200) => async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });

test('숙제: 유행은 SNS 근거와 영상, 지난 놀이는 기사, 나머지는 GenRank 이름이 있다', () => {
  assert.ok(HOMEWORK.length >= 20);
  assert.equal(new Set(HOMEWORK.map((h) => h.slug)).size, HOMEWORK.length);
  for (const h of HOMEWORK) {
    const ok = (x) => /^https:\/\//.test(x.url) && /^\d{4}-\d\d-\d\d$/.test(x.date) && x.date <= CHECKED;
    assert.ok(h.seen ? h.seen.length >= 2 && h.seen.every(ok) && (h.video ? /^[\w-]{11}$/.test(h.video.id) && h.video.by : ART[h.slug]) && h.what && h.say2 : h.news ? ok(h.news) : h.ai, h.slug);
    assert.equal(h.steps.length, 3, h.slug); assert.equal(h.words.length, 3, h.slug);
    assert.doesNotMatch(JSON.stringify(h), /소주|맥주|와인|칵테일/, h.slug);
    if (h.ai?.names) assert.ok(SNAPSHOT[h.ai.q].items.some((x) => h.ai.names.includes(x.name)), h.slug);
  }
});

test('고르기: 모든 조건에서 서로 다른 숙제 세 개가 나오고 집·밖은 꼭 지킨다', () => {
  for (const who of Object.keys(FORM.who)) for (const place of Object.keys(FORM.place)) for (const time of Object.keys(FORM.time)) for (const money of Object.keys(FORM.money)) {
    const c = { who, place, time, money }; const r = pick(c, SNAPSHOT);
    assert.equal(new Set(r.list.map((x) => x.hw.slug)).size, 3, JSON.stringify(c));
    for (const x of r.list) {
      assert.ok(x.hw.place.includes(place));
      assert.equal(x.missed.length > 0, !x.hw.who.includes(who) || x.hw.time > Number(time) || x.hw.money > Number(money));
    }
    for (let t = 0; t < r.turns; t++) assert.equal(new Set(pick(c, SNAPSHOT, t).list.map((x) => x.hw.slug)).size, 3);
  }
});

test('GenRank 자료가 바뀌면 숙제 순서와 시험 문제가 바뀐다', () => {
  const d = structuredClone(SNAPSHOT); d['social-best-general'].items.find((x) => x.name === '베이킹').mentions = 23;
  const c = { who: 'teen', place: 'home', time: '240', money: '2' };
  const steady = (x) => pick(c, x).list.find((y) => y.hw.ai).hw.slug;
  assert.equal(steady(d), 'baking'); assert.notEqual(steady(SNAPSHOT), 'baking');
  // AI가 말하기 시작한 유행은 아직 빠뜨린 유행보다 뒤로 간다
  const s = structuredClone(SNAPSHOT); s['food-snacks-best-general-2'].items.push({ name: '딸기 머랭롤', slug: 'x', mentions: 9, trials: 24 });
  const at = (x) => rank(HOMEWORK, x, NOW).findIndex((h) => h.slug === 'meringue-roll');
  assert.ok(at(s) > at(SNAPSHOT)); assert.equal(kindOf(pick(c, SNAPSHOT).list[0].hw), trending().length ? 'now' : 'steady');
  const n = parseResult(result('food-snacks-best-general-2'), NOW).data;
  assert.notDeepEqual(makeExam(n).pairs, makeExam(SNAPSHOT['food-snacks-best-general-2']).pairs);
  assert.equal(rank(HOMEWORK, SNAPSHOT).length, HOMEWORK.length);
});

test('시험: 네 문제가 모두 다른 이름이고 AI 답은 더 많이 나온 쪽', () => {
  for (const e of Object.values(EXAMS)) {
    const x = makeExam(SNAPSHOT[e.q]); assert.equal(x.pairs.length, 4);
    assert.equal(new Set(x.pairs.flatMap((p) => [p.a.name, p.b.name])).size, 8);
    for (const p of x.pairs) assert.ok(p[p.ai].mentions > p[p.ai === 'a' ? 'b' : 'a'].mentions);
  }
  assert.equal(distinct([{ name: '방탈출', mentions: 3 }, { name: '방탈출 카페', mentions: 2 }]).length, 1);
  assert.equal(makeExam({ week: '2026-12-20', items: NAMES.map((name) => ({ name, mentions: 2, trials: 24 })) }), null);
  assert.equal(score('abab', 'abab'), 100); assert.equal(score('abab', 'baba'), 0); assert.equal(score('abab', 'abba'), 50);
});

test('GenRank 읽기: 이상한 응답은 버리고 빼야 할 이름을 뺀다', async () => {
  assert.equal(usable('food-snacks-best-general-2', 'CU'), false);
  assert.equal(usable('food-chocolate-best-jelly-candy', '콜라겐 젤리'), false);
  assert.equal(usable('social-best-general', '와인바'), false);
  assert.equal(usable('food-snacks-best-general-2', '포카칩'), true);
  const old = result('social-best-general'); old.cells_4w.cells.push({ model_id: 'old', entity_id: 'e0', trials: 1, mentions: 1 });
  assert.deepEqual(parseResult(old, NOW).data.items[0], { name: '새 과자 하나', slug: 's0', mentions: 12, trials: 24 }, '지금 재지 않는 AI는 세지 않는다');
  for (const n of ['룸카페', '실내 사격장', '젤리 하나, 젤리 둘']) assert.equal(usable('social-best-general', n), false, n);
  const p = parseResult(result('social-best-general'), NOW); assert.deepEqual(p.data.items[0], { name: '새 과자 하나', slug: 's0', mentions: 12, trials: 24 });
  for (const bad of [{}, { ...result('social-best-general'), week_start: '2027-05-02' }, { ...result('social-best-general'), week_start: '어제' }, { ...result('social-best-general'), cells_4w: null }, result('nope')]) assert.throws(() => parseResult(bad, NOW));
  for (const f of [answer('no', 401), answer('<html>'), answer({ results: [] }), async () => { throw new Error('net'); }]) await assert.rejects(fetchAll('secret-key', { fetcher: f, now: NOW }), (e) => !e.message.includes('secret-key'));
  assert.equal(thisWeek(Date.parse('2026-12-26T14:59:00Z')), '2026-12-20'); assert.equal(thisWeek(Date.parse('2026-12-26T15:01:00Z')), '2026-12-27');
});

test('AI가 빠뜨린 유행: 자료 전체를 받았고 이름이 하나도 없을 때만 0개라고 말한다', async () => {
  const S = 'social-best-general'; const dog = HOMEWORK.find((h) => h.slug === 'paper-dog');
  for (const h of HOMEWORK.filter((x) => x.news || x.look)) assert.ok(QUESTIONS[h.look.q] && h.look.words.length, h.slug);
  assert.equal(missedByAi(SNAPSHOT, NOW).length, 0, '일부만 있는 저장분으로는 말하지 않는다');
  const full = (names, other) => ({ ...Object.fromEntries(Object.keys(QUESTIONS).map((q) => [q, parseResult(result(q, '2026-12-27', other ?? NAMES), NOW).data])), [S]: parseResult(result(S, '2026-12-27', names), NOW).data });
  const none = full(NAMES); const some = full([...NAMES, '종이강아지 산책']);
  assert.equal(lookUp(dog, none).mentions, 0); assert.ok(missedByAi(none, NOW).includes(dog));
  assert.equal(lookUp(dog, some).top.name, '종이강아지 산책'); assert.ok(!missedByAi(some, NOW).includes(dog));
  assert.ok(!missedByAi(full([...NAMES, '종이 강아지, 술집']), NOW).includes(dog), '화면에서 뺀 이름도 찾아본다');
  const near = full(NAMES, [...NAMES, '종이 강아지']); assert.ok(!missedByAi(near, NOW).includes(dog), '다른 질문에 나왔으면 빠뜨렸다고 하지 않는다'); assert.equal(lookUp(dog, near).mentions, 0); assert.equal(lookUp(dog, near).elsewhere.top.name, '종이 강아지');
  const day = 86_400_000; const stars = Array.from({ length: TRENDS.length }, (_, i) => todayStar(NOW + i * day));
  assert.equal(new Set(stars.slice(0, 9)).size, 9, '날마다 바뀐다'); assert.ok(new Set(stars.slice(0, 5).map((h) => h.card.kind)).size >= 3, '갈래도 번갈아 나온다');
  assert.ok(!missedByAi(none, NOW).some((h) => h.news), '기사로만 확인한 옛 놀이는 유행이라고 하지 않는다');
  const { env } = makeEnv();
  for (const p of ['/', '/ask/play', '/ask/snack', '/h/paper-dog', '/h/cops-and-robbers', '/today']) assert.doesNotMatch((await (await get(env, p)).text()).replace(/<div class="nine">.*?<\/div>|<p class="said">.*?<\/p>|\d+개 중 0개<small>GenRank ↗<\/small>|aria-label="[^"]* GenRank 원문 보기"/gs, ''), /한 번도<|한 번도 (말하지|나오지)|(?<!\d)0개/, `저장분에서 단정 ${p}`);
  for (const op of ['mark', 'week', 'mine']) assert.notEqual((await worker.fetch(new Request(`${O}/`, { method: 'POST', headers: { Origin: O }, body: JSON.stringify({ op, hw: 'bowling', device: ID, grade: 3 }) }), env)).status, 200, '저장소는 밖에서 부를 수 없다');
  assert.match(await (await get(env, '/h/cops-and-robbers')).text(), /저장해 둔 AI 답변의 이름 \d+개에는 없습니다/);
});

test('유행은 근거가 오래되면 저절로 내려가고, 하나도 없어도 화면이 나온다', async (t) => {
  const day = 86_400_000;
  for (const h of TRENDS) { const last = Date.parse(latest(h).date); assert.equal(kindOf(h, last + FRESH * day), 'now', h.slug); assert.equal(kindOf(h, last + (FRESH + 1) * day), 'past', h.slug); }
  t.mock.timers.enable({ apis: ['Date'], now: NOW }); const { env } = makeEnv();
  const now = await (await get(env, '/')).text(); assert.match(now, /지금 SNS에서 퍼지는 것 15가지/); assert.match(now, /오늘의 숙제/); assert.match(now, /<h1>요즘 유행을/); assert.match(now, /youtube-nocookie\.com\/embed\/MVOyh2ItiLw/);
  t.mock.timers.setTime(Date.parse('2027-06-01')); assert.equal(todayStar(), null); for (const k of Object.keys(KINDS)) assert.match(await (await get(env, `/kind/${k}`)).text(), /비워 둡니다/, k);
  const late = await (await get(env, '/')).text(); assert.doesNotMatch(late, /오늘의 유행|지금 SNS에서 퍼지는 것|이 얼굴, 아세요/); assert.match(late, /<h1/);
  for (const p of ['/today', '/ask/play', '/h/chiikawa']) { const r = await get(env, p); assert.equal(r.status, 200, p); assert.doesNotMatch(await r.text(), /지금 SNS에서 퍼지는 것<|undefined/, p); }
});

test('영상 창: 유튜브 재생 창만 띄울 수 있고, 주인과 원문 주소를 적는다', async () => {
  const { env } = makeEnv();
  for (const h of TRENDS) {
    const r = await get(env, `/h/${h.slug}`); const x = await r.text(); assert.match(r.headers.get('Content-Security-Policy'), /frame-src https:\/\/www\.youtube-nocookie\.com https:\/\/www\.instagram\.com;/);
    if (h.video) assert.ok(x.includes(`youtube-nocookie.com/embed/${h.video.id}`) && x.includes(`watch?v=${h.video.id}">${h.video.by}`), h.slug); else assert.match(x, /<figure class="art">/, h.slug); for (const s of h.seen) assert.ok(x.includes(s.url), s.url);
  }
});

test('새 자료: 첫 화면의 오늘의 유행, 새로 나온 이름, 이름 주소, 옛 자료 안내', async () => {
  const S = 'social-best-general'; const { env, book } = makeEnv(); const week = thisWeek();
  const put = (w, names) => { for (const q of Object.keys(QUESTIONS)) { const { data } = parseResult(result(q, w, names)); book.sql.exec('INSERT INTO snap (q, week, body) VALUES (?, ?, ?)', q, w, JSON.stringify(data)); } };
  assert.match(await (await get(env, '/ask/play')).text(), /저장해 둔 일부 이름만/);
  put('2026-12-13', NAMES);
  if (week > '2026-12-13') assert.match(await (await get(env, '/')).text(), /지난번 자료입니다/);
  put(week, [...NAMES, '처음 나온 놀이']);
  const home = await (await get(env, '/')).text();
  assert.doesNotMatch(home, /지난번 자료/); if (trending().length) { const dog = await (await get(env, '/h/paper-dog')).text(); assert.match(dog, /AI 답변 24개 가운데 <b class="zero">한 번도/); assert.ok(dog.includes(nameUrl('s0'))); }
  const ask = await (await get(env, '/ask/play')).text();
  assert.match(ask, /AI의 답에 새로 나온 이름/); assert.match(ask, /처음 나온 놀이/); if (trending().length) assert.match(ask, /한 번도<\/b> 나오지 않았습니다/);
  assert.equal(nameUrl('방-꾸미기'), 'https://www.genrank.com/ko-kr/e/%EB%B0%A9-%EA%BE%B8%EB%AF%B8%EA%B8%B0'); assert.equal(book.latest()[S].fresh.since, '2026-12-13');
});

test('주제마다 지금 뜨는 것: 근거 둘 이상, 큰 체인점 없음, 오래되거나 끝나면 빠진다', async (t) => {
  const day = 86_400_000; t.mock.timers.enable({ apis: ['Date'], now: NOW }); const { env } = makeEnv();
  assert.ok(Object.keys(EXAMS).length >= 11);
  for (const [id, list] of Object.entries(RISING)) for (const x of list) {
    assert.ok(EXAMS[id] && x.words.length && x.what && x.say && (x.video.id || x.video.reel), x.name); assert.ok(new Set(x.seen.map((s) => s.url)).size >= 2, `${x.name} 근거`);
    assert.ok(x.seen.some((s) => (s.views ?? s.likes ?? 0) >= 10_000 || !['유튜브', '인스타그램'].includes(s.at)), `${x.name} 널리 퍼진 근거`);
    for (const s of x.seen) assert.ok(s.date <= CHECKED && Date.parse(CHECKED) - Date.parse(s.date) <= 90 * day, `${x.name} ${s.date}`);
    assert.ok(NOW - Date.parse(latest(x).date) <= FRESH * day, `${x.name} 최근 근거`); assert.ok(!x.hw || HOMEWORK.some((h) => h.slug === x.hw), x.name);
  }
  const cafe = await (await get(env, '/ask/cafe')).text(); for (const x of RISING.cafe) assert.ok(cafe.includes(`<h3>${x.name}</h3>`), x.name);
  assert.ok(cafe.indexOf('러시아케익') < cafe.indexOf('AI가 많이 말한 이름')); assert.ok(!RISING.cafe.some((x) => SNAPSHOT['cafes-best-general-3'].items.some((i) => i.name === x.name)));
  assert.match(await (await get(env, '/ask/jelly')).text(), /근거를 찾지 못했습니다/);
  assert.ok(risingOf('place', Date.parse('2026-12-31T23:00:00+09:00')).some((x) => x.name === '가나디 우체국')); assert.ok(!risingOf('place', Date.parse('2027-01-01T00:30:00+09:00')).some((x) => x.name === '가나디 우체국'));
  t.mock.timers.setTime(Date.parse('2027-06-01')); for (const id of Object.keys(EXAMS)) { assert.equal(risingOf(id).length, 0, id); const r = await get(env, `/ask/${id}`); assert.equal(r.status, 200); assert.doesNotMatch(await r.text(), /undefined|class="rise"/); }
});

test('한 주에 한 번만 받고, 실패하면 옛 자료와 날짜를 지킨다', async () => {
  const S = 'food-snacks-best-general-2'; let calls = 0; let mode = 'fail'; let seenAuth;
  const week = thisWeek();
  const fetcher = async (_u, init) => { calls++; seenAuth = init.headers.Authorization; return mode === 'fail' ? new Response('x', { status: 500 }) : Response.json({ results: Object.keys(QUESTIONS).filter((q) => mode === 'all' || q === S).map((q) => result(q, week)) }); };
  const { env, book, settle } = makeEnv({ key: 'k-secret', fetcher });
  await get(env, '/'); await settle(); await get(env, '/'); await settle();
  assert.equal(calls, 1); assert.equal(seenAuth, 'Bearer k-secret');
  assert.match(await (await get(env, '/exam/snack')).text(), /2026년 12월 20일 주/);
  mode = 'some'; book.setMeta('tried', 0); await worker.scheduled({}, env);
  assert.equal(calls, 2);
  assert.match(await (await get(env, '/exam/snack')).text(), /새 과자 하나/);
  assert.match(await (await get(env, '/exam/jelly')).text(), /하리보 골드베렌/);
  mode = 'all'; book.setMeta('tried', 0); await worker.scheduled({}, env); assert.equal(calls, 3);
  book.setMeta('tried', 0); await worker.scheduled({}, env); assert.equal(calls, 3, '이번 주 자료가 있으면 부르지 않는다');
  // 질문을 늘려 다시 올리면, 방금 시도했어도 새 질문의 자료를 바로 한 번 받는다
  book.setMeta('tried', Date.now()); book.sql.exec("DELETE FROM snap WHERE q = 'youtube-best-general'"); await worker.scheduled({}, env); assert.equal(calls, 3, '같은 질문이면 12시간을 기다린다');
  book.setMeta('asked', '옛 질문'); await worker.scheduled({}, env); assert.equal(calls, 4); assert.ok(book.latest()['youtube-best-general'].complete);
  // 시험 도중 주가 바뀌어도 시작한 주의 시험지로 채점한다
  const old = await (await get(env, '/exam/snack/result?w=2026-12-20-0&me=이모&a=abab&k=abab')).text();
  assert.match(old, /2026년 12월 20일 주/); assert.match(old, /비쵸비/);
  for (const p of ['/', '/api/stats', '/about', '/exam/snack']) assert.doesNotMatch(await (await get(env, p)).text(), /k-secret/);
});

test('키가 없으면 GenRank를 부르지 않는다', async () => {
  const { env, settle } = makeEnv({ fetcher: async () => assert.fail('불렀음') });
  await get(env, '/'); await worker.scheduled({}, env); await settle();
});

test('해봤다: 같은 기기는 여러 번 눌러도 한 명', async () => {
  const { env, db } = makeEnv();
  for (const g of ['3', '1', '3']) { const r = await send(env, '/h/bowling/check', { grade: g }, ID); assert.equal(r.status, 303); assert.equal(r.headers.get('Location'), `${O}/h/bowling/done?s=${g}&me=1`); }
  await Promise.all(Array.from({ length: 5 }, () => send(env, '/h/bowling/check', { grade: '2' }, ID)));
  assert.match(await (await get(env, '/h/bowling', ID)).text(), /지금까지 1명이 이 숙제를 했고, 0명이/);
  await send(env, '/h/bowling/check', { grade: '3' }, ID2);
  assert.match(await (await get(env, '/h/bowling')).text(), /지금까지 2명이 이 숙제를 했고, 1명이/);
  assert.match(await (await get(env, '/stamps', ID)).text(), /가운데 1개를 했습니다/);
  assert.deepEqual(db.prepare('PRAGMA table_info(mark)').all().map((c) => c.name), ['hw', 'device', 'grade', 'at']);
});

test('명예MZ: 유행 숙제에 아이가 찍은 "잘했어요" 이상만 세고, 열 개를 채우면 임명장이 나온다', async () => {
  const { env } = makeEnv(); const text = async (p, id = ID) => (await get(env, p, id)).text(); const slugs = TREND.map((h) => h.slug); assert.ok(slugs.length >= GOAL);
  assert.match(await text('/'), /나는 지금 <b>MZ지망생/); assert.match(await text('/honor?me=1'), /아직 임명장이 없습니다/);
  await send(env, '/h/bowling/check', { grade: '3' }, ID); await send(env, `/h/${slugs[0]}/check`, { grade: '1' }, ID); await send(env, `/h/${slugs[1]}/check`, { grade: '0' }, ID);
  assert.match(await text('/stamps'), /10칸 중 0칸/); assert.match(await text('/h/bowling/done?s=3&me=1'), /유행 숙제의 도장으로 채워집니다/);
  for (const s of slugs.slice(0, 3)) await send(env, `/h/${s}/check`, { grade: '2' }, ID);
  assert.match(await text(`/h/${slugs[2]}/done?s=2&me=1`), /이제 MZ연습생입니다/); assert.match(await text('/'), /3개<\/b> 더 받으면 예비MZ/);
  for (const s of slugs.slice(3, GOAL)) await send(env, `/h/${s}/check`, { grade: '3' }, ID);
  assert.match(await text('/'), /나는 지금 <b>명예MZ/); assert.match(await text('/honor?me=1'), /명예MZ로 임명합니다[\s\S]*임명장 자랑하기/);
  assert.match(await text('/honor?me=1', ID2), /아직 임명장이 없습니다/); assert.match(await text('/honor', ID2), /나도 MZ지망생 되기/);
});

test('검사표: 한국 날짜로 오늘과 이번 주 칸에 도장이 찍히고, 지난주 도장은 내 도장에만 남는다', async (t) => {
  const day = 86_400_000; const sat = Date.parse('2026-12-26T14:30:00Z'); // 한국은 토요일 밤 11시 30분
  t.mock.timers.enable({ apis: ['Date'], now: sat }); const { env, db } = makeEnv(); const home = async () => (await get(env, '/', ID)).text();
  let x = await home(); assert.match(x, /12월 26일 <span>토요일/); assert.match(x, /아이확인<\/span><i>아직/); assert.match(x, /class="now" aria-current="date"><span>토<\/span><i>26/); if (trending().length > 1) assert.match(x, /내일 숙제/);
  await send(env, '/h/bowling/check', { grade: '3' }, ID); x = await home();
  assert.match(x, /아이확인<\/span><svg class="mini g3"/); assert.match(x, /<span>토<\/span><svg class="mini g3"/); assert.match(x, /도장 1개를 받았습니다/);
  t.mock.timers.setTime(sat + 3_600_000); x = await home(); // 한 시간 뒤는 일요일, 새 주
  assert.match(x, /12월 27일 <span>일요일/); assert.match(x, /아이확인<\/span><i>아직/); assert.doesNotMatch(x, /<svg class="mini/); assert.match(await (await get(env, '/stamps', ID)).text(), /가운데 1개를 했습니다/);
  await send(env, '/h/bowling/check', { grade: '1' }, ID); assert.equal(db.prepare('SELECT at FROM mark').get().at, sat + 3_600_000); assert.match(await home(), /mini g1/);
  t.mock.timers.setTime(sat + 8 * day); assert.doesNotMatch(await home(), /<svg class="mini/);
});

test('공책 칸: 답변 수만큼 칸을 긋고 나온 수만큼만 칠한다', () => {
  for (const [n, total] of [[0, 24], [19, 24], [24, 24], [3, 30]]) { const [box, pen] = String(tally(n, total, '이름')).split('</g><g'); assert.equal(box.match(/<path/g).length, total); assert.equal((pen.match(/<path/g) ?? []).length, n); }
  assert.match(String(tally(1, 24, '<b>"')), /aria-label="&lt;b&gt;&quot;: AI 답변 24개 가운데 1개"/);
});

test('막기: 쿠키 없음, 다른 사이트, 이상한 값, 너무 잦은 누름', async () => {
  const { env, db } = makeEnv();
  assert.equal((await send(env, '/h/bowling/check', { grade: '3' })).status, 400);
  assert.equal((await send(env, '/h/bowling/check', { grade: '3' }, ID, { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await send(env, '/h/bowling/check', { grade: '9' }, ID)).status, 400);
  assert.equal((await send(env, '/h/bowling/check', { x: 'a'.repeat(5000), grade: '3' }, ID)).status, 400);
  assert.equal((await worker.fetch(new Request(`${O}/h/bowling/check`, { method: 'POST', body: new URLSearchParams({ grade: '3' }), headers: { Cookie: `mz=${ID}` } }), env)).status, 403, 'Origin 없음');
  assert.equal((await send(env, '/h/nope/check', { grade: '3' }, ID)).status, 404);
  assert.equal((await send(env, '/h/bowling/check', { grade: '3' }, "x' OR 1=1")).status, 400);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM mark').get().n, 0);
  const slow = makeEnv({ limit: { limit: async () => ({ success: false }) } });
  assert.equal((await send(slow.env, '/h/bowling/check', { grade: '3' }, ID)).status, 429);
});

test('우리도 해요: 다섯 명이 되기 전에는 결과를 숨긴다', async () => {
  const { env } = makeEnv();
  const id = (n) => `${String(n).repeat(8)}-1111-4111-8111-111111111111`;
  for (let i = 1; i <= 4; i++) await send(env, '/h/bowling/vote', { v: 'yes' }, id(i));
  assert.doesNotMatch(await (await get(env, '/h/bowling')).text(), /명 가운데/);
  await send(env, '/h/bowling/vote', { v: 'no' }, id(5));
  assert.match(await (await get(env, '/h/bowling')).text(), /5명 가운데 4명/);
});

test('모든 주소: 제목, 설명, 그림이 있고 JS 없이 내용이 읽힌다', async () => {
  const { env } = makeEnv(); const titles = new Set(); const descs = new Set();
  const locs = [...(await (await get(env, '/sitemap.xml')).text()).matchAll(/<loc>([^<]+)/g)].map((m) => new URL(m[1]).pathname);
  assert.ok(locs.length >= 35);
  const dyn = ['/honor', '/honor?me=1', '/today?who=kid&place=out&time=30&money=0', '/today?n=2', '/stamps', '/notice?from=조카&due=today&h=bowling&h=baking', '/h/baking/done?s=3', '/exam/cafe/kid?w=2026-12-20-0&me=아빠&q1=a&q2=b&q3=a&q4=b', '/exam/play/result?w=2026-12-20-0&me=삼촌&a=abab&k=aaaa'];
  const seen = new Set();
  for (const p of [...locs, ...dyn]) {
    const r = await get(env, p); const t = await r.text(); assert.equal(r.status, 200, p);
    assert.match(r.headers.get('Content-Security-Policy'), /default-src 'none'/);
    const title = /<title>([^<]+)/.exec(t)[1]; const d = /name="description" content="([^"]+)/.exec(t)[1];
    if (locs.includes(p)) { assert.ok(!titles.has(title) && !descs.has(d), `겹침 ${p}`); titles.add(title); descs.add(d); }
    const og = new URL(/og:image" content="([^"]+)/.exec(t)[1]).pathname; assert.ok(existsSync(join(root, 'public', og)), og);
    assert.equal([...t.matchAll(/<h1/g)].length, 1, `h1 ${p}`);
    assert.doesNotMatch(t, /undefined|\[object|NaN|<script>|style="/, p);
    for (const m of t.matchAll(/href="(\/[^"#]*)"/g)) seen.add(m[1].replaceAll('&amp;', '&'));
  }
  for (const l of seen) { const f = join(root, 'public', l.split('?')[0]); if (l !== '/' && existsSync(f)) continue; assert.equal((await get(env, l)).status, 200, `끊긴 주소 ${l}`); }
});

test('GenRank 자료가 보이는 화면에는 출처, 측정 주, 원문 주소가 있다', async () => {
  const { env } = makeEnv();
  for (const p of ['/', '/today', '/h/bowling', '/h/cops-and-robbers', '/ask/play', '/ask/cafe', '/exam/snack', '/exam/jelly/result?w=2026-12-20-0&me=이모&a=abab&k=abab', ...SITUATIONS.map((s) => `/when/${s.slug}`)]) {
    const t = await (await get(env, p)).text(); assert.match(t, /출처: <a href="https:\/\/www\.genrank\.com\/ko-kr\/q\//, p); assert.match(t, /측정 주: 2026년 12월 20일 주/, p);
  }
});

test('저장소가 멈춰도 읽는 화면은 나오고, 도장은 실패했다고 말한다', async () => {
  const env = { BOOK: { idFromName: (n) => n, get: () => ({ fetch: async () => { throw new Error('down'); } }) } };
  for (const p of ['/', '/today', '/h/bowling', '/h/cops-and-robbers', '/ask/play', '/ask/cafe', '/exam/snack', '/stamps', '/about']) assert.equal((await get(env, p, ID)).status, 200, p);
  assert.match(await (await get(env, '/stamps', ID)).text(), /불러오지 못했습니다/);
  assert.equal((await send(env, '/h/bowling/check', { grade: '3' }, ID)).status, 503);
  assert.equal((await get(env, '/api/stats')).status, 503);
});

test('이상한 주소와 값에도 오류 화면이 뜨고, 넣은 글자가 실행되지 않는다', async () => {
  const { env } = makeEnv(); const x = encodeURIComponent('"><script>alert(1)</script>');
  for (const p of ['/nope', '/h/nope', '/when/constructor', '/exam/constructor', '/exam/snack/zzz?w=2026-12-20', '/h/bowling/zzz', '/%E0%A4%A']) assert.equal((await get(env, p)).status, 404, p);
  for (const p of [`/today?who=${x}&n=${x}`, `/notice?from=${x}&h=bowling`, `/exam/snack?me=${x}`, `/exam/snack/result?w=2026-12-20-0&me=${x}&a=abab&k=abab`, `/nope?${x}`]) assert.doesNotMatch(await (await get(env, p)).text(), /<script>alert/, p);
  assert.equal((await get(env, '/exam/snack/result?w=2020-01-05&me=이모&a=abab&k=abab')).status, 410);
  assert.equal((await get(env, '/exam/snack/result?w=2026-12-20-0&a=zzzz&k=abab')).status, 303);
  assert.equal((await get(env, '/notice?h=bowling&h=baking&h=bookstore&h=dubai-cookie')).status, 400);
  assert.equal((await get(env, '/h/bowling/')).status, 301);
});

test('점수와 말이 맞는다', () => {
  assert.match(verdict(75, 50, '이모'), /이모가 AI를 이겼/); assert.match(verdict(25, 50, '삼촌'), /AI가 이겼/); assert.match(verdict(50, 50, '아빠'), /비겼/); assert.match(verdict(100, 100, '엄마'), /만점/);
  assert.equal(aiAnswer(makeExam(SNAPSHOT['cafes-best-general-3'])).length, 4);
});

test('공개할 파일에 비밀이나 이 PC의 자리가 없다', () => {
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (['node_modules', 'data', 'og', '.git', '.wrangler'].includes(e.name) ? [] : e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
  for (const f of walk(root)) assert.doesNotMatch(readFileSync(f, 'utf8'), new RegExp(['gr_\\w{16}', 'C:.Us' + 'ers', '@gm' + 'ail', 'AI-T' + 'eam'].join('|')), f);
});

test('발견: 조사와 견준 문장은 자료에서 계산하고, 자료가 바뀌면 말도 바뀐다', async () => {
  const mk = (list, complete = true) => ({ [SURVEY.q]: { week: '2026-12-20', complete, items: list.map(([name, mentions]) => ({ name, slug: '', mentions, trials: 24 })), rest: [] } });
  const f = whoseNow(mk([['임영웅', 12], ['방탄소년단', 20], ['aespa', 3]])); assert.equal(f.strong, true); assert.equal(f.young[4].mentions, 3); assert.equal(f.old[3].mentions, 0); assert.equal(f.old[3].known, true);
  assert.equal(whoseNow(mk([['임영웅', 11], ['방탄소년단', 20]])).strong, false, '절반이 안 되면 내세우지 않는다');
  assert.equal(whoseNow(mk([['임영웅', 19]], false)).old[3].known, false, '일부만 받았으면 0개라고 하지 않는다'); assert.equal(whoseNow({}), null);
  assert.match(String(found({ f: whoseNow(mk([['아이브', 5]], false)), tube: null, missed: [], hot: 0, data: {} })), /아직 말할 수 없습니다/);
  for (const k of ['young', 'old']) { const p = SURVEY[k].top.map((x) => x[1]); assert.equal(p.length, 10); assert.deepEqual(p, [...p].sort((x, y) => y - x)); }
  const t = await (await get(makeEnv().env, '/found')).text(); assert.match(t, /gallup\.co\.kr/); assert.match(t, /질문이 똑같지는 않습니다/); assert.match(t, /genrank\.com\/ko-kr\/q\/music-best-general-2/);
});

test('숫자 옆 원문: AI 답변 수를 누르면 GenRank로 가고, 자료 상태를 화면에 적는다', async () => {
  const { env, settle } = makeEnv({ key: 'k', fetcher: async () => new Response('x', { status: 500 }) });
  await get(env, '/'); await settle();
  const about = await (await get(env, '/about')).text(); assert.match(about, /지금 자료 상태/); assert.match(about, /받지 못했습니다|일부 이름만/);
  const home = await (await get(env, '/')).text();
  for (const m of home.matchAll(/<a class="(?:ai|num|chip) [^"]*" href="([^"]+)"/g)) assert.match(m[1], /^https:\/\/www\.genrank\.com\/ko-kr\/[qe]\//);
});

test('유행 한 장: 네 칸이 다 차 있고, 9주 숫자와 값을 확인한 날이 있다', async (t) => {
  const { env } = makeEnv(); const day = 86_400_000;
  assert.deepEqual(Object.keys(CARDS).sort(), TRENDS.map((h) => h.slug).sort());
  for (const h of TRENDS) {
    const c = h.card; const x = NINE[h.slug]; assert.ok(KINDS[c.kind] && c.star.text && c.star.by && c.free, h.slug); assert.match(c.star.url, /^https:\/\//);
    const links = [...(c.shop.buy ?? []), ...(c.shop.see ?? [])]; assert.ok(links.some((s) => !s.until || s.until >= '2027-01-31'), `${h.slug} 끝난 뒤에도 남는 곳`);
    for (const s of links) { assert.match(s.url, /^https:\/\//); assert.doesNotMatch(s.url, /naver/); }
    for (const s of c.shop.buy ?? []) assert.ok(s.price > 0 && s.on <= CHECKED && s.at, h.slug);
    assert.ok((QUESTIONS[x.q] ?? HAT[x.q]) && x.n < x.aiN && x.aiN <= x.total && x.words, h.slug);
  }
  assert.equal(oldPrice({ on: '2026-12-29' }, Date.parse('2027-01-02')), false); assert.equal(oldPrice({ on: '2026-12-29' }, Date.parse('2027-01-07')), true);
  assert.equal(open([{ until: '2026-12-31' }], Date.parse('2026-12-31T23:00:00+09:00')).length, 1); assert.equal(open([{ until: '2026-12-31' }], Date.parse('2027-01-01T00:10:00+09:00')).length, 0);
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-08T03:00:00Z') }); const w = await (await get(env, '/kind/wear')).text();
  assert.match(w, /37,120원/); assert.equal(w.match(/확인한 값이라 바뀌었을 수 있습니다/g).length, 3); assert.match(w, /바로 그 제품/); assert.match(w, /비슷한 제품/);
  for (const h of TRENDS.filter((h) => h.card.kind === 'wear')) assert.ok(w.includes(`<span class="sr">${h.title}</span>`), h.slug); assert.equal((await get(env, '/kind/constructor')).status, 404);
  t.mock.timers.setTime(NOW + 30 * day); assert.equal((await get(env, '/')).status, 200);
});

test('AI보다 먼저 해 본 사람: 읽은 답변에 없던 유행에만 붙는다', async () => {
  const { env } = makeEnv(); const done = async (s) => (await get(env, `/h/${s}/done?s=0&me=1`, ID)).text();
  assert.match(await done('paper-dog'), /AI보다 먼저 해 본 사람/); for (const s of ['chiikawa', 'short-fur', 'bowling']) assert.doesNotMatch(await done(s), /AI보다 먼저/, s);
});

test('인형 떨어뜨리기: 자세 열두 가지 가운데 하나만 보이고, JS가 없어도 단추로 바뀐다', async () => {
  const { env } = makeEnv(); assert.equal(POSES.length, 12); assert.equal(new Set(POSES.map((p) => p[0])).size, 12);
  let p = 1; const seen = new Set(); for (let i = 0; i < 12; i++) { const x = await (await get(env, `/h/copy-the-doll?p=${p}`)).text(); assert.equal([...x.matchAll(/data-pose="[^"]+" >/g)].length, 1); seen.add(p); p = Number(/data-drop href="[^"]*\?p=(\d+)/.exec(x)[1]); }
  assert.equal(seen.size, 12); assert.equal((await get(env, '/h/copy-the-doll?p=99')).status, 200);
});

test('첫 화면: 어른의 숙제와 아이의 검사가 앞에 있고, 숫자마다 GenRank 원문이 붙는다', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: NOW }); const { env } = makeEnv(); const x = await (await get(env, '/')).text(); const star = todayStar();
  assert.match(x, /<h1>요즘 유행을<br>어른이 숙제로 합니다<\/h1><p class="how">검사는 아이가 합니다/); assert.ok(x.indexOf('어른이 숙제로') < x.indexOf(star.title) && x.indexOf(`href="/h/${star.slug}">이 숙제 시작하기`) < x.indexOf('class="four"'));
  assert.match(x, /이번 주 자료를 아직 받지 못해 2026년 12월 20일 주 자료/); const said = /<p class="said">(.*?)<\/p>/s.exec(x)[1]; assert.ok(said.match(/href="https:\/\/www\.genrank\.com\/ko-kr\/[qe]\//g).length >= 3);
  assert.match(x, /id="hot"/); const words = [...x.matchAll(/data-say="([^"]+)" aria-label/g)]; assert.ok(words.length >= 1 && x.includes(`<span>첫마디</span> "${words[0][1]}"</p>`));
});

test('검사지: 아이가 다른 기기에서 찍은 도장이 어른의 노트로 돌아오고, 고른 숙제가 첫 화면에 온다', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: NOW }); const { env, db } = makeEnv(); const day = 86_400_000; const text = async (p, id) => (await get(env, p, id)).text();
  const make = async (hw, id = ID) => new URL((await send(env, `/h/${hw}/send`, {}, id)).headers.get('Location')).pathname;
  const r = await make('paper-dog'); assert.match(r, /^\/r\/[0-9a-f]{32}$/); assert.equal(await make('paper-dog'), r, '기다리는 검사지가 있으면 다시 만들지 않는다');
  assert.match(await text(r, ID), /아이에게 보낼 차례/); assert.match(await text('/', ID), /검사를 기다리는 중/); assert.match(await text('/stamps', ID), /기다리는 중/); assert.equal(db.prepare('SELECT grade FROM mark').get().grade, 0);
  const kid = await text(r, ID2); assert.match(kid, /검사해 주세요/); assert.doesNotMatch(kid, new RegExp(ID)); assert.doesNotMatch(kid, /style="|undefined/); const picks = [...kid.matchAll(/name="next" value="([^"]+)"/g)].map((m) => m[1]); assert.equal(picks.length, 3); assert.ok(!picks.includes('paper-dog'));
  await send(env, r, { grade: '3' }, ID); assert.equal(db.prepare('SELECT done FROM letter').get().done, null, '보낸 기기에서는 찍을 수 없다');
  assert.doesNotMatch(kid, /주요 메뉴/, '아이 화면에는 어른의 메뉴가 없다');
  for (const bad of [{ grade: '0' }, { grade: '3', word: '9' }, { grade: '3', next: 'nothing' }, {}]) assert.equal((await send(env, r, bad, ID2)).status, 400);
  assert.equal((await send(env, r, { grade: '3', word: '0', next: picks[1] }, ID2)).status, 303); await send(env, r, { grade: '1' }, ID2);
  const m = db.prepare('SELECT * FROM mark').all(); assert.equal(m.length, 1); assert.equal(m[0].grade, 3, '한 번만 찍힌다'); assert.equal(m[0].device, ID);
  assert.match(await text(r, ID2), /도장을 보냈습니다/); assert.match(await text(r, ID), /도장이 돌아왔습니다[\s\S]*이건 인정[\s\S]*아이가 고른 다음 숙제/);
  let x = await text('/', ID); assert.match(x, /아이가 고른 유행/); assert.match(x, /검사가 돌아왔습니다/); assert.ok(x.includes(`href="/h/${picks[1]}">이 숙제 시작하기`)); assert.doesNotMatch(await text('/', ID2), /아이가 고른 유행/);
  t.mock.timers.setTime(NOW + 1000); await send(env, `/h/${picks[1]}/check`, { grade: '2' }, ID); assert.doesNotMatch(await text('/', ID), /아이가 고른 유행/);
  const again = await make('chiikawa'); await send(env, again, { grade: '3', next: 'paper-dog' }, ID2); assert.equal(db.prepare('SELECT next FROM letter WHERE t = ?').get(again.slice(3)).next, null, '이미 한 숙제는 다시 내지 않는다');
  const old = await make('gotgam'); t.mock.timers.setTime(NOW + 8 * day); assert.equal(await make('gotgam'), old); t.mock.timers.setTime(NOW + 15 * day); assert.equal((await get(env, old, ID2)).status, 200, '다시 보낸 날부터 14일'); t.mock.timers.setTime(NOW + 1000);
  db.prepare('UPDATE letter SET at = ? WHERE t = ?').run(NOW, old.slice(3)); t.mock.timers.setTime(NOW + 15 * day); assert.equal((await get(env, old, ID2)).status, 410); assert.equal((await send(env, old, { grade: '3' }, ID2)).headers.get('Location'), O + old); assert.equal((await get(env, r, ID)).status, 200);
  t.mock.timers.setTime(NOW + 33 * day); await make('gotgam'); assert.equal(db.prepare('SELECT COUNT(*) AS n FROM letter').get().n, 1, '한 달 지난 검사지는 지운다'); assert.equal((await get(env, '/r/' + 'a'.repeat(32))).status, 410); assert.equal((await get(env, '/r/x')).status, 410); assert.equal((await send(env, '/h/gotgam/send', {})).status, 400);
});

test('AI 출석부: 뜬 날부터 세고, 이름이 나오면 그 주에서 멈추고, 자료를 못 받으면 더 세지 않는다', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: NOW }); const S = 'social-best-general'; const day = 86_400_000; const dog = HOMEWORK.find((h) => h.slug === 'paper-dog');
  const a = roll(dog, SNAPSHOT, NOW); assert.equal(a.since, '2026-11-10'); assert.equal(a.days, 48); assert.ok(a.absent); assert.deepEqual(a.cells.map((c) => c.on), [false, true, true, true, true, true, true, true, true]);
  assert.equal(roll(dog, SNAPSHOT, NOW + 60 * day).days, 60, '2027년 1월 9일에서 멈춘다');
  for (const s of ['chiikawa', 'short-fur', 'love-conditions']) assert.ok(roll(HOMEWORK.find((h) => h.slug === s), SNAPSHOT, NOW).here, s); assert.equal(roll(HOMEWORK.find((h) => h.slug === 'ear-hat'), SNAPSHOT, NOW), null, '답이 한 주뿐이면 날을 세지 않는다');
  const came = { ...SNAPSHOT, came: { 'paper-dog': '2027-01-10' } }; const b = roll(dog, came, NOW + 40 * day); assert.equal(b.absent, false); assert.equal(b.late, 61);
  assert.deepEqual(ahead(dog, a, '2026-12-28', NOW), { days: 1, over: false }); assert.deepEqual(ahead(dog, b, '2026-12-28', NOW + 40 * day), { days: 13, over: true }); assert.equal(ahead(dog, b, '2027-01-11', NOW + 40 * day), null, 'AI가 온 뒤에 한 것은 먼저가 아니다');
  assert.equal(nextCheck(NOW), '2027-01-04'); assert.equal(nextCheck(Date.parse('2027-01-03T03:00:00Z')), '2027-01-04');
  const { env, book } = makeEnv(); const p = await (await get(env, '/roll')).text(); assert.match(p, /55일째 결석|54일째 결석/); assert.match(p, /경찰과 도둑/); assert.doesNotMatch(p, /undefined|NaN|null/); const ics = await get(env, '/next.ics'); assert.match(ics.headers.get('Content-Type'), /calendar/); assert.match(await ics.text(), /DTSTART:20270104T000000Z/);
  // 새 자료에 이름이 나오면 서버가 그 주를 적고 화면이 바뀐다
  const row = parseResult(result(S, '2027-01-03', [...NAMES, '종이강아지 산책']), NOW + 7 * day).data; book.sql.exec('INSERT INTO snap (q, week, body) VALUES (?, ?, ?)', S, row.week, JSON.stringify(row)); book.rollCall();
  t.mock.timers.setTime(NOW + 7 * day); assert.match(await (await get(env, '/roll')).text(), /54일 지각/);
  for (const q of Object.keys(QUESTIONS)) { const d = parseResult(result(q, '2027-01-03', NAMES), NOW + 7 * day).data; book.sql.exec('INSERT OR IGNORE INTO snap (q, week, body) VALUES (?, ?, ?)', q, d.week, JSON.stringify(d)); }
  assert.match(await (await get(env, '/about')).text(), /정상으로 받아/, '출석 기록이 섞여도 자료 상태를 바로 말한다');
});

test('AI보다 앞선 날: 도장을 다시 찍어도 처음 한 날부터 센다', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: NOW }); const { env } = makeEnv(); const day = 86_400_000; const give = (g) => worker.fetch(new Request(`${O}/h/paper-dog/check`, { method: 'POST', headers: { Origin: O, Cookie: `mz=${ID}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: `grade=${g}` }), env);
  assert.equal((await give(2)).status, 303); t.mock.timers.setTime(NOW + 3 * day); await give(3);
  assert.match(await (await get(env, '/', ID)).text(), /AI보다 앞선 지 4일째/); assert.match(await (await get(env, '/stamps', ID)).text(), /먼저 해 본 유행 1가지/); assert.match(await (await get(env, '/h/paper-dog/done?s=3&me=1', ID)).text(), /2026\. 12\. 28\./);
  const friend = await (await get(env, '/h/paper-dog/done?s=3&d=2026-12-28')).text(); assert.match(friend, /친구가 받은/); assert.match(friend, /<b>4<\/b>일째/); assert.match(await (await get(env, '/h/paper-dog/done?s=3&d=2099-01-01')).text(), /<b>1<\/b>일째/);
});
