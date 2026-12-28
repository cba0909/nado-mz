// 직접 그린 그림. 연예인 사진은 복사하지 않으므로, 옷은 어떻게 입는지만 그려서 보여 준다.
import { raw } from './html.js';

const INK = '#23262b'; const RED = '#d4213d'; const YEL = '#ffcf33'; const GREEN = '#17683f'; const PALE = '#e3f1ea'; const SKIN = '#fff';
const wrap = (label, body) => raw(`<figure class="art"><svg viewBox="0 0 480 270" role="img" aria-label="${label}"><path d="M0 0h480v270H0z" fill="${PALE}"/><g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg><figcaption>저희가 그린 그림입니다. 파는 옷과 모양이 다를 수 있습니다.</figcaption></figure>`);
/** 털 느낌의 톱니 테두리: 점을 따라 짧은 털을 세운다 */
const fluff = (cx, cy, rx, ry, n, fill) => { let d = ''; for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * Math.PI; const k = i % 2 ? 1 : 0.88; d += `${i ? 'L' : 'M'}${(cx + rx * k * Math.cos(a)).toFixed(1)} ${(cy + ry * k * Math.sin(a)).toFixed(1)}`; } return `<path d="${d}z" fill="${fill}"/>`; };
const face = (x, y) => `<path d="M${x - 18} ${y}v7M${x + 18} ${y}v7M${x - 8} ${y + 24}q8 7 16 0"/>`;
const word = (x, y, t, end = 'start') => `<text x="${x}" y="${y}" font-size="19" font-weight="700" fill="${INK}" stroke="none" text-anchor="${end}">${t}</text>`;
const point = (d) => `<path d="${d}" stroke="${RED}" stroke-width="3"/>`;

export const ART = {
  'ear-hat': () => wrap('야구 모자 위에 귀마개를 덧쓰고 턱 밑에서 리본으로 묶은 모습',
    `<path d="M168 270c4-34 30-50 72-50s68 16 72 50" fill="${YEL}"/><path d="M190 118c0 62 20 92 50 92s50-30 50-92" fill="${SKIN}"/>${face(240, 142)}
<path d="M186 118c0-50 22-74 54-74s54 24 54 74z" fill="${GREEN}"/><path d="M182 136C176 72 204 40 240 40s64 32 58 96" stroke="${INK}" stroke-width="25"/><path d="M182 136C176 72 204 40 240 40s64 32 58 96" stroke="#fff" stroke-width="17"/><path d="M178 118c26-16 98-16 124 0 12 6 16 14 12 18-42-12-106-12-148 0-4-4 0-12 12-18z" fill="${GREEN}"/>
${fluff(180, 142, 21, 30, 26, '#fff')}${fluff(300, 142, 21, 30, 26, '#fff')}<path d="M182 172c8 26 28 44 56 50M298 172c-8 26-28 44-56 50" stroke="${RED}"/>
<path d="M240 222c-10-16-34-18-34-4s24 14 34 4c10-16 34-18 34-4s-24 14-34 4zM240 222l-14 28M240 222l14 28" stroke="${RED}" fill="#fff"/>
${point('M112 104q26 0 50 18')}${word(106, 110, '야구 모자', 'end')}${point('M364 138q-20-6-36 0')}${word(370, 144, '귀마개')}${point('M364 226q-40 8-78-4')}${word(370, 232, '턱 밑 리본')}`),
  'short-fur': () => wrap('흰 티와 청바지 위에 허리까지 오는 털 재킷을 걸친 모습',
    `<path d="M196 178h88l6 92h-42l-8-56-8 56h-42z" fill="#5f8fb8"/><path d="M240 180v30M196 190h88"/><path d="M204 60h16q20 22 40 0h16l8 124h-88z" fill="#fff"/>
${fluff(166, 128, 30, 66, 44, '#f4e3cf')}${fluff(314, 128, 30, 66, 44, '#f4e3cf')}${fluff(204, 116, 34, 70, 48, '#f4e3cf')}${fluff(276, 116, 34, 70, 48, '#f4e3cf')}<path d="M196 90l4 12M190 120l5 12M208 140l4 12M284 90l-4 12M290 120l-5 12M272 140l-4 12M160 110l3 12M318 110l-3 12M164 146l3 12M314 146l-3 12" stroke-width="3"/>
<path d="M222 0v44q0 12 18 24 18-12 18-24V0" fill="${SKIN}"/>
${point('M112 100q14-2 24 6')}${word(106, 106, '털 재킷', 'end')}${point('M366 178q-38 12-76 4')}${word(372, 184, '허리에서 끝')}${point('M112 236q42 8 76-2')}${word(106, 242, '청바지', 'end')}`),
  'detachable-padding': () => wrap('얇은 패딩에서 소매를 떼어 반소매로 바꾸는 모습',
    `<path d="M186 62l-46 26-12 52 38 12 14-26v98h120v-98l14 26 38-12-12-52-46-26-28-14h-52z" fill="#8b929c"/><path d="M214 48q26 22 52 0v18q-26 18-52 0z" fill="#747b86"/><path d="M240 66v158" stroke-width="3"/><path d="M180 108h120M180 138h120M180 168h120M180 198h120M136 114l40 12M344 114l-40 12" stroke-width="2.5"/>
<path d="M122 158l38 12-20 78-34-10zM358 158l-38 12 20 78 34-10z" fill="#8b929c"/><path d="M118 184l34 11M111 211l34 11M362 184l-34 11M369 211l-34 11" stroke-width="2.5"/>
<path d="M126 146l38 13M354 146l-38 13" stroke="${RED}" stroke-dasharray="2 8" stroke-width="4"/>${point('M100 138q10-2 20 4')}${word(96, 144, '떼는 곳', 'end')}${point('M396 226q-10-8-16-6')}${word(400, 238, '소매')}`),
};

/** 바닥에 떨어진 인형. 숫자는 [몸통, 머리, 왼팔 위, 왼팔 아래, 오른팔 위, 오른팔 아래, 왼다리 위, 왼다리 아래, 오른다리 위, 오른다리 아래]의 각도. 0도가 아래쪽이고 시계 반대 방향으로 센다. */
export const POSES = [
  ['만세', 0, 0, 200, 190, 160, 170, 345, 350, 15, 10], ['대자로 뻗기', 0, 12, 270, 270, 90, 90, 325, 325, 35, 35], ['달리다 넘어짐', 0, -12, 230, 300, 60, 130, 300, 20, 40, 10],
  ['생각하는 중', 0, 18, 330, 340, 60, 200, 350, 355, 40, 320], ['비행기', 90, 0, 270, 270, 90, 90, 355, 0, 5, 0], ['옆으로 쿨쿨', 90, 14, 20, 150, 40, 170, 40, 320, 60, 340],
  ['로봇', 0, 0, 270, 180, 90, 0, 340, 0, 20, 0], ['한 다리 접기', 0, -10, 215, 215, 90, 60, 0, 0, 50, 300], ['개구리', 0, 0, 240, 170, 120, 190, 285, 20, 75, 340],
  ['가위', 0, 8, 160, 200, 200, 160, 20, 20, 340, 340], ['전화 받기', -12, -14, 320, 310, 60, 190, 350, 345, 20, 60], ['별', 0, 0, 240, 235, 120, 125, 320, 325, 40, 35],
];
const doll = ([, body, head, a1, a2, b1, b2, l1, l2, r1, r2]) => {
  const at = (x, y, deg, len) => [x + len * Math.sin(deg * Math.PI / 180), y + len * Math.cos(deg * Math.PI / 180)];
  const limb = (x, y, d1, d2, len) => { const [mx, my] = at(x, y, d1, len); const [ex, ey] = at(mx, my, d2, len); const d = `M${x} ${y}L${mx.toFixed(1)} ${my.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`; return `<path d="${d}" stroke="${INK}" stroke-width="25"/><path d="${d}" stroke="${YEL}" stroke-width="17"/>`; };
  return `<g transform="rotate(${body} 150 150)">${limb(133, 176, l1, l2, 40)}${limb(167, 176, r1, r2, 40)}${limb(126, 128, a1, a2, 36)}${limb(174, 128, b1, b2, 36)}
<path d="M124 118q26-16 52 0l6 60q-32 18-64 0z" fill="${YEL}" stroke="${INK}" stroke-width="4"/><path d="M138 132h24M138 146h24" stroke="${RED}" stroke-width="4"/>
<g transform="rotate(${head} 150 112)" stroke="${INK}" stroke-width="4"><circle cx="122" cy="62" r="13" fill="${YEL}"/><circle cx="178" cy="62" r="13" fill="${YEL}"/><circle cx="150" cy="80" r="34" fill="${YEL}"/><path d="M138 74v6M162 74v6" stroke-width="6"/><path d="M142 92q8 6 16 0"/></g></g>`;
};
export const dollSvg = (i) => raw(`<svg viewBox="0 0 300 300" role="img" aria-label="인형이 떨어진 모양: ${POSES[i][0]}"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${doll(POSES[i])}</g></svg>`);
