// 고른 조건으로 숙제 세 개를 정한다. 순서는 이번 주 GenRank 자료에 따라 바뀐다.
import { HOMEWORK, kindOf, latest } from './homework.js';
import { distinct } from './exam.js';
import { QUESTIONS } from './genrank.js';
import { KINDS } from './cards.js';

export const FORM = {
  who: { teen: '중고생', kid: '초등학생', twenty: '20대' },
  place: { home: '집', out: '밖' },
  time: { 30: '30분', 120: '두 시간', 240: '반나절' },
  money: { 0: '한 푼도 안 쓰고', 1: '간식값만 쓰고', 2: '체험비까지 쓰고' },
};
export const DEFAULTS = { who: 'teen', place: 'home', time: '120', money: '1' };

export function readChoice(params) {
  const c = {};
  for (const k of Object.keys(FORM)) { const v = params.get(k); c[k] = Object.hasOwn(FORM[k], v ?? '') ? v : DEFAULTS[k]; }
  return c;
}

/** 숙제와 이어진 GenRank 이름 가운데 가장 많이 나온 것 */
export function aiSays(hw, data) {
  if (!hw.ai) return null;
  const d = data[hw.ai.q]; if (!d) return null;
  const hit = d.items.filter((x) => !hw.ai.names || hw.ai.names.includes(x.name)).sort((a, b) => b.mentions - a.mentions)[0];
  return hit ? { ...hit, week: d.week, q: hw.ai.q } : null;
}

const flat = (s) => s.replace(/\s/g, '');
const has = (d, words, exact) => [...d.items, ...(d.rest ?? [])].filter((x) => words.some((w) => (exact ? flat(x.name) === flat(w) : flat(x.name).includes(flat(w))))).sort((a, b) => b.mentions - a.mentions);

/** 확인한 놀이가 이번 주 AI 답변에도 나왔는지. mentions 0은 GenRank가 뽑은 이름을 모두 찾아봐도 없었다는 뜻이다.
 *  저장분(complete: false)은 상위 이름만 있으므로 "한 번도 없다"고 말할 수 없다. */
export function lookUp(hw, data) {
  if (!hw.look) return null;
  const d = data[hw.look.q]; if (!d) return null;
  const hits = has(d, hw.look.words, hw.look.exact); const top = hits[0] ?? null;
  // 이 질문에는 없어도 저희가 읽는 다른 질문에는 나왔을 수 있다. 그러면 "AI가 빠뜨렸다"고 하지 않는다.
  const elsewhere = Object.entries(data).filter(([q]) => q !== hw.look.q && QUESTIONS[q]).map(([q, x]) => ({ q, top: has(x, hw.look.words, hw.look.exact)[0] })).filter((x) => x.top).sort((a, b) => b.top.mentions - a.top.mentions)[0] ?? null;
  const never = !top && !elsewhere && Object.keys(QUESTIONS).every((q) => data[q]?.complete);
  const near = top || !hw.look.near ? null : has({ items: d.items }, hw.look.near)[0] ?? null;
  return { q: hw.look.q, week: d.week, complete: d.complete, trials: d.items[0].trials, names: d.items.length + (d.rest?.length ?? 0), mentions: top?.mentions ?? 0, top, more: Math.max(0, hits.length - 1), near, elsewhere, never };
}
/** 지금 SNS에서 퍼지는 숙제 */
export const trending = (now = Date.now()) => HOMEWORK.filter((h) => kindOf(h, now) === 'now');
/** AI가 빠뜨린 유행: 지금 SNS에서 퍼지는데 저희가 읽는 모든 질문의 이번 주 AI 답변에 한 번도 나오지 않은 숙제 */
export const missedByAi = (data, now = Date.now()) => trending(now).filter((h) => lookUp(h, data)?.never);

export const dayNo = (now = Date.now()) => Math.floor((now + 9 * 3_600_000) / 86_400_000);
/** 한 갈래에서 지금 퍼지는 것 */
export const ofKind = (kind, now = Date.now()) => trending(now).filter((h) => h.card?.kind === kind);
/** 첫 화면의 주인공: 지금 퍼지는 것 가운데 하나. 같은 갈래가 이어지지 않게 갈래를 번갈아 놓고 날마다 하나씩 넘긴다. 하나도 없으면 null. */
export function todayStar(now = Date.now()) {
  const kinds = Object.keys(KINDS).map((k) => ofKind(k, now)); const list = [];
  for (let i = 0; kinds.some((l) => l[i]); i++) for (const l of kinds) if (l[i]) list.push(l[i]);
  return list.length ? list[dayNo(now) % list.length] : null;
}

const fits = (hw, c, skip) => (skip.includes('who') || hw.who.includes(c.who)) && hw.place.includes(c.place)
  && (skip.includes('time') || hw.time <= Number(c.time)) && (skip.includes('money') || hw.money <= Number(c.money));

/** { list: [{ hw, why, ai, missed }], turns, turn } */
export function pick(choice, data, turn = 0) {
  const pool = []; const seen = new Set();
  // 맞는 것이 세 개가 안 되면 조건을 하나씩 풀고, 무엇이 안 맞는지 화면에 적는다. 집·밖은 풀지 않는다.
  for (const skip of [[], ['who'], ['who', 'time'], ['who', 'time', 'money']]) {
    const more = HOMEWORK.filter((h) => !seen.has(h.slug) && fits(h, choice, skip));
    pool.push(rank(more, data));
    more.forEach((h) => seen.add(h.slug));
    if (seen.size >= 3) break;
  }
  const ordered = pool.flat();
  const turns = Math.ceil(ordered.length / 3);
  const t = ((turn % turns) + turns) % turns;
  let list = ordered.slice(t * 3, t * 3 + 3);
  if (list.length < 3) list = [...list, ...ordered.filter((h) => !list.includes(h)).slice(0, 3 - list.length)];
  return { turns, turn: t, list: list.map((hw) => ({ hw, ai: aiSays(hw, data), look: lookUp(hw, data), missed: missed(hw, choice) })) };
}

function missed(hw, c) {
  const out = [];
  if (!hw.who.includes(c.who)) out.push(`${FORM.who[c.who]}에게 꼭 맞지는 않아요`);
  if (hw.time > Number(c.time)) out.push('시간이 더 걸려요');
  if (hw.money > Number(c.money)) out.push('돈이 더 들어요');
  return out;
}

/** 지금 퍼지는 것과 AI가 많이 말한 놀거리를 번갈아 놓고, 전에 뜬 놀이는 뒤에 둔다. 퍼지는 것끼리는 AI가 덜 말한 것, 근거가 최근인 순서. */
export function rank(list, data, now = Date.now()) {
  const said = (h) => lookUp(h, data)?.mentions ?? 0; const day = (h) => (h.seen ? latest(h).date : h.news?.date ?? '');
  const by = (a, b) => said(a) - said(b) || day(b).localeCompare(day(a));
  const hot = list.filter((h) => kindOf(h, now) === 'now').sort(by);
  const byAi = list.filter((h) => !hot.includes(h) && aiSays(h, data)).sort((a, b) => aiSays(b, data).mentions - aiSays(a, data).mentions);
  const rest = list.filter((h) => !hot.includes(h) && !byAi.includes(h)).sort(by);
  const out = [];
  while (byAi.length || hot.length) { if (hot.length) out.push(hot.shift()); if (byAi.length) out.push(byAi.shift()); }
  return [...out, ...rest];
}
