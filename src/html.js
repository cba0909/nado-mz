// 글자를 안전하게 끼우는 작은 도구. html`...${값}` 의 값은 모두 바꿔 끼우고, html로 만든 조각만 그대로 둔다.
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v).replace(/[&<>"']/g, (c) => MAP[c]);
const put = (v) => (v == null || v === false ? '' : Array.isArray(v) ? v.map(put).join('') : v instanceof Safe ? v.s : esc(v));
export const html = (parts, ...vals) => new Safe(parts.reduce((a, p, i) => a + p + (i < vals.length ? put(vals[i]) : ''), ''));
export const raw = (s) => new Safe(s);
