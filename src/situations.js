// 상황별 주소. 조건을 미리 골라 둔 쪽이다.
export const SITUATIONS = [
  { slug: 'saturday-with-teen', title: '토요일, 방에서 안 나오는 중고생', cell: '토요일 아침', choice: { who: 'teen', place: 'home', time: '30', money: '0' }, desc: '중고생 아이와 집에서 30분, 돈 안 들이고 할 수 있는 숙제 세 개와 아이에게 건넬 첫마디.', intro: '"뭐 할래?"라고 물으면 "아니"가 돌아옵니다. 묻지 말고 먼저 시작할 수 있는 것만 골랐습니다. 30분이면 끝나고, 거실에서 됩니다.' },
  { slug: 'niece-nephew-visit', title: '조카가 놀러 왔는데 어색할 때', cell: '조카 오는 날', choice: { who: 'kid', place: 'home', time: '120', money: '1' }, desc: '초등학생 조카와 집에서 두 시간. 이모와 삼촌이 덜 어색해지는 숙제 세 개.', intro: '용돈 말고 할 말이 없는 이모와 삼촌에게. 서로 얼굴을 보지 않고 손을 움직이는 일이 있으면 말이 쉬워집니다.' },
  { slug: 'no-money', title: '돈 안 쓰고 나가서 놀기', cell: '빈손으로', choice: { who: 'teen', place: 'out', time: '120', money: '0' }, desc: '중고생 아이와 돈을 쓰지 않고 밖에서 노는 숙제 세 개.', intro: '지갑을 두고 나가도 되는 것만 골랐습니다. 운동화와 휴대폰이면 충분합니다.' },
  { slug: 'half-day-date', title: '아이와 단둘이 반나절 외출', cell: '단둘이 외출', choice: { who: 'teen', place: 'out', time: '240', money: '2' }, desc: '중고생 아이와 단둘이 밖에서 반나절을 보낼 숙제 세 개.', intro: '오랜만에 둘이 나가는 날입니다. 마주 앉아 이야기만 하는 것보다, 같은 편이 되거나 겨루는 쪽이 낫습니다.' },
  { slug: 'winter-indoors', title: '추워서 못 나가는 겨울방학', cell: '겨울방학', choice: { who: 'kid', place: 'home', time: '240', money: '1' }, desc: '초등학생 아이와 집에서 보내는 겨울방학 숙제 세 개.', intro: '방학 숙제는 아이만 하는 것이 아닙니다. 하루에 하나씩, 이번에는 어른이 합니다.' },
  { slug: 'college-kid-home', title: '집에 온 20대 자녀와', cell: '오랜만에 집', choice: { who: 'twenty', place: 'out', time: '120', money: '1' }, desc: '따로 사는 20대 자녀가 집에 왔을 때 밖에서 두 시간 동안 할 숙제 세 개.', intro: '밥만 먹고 헤어지기 아쉬운 날. "요즘 뭐 하고 지내"보다 쉬운 시작을 골랐습니다.' },
];
export const findSituation = (slug) => SITUATIONS.find((s) => s.slug === slug) ?? null;
