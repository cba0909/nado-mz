// AI의 "요즘 가수"가 누구의 요즘인지 견준다. 사람 쪽은 한국갤럽 조사, AI 쪽은 이번 주 GenRank 자료.
// 한국갤럽 "2026년 올해를 빛낸 가수와 가요"(2026-12-21 발표) 원문을 열어 옮겼다. [이름, %, GenRank 자료에서 찾는 이름(다르게 적힌 것까지)]

export const SURVEY = {
  q: 'music-best-general-2', by: '한국갤럽', name: '2026년 올해를 빛낸 가수와 가요', date: '2026-12-21', url: 'https://www.gallup.co.kr/gallupdb/reportContent.asp?seqNo=1678',
  how: '2026년 7월, 9월, 11월에 전국(제주 제외) 만 13세 이상 5,259명을 만나 가장 좋아하는 가수를 세 명까지 물었습니다. 13~39세는 2,103명(표본오차 ±2.1%포인트), 40대 이상은 3,156명(±1.7%포인트)입니다(95% 신뢰수준, 응답률 36.1%).',
  young: { label: '13~39세', top: [['방탄소년단', 22.6], ['아이유', 17.1], ['아이브', 14.2], ['리센느', 11.9], ['에스파', 11.4, 'aespa'], ['블랙핑크', 10.7], ['악뮤', 8.7, 'AKMU (악동뮤지션)', 'AKMU'], ['화사', 6.2], ['아일릿', 5.7, 'ILLIT'], ['아이오아이', 5.0, '아이오아이 (걸그룹)']] },
  old: { label: '40대 이상', top: [['임영웅', 28.4], ['장윤정', 13.9], ['이찬원', 11.3], ['영탁', 8.5], ['송가인', 8.1], ['진성', 7.6], ['박서진', 6.4], ['아이유', 6.3], ['방탄소년단', 6.1], ['성시경', 5.6]] },
  // 1위가 다른 쪽 조사에서 받은 값. 원문의 10위 밖 목록에서 옮겼다.
  other: { 임영웅: { young: 3.1 }, 방탄소년단: { old: 6.1 } },
};

/** AI 답변에 두 세대의 1위가 얼마나 나왔는지. GenRank 자료는 한 주 안에도 바뀌어 AI 쪽 순위는 뒤집힐 수 있다. 그래서 "AI의 1위"라고 하지 않고 나온 수만 말한다.
 *  strong: 40대 이상의 1위가 AI 답변의 절반 이상에 나왔을 때만 "발견"으로 앞에 내세운다. */
export function whoseNow(data) {
  const d = data[SURVEY.q]; if (!d?.items?.length) return null;
  const all = [...d.items, ...(d.rest ?? [])]; const trials = Math.max(...d.items.map((x) => x.trials));
  const rows = (k) => SURVEY[k].top.map(([name, pct, ...also]) => { const hit = all.filter((x) => [name, ...also].includes(x.name)).sort((a, b) => b.mentions - a.mentions)[0]; return { name, pct, slug: hit?.slug ?? '', mentions: hit?.mentions ?? 0, trials: hit?.trials ?? trials, known: d.complete || !!hit }; });
  const young = rows('young'); const old = rows('old');
  return { d, trials, young, old, strong: old[0].mentions * 2 >= old[0].trials, oldInYoung: SURVEY.other[old[0].name].young, youngInOld: SURVEY.other[young[0].name].old, said: (l) => l.filter((x) => x.mentions).length };
}

/** "요즘 뜨는 유튜브 채널"의 답에 나온 정부 채널과, 같은 수로 나온 다른 채널 */
export function officeTube(data) {
  const d = data['youtube-best-general']; const office = d?.items.find((x) => x.name.startsWith('문화체육관광부')); if (!office) return null;
  return { d, office, same: d.items.find((x) => x !== office && x.mentions === office.mentions) ?? null };
}
