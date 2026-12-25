// GenRank API를 읽어 우리가 쓰는 모양으로 바꾼다. 키는 서버에서만 쓰고, 오류 글에도 넣지 않는다.
export const API = 'https://www.genrank.com/api/v2/questions/results';

export const QUESTIONS = {
  'social-best-general': '친구들이랑 하기 좋은 놀거리 추천해 줘',
  'food-snacks-best-general-2': '요즘 인기 많은 신상 과자 추천해 줘',
  'food-chocolate-best-jelly-candy': '맛있는 젤리 추천해 줘',
  'cafes-best-general-3': '디저트 맛있는 카페 브랜드 추천해 줘',
};
export const questionUrl = (slug) => `https://www.genrank.com/ko-kr/q/${slug}`;
export const nameUrl = (slug) => `https://www.genrank.com/ko-kr/e/${encodeURIComponent(slug)}`;

const DAY = 86_400_000;
export const isWeek = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;
/** 한국 시각으로 이번 주가 시작한 일요일 */
export function thisWeek(now = Date.now()) {
  const d = new Date(now + 9 * 3_600_000);
  return new Date(d.getTime() - d.getUTCDay() * DAY).toISOString().slice(0, 10);
}

// 아이와 함께 보는 화면이라 빼는 이름. 편의점 이름은 "과자"가 아니어서, 콜라겐·곤약은 어른용 건강 제품이어서 뺀다.
const NEVER = /맥주|소주|와인|위스키|칵테일|막걸리|이자카야|포차|술집|혼술|술게임|클럽|담배|전자담배|카지노|홀덤|도박|성인|룸카페|멀티방|사격/;
const NOT_SNACK = /^(cu|gs ?25|세븐일레븐|이마트24|미니스톱|편의점|올리브영|다이소|쿠팡|노브랜드)$/i;
const NOT_JELLY = /콜라겐|곤약|다이어트|비타민|영양제|유산균/;
export function usable(slug, name) {
  if (NEVER.test(name) || name.includes(',')) return false; // 쉼표는 두 제품이 한 이름으로 묶인 것
  if (slug.startsWith('food-') && NOT_SNACK.test(name.trim())) return false;
  return !(slug === 'food-chocolate-best-jelly-candy' && NOT_JELLY.test(name));
}

/** results[]의 한 칸을 { week, items } 로. 모양이 다르면 이유를 던져 옛 자료를 지키게 한다. */
export function parseResult(r, now = Date.now()) {
  const slug = r?.question?.slug;
  if (!Object.hasOwn(QUESTIONS, slug ?? '')) throw new Error('모르는 질문');
  const week = r.week_start;
  if (!isWeek(week) || Date.parse(week) > now + DAY) throw new Error('주 날짜 이상');
  const names = new Map((r.entities ?? []).map((e) => [e.id, { name: String(e.name ?? '').trim().slice(0, 40), slug: typeof e.slug === 'string' ? e.slug : '' }]));
  // 지금 재지 않는 AI의 옛 기록이 cells에 섞여 온다. models에 있는 AI만 더해야 GenRank 화면의 숫자와 같다.
  const ais = new Set((r.models ?? []).map((m) => m?.model_id).filter(Boolean));
  if (!ais.size) throw new Error('AI 목록 없음');
  const sum = new Map();
  for (const c of r.cells_4w?.cells ?? []) {
    if (!ais.has(c.model_id) || !names.get(c.entity_id)?.name || !Number.isInteger(c.mentions) || !Number.isInteger(c.trials) || c.mentions < 0 || c.mentions > c.trials) continue;
    const s = sum.get(c.entity_id) ?? { mentions: 0, trials: 0 };
    s.mentions += c.mentions; s.trials += c.trials;
    sum.set(c.entity_id, s);
  }
  const all = [...sum].map(([id, s]) => ({ ...names.get(id), ...s })).filter((x) => x.mentions > 0)
    .sort((a, b) => b.mentions - a.mentions || a.name.localeCompare(b.name, 'ko'));
  const items = all.filter((x) => usable(slug, x.name));
  if (items.length < 8) throw new Error('쓸 수 있는 이름이 모자람');
  // rest는 화면에 내지 않는다. "AI가 한 번도 말하지 않았다"고 적기 전에 빠짐없이 찾아보는 데만 쓴다.
  return { slug, data: { week, complete: true, items, rest: all.filter((x) => !usable(slug, x.name)) } };
}

/** 네 질문을 한 번에 읽는다. 일부만 읽혀도 읽힌 것은 돌려준다. */
export async function fetchAll(key, { fetcher = fetch, now = Date.now() } = {}) {
  const url = `${API}?slugs=${Object.keys(QUESTIONS).join(',')}&language=ko`;
  let res;
  try {
    res = await fetcher(url, { headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' }, signal: AbortSignal.timeout(15_000) });
  } catch { throw new Error('연결 실패'); }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.json().catch(() => { throw new Error('JSON 아님'); });
  const good = {}; const bad = [];
  for (const r of Array.isArray(body?.results) ? body.results : []) {
    try { const { slug, data } = parseResult(r, now); good[slug] = data; } catch (e) { bad.push(e.message); }
  }
  if (!Object.keys(good).length) throw new Error(`읽을 자료 없음${bad[0] ? `: ${bad[0]}` : ''}`);
  return good;
}

/** 새 주가 시작했는데 아직 새 자료를 받지 못한 때 */
export const isOld = (week, now = Date.now()) => week < thisWeek(now);
export const weekLabel = (w) => { const [y, m, d] = w.split('-').map(Number); return `${y}년 ${m}월 ${d}일 주`; };
