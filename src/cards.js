// 유행 한 장의 네 칸. 무엇인지는 trends.js의 what에 있고, 여기에는 나머지 세 칸이 있다. 네 칸을 채우지 못하면 싣지 않는다.
// kind  입는 것, 모으는 것, 먹는 것, 노는 것, 하는 말 가운데 하나
// star  누가 해서 떴나. 특정한 사람이 아니면 아니라고 적는다. 사진은 복사하지 않고 원문으로 잇는다.
// shop  buy 어디서 얼마에 / see 어디서 보나. on은 값을 확인한 날, until이 지난 줄은 저절로 빠진다.
//       same은 기사나 브랜드가 "바로 그 제품"이라고 밝힌 것에만 쓴다. 나머지는 비슷한 것이다. 파는 곳에서 돈을 받지 않는다.
// free  돈 들이지 않고 오늘 해 보는 법
import { TRENDS } from './trends.js';

export const KINDS = { wear: '입는 것', keep: '모으는 것', eat: '먹는 것', play: '노는 것', talk: '하는 말' };
const watch = (id) => `https://www.youtube.com/watch?v=${id}`;
const hk = 'https://www.hankyung.com/article/';

export const CARDS = {
  'ear-hat': { kind: 'wear', star: { text: '르세라핌 사쿠라가 11월 25일, 직접 뜬 귀마개를 야구 모자 위에 쓴 모습을 보였습니다.', by: '한국경제 12월 27일', url: `${hk}202612237837H` },
    shop: { buy: [{ what: '웰터 익스페리먼트 울 니트 이어 워머', price: 37120, was: 58000, at: '29CM', url: 'https://www.29cm.co.kr/products/4280082', on: '2026-12-29' }], more: '사쿠라의 것은 직접 뜬 것이라 팔지 않습니다.' },
    free: '집에 있는 야구 모자 위에 귀마개나 목도리를 두르고 턱 밑에서 묶습니다.' },
  'short-fur': { kind: 'wear', star: { text: '아이브 리즈, 있지 유나와 예지는 흰색을, 레드벨벳 조이는 아이보리색을 입었습니다.', by: 'bnt뉴스 12월 8일', url: 'https://www.bntnews.co.kr/article/view/bnt202612080151' },
    shop: { buy: [{ what: '로엠 하이넥 퍼 숏자켓', price: 129000, at: '무신사', url: 'https://www.musinsa.com/products/8088578', on: '2026-12-29' }] },
    free: '옷장에서 털옷을 꺼내 흰 티와 청바지 위에 걸칩니다.' },
  'detachable-padding': { kind: 'wear', star: { text: '제니가 수지와 운동복 차림으로 찍은 사진에서 입은 것으로 알려졌습니다. 사진은 11월 28일에 올라왔습니다.', by: '한국경제 12월 2일', url: `${hk}202612010752i` },
    shop: { buy: [{ what: '이이(EE) 디태처블 슬리브 라이트 다운 재킷, 짙은 회색', price: 385000, at: '29CM', url: 'https://www.29cm.co.kr/products/4333006', on: '2026-12-29', same: true, note: '예약 주문이라 1월 20일까지 보내 준다고 적혀 있습니다' }] },
    free: '집에 있는 얇은 패딩을 운동복 위에 걸치고 둘이 나란히 거울 사진을 찍습니다.' },
  chiikawa: { kind: 'keep', star: { text: '특정한 사람이 아니라 만화와 극장판이 키웠습니다. 극장판은 12월 9일까지 324만 명이 봤습니다.', by: '한국경제 12월 11일', url: `${hk}202612113171g` },
    shop: { see: [{ what: '애니박스의 몰아보기 영상(1월 3일까지)', at: '유튜브', url: watch('nuUSGuEzOTc'), until: '2027-01-03' }, { what: '265화, 1분 47초', at: '유튜브 애니박스', url: watch('MVOyh2ItiLw') }], more: '12월 10일에 나온 해피밀 장난감은 대부분의 매장에서 그날 오전에 동났습니다.' },
    free: '짧은 영상을 하나 보고, 기억만으로 치이카와를 그려 아이에게 채점받습니다.' },
  'cabbage-radish-wizards': { kind: 'keep', star: { text: '유명인이 아니라 40대가 띄웠습니다. 가방에 열쇠고리를 달아도 되냐는 스레드 글에 이 사진이 답으로 달렸습니다.', by: 'TJB 뉴스 12월 3일', url: watch('Ct8dJYbOIz8') },
    shop: { buy: [{ what: '배추도사와 무도사 열쇠고리, 하나에', price: 9900, at: '폭스씨지의 글', url: 'https://foxcg.com/baechu-dosa-keyring', on: '2026-12-08', same: true, note: '배추도사는 12월 2일에 품절이었고 다시 만든다고 합니다. 파는 쪽을 저희가 직접 열어 보지는 못했습니다' }] },
    free: '어릴 때 듣던 옛날이야기를 도사 목소리로 하나 들려줍니다.' },
  ganadi: { kind: 'keep', star: { text: '특정한 사람이 아니라 대화방 이모티콘로 알려졌습니다. 요즘은 더현대 서울의 행사에 다녀온 영상이 이어집니다.', by: '이러려고돈번다 12월 20일', url: watch('kJcrUb_ZX9w') },
    shop: { see: [{ what: '더현대 서울의 "가나디 우체국" 행사(12월 31일까지)', at: '다녀온 영상', url: watch('kJcrUb_ZX9w'), until: '2026-12-31' }, { what: '가나디 이야기', at: '유튜브 냠사친', url: watch('ALuGzOnMqxk') }] },
    free: '아이의 이모티콘을 하나 골라 같은 표정을 짓고 서로 찍어 줍니다.' },
  'meringue-roll': { kind: 'eat', star: { text: '특정한 사람이 아니라 바삭하게 부서지는 소리를 담은 영상으로 퍼졌습니다. 가장 많이 본 것은 81만 번 재생됐습니다.', by: '슈기님 11월 30일', url: watch('YCbMvje65o0') },
    shop: { buy: [{ what: '피스타치오 머랭롤', price: 4900, at: '편의점 CU', url: 'https://www.segye.com/newsView/20261220501730', on: '2026-12-20', same: true, note: '세계일보 기사에 적힌 값입니다. 가게마다 있는 날이 다릅니다' }] },
    free: '사기 전에 자르는 소리가 나는 영상을 눈 감고 듣고, 무슨 소리인지 아이가 설명합니다.' },
  'hoppang-pizza': { kind: 'eat', star: { text: '특정한 사람이 아니라 만드는 법 영상으로 퍼졌습니다. 유튜버 에그맨의 영상이 176만 번 재생됐습니다.', by: '에그맨 11월 21일', url: watch('JdyLl-pAz7Q') },
    shop: { see: [{ what: '만드는 법, 49초', at: '유튜브 고기남자', url: watch('cHASUjn6Aog') }], more: '호빵과 치즈는 마트나 편의점에 있습니다. 값은 가게마다 달라 적지 않았습니다.' },
    free: '집에 식빵이나 만두피가 있으면 호빵 대신 올려 같은 방법으로 굽습니다.' },
  'paper-dog': { kind: 'play', star: { text: '특정한 사람이 아니라 짧은 영상으로 퍼졌습니다. 11월에 올라온 영상 하나가 1,015만 번 재생됐습니다.', by: '숏플래시 11월 10일', url: watch('NV9orM_neGE') },
    shop: { see: [{ what: '만드는 법, 9분 43초', at: '유튜브 루키밍', url: watch('O1QtbOmDWcA') }] },
    free: '두꺼운 종이로 강아지를 만들고 등에 실을 붙여 거실을 산책합니다.' },
  'copy-the-doll': { kind: 'play', star: { text: '원숭이 인형으로 하는 "카피 더 몽키"에서 왔습니다. 가족 유튜버 인싸가족의 영상이 118만 번 재생됐습니다.', by: '인싸가족 11월 23일', url: watch('RjCPtt_reQY') },
    shop: { see: [{ what: '가족이 따라 하는 영상, 32초', at: '유튜브 인싸가족', url: watch('RjCPtt_reQY') }], more: '인형은 사지 않아도 됩니다.' },
    free: '인형이 없어도 됩니다. 여기서 휴대폰을 흔들면 인형이 떨어지고, 그 모양대로 눕습니다.' },
  gotgam: { kind: 'play', star: { text: '선생님인 "왜요쌤"이 만들어 학생들과 추었습니다. 가장 많이 본 영상은 214만 번 재생됐습니다.', by: '왜요쌤 11월 4일', url: watch('qFJZOMEM0vc') },
    shop: { see: [{ what: '원래 영상, 15초', at: '유튜브 왜요쌤', url: watch('ERUgWMyYpcM') }] },
    free: '15초 영상을 세 번 보고 손동작만 따라 합니다.' },
  'haru-haru': { kind: 'play', star: { text: '유튜버 미미미미미누가 따라 했고, 축구 선수 이강인의 영상을 다룬 글도 퍼졌습니다.', by: '미미미미미누 12월 2일', url: watch('1DOj2C-yfY4') },
    shop: { see: [{ what: '노래에 맞춰 뛰어가는 영상, 11초', at: '유튜브 미미미미미누', url: watch('1DOj2C-yfY4') }] },
    free: '차가 없는 공원에서 빅뱅의 "하루하루"를 틀고 슬픈 얼굴로 섰다가 뜁니다.' },
  'love-conditions': { kind: 'play', star: { text: '투어스의 네 사람이 양복 차림으로 부른 KBS 무대가 열이틀 만에 1,250만 번 재생됐습니다.', by: 'KBS Kpop 12월 14일', url: watch('SMwdcuPJn68') },
    shop: { see: [{ what: '투어스의 무대', at: '유튜브 KBS Kpop', url: watch('SMwdcuPJn68') }, { what: '따라 하기 쉬운 춤 영상, 1분', at: '유튜브 유캔스튜디오', url: watch('bfGCE1NKeag') }] },
    free: '손가락으로 조건을 하나씩 짚는 부분만 다섯 번 따라 합니다.' },
  'village-chief': { kind: 'talk', star: { text: '엔하이픈이 양정원을 이장님으로 부른 영상이 163만 번 재생됐습니다.', by: '엔하이픈 12월 20일', url: watch('y-HCmenO53w') },
    shop: { see: [{ what: '"이 마을에서는 이장님이 양정원임"', at: '유튜브 엔하이픈', url: watch('y-HCmenO53w') }, { what: '34초로 짧게', at: '유튜브 이오몽', url: watch('5yV7zBIrAjU') }] },
    free: '가족 대화방에 "이 집에서는 이장님이 엄마임. 9시면 불이 꺼짐."이라고 보냅니다.' },
  raura: { kind: 'talk', star: { text: '블랙핑크 지수가 11월 8일 SBS 인기가요에서 환호하는 팬들에게 한 말입니다.', by: 'HSAD 12월 7일', url: 'https://blog.hsad.co.kr/3807' },
    shop: { see: [{ what: '라우럴이 나온 배경, 4분 23초', at: '유튜브 SBS Entertainment', url: watch('4Vj5LXOmDco') }] },
    free: '아이가 방에서 나올 때 박수를 쳐 줍니다. "라우럴"이라고 답하면 성공입니다.' },
};
for (const h of TRENDS) h.card = CARDS[h.slug];

export const won = (n) => `${n.toLocaleString('ko-KR')}원`;
const WEEK = 7 * 86_400_000;
/** 값을 확인한 지 일주일이 넘었는지 */
export const oldPrice = (x, now = Date.now()) => now - Date.parse(x.on) > WEEK;
/** 끝난 행사나 내려간 영상은 뺀다 */
export const open = (list = [], now = Date.now()) => list.filter((x) => !x.until || now < Date.parse(`${x.until}T24:00:00+09:00`));
