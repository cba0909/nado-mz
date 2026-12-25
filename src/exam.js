// "우리 애 입맛 시험": GenRank 이번 주 자료로 네 문제를 만든다. 정답은 아이가 정하고, 어른과 AI가 같은 시험을 본다.
// subject 화면에 쓰는 이름, unit 뜨는 것을 세는 말, home 이어지는 숙제(없으면 그 주제의 뜨는 것으로 간다)
export const EXAMS = {
  cafe: { q: 'cafes-best-general-3', subject: '디저트 카페', unit: '곳', ask: '우리 애가 가자고 할 곳은?', kidAsk: '더 가고 싶은 쪽을 고르세요', home: 'dessert-cafe' },
  video: { q: 'youtube-best-general', subject: '영상과 릴스', unit: '개', ask: '우리 애가 볼 유튜브 채널은?', kidAsk: '더 보고 싶은 쪽을 고르세요' },
  snack: { q: 'food-snacks-best-general-2', subject: '과자', ask: '우리 애가 고를 과자는?', kidAsk: '더 먹고 싶은 쪽을 고르세요', home: 'snack-exam' },
  face: { q: 'baby-dolls-best-character-figure', subject: '캐릭터', ask: '우리 애가 더 좋아하는 캐릭터는?', kidAsk: '더 좋아하는 쪽을 고르세요', home: 'chiikawa' },
  music: { q: 'music-best-general-2', subject: '노래와 가수', ask: '우리 애가 들을 가수는?', kidAsk: '더 듣고 싶은 쪽을 고르세요', home: 'love-conditions' },
  game: { q: 'mobile-games-play-ko', subject: '게임', ask: '우리 애가 할 게임은?', kidAsk: '더 하고 싶은 쪽을 고르세요' },
  ramen: { q: 'food-instant-best-spicy-ramen', subject: '라면', ask: '우리 애가 끓일 라면은?', kidAsk: '더 먹고 싶은 쪽을 고르세요' },
  place: { q: 'places-best-general-2', subject: '핫플', unit: '곳', ask: '우리 애가 가자고 할 동네는?', kidAsk: '더 가고 싶은 쪽을 고르세요' },
  jelly: { q: 'food-chocolate-best-jelly-candy', subject: '젤리', ask: '우리 애가 고를 젤리는?', kidAsk: '더 좋아하는 쪽을 고르세요', home: 'jelly-blind' },
  play: { q: 'social-best-general', subject: '놀거리', ask: '우리 애가 하고 싶은 것은?', kidAsk: '더 하고 싶은 쪽을 고르세요', home: 'balance-game' },
  anime: { q: 'tv-anime-best-general-2', subject: '애니', ask: '우리 애가 볼 애니는?', kidAsk: '더 보고 싶은 쪽을 고르세요' },
};
export const ADULTS = ['엄마', '아빠', '이모', '고모', '삼촌', '할머니', '할아버지', '어른'];
export const SIZE = 4;

const flat = (s) => s.replace(/\s/g, '');
/** 방탈출과 방탈출 카페처럼 겹치는 이름은 많이 나온 쪽만 남긴다 */
export function distinct(items) {
  const out = [];
  for (const it of [...items].sort((a, b) => b.mentions - a.mentions)) {
    const n = flat(it.name);
    if (!out.some((o) => flat(o.name).includes(n) || n.includes(flat(o.name)))) out.push(it);
  }
  return out;
}

/** 시험지 번호. 함께 올린 저장분은 끝에 -0을 붙여, 같은 주의 새 자료가 들어와도 이미 푼 시험지가 바뀌지 않게 한다. */
export const sheetId = (d) => (d.complete ? d.week : `${d.week}-0`);

/** 네 문제. 두 이름의 언급 수가 반드시 달라야 AI의 답이 정해진다. 만들 수 없으면 null. */
export function makeExam(data) {
  if (!data) return null;
  const all = distinct(data.items);
  const top = all.slice(0, SIZE); const rest = all.slice(SIZE);
  if (top.length < SIZE) return null;
  const pairs = [];
  for (const [i, strong] of top.entries()) {
    const j = rest.findIndex((r) => r.mentions < strong.mentions);
    if (j < 0) return null;
    const [weak] = rest.splice(j, 1);
    // AI가 고른 쪽이 늘 왼쪽에 오지 않게 주와 이름에 따라 자리를 바꾼다.
    const seed = [...(data.week + strong.name)].reduce((n, c) => (n * 31 + c.codePointAt(0)) >>> 0, 7);
    const swap = (seed >> (i + 2)) & 1;
    pairs.push(swap ? { a: weak, b: strong, ai: 'b' } : { a: strong, b: weak, ai: 'a' });
  }
  return { week: data.week, complete: data.complete, sheet: sheetId(data), pairs };
}

export const isAnswer = (v) => typeof v === 'string' && /^[ab]{4}$/.test(v);
/** 폼에서 온 q1~q4를 abab 같은 네 글자로 */
export const readAnswer = (p) => { const v = [1, 2, 3, 4].map((n) => p.get(`q${n}`)).join(''); return isAnswer(v) ? v : null; };
export const score = (kid, other) => [...kid].filter((c, i) => c === other[i]).length * (100 / SIZE);
export const aiAnswer = (exam) => exam.pairs.map((p) => p.ai).join('');
