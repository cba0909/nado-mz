// 검사지. 어른이 숙제를 하고 링크를 보내면, 아이가 자기 휴대폰에서 도장을 찍고 그 도장이 어른의 노트로 돌아온다.
// 이름, 사진, 직접 쓴 글은 받지 않는다. 한마디는 정해 둔 말 가운데 고른다.
import { dayNo, trending } from './pick.js';

export const WORDS = ['이건 인정', '나보다 잘하는데요', '좀 웃겼어요', '아직 어색해요', '다음엔 같이 해요', '제발 밖에서는 하지 마요'];
export const KEEP = 14; // 검사지를 열 수 있는 날수
export const TOKEN = /^[0-9a-f]{32}$/;
export const newToken = () => crypto.randomUUID().replaceAll('-', '');

/** 아이가 고를 다음 숙제 세 개: 지금 퍼지는 것 가운데 그 어른이 아직 하지 않은 것. 날마다 시작하는 자리가 다르다. */
export function choices(hw, did, now = Date.now()) {
  const list = trending(now).filter((h) => h !== hw && !did.includes(h.slug)); const k = dayNo(now) % (list.length || 1);
  return [...list.slice(k), ...list.slice(0, k)].slice(0, 3);
}
/** 아이가 골라 준 숙제. 그 뒤에 이미 했거나 유행이 지났으면 없다. */
export function pickedNext(letters, mine, now = Date.now()) {
  const l = letters.find((x) => x.done && x.next); if (!l) return null;
  return mine.some((m) => m.hw === l.next && m.at > l.done) ? null : trending(now).find((h) => h.slug === l.next) ?? null;
}
