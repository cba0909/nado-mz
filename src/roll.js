// AI 출석부. SNS에 뜬 유행의 이름이 AI 답변에 나왔으면 출석, 아직이면 결석이다.
// 날은 저희가 확인한 가장 이른 SNS 글의 날짜부터 센다. 지난 9주는 답변 글에서 센 수(nine.js), 그 뒤는 매주 받는 GenRank 자료로 본다.
import { HOMEWORK } from './homework.js';
import { NINE } from './nine.js';
import { dayNo, lookUp, trending } from './pick.js';

const DAY = 86_400_000;
const no = (date) => Math.floor(Date.parse(date) / DAY);
export const today = (now = Date.now()) => new Date(dayNo(now) * DAY).toISOString().slice(0, 10);
export const firstSeen = (hw) => hw.seen?.reduce((a, b) => (b.date < a.date ? b : a)) ?? null;

/** { since, days, came, late, cells } 답을 9주 동안 읽은 유행만. came은 AI가 그 이름을 처음 말한 주, late는 그때까지 걸린 날. */
export function roll(hw, data, now = Date.now()) {
  const x = NINE[hw.slug]; const first = firstSeen(hw); if (!x || !first || x.weeks < 9) return null;
  const since = first.date; const look = lookUp(hw, data);
  const cells = x.by.map((n, i) => { const week = new Date(Date.parse(x.from) + i * 7 * DAY).toISOString().slice(0, 10); return { week, n, on: no(week) + 6 >= no(since) }; });
  const here = x.n > 0; // 9주 안에 이미 나온 것은 결석이 아니다
  const came = here ? null : data.came?.[hw.slug] ?? (look?.top ? look.week : look?.elsewhere ? data[look.elsewhere.q].week : null);
  // 자료를 한동안 못 받았으면 마지막으로 확인한 주의 다음 주까지만 센다
  const known = look?.complete && look.week > x.to ? look.week : x.to; const upto = Math.min(dayNo(now), no(known) + 13);
  return { x, since, first, cells, here, came, absent: !here && !came, upto, days: upto - no(since), late: came ? Math.max(0, no(came) - no(since)) : null };
}
/** 지금 퍼지는 유행의 출석부. 오래 결석한 순서. */
export const rollBook = (data, now = Date.now()) => trending(now).map((hw) => ({ hw, r: roll(hw, data, now) })).filter((e) => e.r).sort((a, b) => b.r.absent - a.r.absent || b.r.days - a.r.days);
/** 기사까지 난 놀이 가운데 읽은 9주의 답에 없던 것. 그 전의 답은 읽지 않았다. */
export const oldAbsent = (data, now = Date.now()) => HOMEWORK.filter((h) => h.news && NINE[h.slug]?.n === 0 && !data.came?.[h.slug] && !lookUp(h, data)?.top && !lookUp(h, data)?.elsewhere).map((hw) => ({ hw, days: dayNo(now) - no(hw.news.date), x: NINE[hw.slug] })).sort((a, b) => b.days - a.days);
/** 해 본 날부터 AI보다 며칠 앞섰는지. AI가 오면 그 주에서 멈춘다. */
export function ahead(hw, r, day, now = Date.now()) {
  if (!r || r.here || day < r.since) return null;
  if (r.came && r.came <= day) return null;
  return { days: (r.came ? no(r.came) : Math.max(r.upto, no(day))) - no(day) + (r.came ? 0 : 1), over: Boolean(r.came) };
}
/** 도장 가운데 AI보다 먼저 한 것. 많이 앞선 순서. */
export const aheadList = (mine, data, now = Date.now()) => mine.map((m) => { const hw = HOMEWORK.find((h) => h.slug === m.hw); return hw && { hw, a: ahead(hw, roll(hw, data, now), new Date(dayNo(m.first ?? m.at) * DAY).toISOString().slice(0, 10), now) }; }).filter((e) => e?.a).sort((a, b) => b.a.days - a.a.days);

/** 다음 출석 확인: 새 주는 일요일에 시작하므로 다가오는 월요일 아침 */
export const nextCheck = (now = Date.now()) => { const d = dayNo(now); const w = new Date(d * DAY).getUTCDay(); return new Date((d + ((8 - w) % 7 || 7)) * DAY).toISOString().slice(0, 10); };
export function calendar(origin, now = Date.now()) {
  const day = nextCheck(now).replaceAll('-', ''); const stamp = new Date(now).toISOString().replace(/[-:]|\.\d+/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MZ지망생노트//KO', 'BEGIN:VEVENT', `UID:roll-${day}@nado-mz`, `DTSTAMP:${stamp}`, `DTSTART:${day}T000000Z`, `DTEND:${day}T001000Z`,
    'SUMMARY:AI가 출석했나 보기', 'DESCRIPTION:내가 먼저 해 본 유행을 AI도 말하기 시작했는지 봅니다.', `URL:${origin}/stamps`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
