// tools/nine.mjs가 만든 파일. GenRank의 AI 답변 글에서 센 수만 적는다. n은 유행, aiN은 AI가 많이 말한 것이 나온 답의 수, by는 유행이 나온 답을 주마다 센 수.
export const HAT = { 'warm-winter-hats-ear-coverage': '한겨울에 귀까지 덮는 방한 모자 어느 브랜드가 따뜻해?' };
export const NINE = {
  'ear-hat': {"q":"warm-winter-hats-ear-coverage","from":"2026-12-27","to":"2026-12-27","weeks":1,"total":6,"n":0,"words":"이어햇","ai":"귀덮개 모자","aiWords":"군밤, 트루퍼, 트래퍼","aiN":5,"by":[0]},
  'short-fur': {"q":"brands-make-outerwear-jackets-ko","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":2,"words":"퍼 재킷, 털 재킷","ai":"아크테릭스","aiWords":"아크테릭스","aiN":45,"by":[0,0,0,1,0,1,0,0,0]},
  'detachable-padding': {"q":"fashion-outerwear-best-padding","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"이이(EE), 디태처블, 소매 분리","ai":"노스페이스","aiWords":"노스페이스","aiN":49,"by":[0,0,0,0,0,0,0,0,0]},
  'chiikawa': {"q":"baby-dolls-best-character-figure","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":11,"words":"치이카와, 먼작귀","ai":"포켓몬","aiWords":"포켓몬, 피카츄","aiN":57,"by":[1,1,2,1,2,1,1,1,1]},
  'cabbage-radish-wizards': {"q":"baby-dolls-best-character-figure","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"배추도사, 무도사","ai":"포켓몬","aiWords":"포켓몬, 피카츄","aiN":57,"by":[0,0,0,0,0,0,0,0,0]},
  'ganadi': {"q":"baby-dolls-best-character-figure","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"가나디","ai":"포켓몬","aiWords":"포켓몬, 피카츄","aiN":57,"by":[0,0,0,0,0,0,0,0,0]},
  'meringue-roll': {"q":"food-snacks-best-general-2","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"머랭","ai":"감자칩","aiWords":"감자칩, 포카칩","aiN":40,"by":[0,0,0,0,0,0,0,0,0]},
  'hoppang-pizza': {"q":"food-snacks-best-general-2","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"호빵 피자","ai":"감자칩","aiWords":"감자칩, 포카칩","aiN":40,"by":[0,0,0,0,0,0,0,0,0]},
  'paper-dog': {"q":"social-best-general","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"종이 강아지","ai":"보드게임","aiWords":"보드게임","aiN":60,"by":[0,0,0,0,0,0,0,0,0]},
  'copy-the-doll': {"q":"social-best-general","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"인형 따라 하기, 카피 더 몽키","ai":"보드게임","aiWords":"보드게임","aiN":60,"by":[0,0,0,0,0,0,0,0,0]},
  'gotgam': {"q":"social-best-general","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"곶감","ai":"보드게임","aiWords":"보드게임","aiN":60,"by":[0,0,0,0,0,0,0,0,0]},
  'haru-haru': {"q":"social-best-general","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"하루하루","ai":"보드게임","aiWords":"보드게임","aiN":60,"by":[0,0,0,0,0,0,0,0,0]},
  'love-conditions': {"q":"music-best-general-2","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":1,"words":"연애의 조건","ai":"임영웅","aiWords":"임영웅","aiN":49,"by":[0,0,0,0,1,0,0,0,0]},
  'cops-and-robbers': {"q":"social-best-general","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"경찰과 도둑, 술래잡기","ai":"보드게임","aiWords":"보드게임","aiN":60,"by":[0,0,0,0,0,0,0,0,0]},
  'pen-deco': {"q":"social-best-general","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"볼펜, 볼꾸","ai":"보드게임","aiWords":"보드게임","aiN":60,"by":[0,0,0,0,0,0,0,0,0]},
  'keycap-keyring': {"q":"social-best-general","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"키캡","ai":"보드게임","aiWords":"보드게임","aiN":60,"by":[0,0,0,0,0,0,0,0,0]},
  'cham-cham-cham': {"q":"social-best-general","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"참참참","ai":"보드게임","aiWords":"보드게임","aiN":60,"by":[0,0,0,0,0,0,0,0,0]},
  'pizza-rice-cake': {"q":"food-snacks-best-general-2","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"설기","ai":"감자칩","aiWords":"감자칩, 포카칩","aiN":40,"by":[0,0,0,0,0,0,0,0,0]},
  'village-chief': {"q":"social-best-general","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"이장님, 이 마을에서는","ai":"보드게임","aiWords":"보드게임","aiN":60,"by":[0,0,0,0,0,0,0,0,0]},
  'raura': {"q":"music-best-general-2","from":"2026-11-01","to":"2026-12-27","weeks":9,"total":64,"n":0,"words":"라우럴","ai":"임영웅","aiWords":"임영웅","aiN":49,"by":[0,0,0,0,0,0,0,0,0]},
};
