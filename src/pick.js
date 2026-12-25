// 고른 조건으로 숙제 세 개를 정한다. 순서는 이번 주 GenRank 자료에 따라 바뀐다.
import { HOMEWORK, kindOf } from './homework.js';
import { distinct } from './exam.js';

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
const has = (d, words) => [...d.items, ...(d.rest ?? [])].filter((x) => words.some((w) => flat(x.name).includes(flat(w))));

/** 기사로 확인한 유행이 이번 주 AI 답변에도 나왔는지. mentions 0은 GenRank가 뽑은 이름을 모두 찾아봐도 없었다는 뜻이다.
 *  저장분(complete: false)은 상위 이름만 있으므로 "한 번도 없다"고 말할 수 없다. */
export function lookUp(hw, data) {
  if (!hw.look) return null;
  const d = data[hw.look.q]; if (!d) return null;
  const top = has(d, hw.look.words)[0] ?? null;
  const near = top || !hw.look.near ? null : has({ items: d.items }, hw.look.near)[0] ?? null;
  return { q: hw.look.q, week: d.week, complete: d.complete, trials: d.items[0].trials, names: d.items.length + (d.rest?.length ?? 0), mentions: top?.mentions ?? 0, top, near };
}
/** AI가 빠뜨린 유행: 기사에는 있는데 이번 주 AI 답변 전체에 한 번도 나오지 않은 숙제 */
export const missedByAi = (data, q) => HOMEWORK.filter((h) => h.look && (!q || h.look.q === q) && lookUp(h, data)?.complete && lookUp(h, data).mentions === 0);

/** 첫 화면의 한 쌍: AI가 가장 많이 말한 놀거리와, 10대·20대가 한다는데 AI가 빠뜨린 숙제. 숙제는 날마다 바뀐다. */
export function todayPair(data, now = Date.now()) {
  const q = 'social-best-general'; const d = data[q];
  const list = missedByAi(data, q).filter((h) => kindOf(h) === 'young'); if (!list.length) return null;
  const top = distinct(d.items)[0];
  return { q, d, top, topHw: HOMEWORK.find((h) => h.ai?.q === q && h.ai.names?.includes(top.name)) ?? null, hw: list[Math.floor((now + 9 * 3_600_000) / 86_400_000) % list.length], count: missedByAi(data).length };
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

/** AI가 빠뜨린 유행과 AI가 많이 말한 놀거리를 번갈아 놓는다. 유행끼리는 AI가 덜 말한 것, 최근 기사 순서. */
export function rank(list, data) {
  const said = (h) => lookUp(h, data)?.mentions ?? 0;
  const byAi = list.filter((h) => aiSays(h, data)).sort((a, b) => aiSays(b, data).mentions - aiSays(a, data).mentions);
  const byNews = list.filter((h) => !byAi.includes(h)).sort((a, b) => said(a) - said(b) || (b.news?.date ?? '').localeCompare(a.news?.date ?? ''));
  const out = [];
  while (byAi.length || byNews.length) { if (byNews.length) out.push(byNews.shift()); if (byAi.length) out.push(byAi.shift()); }
  return out;
}
