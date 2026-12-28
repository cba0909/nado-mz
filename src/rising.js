// 주제마다 지금 뜨는 것. 숙제(trends.js)로 만들지 않은 가게, 노래, 라면, 게임, 행사를 적는다.
// 늘 인기 있는 큰 상표는 넣지 않는다. 최근 글이 둘 이상이고, 하나씩 열어 올린 날과 재생 수를 확인한 것만 넣었다(확인한 날 trends.js의 CHECKED).
// 가장 최근 근거가 FRESH일을 넘기거나 끝나는 날(until)이 지나면 화면에서 저절로 빠진다.
// words: 그 이름이 GenRank의 AI 답변에도 나왔는지 찾는 낱말. 값과 영업시간은 자주 바뀌어 적지 않는다.
import { FRESH, yt } from './trends.js';
import { HOMEWORK, kindOf, latest } from './homework.js';
import { EXAMS } from './exam.js';

const page = (at, by, date, url) => ({ at, by, date, url });
const BAZAAR = page('하퍼스바자', '머랭롤 가게 모음', '2026-12-02', 'https://www.harpersbazaar.co.kr/article/1914186');
const MARIE = page('마리끌레르', '머랭롤 가게 모음', '2026-11-24', 'https://www.marieclairekorea.com/culture/lifestyle/2026/11/meringue-roll/');
const ARENA = page('아레나', '머랭롤 가게 모음', '2026-11-29', 'https://www.arenakorea.com/news/articleView.html?idxno=72149');
const TOUR = yt('IfVdeaqGTaY', '연동이네의 머랭롤 여섯 곳 비교', '2026-12-03', 147304);
const HP = 'meringue-roll';
// 릴스는 로그인하지 않은 화면에서도 재생되는 것만 넣었다. views 대신 likes(좋아요)를 적는다.
const reel = (id, by, date, likes) => ({ at: '인스타그램 릴스', by, date, likes, url: `https://www.instagram.com/reel/${id}/` });
const WEEK_REELS = yt('AORihYdeNyY', '12월 셋째 주 화제의 릴스 모음', '2026-12-23', 167);
const WEEK_SHORTS = yt('j3R5dATTiM4', '12월 셋째 주 한국 쇼츠 조회수 상위 10개', '2026-12-22', 140);

export const RISING = {
  video: [
    { name: '귀귀·강강술래', where: '유튜브 뮤직비디오', what: '강강술래와 칼춤이 나오는 한국어 노래입니다. 컴퓨터로 만든 목소리가 부르고, 직접 그린 만화가 함께 나옵니다. 한 사람이 석 달 동안 만들었다고 하고, 따라 부르거나 다시 그린 영상이 줄줄이 올라옵니다.', words: ['강강술래', 'AnythingBecomeMoe', '모에화'], speed: yt('cCpBqHKPh-E', '원래 영상', '2026-12-18', 8848982),
      seen: [yt('cCpBqHKPh-E', '원래 영상', '2026-12-18', 8848982), yt('eiH7zNgpN4s', '엥제가해요?, 따라 부른 영상', '2026-12-23', 100539), yt('IlgJc_-9X0I', '받침표, 마인크래프트로 다시 만든 영상', '2026-12-20', 188073)], say: '강강술래는 내가 원조야. 이 노래로 한 바퀴 돌아 볼까?',
      care: '귀신과 칼이 나옵니다. 아이와 보기 전에 먼저 한 번 보세요.', video: { id: 'cCpBqHKPh-E', by: 'AnythingBecomeMoe', what: '귀귀·강강술래 뮤직비디오, 3분 34초' } },
    { name: '이 마을에서는 이장님이', hw: 'village-chief', where: '유튜브와 인스타그램의 따라 만들기', what: '각진 블록 사람이 나와 "이 마을에서는 이장님이 ○○임"이라며 좋아하는 사람의 버릇을 진지하게 읊습니다. 해외 영상이 한국에서 이장님 이야기로 바뀌어 퍼졌습니다.', words: ['이장님', '이 마을에서는'],
      seen: [yt('jtx2iTj6zlg', '밈다사자, 어디서 시작했는지 정리', '2026-12-24', 1238), yt('y-HCmenO53w', '엔하이픈', '2026-12-20', 1440889), yt('3ltqT9jIFpM', '로블토스트', '2026-12-17', 642027), reel('DgKK-x2ByNy', 'inthistownkr', '2026-11-25', 29352)], say: '우리 집에서는 이장님이 나임. 내 특징 세 개만 말해 봐.',
      video: { id: '5yV7zBIrAjU', by: '이오몽', what: 'AI로 만든 따라 하기 영상, 34초', tall: true } },
    { name: '딸은 마크 고수', where: '유튜브 쇼츠', what: '게임 마인크래프트로 하는 상황극입니다. 어른이 못하고 딸이 잘하는 이야기입니다.', words: ['잉여맨'], speed: yt('O7nF0HHj1zs', '잉여맨', '2026-12-12', 33391281),
      seen: [yt('O7nF0HHj1zs', '잉여맨', '2026-12-12', 33391281), WEEK_SHORTS], say: '마크에서 나 집 한 채만 지어 줘. 옆에서 배울게.',
      video: { id: 'O7nF0HHj1zs', by: '잉여맨 유튜브', what: '딸은 마크 고수 2탄, 43초', tall: true } },
    { name: '2026년 밈 모아 보기', where: '유튜브', what: '올해 아이들이 따라 한 말과 춤을 2분 21초에 모은 영상입니다. 같은 밈으로 만든 노래도 함께 퍼지고 있습니다.', words: ['유요', '빨간내복야코'], speed: yt('h9NegAFsc8o', '유요', '2026-12-04', 4318104),
      seen: [yt('uO8OCDakBLE', '타임스낵, 올해 밈 정리', '2026-12-24', 85077), yt('IOrAJBPMad0', '빨간내복야코, 밈으로 만든 노래', '2026-12-18', 883750), yt('h9NegAFsc8o', '유요', '2026-12-04', 4318104)], say: '이 중에 내가 아는 거 몇 개일 것 같아? 틀리면 하나씩 가르쳐 줘.',
      video: { id: 'h9NegAFsc8o', by: '유요', what: '2분 만에 보는 2026년 밈' } },
    { name: '복싱하는 고양이', where: '인스타그램 릴스', what: '식탁 앞에 앉은 고양이가 집사와 주먹을 주고받습니다. 자막은 "난 집에서 매일 운동해"입니다.', words: ['왕바리', '바리'], exact: true,
      seen: [WEEK_REELS, reel('DhKNHiGyQlj', 'big__bari', '2026-12-19', 158821)], say: '나도 집에서 매일 운동할 거야. 원투, 받아 줘.',
      video: { reel: 'DhKNHiGyQlj', by: 'big__bari', what: '복싱하는 고양이' } },
    { name: '비둘기가 빨래를 널면', where: '인스타그램 릴스', what: '"만약에"로 시작하는 엉뚱한 만화입니다. 비둘기가 빨래를 너는 일에서 세상이 망하는 데까지 갑니다.', words: ['만약에', 'reels_factory'],
      seen: [WEEK_REELS, reel('DhFVFe7sU4u', 'reels_factory.kr', '2026-12-18', 36642)], say: '만약에 내가 하루 동안 네 동생이 되면 무슨 일이 생겨?',
      video: { reel: 'DhFVFe7sU4u', by: 'reels_factory.kr', what: '비둘기가 빨래를 널면 생기는 일' } },
  ],
  cafe: [
    { name: '러시아케익', where: '서울 동대문', what: '머랭롤의 원조로 불리는 가게입니다. 주말에는 한두 시간씩 기다리기도 한다는 후기가 있습니다.', words: ['러시아케익', '러시아케이크'], hw: HP,
      seen: [yt('c8-CjV-kvuE', '이도튜브', '2026-12-22', 1232), yt('Bhhk38H4kOY', '정윤, 줄 서지 않고 산 후기', '2026-12-05', 3830), yt('ODdaYOmUuC4', '혜빵이', '2026-11-30', 23900), yt('9oo4Un7kTL4', '갓나온 맛도리', '2026-11-25', 178440), yt('AMC0SecvlZ4', '미리먹', '2026-11-07', 139408), ARENA], say: '여기가 머랭롤 원조라며? 줄 서는 동안 나랑 끝말잇기 하자.',
      video: { id: 'ODdaYOmUuC4', by: '혜빵이', what: '러시아케익 머랭롤, 53초', tall: true } },
    { name: '온뒤', where: '서울 연남동', what: '2026년 4월에 문을 연 가게입니다. 오후 4시에 거의 다 팔렸다는 후기가 있습니다.', words: ['온뒤'], hw: HP,
      seen: [yt('IDSmwDmupD4', '아럽잇, 서울 딸기 머랭롤 세 곳', '2026-12-19', 877), TOUR, BAZAAR, yt('AtVD_Dk1Sfk', '노따웃', '2026-11-27', 1406)], say: '다 팔리기 전에 가자. 남은 게 하나면 네가 먹어.',
      video: { id: 'AtVD_Dk1Sfk', by: '노따웃', what: '온뒤 머랭롤, 41초', tall: true } },
    { name: '이인', where: '서울 서울대입구역 근처 3층', what: '건물 3층에 있는 가게입니다. 머랭롤 가게를 견주는 영상과 기사에 함께 나옵니다.', words: ['이인'], hw: HP,
      seen: [yt('Iwr1YK4631A', '서울한입', '2026-12-16', 994), TOUR, MARIE], say: '3층이래. 간판 먼저 찾는 사람이 메뉴 고르기.',
      video: { id: 'Iwr1YK4631A', by: '서울한입', what: '이인 머랭롤, 41초', tall: true } },
    { name: '메르시네코', where: '서울 망원동', what: '파블로바로 알려졌던 가게가 머랭롤로 다시 뜨고 있습니다. 파블로바도 구운 머랭에 크림과 과일을 올린 디저트입니다.', words: ['메르시네코'], hw: HP,
      seen: [TOUR, MARIE, yt('kNPMSP-kBxM', '루나트립', '2026-11-20', 2323)], say: '파블로바랑 머랭롤이랑 뭐가 달라? 하나씩 시켜서 알아보자.',
      video: { id: 'kNPMSP-kBxM', by: '루나트립', what: '메르시네코 머랭롤', tall: true } },
    { name: '새들러하우스', where: '서울 신사동 가로수길', what: '머랭롤이 정해진 수만큼만 나온다고 소개된 가게입니다.', words: ['새들러'], hw: HP,
      seen: [yt('3KC55vOxJJ8', '안소희', '2026-12-09', 68481), BAZAAR, MARIE, yt('49ensmsS_tI', '잇위드희', '2026-11-23', 11998)], say: '한정 수량이래. 줄은 내가 설 테니까 너는 고르기만 해.',
      video: { id: '3KC55vOxJJ8', by: '안소희', what: '새들러하우스 머랭롤, 1분', tall: true } },
    { name: '두레브', where: '서울 세곡동', what: '키위를 넣은 머랭롤로 소개된 동네 가게입니다.', words: ['두레브'], hw: HP,
      seen: [ARENA, yt('jYkW8Mz-GPs', '우와아', '2026-11-23', 895)], say: '키위 들어간 케이크 먹어 봤어? 나는 처음이야.',
      video: { id: 'jYkW8Mz-GPs', by: '우와아', what: '두레브 키위 머랭롤', tall: true } },
    { name: '올기 성수', where: '서울 성수동', what: '11월 25일에 성수점을 열었습니다. 찹쌀떡과 초콜릿을 여섯 겹씩 쌓은 "겹겹이 찹쌀떡"으로 줄을 세웁니다.', words: ['올기'],
      seen: [yt('tN1Ip76jabs', '유정', '2026-12-18', 244819), yt('nIwc12yXP10', '홍사운드', '2026-12-10', 143940), yt('tiylnhQi954', '맛터뷰, 1시간 30분 줄 선 후기', '2026-11-28', 9238)], say: '열두 겹이래. 몇 겹까지 셀 수 있는지 내기하자.',
      video: { id: 'tN1Ip76jabs', by: '유정', what: '올기 찹쌀떡 먹어 보기', tall: true } },
  ],
  music: [
    { name: '체포하겠어', where: '아일릿', what: '걸그룹 아일릿의 노래입니다. 요리사들이 함께 춘 영상까지 나왔습니다.', words: ['ILLIT', '아일릿'],
      seen: [yt('Amd5zq8ZsW4', '아일릿, 요리사들과 함께', '2026-12-20', 4501242), yt('76bwca8mweQ', '여러 나라 팬들의 춤 모음', '2026-12-24', 26891), yt('8jh6zzVkx7k', '아일릿', '2026-12-08', 631310)], say: '나를 체포해 봐. 손동작은 어떻게 하는 거야?',
      video: { id: 'Amd5zq8ZsW4', by: 'ILLIT', what: '요리사들과 춘 체포하겠어, 16초', tall: true } },
    { name: 'Looks Can Kill', where: '아이브', what: '걸그룹 아이브의 노래입니다. 성탄절 옷을 입고 춘 영상이 올라왔습니다.', words: ['아이브', 'IVE'], exact: true,
      seen: [yt('6ImbYx5Six4', '아이브, 성탄절 안무', '2026-12-25', 207347), yt('Ni6vJMmKUYA', 'SBS 가요대전 무대', '2026-12-24', 197970), yt('zMlftoYEq28', '아이브', '2026-10-29', 1144915)], say: '아이브에서 네가 제일 좋아하는 사람 누구야? 춤 보면서 찾아볼게.',
      video: { id: '6ImbYx5Six4', by: 'IVE', what: '성탄절 옷을 입은 안무 영상' } },
    { name: 'NEON', where: 'A2O LITE', what: '10월에 나온 걸그룹의 첫 노래입니다. 영어 후렴이 "미혼 앤 비혼"처럼 들린다고 해서 먼저 퍼졌습니다.', words: ['A2O', 'NEON', '에이투오'],
      seen: [yt('br9WbCke2aI', 'SBS 가요대전 무대', '2026-12-25', 674191), yt('LEqbtbKvb2E', 'KBS 가요대축제 무대', '2026-12-18', 5018285), yt('N4pLnzvSr3Y', '잼컷, "미혼 앤 비혼" 도입부', '2026-10-14', 378710)], say: '이 노래에서 "미혼 앤 비혼"으로 들리는 데가 어디야?',
      video: { id: 'LEqbtbKvb2E', by: 'KBS Kpop', what: 'KBS 가요대축제 NEON 무대' } },
    { name: '꿈꾸던 어른이 되었나요?', where: '머무르', what: '6월에 나온 노래가 11월에 멜론 1위에 올랐습니다. 사람이 방향을 잡고 AI로 만든 노래로는 처음으로 지상파 음악 방송에서도 1위를 해 말이 많았습니다. 아이들과 가수들이 부른 영상이 이어집니다.', words: ['머무르', '꿈꾸던 어른'],
      seen: [yt('RuAYDlN6rxI', '빡다혜, 불러 줬을 때 반응', '2026-12-19', 2927511), yt('hB2i6k7j_nQ', '정다쌤과 아이들', '2026-11-22', 843038), page('롤링스톤 코리아', '음악 방송 1위 기사', '2026-12-01', 'https://rollingstone.co.kr/music/music-news/24979')], say: '나는 꿈꾸던 어른이 된 것 같아? 솔직하게 말해 줘.',
      video: { id: 'GxChUrrY4bc', by: '머무르', what: '노래 전체, 3분 24초' } },
    { name: '내 이름을 불러줘', where: '투어스', what: '남자 그룹 투어스의 노래입니다. 다른 그룹 가수와 서로 이름을 부르며 춘 짧은 영상이 퍼졌습니다.', words: ['투어스', 'TWS'],
      seen: [yt('XYelM_UhIsA', '투어스', '2026-12-15', 270506), yt('evyRDlDuIjs', '투어스', '2026-12-02', 457335)], say: '내가 네 이름을 부를게. 너는 춤으로 대답해.',
      video: { id: 'XYelM_UhIsA', by: 'TWS', what: '이름을 부르는 부분, 11초', tall: true } },
  ],
  snack: [
    { name: '초코꿀떡 우유말먹', where: '떡집과 백화점 행사장', what: '초코를 입힌 꿀떡을 그릇에 담고 우유를 부어 숟가락으로 떠먹습니다. "말먹"은 말아 먹는다는 뜻입니다.', words: ['꿀떡'],
      seen: [yt('0yNm3qV2YwA', '먹스나', '2026-12-19', 29367), yt('15ziwCVif0Y', '시장정복, 부산 떡집', '2026-12-01', 14832), yt('QffizUdt4ew', '츄베릅JMT', '2026-11-19', 128129), page('월요신문', '떡 유행 기사', '2026-12-09', 'https://www.wolyo.co.kr/news/articleView.html?idxno=321788')], say: '떡을 우유에 말아 먹는다고? 내가 부을게, 네가 먼저 먹어.',
      care: '떡은 목에 걸려 숨이 막힐 수 있습니다. 어린아이와 씹거나 삼키기 힘든 어르신에게는 주지 마세요. 다른 사람도 작게 잘라 한 조각씩 앉아서 꼭꼭 씹어 먹고, 급하게 마시듯 먹지 마세요.', video: { id: '0yNm3qV2YwA', by: '먹스나', what: '초코꿀떡을 우유에 말아 먹기, 52초', tall: true } },
  ],
  ramen: [
    { name: '볶음너구리 매콤마요', where: '농심의 새 컵라면', what: '볶음너구리에 마요 소스를 더한 새 맛입니다. 맛있다는 사람과 실망했다는 사람이 갈립니다.', words: ['볶음너구리', '볶음 너구리'],
      seen: [yt('dqXmhCxDJwA', '이종화', '2026-12-12', 15353), yt('kBqPimXJ10U', '박병진용사', '2026-11-30', 46655), yt('Gvi2PJtks7E', '잇츠오니', '2026-11-28', 198420), yt('Dr_6_e6hNmU', '면에 미친남자', '2026-11-25', 114697)], say: '이거 맛있다, 별로다로 갈린대. 우리도 편을 갈라 보자.',
      video: { id: 'Dr_6_e6hNmU', by: '면에 미친남자', what: '볶음너구리 매콤마요 후기, 27초', tall: true } },
    { name: '감바스 짜파게티', where: '농심의 새 라면, 집에서도 만들 수 있음', what: '마늘과 새우를 올리브유에 볶아 짜파게티와 섞습니다. 요리 대회 1등을 한 방법이 영상으로 퍼졌고, 그 맛의 라면이 새로 나왔습니다.', words: ['감바스'],
      seen: [yt('zSSMiqawV1s', '먼저먹언, 제품 먹어 보기', '2026-12-24', 1767), yt('mrBPJDoNzc8', '애주가TV참PD', '2026-10-27', 394564), yt('4_IZmiNF_KI', '맛있수달, 만드는 법', '2026-10-19', 633512)], say: '짜파게티에 새우를 넣는다며? 마늘은 내가 썰게.',
      video: { id: '4_IZmiNF_KI', by: '맛있수달', what: '감바스 짜파게티 만드는 법, 36초', tall: true } },
  ],
  game: [
    { name: '애니메이션 픽셀 레전드', where: '로블록스 안의 게임', what: '11월에 나와 12월 초에 갑자기 사람이 몰린 게임입니다. 캐릭터를 모아 키웁니다.', words: ['픽셀 레전드', 'Pixel Legends'], near: ['Roblox', '로블록스'],
      seen: [yt('NVwHtXAH_hg', 'Frexy HD', '2026-12-21', 189350), yt('xSAb1mCFl94', '로블록스 선생님', '2026-12-11', 113253), yt('hOMCAgwz5mk', '로블 오타쿠, 접속자 수 확인', '2026-12-10', 1359)], say: '네 캐릭터 중에 제일 센 애 구경시켜 줘.',
      video: { id: 'xSAb1mCFl94', by: '로블록스 선생님', what: '애니메이션 픽셀 레전드 소개, 44초', tall: true } },
    { name: '계란을 훔치다', where: '로블록스 안의 게임', what: '이름 그대로 알을 훔쳐 모으는 게임입니다. "계란 훔치기", "알 훔치기"라고도 부릅니다.', words: ['계란을 훔', '계란 훔', '알 훔'], near: ['Roblox', '로블록스'],
      seen: [yt('wtwAAOEBQXk', '밍', '2026-12-24', 32841), yt('K5vX-GQAnpg', '디몬티', '2026-12-22', 134692), yt('5QCc2QMhnBU', '로플릭스', '2026-12-20', 39701)], say: '계란을 왜 훔쳐? 나도 하나만 훔쳐 볼게.',
      video: { id: '5QCc2QMhnBU', by: '로플릭스', what: '계란을 훔치다 하는 모습, 앞부분만 봐도 됩니다' } },
  ],
  place: [
    { name: '해리 포터: 호그와트 특별전', where: '서울숲 갤러리아포레, 2026년 12월 17일~2027년 6월 20일', what: '영화 25주년 전시입니다. 지팡이 체험과 기숙사 배정 놀이를 합니다. 표 값이 3만 5천 원이라는 후기가 있으니 가기 전에 값을 확인하세요.', words: ['호그와트 특별전', '해리포터 전시', '해리 포터 전시'], near: ['서울숲'], until: '2027-06-20',
      seen: [yt('oBOhJ19aD4E', '서기, 다녀온 후기', '2026-12-20', 25452), yt('otmZOdFCKyo', 'TV조선 뉴스', '2026-12-19', 8465), yt('NLy3L0OZP_Q', '써머진', '2026-12-19', 2748)], say: '나는 어느 기숙사일 것 같아? 이유도 말해 줘.',
      video: { id: 'oBOhJ19aD4E', by: 'TVSeogi [서기]', what: '전시를 둘러본 후기, 앞부분만 봐도 됩니다' } },
    { name: '롯데타운 크리스마스 마켓', where: '잠실 롯데월드타워 잔디광장, 2027년 1월 3일까지', what: '19세기 영국 거리처럼 꾸민 장터입니다. 큰 시계탑과 회전목마가 있습니다. 들어가는 데 돈은 들지 않지만 미리 예약하거나 현장에서 기다려야 합니다. 저녁과 주말에는 붐빈다는 후기가 많습니다.', words: ['크리스마스 마켓', '롯데타운'], near: ['잠실', '롯데월드'], until: '2027-01-03',
      seen: [yt('mDOkKC0P3bk', 'jiyeona, 다녀온 영상', '2026-12-23', 3975), yt('41BSIrUfQjE', '수줍은콩, 빨리 들어가는 표 후기', '2026-11-20', 20249), yt('SzH468r6bQY', '한복뚜벅이', '2026-11-19', 200896)], say: '먹고 싶은 거 하나씩 골라서 바꿔 먹자. 너부터 골라.',
      video: { id: 'SzH468r6bQY', by: '한복뚜벅이', what: '크리스마스 마켓 구경, 15초', tall: true } },
    { name: '가나디 우체국', where: '여의도 더현대 서울, 12월 31일까지', what: '하얀 강아지 가나디가 우체부로 나오는 행사입니다. 미리 하는 예약은 끝났고, 아침 9시부터 현장에서 순서를 받습니다. 10시 30분까지는 지하 2층 지하철 연결 통로, 그 뒤에는 지하 1층 행사장 앞입니다. 일찍 마감될 수 있습니다(12월 19일 기준). 가기 전에 바뀐 것이 없는지 확인하세요.', words: ['가나디 우체국'], near: ['여의도 더현대'], until: '2026-12-31', hw: 'ganadi',
      seen: [yt('kJcrUb_ZX9w', '다녀온 영상', '2026-12-20', 12651), yt('Jy0nlSN6tL0', '쁠링, 4일째 후기', '2026-12-18', 3201), yt('FqIX9Kq7vos', '요거콕, 기간과 자리', '2026-12-18', 268)], say: '가나디한테 편지 쓰면 뭐라고 쓸 거야?',
      video: { id: 'kJcrUb_ZX9w', by: '이러려고돈번다', what: '가나디 우체국 구경, 앞부분만 봐도 됩니다' } },
  ],
  anime: [
    { name: '약사의 혼잣말 3기', where: '이번 분기 새 편', what: '궁궐의 약사 마오마오가 수수께끼를 푸는 이야기입니다. 3기 앞부분이 끝났고, 극장판이 2027년 1월 20일에 개봉합니다.', words: ['약사의 혼잣말'],
      seen: [yt('92IiJZPaMnQ', '리뷰크라상, 12화 이야기', '2026-12-23', 120086), yt('VQOAjZb2Qqk', '극장판 예고편', '2026-12-21', 62748), yt('bvRA5eURfMM', '애니원샷', '2026-12-17', 189021)], say: '마오마오가 누구야? 1화만 같이 보자.',
      video: { id: 'VQOAjZb2Qqk', by: 'SMG HOLDINGS CO.,LTD.', what: '극장판 예고편, 1분 30초' } },
    { name: '푸른 상자 2기', where: '이번 분기 새 편', what: '운동부 아이들의 연습과 풋사랑을 그린 이야기입니다.', words: ['푸른 상자'],
      seen: [yt('zWnTkb5WfqA', '쩌는남자, 이번 주 순위 2위', '2026-12-21', 2391), yt('iRpOukNopx0', '모험러의로그', '2026-12-03', 6144), yt('1rw5qLUNhDg', '비유', '2026-10-27', 512806)], say: '너희 학교에도 이런 운동부 있어?',
      video: { id: 'pgBPVXcRbsM', by: '넷플릭스 코리아', what: '2기 예고편, 2분 15초' } },
  ],
};

const DAY = 86_400_000;
const alive = (x, now) => now - Date.parse(latest(x).date) <= FRESH * DAY && !(x.until && now >= Date.parse(`${x.until}T00:00:00+09:00`) + DAY);
/** 한 주제에서 지금 뜨는 것. 같은 질문과 이어진 숙제가 있으면 함께 넣는다. */
export function risingOf(id, now = Date.now()) {
  const { q } = EXAMS[id];
  const own = (RISING[id] ?? []).filter((x) => alive(x, now)).map(({ words, near, exact, ...x }) => ({ ...x, look: { q, words, near, exact } }));
  const hws = HOMEWORK.filter((h) => h.look?.q === q && kindOf(h, now) === 'now').map((h) => ({ name: h.title, what: h.what, seen: h.seen, video: h.video, say: h.say, hw: h.slug, look: h.look }));
  return [...own, ...hws];
}
