# DIDI Games — 인수인계 문서 (2026-11-16 기준, v5.3: 멀티 게임 중단 기능 + 뱃지 상세창 게임 표시 + 8초 뱃지)

## 한 줄 요약
친구들과 폰으로 즐기는 실시간 미니게임 플랫폼(멀티 + 1인). 가입 없이 닉네임만으로 입장. GitHub Pages(정적 호스팅) + Firebase Realtime Database(실시간 통신). 한국어/일본어 지원. **모바일 우선**(PC는 넓혀서 대응), **도트(픽셀) 디자인**으로 통일.

## 배포·인프라
- 사이트: **GitHub Pages** — 저장소 `unsameAno/didi-games`(Public), 주소 https://unsameano.github.io/didi-games/
  - 이전 Netlify 주소: https://silver-marigold-c5055f.netlify.app (사용 중단)
- 배포 방법: zip을 풀어서 나온 파일들을 GitHub 저장소의 Add file → Upload files에 끌어다 놓고 Commit(같은 이름은 덮어씀, 1~2분 뒤 반영). 사용자가 직접 함. 수정은 모아서 한 번에. Claude 작업 공간에서는 Netlify·Firebase 주소에 접속할 수 없음 → 새 세션에서는 사용자에게 zip을 첨부받아 시작.
- **zip 파일 이름 규칙**: `didi-games-MMDD[b].zip` (예: didi-games-1116.zip, didi-games-1116b.zip). 날짜를 붙여 구분.
- Firebase 프로젝트 `ngmind` (Realtime Database, asia-southeast1). 설정값은 common.js 상단 `firebaseConfig`에 하드코딩 (공개 가능한 값).
  - ⚠️ 테스트 모드 규칙은 2026년 12월 중순에 만료. Firebase 콘솔 → Realtime Database → 규칙에 `firebase-rules.json` 내용을 붙여넣고 게시한다(경로별 허용. 전부 허용 규칙은 쓰지 않음). 랭킹 기준 필드를 새로 만들면 `stats/$game/.indexOn`에 추가.
- 폰트: 도트 폰트 Galmuri(갈무리, 한글·일본어 지원)를 CDN으로 불러옴(`common.css` 맨 위 @import, jsdelivr `galmuri@latest`). 못 불러오면 Noto Sans KR로 대체.

## 파일 구조 (/home/claude/platform에서 작업)
- `index.html` — 언어 선택(처음 한 번만, localStorage `dm-ui` 있으면 건너뜀) → 닉네임+캐릭터 → 로비. 게임 카드를 누르면 **소개 팝업**(아이콘·소개·인원·시간·언어 표시·규칙 3줄, `NG.GAMES[].info`) → '방 만들기'/'시작하기'. 열린 방·코드·접속자 클릭은 팝업 없이 바로 입장. 로비: 로고(누르면 홈=게임 탭), **'보유 뱃지' 버튼**(PC: 언어 버튼 왼쪽 / 폰: 닉네임 줄 오른쪽 끝, 금색 보석 픽셀 아이콘, NEW 카운터), 랭킹 탭 맨 위에 내 기록 고정, 탭(게임 / 열린 방 / 랭킹 — 모바일에선 화면 아래 고정 탭바), 게임 탭은 **멀티 게임 / 1인 게임** 두 구역, 방 참여(코드로 멀티 게임 방 찾아 입장), 접속 중 패널(모바일에선 접힘). `index.html?tab=rank&g=react`로 열면 해당 게임 랭킹 탭.
- `common.js` — Firebase 초기화, `NG` 네임스페이스: 다국어(`NG.T`, `NG.t`, `NG.addT`, `applyText`가 `[data-ic]` 아이콘도 채움), 사용자(`NG.me`, `NG.login`, uid=정규화 닉네임), **픽셀 아트**: 아바타 16×16 8종(`NG.AV`, `NG.avatarSVG`), 게임 썸네일은 16×16 그림(palette, who, search, mafia, bolt, target, nunchi 등) + 게임별 배경색(`NG.GAMES[].bg`) — 크기는 16의 배수(16/32/48/64)로 써야 또렷함. UI 아이콘(`NG.icon(name,size)` — pad, palette, bolt, door, trophy, globe, key, chat, people, crown, home, play, star, back), 로고(`NG.logoHTML(small)`, `NG.bindLogo(root, onLeave)`), `NG.Room` 클래스(입장/퇴장, 방장=가장 먼저 들어온 사람, 상태 동기화, 채팅, 로비 색인), 랭킹(`recordResult`, `recordBest`, `recordSolo`(낮을수록 좋음), `recordTop`(높을수록 좋음), `leaderboard`, `myStats`), 접속 상태(`setPresence`, `watchPresence`, `setHidePresence`), 모바일 레이아웃(`mobileLayout`), 서버 시간 `NG.now()` = `Date.now() + serverOffset`.
- `common.css` — 도트 테마. 픽셀 테두리는 box-shadow 4방향(계단형 모서리) + 아래 깊이 그림자; 요소마다 `--bc`(테두리색) `--dc`(깊이색) `--dp`(깊이)만 바꿈. 클래스 `.pxb`를 붙이면 아무 요소나 픽셀 테두리. 버튼은 누르면 3px 내려감. 게임 공통 레이아웃(.top/.main/.board/.stage/.side/.quick), 모바일 규칙.
- `draw.html` — Draw Mind(캐치마인드류, 멀티). 제시어 4개 중 선택(쉬움1·보통2·어려움1, 15초), 그리기 1/2/3분, 힌트 초성, 점수 10/15/25 + 속도 보너스, 인원×2 라운드.
- `react.html` — **반응속도 테스트(1인 게임)**. 화면 전체가 터치 패드, 소개 → 빨강(1.5~4.5초 랜덤) → 초록에서 터치 → 기록 표시, 5회. 랭킹은 **평균(avg) 낮은 순**.
- `who.html` — **누구 누구 / だれだれ(멀티, 3~10명)**. 주제("~할 것 같은 사람")가 나오면 각자 한 명에게 무기명 투표(20초) → 1등과 득표수만 공개(7초) → 10개 주제 후 칭호. `anyLang`=true.
- `aim.html` — **에임 테스트(1인)**. 30초 동안 원 맞히기. 빗나가면 -0.5초. 랭킹은 맞힌 개수(hits) 많은 순.
- `ingyu.html` — **잉규게임(멀티, 3~10명, 같은 언어끼리)**. 카테고리 선택 → 고리로 주제어 배정 → 내 차례에 '질문하기' 팝업으로 질문(turnq + qlog/{gid}에 기록) → 예/아니오 답 → 정답 도전. 질문 기록 패널(내 질문/전체). PC는 오른쪽에 질문 기록+채팅 고정. 랭킹: 1등=승리.
- `mafia.html` — **마피아(멀티, 4~15명, 같은 언어끼리)**. 역할 11종+시민. 낮/밤/투표 사이클. 소리(speechSynthesis + Web Audio 합성).
- `num.html` — **숫자 찾기 / 数字さがし(1인)**. 3·2·1 카운트다운 → 5×5에 섞인 1~25를 순서대로 터치, 틀리면 +0.5초. 기록=time(초, 소수 둘째자리), 랭킹 낮은 순(`recordSolo`). 썸네일 아이콘 `grid`. 뱃지 카운터: f_plays, f_calc(≤8초), f_eagle(≤10초), f_doctor(≤15초), f_slow(실수 0), f_slip(실수 5+, 숨김).
- `dodge.html` — **똥피하기 / うんち避け(1인)**. canvas(논리 폭 360, 높이는 화면 비율). 화면 왼/오른쪽 절반을 누르고 있으면 이동(멀티터치), PC는 ←→/A·D. 시간 지날수록 똥 개수·속도 증가(LV=10초마다). 기록=time(초) 높을수록 좋음(`recordTop`). 아이콘 `poop`, 캐릭터는 내 아바타. 뱃지: p_30, p_60, p_fast(3초 안 맞음·숨김), p_still(안 움직이고 10초·숨김), p_plays. ⚠️ 무대 클래스는 `.field` (common.css의 `.stage`와 겹치지 않게).
- `nunchi.html` — **눈치 게임 / 空気読みゲーム(3~15명, 언어 무관)**. 단판 20초. 누르면 `press/{gid}/{uid} = NG.now()` 기록 → 방장이 판정(`WINDOW=0.3s`, `GRACE=0.5s`). 세 가지 종료: `collide`(0.3초 안에 2명+), `last`(1명 남음), `timeout`(20초 초과). 랭킹은 승리 횟수. 뱃지 카운터: n_plays, n_wins, n_collide, n_last, n_first, n_freeze.
- `badges.js` — **뱃지(업적 61개 + 누구 누구 칭호)**. 모든 페이지에서 common.js 다음에 불러옴. 아래 뱃지 시스템 항목 참조.
- `HANDOFF.md` — 이 문서.

## 뱃지 시스템 (badges.js)
`NG.Badge`: `run(obj)`, `addTitle`, `open()`, `mini(uid,name,av)`, `load()`, `art(id,size,locked)`

### 뱃지 탭
| 탭 ID | 아이콘 | 이름(ko/ja) |
|-------|--------|-------------|
| all | star | 전체 / 全部 |
| react | bolt | 반응속도 / 反射神経 |
| aim | target | 에임 / エイム |
| ingyu | search | 잉규 / インギュ |
| mafia | mafia | 마피아 / マフィア |
| nunchi | nunchi | 눈치 게임 / 空気読み |
| num | grid | 숫자 찾기 / 数字さがし |
| dodge | poop | 똥피하기 / うんち避け |
| common | globe | 공통 / 共通 |

### 뱃지 목록 요약 (+숫자 찾기 5개)
- **반응속도(react)**: 내 꿈은 프로게이머(≤165ms), 엄청 빠르다(≤200ms), 평범한 속도(300~450ms), 느린 편(≥500ms), 100판(숨김)
- **에임(aim)**: 명사수(≥55), 인간 터렛(≥70), 에임핵 의심(≥80), 초보 사수(≤30), 딱 한 개만(1개), 연습벌레(100판)
- **잉규(ingyu)**: 탈출 성공(첫 승), 고수(5승), 연속 패배(3연패), 힌트 없이 탈출(첫 질문에 정답), 패스의 왕(5번 패스)
- **마피아(mafia)**: 마피아 마스터(10승), 완벽한 하루(첫날 처형 성공), 의심은 금물(10번 경찰), 그게 나야(첫날 처형), 마피아 단체행동(5번 공동승리)
- **눈치(nunchi)**: 1번 선봉대(3번 1등), 역시 눈치왕(3번 승리), 얼음이 되었다(3번 freeze), 동시충돌(collide 10번, 숨김), 눈치 중독(100판)
- **공통(common)**: 올라운더(9게임 모두), 혼자서도 잘 놀아요(1인 게임 r+a+f+p 50판), 그랜드마스터(금 보석 아이콘)

### 뱃지 아트
16×16 도트 픽셀 아트. `D.art[id]`에 문자열 행 배열로 저장. 팔레트:
```
k=검정, w=흰색/밝음, e=크림, f=살색, g=주황, y=노랑, r=빨강, o=산호
t=하늘, b=파랑, v=보라, p=핑크, n=갈색, j=카키, i=회색, s=은색, .=투명
```
- `D.art.r200` — 번개 손(엄지+검지+중지 편, 번개 마크). 비율: 손바닥 ≈ 중지 길이, 손가락 길이 다양. 첫 행: `.......kk.......`
- `D.art.n_wins`, `n_collide`, `n_last`, `n_first`, `n_freeze` — 눈치 게임 뱃지 아트

### PC 뱃지 탭 접기/펴기
`fitTabs()` 함수. `@media (hover: hover) and (min-width: 620px)` 블록 안에서 작동. 탭이 2줄 이상이면 '더 보기' 버튼 표시, `tabsOpen` 상태로 토글.

### 저장 구조
`badges/{uid}/c` 카운터, `got` 획득 여부, `rep` 대표 뱃지 3개, `titles` 칭호 목록. 새 뱃지 수는 localStorage `dm-bnew`.

## Firebase 데이터 구조
- `badges/{uid}` 뱃지 카운터·획득·대표·칭호
- `users/{uid}` 프로필 · `presence/{uid}` 접속 상태(status: 'lobby'|게임id, code)
- `rooms/{game}/{code}/players|state|chat|strokes|pick|results` (멀티 게임만)
- `lobby/{code}` 열린 방 색인(방장이 갱신, 끊기면 자동 삭제)
- `stats/{game}/{uid}` {name, av, plays, wins, score, best, avg}
- `press/{gid}/{uid}` = 서버 시각 (눈치 게임 전용, 임시)

## 픽셀 아트 시스템
- **아이콘 렌더링**: `NG.icon(name, size)` — 16×16 문자열 행 → SVG `<rect>` 타일. `[data-ic]` 속성으로 자동 채움.
- **아바타**: `NG.avatarSVG(avKey, size)` — 8종 캐릭터 중 하나를 SVG로.
- **뱃지 아트**: `NG.Badge.art(id, size, locked)` — locked=true면 실루엣(투명도 50%, 색상 제거).
- **그림 추가 방법**: `ICONS` 객체에 16행의 문자열 배열 추가. 팔레트 문자 1개 = 1픽셀.
- **미리보기**: `/home/claude/art/` 아래 Python 스크립트들 (새 세션에서는 없음 — badges.js 안의 art가 원본).

## 확정된 설계 결정
- **모바일 우선**: 폰 세로(360~430px) 기준 설계, 터치 영역 44px 이상, 키보드가 열려도 무대가 안 가려지게.
- **도트 디자인 통일**: 각진 픽셀 테두리·계단형 모서리·눌리는 버튼, 도트 폰트(Galmuri), 이모지 대신 픽셀 아이콘.
- `NG.GAMES[].anyLang`=true인 게임은 방 언어 고정 규칙 없음(현재: nunchi, who).
- 게임 구분: `NG.GAMES[].type` = 'multi'(방 만들기) | 'solo'(바로 시작). 로비 목록도 멀티/1인 분리.
- 보유 뱃지 버튼: PC에서는 언어 버튼 왼쪽, 모바일에서는 닉네임 줄 오른쪽 끝.
- 로고 클릭 = 홈(로비). 게임 화면에서 로비로 가면 언어 선택 화면 다시 보여주지 않음.
- 방 언어는 빈 방에 첫 입장한 사람의 화면 언어로 고정. 다른 언어 사용자는 입장 거부.
- 코드 칩 클릭 → 코드 4자리만 복사. 주소 `#코드`로 열면 코드 자동 입력.
- 색: 블랙/보라 기반, 포인트 핑크/노랑/민트/보라/파랑.
- **작업 방식**: 사용자와 먼저 의견을 나누고, "작업해줘"라고 할 때만 작업물을 만든다.

## 작업 규칙 (Claude가 지킬 것)
0. 대화가 길어져 토큰 효율이 나빠지면(큰 파일·이미지·긴 출력이 쌓였거나 작업 단위가 끝났을 때) 새 대화로 옮기자고 먼저 안내.
1. 수정 후 반드시 JS 문법 검사: `node --check common.js badges.js`; html 안 `<script>`는 추출해서 검사
2. zip 재생성:
   ```
   cd /home/claude/platform && rm -f ../didi-games-MMDD.zip && zip -r ../didi-games-MMDD.zip \
     index.html draw.html who.html ingyu.html mafia.html nunchi.html react.html aim.html num.html dodge.html \
     common.js badges.js common.css HANDOFF.md
   ```
   (새 게임 추가 시 목록에 추가)
3. zip 파일을 SendUserFile로 사용자에게 전송
4. 화면 확인: google-chrome + playwright로 390×844(폰)·1280×800(PC) 스크린샷 (Firebase·폰트 CDN은 막혀 있으니 오프라인 상태로 확인)
5. 큰 변경마다 이 HANDOFF.md와 스킬 모두 갱신

### 새 게임 추가 체크리스트
- [ ] `NG.GAMES[]`에 등록: `{id, type, page, icon, bg, anchor, min, max, anyLang, name{ko,ja}, desc{ko,ja}, rank{field,asc,unit}, info{ko:[],ja:[]}}`
- [ ] 필요한 아이콘을 `common.js ICONS`에 16×16 도트로 추가
- [ ] `{id}.html` 작성 (멀티는 nunchi.html, 1인은 react.html을 템플릿으로)
- [ ] 멀티 게임이면 **게임 중단 버튼** 필수: 상단바에 `<button class="btn-danger hidden" id="stopBtn"></button>` + `NG.bindStop(...)` + render()에서 `stopper.sync(state)`
- [ ] `badges.js`에 탭 추가 + 뱃지 5개 정의 + 아트
- [ ] `badges.js PLAYS` 배열에 `{id}_plays` 추가
- [ ] 올라운더 뱃지 조건 카운터 수 증가
- [ ] 모든 문구 ko/ja 둘 다

### 뱃지 추가 체크리스트
- [ ] `LIST`에 뱃지 한 줄 추가: `[id, tab, counter_key_or_fn, threshold, hidden, {ko,ja}, {ko,ja}]`
- [ ] `D.art[id]`에 16×16 도트 아트 추가
- [ ] 게임 HTML에서 `NG.Badge.run({카운터: 값})` 호출 추가

## 다음 할 일 후보
- ✅ 숫자 찾기 추가, 눈치 게임 썸네일 수정(둥근 머리, 땀방울 머리 안) — 1116d
- ✅ 똥피하기 추가, 눈치 썸네일 재수정(입 가운데, 땀 테두리 걸침) — 1116e
- 똥피하기 아이템(무적·슬로우) 추가 여부
- ✅ PC 채팅창 스크롤(common.css `@media (min-width:761px)`에서 `.side` sticky + max-height, 채팅만 스크롤; 모바일은 `.side .log { max-height: 45dvh }`) — 1116f
- ✅ 눈치 게임 시작 카운트다운(state.startAt, cdLeft()) — 1116h
- (완료) 눈치 게임 시작 카운트다운: 방장이 `startAt = NG.now() + 3000`을 state에 기록 → 모두 3·2·1 표시, 그동안 버튼 잠금, 20초 타이머도 startAt 기준
- **잉규게임 PC 레이아웃**: PC에서는 오른쪽에 채팅창을 따로 빼서 화면 높이에 고정(Draw Mind처럼 `.side` 구조, 채팅만 스크롤). 모바일은 지금 배치 유지 + 채팅 높이 제한. 도트 스크롤바·작은 채팅이 적용되는지 확인(ingyu.html 자체 .log 스타일 있는지 점검)
- ✅ 잉규게임: 애매해 삭제 · 질문 팝업(#askModal) · 질문 기록(qlog/{gid}, 내 질문/전체 탭) · PC 오른쪽 고정 채팅(.rside fixed, 채팅 입력은 오른쪽, 아래 입력칸은 정답 도전 때만) — 1116h
- (완료) 잉규게임 '애매해' 답변 버튼 제거**: 답은 예/아니오 두 가지만 (ingyu.html 버튼·문구 ko/ja·집계, NG.GAMES ingyu info 규칙 문구 '예 / 아니오 / 애매해'도 수정)
- **잉규게임 질문 팝업**: 내 차례에 '질문하기' 버튼 → 팝업에서 질문 입력 → 모두의 화면 위쪽에 질문 카드로 크게 표시(채팅에 섞이지 않게), 그 카드에서 예/아니오 답변. 채팅에는 짧은 시스템 줄만
- **잉규게임 내 질문 기록**: 내가 했던 질문과 답 결과(예/아니오 개수)를 리스트로 계속 볼 수 있게(까먹지 않게). PC는 화면 한쪽 패널, 모바일은 접었다 펴는 버튼. 다른 사람 질문 기록도 볼 수 있게 할지 결정 필요
- ✅ 도트 스크롤바(common.css 맨 아래, 각진 보라 막대·어두운 트랙·화살표 없음, Firefox는 scrollbar-color) + 채팅 글자·말풍선 축소(12px, padding 3px 7px, 간격 6px) — 1116g
- ✅ 번개 손(r200) 번개 색을 파랑(g)으로 변경 — 1116f
- ✅ **멀티 게임 중단 기능(모든 멀티 게임 공통)** — 1116i. `common.js`의 `NG.bindStop(room, { btn, playing, stop(keep), onStopped })` + `NG.toast(text)`. 방장에게만 상단바 `#stopBtn`(btn-danger) 표시, 두 번 눌러 확인(3초 안). `stop(keep)`에서 보조 경로를 지우고 `{...fresh(), ...keep}`(keep = stopAt·lang·langSet)을 push → 모두 대기실로. 각 게임 render()에서 `stopper.sync(state)` 호출 → `state.stopAt`이 새로 오면(10초 이내) 모두에게 토스트 + 채팅 알림. phase가 'end'를 거치지 않으므로 랭킹·뱃지·칭호 기록 안 함. 적용: draw, who, ingyu(카테고리 유지), mafia(역할 설정 유지, 음성 중지), nunchi. **새 멀티 게임을 만들 때도 반드시 넣을 것.**
- ✅ 같은 방 두 번째 판부터 진행 알림이 채팅에 안 뜨던 문제 수정(ingyu `lastEv`, mafia `lastAnn`: 번호가 다시 작아지면 0으로 되돌림) — 1116i
- ✅ 뱃지 상세창: 그림 위에 작은 회색 글씨로 게임 아이콘+이름 표시(`detail()`의 `.bd-game`, TABS에서 찾음. 공통 뱃지는 '공통') — 1116j
- ✅ 똥피하기 조작 표시: 화면 절반이 밝아지던 배경 제거 → 아래 양쪽 구석 44px 반투명 버튼(`.ctl div`, 표시만. 조작은 여전히 화면 왼쪽/오른쪽 절반 전체) — 1116j
- ✅ 숫자 찾기 8초 뱃지 '인간 계산기 / 人間計算機'(`f_calc`, 8초 안에 클리어, 보라 계산기 그림) — 1116j. 뱃지 총 61개
- 이심전심, 기억력 게임, 밸런스 게임
- 랭킹에 "내 기록" 강조·프로필 페이지
- Firebase 규칙 정식 설정 (테스트 모드 2026년 12월 중순 만료 대비)
- Draw Mind 도트 디테일 다듬기 (그림판 도구 아이콘화, 메시지 이모지 → 픽셀 아이콘)

## 아직 검증 안 된 것
- 뱃지: 실제 Firebase에서 카운터 증가, 획득 알림, 대표 뱃지 설정, 친구 프로필(`mini`). 게임별 세부 카운터 대부분(실제 상황).
- 마피아: 소리(음성·배경음), 실제 여러 기기, 마피아 채팅, 방장 교체, 중간 퇴장, 일본어 화면.
- 잉규게임: 채팅 표시, 중간 퇴장 처리, 실제 여러 기기.
- 에임 테스트: 실기기 터치 체감·랭킹 표시.
- 눈치 게임: 실제 Firebase·여러 기기.
- 숫자 찾기: 실기기 터치·랭킹 표시(초 단위).
- 똥피하기: 실기기 터치 체감·난이도 곡선, 랭킹 표시.
- v2 도트 리디자인 실기기 확인 (Galmuri 폰트 로딩, iPhone 안전 영역, 아래 탭바).
- 플랫폼 로비(열린 방·접속자·랭킹) 다중 접속 실제 테스트.

## 11/17 똥피하기 배경 선택
- `dodge.html`: 시작 화면에 배경 칩 4개(기본/맑은 하늘/노을/밤하늘) 추가. 선택값은 localStorage `dm-dodge-bg`(기기별), 기본값은 맑은 하늘.
- 배경은 `drawBg()`에서 캔버스로 직접 그림. 바닥 높이 `GH`는 기본 14, 자연 배경 36. 새 배경 추가 시 `BGS`·`GH_OF`·`BG_THUMB`·`drawBg()`·ko/ja `bgN`을 함께 수정.

## 11/17 사과게임 추가 (apple.html)
- 1인 게임. 드래그한 사각형 안 숫자 합이 **정확히 10**일 때만 사과가 사라짐. 120초, 점수 = 지운 사과 수(캐주얼에서 전부 지우면 남은 초만큼 보너스, 클래식은 보너스 없음).
- 판: 폰 세로 10칸×17줄, PC 가로 17칸×10줄(화면 비율로 자동 결정). 캔버스로 그림.
- 모드: **클래식**(완전 랜덤, 전체 합만 10의 배수로 보정) / **캐주얼**(`genCasual`: 판을 2~4칸 위주(가끔 5~6칸) 직사각형 조각으로 나누고 조각마다 합 10 → 전부 지우는 순서가 반드시 존재).
- 시작 전(인트로·카운트다운)에는 숫자를 가림. PC는 1/2 키로 모드 선택.
- 랭킹은 모드별: `stats/apple`(클래식), `stats/applec`(캐주얼). `NG.GAMES`에 `applec`를 `rankOnly: true`로 등록(로비 카드에는 안 나오고 랭킹 탭에만 나옴, 탭 이름은 `rankName`).
- 아이콘 `apple`(ICON_PAL에 `a` 색 추가). 뱃지 탭 `apple` + 7개: q500(누적 500개, 카운터 `q_apples`), q100/q120/q130(한 판 개수, 두 모드 모두 인정), q_perfect(캐주얼 전부 지우기), q_fast(첫 10초 20개), q_combo(한 번에 5개 이상). `PLAYS`에 `q_plays` 추가, 올라운더 조건 10개로.
- 검증: 가상 브라우저(390×844, 1280×800)에서 합≠10 드래그 160회 모두 거부, 합=10 드래그는 해당 칸만 지워지고 점수 일치, 캐주얼 전부 지우기→결과 화면까지 확인. 실기기 터치·실제 Firebase 기록/랭킹/뱃지는 미확인.
- zip 목록에 `apple.html`, `num.html`, `dodge.html` 포함할 것.

## 12/25 버그·로직 수정
- **방장 push 규칙**: 방장은 `room.pushState(새 state)`만 부르고 게임의 `state` 변수를 먼저 바꾸지 않는다. 먼저 바꾸면 `state` 이벤트에서 이전 단계와 비교가 안 돼 방장만 뱃지·음성·선택 초기화가 빠진다(ingyu, mafia에서 고침).
- **끊김 유예**: 진행 판정에는 `room.players[id]` 대신 `room.present(id, 초=20)`. 끊긴 사람은 유예 시간 동안 남아 있는 것으로 보고, 직접 나간 사람(`rooms/{game}/{code}/bye/{uid}`)은 바로 빠진다. 눈치 게임은 5초.
- **재접속**: 처음 `joinedAt`을 되살려 방장 순서 유지. 끊긴 동안과 복귀 후 1.5초는 방장 역할을 멈춤(`hold`).
- **로비 색인**: 사람이 드나들 때마다 인원 갱신. 방장이 나가도 남은 사람이 있으면 색인을 지우지 않음.
- **Draw Mind**: `turns`(그리는 순서, 시작 때 고정)와 `order`(참가 기록) 분리. 중간에 들어온 사람도 맞히면 점수. 제시어·도구 버튼을 매초 다시 그리지 않음.
- **눈치 게임**: 안 누르고 나가면 그 사람이 패배(`reason: 'gone'`). `touchProfile` 추가. 이름 없는 옛 기록은 랭킹에서 `users/{uid}`로 채움.
- **마피아**: '동시에' 밤에 모두 고르면 3~6초 뒤 진행.
- **사과게임**: 그만하기(두 번 눌러 확인), 더 지울 수 없으면 알림 후 자동 종료.
- **닉네임 비밀번호(선택)**: `users/{uid}/pin`에 해시 저장, `NG.checkPin`. 화면에서만 확인하므로 완전한 보안은 아님.
- **랭킹**: 낮을수록 좋은 기록은 앞에서부터 조회(기록이 200개를 넘으면 1등이 빠지던 문제), 탭을 빨리 바꿔도 목록이 섞이지 않음.
- 검증: Firebase 에뮬레이터 + 가상 브라우저 여러 개. 실제 폰 여러 대와 실제 Firebase에서는 미확인.

## 12/25 파티 게임 3종 추가 (balance.html · lie.html · ten.html · party.js)
- 셋 다 멀티 2~10명. 로비 카드·소개 팝업·한국어/일본어·게임 중단 버튼·중간 입장 구경·방장 교체를 지원한다.
- `party.js`: 세 게임의 공통 틀 `NG.party({...})`. 상단바, 대기실, 시작·한 판 더, 시간 막대, 게임 중단, 방장 판정(0.25초), 뱃지 1회 기록을 맡는다. 새 파티 게임은 `fresh / start / host / draw / key / tick / ended`만 채우면 된다(파일 맨 위 설명 참고). 불러오는 순서: common.js → badges.js → party.js.
  - 시간은 모두 `state.endAt`(서버 시각) 기준이라 매초 state를 보내지 않는다. 남아 있는 사람 판정은 `room.present`.
  - 주요 버튼은 다른 게임과 같은 공통 `.btn-main`(핑크)을 그대로 쓴다. 12/25에 사용자가 남색 시안 대신 핑크로 정함.
- **밸런스 게임(balance, 언어 무관)**: 60문제 중 10문제, 선택 10초 → 공개 12초(방장은 '다음으로' 가능). 공개 화면 저울은 많이 고른 쪽으로 기운다. 끝나면 일치율. 랭킹 없음. 문제는 `QS`에 `A / B | 일본어 A / B` 한 줄씩, **반드시 맨 아래에 추가**(줄 순서가 문제 번호). 두 언어의 뜻이 같아야 한다. 경로: `pick/{gid_round}/{uid}`, `used/{문제번호}`.
- **진진가(lie, 같은 언어끼리)**: 쓰기 150초(한 명 이상 내면 방장이 '이대로 시작' 가능) → 한 명씩 고르기 30초 → 공개 14초. 맞히면 1점, 속인 사람 수만큼 글쓴이 점수. 문장 순서는 방장이 섞는다. 랭킹 wins. 경로: `facts/{gid}/{uid}`, `guess/{gid_turn}/{uid}`.
- **딱 10초(ten, 언어 무관)**: 3판(10초 → 5~8초 → 12~15초). 처음 3초만 숫자가 보인다. 오차는 0.01초 단위, 한 판 최대 5초(못 멈추면 5초). 합계가 가장 작은 사람이 승리. 랭킹 wins. 경로: `stop/{gid_round}/{uid}` = 걸린 ms.
- 아이콘 `scale`·`nose`·`watch`, 뱃지 15개(b_*, j_*, s_*) 추가 → 총 83개. 올라운더는 `PLAYS.length`(현재 13개)로 자동 계산.
- 정답·선택은 다른 게임처럼 DB에 그대로 있어서, 개발자 도구로 보면 미리 알 수 있다(재미용).
- 검증: Firebase 에뮬레이터(firebase-rules.json 적용)와 가상 브라우저 4~8명으로 처음부터 끝까지 진행. 실기기·실제 Firebase는 미확인.
- zip 목록에 `party.js`, `balance.html`, `lie.html`, `ten.html`, `firebase-rules.json` 포함할 것.

## 12/25 디자인 적용 (사용자 확정)
- **버튼 색은 핑크 그대로 둔다.** 남색 시안은 사용자가 거절함.
- 글자는 최소 12px. 새 화면을 만들 때도 12px보다 작게 쓰지 않는다.
- 이모지 대신 픽셀 아이콘: `common.js`에 `timer pencil broom party cross medal1~3 flagko flagja` 추가. 이모지가 든 문구는 `NG.rich(el, text, size)`로 넣으면 아이콘으로 바뀐다(친구가 쓴 채팅에는 쓰지 않음).
- 결과 화면 캐릭터: `NG.moodSVG(av, size, 'happy' | 'normal' | 'sad')`. 1인 게임 5개는 기록에 따라 표정이 바뀌고, 파티 게임은 `P.av(id, size, mood)`를 쓴다.
- 밸런스 게임 두 번째 선택지는 갈색에서 청록(`#0f7a63`)으로 바꿈(저울 접시와 아이콘 포함).
- 폰 상단바: 마피아는 DIDI 글자를 숨겨 한 줄로 맞춤.

## 12/25 2인 게임 4종 + 2인 카테고리 (omok.html · appleduel.html · baseball.html · ship.html · duel.js)
- `NG.GAMES[].type`에 **'duel'**(2인 전용, min·max 2) 추가. 로비 게임 탭은 멀티 / 2인 / 1인 세 구역이고, 위쪽 바로가기 탭 `#gjump`(스크롤해도 붙어 있음)을 누르면 그 구역으로 이동한다. 둘이서도 되는 기존 멀티 게임은 멀티 구역에 그대로 둔다. 새 2인 게임은 `type: 'duel'`로 등록하면 자동으로 들어간다.
- `duel.js`: party.js 위에 얹은 대결 공통 틀 `NG.duel({...})`(파일 맨 위 설명 참고). 불러오는 순서: common → badges → party → duel. 상단 대결 카드, 차례·시간, 3번 연속 시간 초과 패배, 나간 사람 기권패(20초 안에 못 돌아오면 끊긴 사람도 패배), 이 방 전적(tally), 선공 교대, 결과 화면을 맡는다. 셋째 사람부터는 구경.
  - 수는 `mv/{gid_n}` = {u, v}로 보내고 방장이 `move(st, v)`에서 판정한다. party.js에 `quit`, `fast`, `seats` 옵션을 추가했다(기존 파티 게임 동작은 그대로).
- **오목**: 15×15, 5개 이상이면 승리(6목 포함), 흑백 모두 3-3 금지(`is33`: 한 수로 양쪽 열린 4가 되는 줄이 2개 이상, 띈 3 포함. 5를 만드는 수와 4-3은 허용). 한 수 30초. 폰은 자리를 누르고 '여기에 두기'(또는 같은 자리 한 번 더), PC 마우스는 바로 놓기.
- **사과게임 대결**: 같은 10×14 판(전부 지울 수 있는 판) 90초. 많이 지운 사람 승, 같으면 무승부. 둘 다 더 지울 게 없으면 바로 끝. 기록 `sc/{gid}/{uid}` = {n, m(남은 칸), done}라서 새로고침해도 이어진다.
- **숫자야구**: 서로 다른 숫자 3개(0 포함). 정하기 60초, 추리 45초. 선공이 맞히면 후공에게 마지막 한 번. 경로 `num/{gid}/{uid}`.
- **배틀십**: 8×8, 배 4·3·3·2칸. 배치 90초(시간이 지나면 자동 배치), 한 발 25초, 맞히면 한 번 더. 경로 `fleet/{gid}/{uid}` = "12h,30v,…".
- 네 게임 모두 언어 무관, 랭킹 wins. 아이콘 `vs omok appleduel baseball ship`, 뱃지 20개(o_* v_* k_* h_*) 추가 → 총 103개. firebase-rules.json은 바뀌지 않았다.
- 상대의 비밀 숫자·배 위치는 다른 게임처럼 DB에 그대로 있어서 개발자 도구로 보면 알 수 있다(재미용).
- 검증: Firebase 에뮬레이터 + 가상 브라우저 3명(폰 390·360, PC, 한국어·일본어)으로 끝까지 진행, 3-3 규칙 8가지, 시간 초과, 중단, 기권, 새로고침. 실기기·실제 Firebase는 미확인.
- zip 목록에 `duel.js`, `omok.html`, `appleduel.html`, `baseball.html`, `ship.html` 포함할 것.

## 12/25 오델로 추가 (othello.html, 2인 게임)
- 8×8, 흑(선공)이 먼저, 한 수 30초. 둘 수 있는 칸에 점을 표시하고 한 번 누르면 바로 놓는다. 언어 무관, 랭킹 wins.
- 상대가 둘 곳이 없으면 자동 패스(`state.passed` = 넘어간 사람, 차례는 그대로), 둘 다 없으면 끝(`why: 'count'`). 돌이 많은 쪽이 승리, 같으면 무승부.
- `duel.js`에 선택 옵션 `can(st, uid)` 추가: 시간이 지났을 때 상대가 둘 곳이 없으면 차례를 넘기지 않는다. 다른 게임 동작은 그대로.
- **이번 수 포기**: 내 차례에 아래 '이번 수 포기' 버튼을 두 번 누르면(3초 안) 돌을 놓지 않고 차례를 넘긴다(수 값 `'pass'`, `state.gave` = 포기한 사람). 상대가 둘 곳이 없으면 버튼이 안 나온다. 둘이 연달아 포기하면 그 자리에서 돌 개수로 승부를 정한다.
- **기권**: 상대 차례에도 '기권' 버튼을 두 번 누르면 판이 끝나고 상대가 이긴다(`why: 'resign'`). `duel.js`의 `resign: true` 옵션과 `P.resign()`이 처리하고 경로는 `gu/{gid}/{uid}`. 지금은 오델로만 켜 둠. 방에 남아 있어서 바로 한 판 더 할 수 있다.
- 뒤집기 애니메이션은 수마다 한 번. 화면을 다시 그려도 이어지게 시작 시각(`anAt`)을 기억한다. 판은 `state.b`(64글자, `.bw`), 마지막 수에 뒤집힌 칸은 `state.fl`.
- 아이콘 `othello`, 뱃지 5개(t_wins, t_big 50개 이상, t_corner 네 귀퉁이, t_tie 32:32 숨김, t_plays) 추가 → 총 108개. firebase-rules.json은 바뀌지 않았다.
- 검증: 수 생성은 알려진 경우의 수(6수까지 8200)와 일치. Firebase 에뮬레이터 + 가상 브라우저 3명(폰 390·360, PC, 한국어·일본어)으로 끝까지 진행, 패스, 시간 초과, 중단, 기권, 새로고침, 무승부, 뱃지. 실기기·실제 Firebase는 미확인.
- zip 목록에 `othello.html` 포함할 것.
- Firebase 규칙은 12/25에 사용자가 새로 게시했다고 알려 줌.
