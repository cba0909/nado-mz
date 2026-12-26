// MZ지망생에서 명예MZ까지. 유행 숙제에 아이가 "잘했어요"나 "참 잘했어요"를 찍은 것만 센다.
// 유행이 지나 "전에 뜬 놀이"로 내려간 숙제의 도장도 계속 세어, 한번 받은 이름이 저절로 사라지지 않는다.
import { HOMEWORK } from './homework.js';

export const TREND = HOMEWORK.filter((h) => h.seen);
const STEPS = [[0, 'MZ지망생'], [3, 'MZ연습생'], [6, '예비MZ'], [10, '명예MZ']];
export const GOAL = 10;

export function rankOf(mine) {
  const ok = new Set(TREND.map((h) => h.slug));
  const got = [...new Map(mine.filter((m) => ok.has(m.hw) && m.grade >= 2).map((m) => [m.hw, m.grade])).values()].slice(0, GOAL);
  const n = got.length;
  const at = STEPS.findLastIndex(([k]) => n >= k);
  const next = STEPS[at + 1];
  return { n, got, name: STEPS[at][1], since: STEPS[at][0], next: next && { name: next[1], left: next[0] - n }, done: n >= GOAL };
}
