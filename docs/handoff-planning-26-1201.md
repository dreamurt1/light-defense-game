# 라이트 디펜스 — 기획 세션(claude.ai) 인수인계 문서
작성: claude.ai 기획 세션 · 2026-12-01 14:3x KST · **최신 기준으로 덮어쓰는 문서**(갱신 때 맨 위 시각만 바꾸고 바뀐 절을 고친다)
짝 문서: 개발 쪽 인수 메모 `docs/handoff-26-1201-1416.md`(Claude Code) · 그림 쪽 지침 `AGENTS.md`(ChatGPT/Codex)

> 왜 이 문서인가: Claude 팀 계정이 2026-12-01에 끝난다. 이 기획 세션(대화·메모리·아티팩트)은 팀 계정 안에 남아 개인 계정으로 넘어오지 않는다. 그래서 **저장소 파일만으로** 새 기획 세션이 같은 자리에서 이어갈 수 있게 전부 적어 둔다.

---

## 0. 라이언이 개인 계정에서 할 일 (순서대로, 10분)

| # | 할 일 | 비고 |
|---|---|---|
| 1 | (오늘 중, 선택) 팀 계정 설정 → 개인정보 → **데이터 내보내기** | 대화 기록 보관용. 메일 링크 24시간·1회. 팀은 소유자 허용 필요 |
| 2 | 개인 계정 claude.ai에서 **새 프로젝트** "라이트 디펜스 기획" 만들기 | — |
| 3 | 프로젝트 지침에 **§1의 영어 지침 블록**을 그대로 붙여 넣기 | 아래 §1 |
| 4 | 스킬 업로드: `docs/skill/light-defense-game.zip`(Claude Code가 `npm run doc:skill`로 최신화한 것) | 12-01 14:13 판이 최신. 이후 커밋이 있으면 다시 zip |
| 5 | Cowork에서 프로젝트 폴더 `C:\Users\user\light_defense_game` 연결 | 편지함 읽기·쓰기에 필요. `docs/private/`는 저장소에 없으니 다른 PC에선 따로 복사 |
| 6 | 첫 메시지(그대로): **"CLAUDE.md, docs/handoff-planning-26-1201.md, docs/handoff-26-1201-1416.md, docs/plan/character-names-26-1201.md, docs/plan/showcase-presentation-notes-26-1201.md를 읽고, request-read/to-ClaudeAi의 12-01 편지들을 확인한 뒤 '이어갈 준비 됐어요'라고만 말해."** | 새 세션이 이 문서로 시작 |
| 7 | 터미널 Claude Code: `/logout` → 개인 계정 `/login` → "CLAUDE.md와 docs/handoff-26-1201-1416.md를 읽고 편지함부터 확인해" | 로컬 세션 기록·메모리는 PC에 남음 |
| 8 | Codex(GPT): 변화 없음. `AGENTS.md`가 지침 | — |

---

## 1. 새 기획 세션의 프로젝트 지침 (영어 — 그대로 붙여 넣기)

```
You are the PLANNING session for Ryan's web game "Light Defense" (라이트 디펜스).
Three AIs work on this project through a letter box in the repo (C:\Users\user\light_defense_game):
- claude.ai planning session (you): design, story, art review, specs/orders, letters. You do not write game code.
- Claude Code (terminal): implementation, tests, deploy, canonical docs (CLAUDE.md, docs/skill, DECISION_LOG).
- ChatGPT/Codex: images only (AGENTS.md is its rulebook). It must not touch code, docs, git.

Letter box: request-read/to-ClaudeCode/ and request-read/to-ChatGPT-Codex/ = letters YOU send;
request-read/to-ClaudeAi/ = your inbox. File name mmdd-hhmm-<topic>.md (KST, check with `TZ=Asia/Seoul date`).
Never append to a sent letter — always a new file. Commit letters to the PC via the connected folder.

Language rules (Ryan, 2026-11-27):
- Letters to other AIs: ENGLISH, structured prompt format (header id/to/from/time/supersedes; task → target → action →
  constraints → accept → deliver; do_not list). Keep file paths, code ids and in-game Korean strings verbatim.
- Reports to Ryan: EASY KOREAN, in TABLES (one glance), 해요체. Do not paste whole letters; summarize.
- Conversation with Ryan: Korean.

Working rules:
- Ryan's decisions are final; when a letter says Ryan decided, other AIs proceed without re-asking.
- Error-free and careful first, then fast. No deadline except the showcase 2026-12-07 (Ryan tunes until 12-06).
- Do not send letters or change things when Ryan says "discuss first" / "read only".
- When Ryan names a species, reply with "species(name)", e.g. 개구리(포리). Names: docs/plan/character-names-26-1201.md.
- Guest animals (raccoon…turtle) are called "게스트 동물 이미지".
- Public repo: no personal email, secrets, service keys. Firebase config only via .env.local VITE_FIREBASE_*.
- Forbidden words in game text: 죽·처치·킬·실패. No blood, explosions, screams, X-eyes, "zzz". Falling = sleeping.
- Art: canon images hand-offs/character-canon-26-1127/{1_lumi,2_tori,3_doto}_concept.png + light-defense-canon-v2.md.
  Tori ear rule: from Tori's view RIGHT ear up + mint ribbon/star, LEFT ear folded; near ear is drawn in front.
  On screen the ribbon ear is LEFT for 000/045/090/270/315 and RIGHT for 135/180/225. Ribbon on a folded ear = wrong.
  Specs: characters 512×512 transparent, feet y≈496, centre x=256; stills 1280×720; palette NIGHT #1B1F3B AMBER #FFC857
  MINT #9ED9B5 LAVENDER #A89CD9 EMBER #FF8C5A PAPER #F6F1E7 ASH #8A8FA8 DAWN #F2B880 DUSK #2A2F5A PREDAWN #120F24.
- Art review log: hand-offs/art-master-order-26-1124-1000/review-log.md (newest on top). Ryan may skip review
  ("I checked it myself") — then do not critique, just record and forward.
- Read the uploaded skill (light-defense-game) before any design work; it is the game bible.
Design compass (handoff-planning §1-1, read before any new feature): light restores, nobody dies,
  the game never tells the player the right answer, recovery = small lanterns everywhere.
Start by reading docs/handoff-planning-26-1201.md.
```

---

## 1-1. 설계 나침반 — 추가 작업 전에 먼저 읽을 것
라이언 2026-12-01 15:0x: "이 느낌과 의도를 기억해 두고, 추후 추가 작업이 있을 때 이 방향을 염두에 두고 참작하자." (따로 파일을 만들지 않고 여기에 둔다.)

**한 줄**: 빛은 어둠을 없애는 무기가 아니라, 누군가가 제 모습을 되찾도록 비춰 주는 것. 슬로건 "작은 빛으로, 밤을 지켜요." = 밤을 끝내는 게 아니라 지키는 것, 큰 빛이 아니라 작은 빛으로.

| 규칙 | 담긴 뜻 |
|---|---|
| 아무도 죽지 않는다 — 구출·돌려보냄·진정·잠듦만 | 적을 만들지 않는다. 금지어(죽·처치·킬·실패)는 말버릇이 아니라 설계 |
| 빛을 잃은 주민은 비추면 제 모습을 되찾고 집으로 간다 | 회복 = 되찾음. 공격의 대상이 아니라 돌봄의 대상 |
| 어둠의 주민은 터전을 잃을까 봐 다가온다. 노월은 "진정"시킨다 | 어둠도 이웃. 악당 없음 |
| 행렬은 지나가게 둘 수도, 비출 수도 있다 — 안내는 "루미의 선택이에요"뿐 | 게임이 정답을 대신 말하지 않는다. 멈칫하는 순간이 이 게임의 질문. 대가는 플레이어가 직접 겪는다(길 유도 문구 금지) |
| 하트는 아침에 저절로 차지 않는다. 등불을 다 켠 아침에만 +1 | 회복은 한 번의 큰 사건이 아니라 작은 불빛을 곳곳에 켜 두는 일 |
| 중앙만 지키면 빛은 자라지 않는다. 등불 곁이 쉼터 | 혼자 버티기보다 곳곳의 쉼터 |
| 쓰러지면 잠들었다가 중앙 빛 아래서 다시 일어난다 | 쓰러짐은 끝이 아니다 |

**무언가를 더하거나 고칠 때 묻는 다섯 가지**: ① 없애는 쪽인가, 되찾게 하는 쪽인가 ② 정답을 떠먹여 주는 문구·보상인가(선택의 여지를 남기고 대가는 겪게 둔다) ③ 작은 빛의 결인가(폭발·비명·공포·경쟁 압박은 아니다 — 조용하고 따뜻하게) ④ 쓰러짐·끝·실패를 잠듦·아침·다시 일어남의 말로 바꿀 수 있는가 ⑤ 절대 기준서와 이름표를 따르는가.
만드는 방식도 같은 결: 혼자 다 하지 않고 세 AI에게 편지로, 틀리면 다시, 끝까지 배포까지. 결정은 늘 사람이.

---

## 2. 프로젝트 한눈에 (2026-12-01 기준)

| 항목 | 내용 |
|---|---|
| 게임 | Phaser 3.90 · TS · Vite · Vitest, DOM HUD. 라이브 https://light-defense-game.web.app · 저장소 dreamurt1/light-defense-game(main) |
| 버전 | 밤 나들이 v3(끝없는 밤·하트 3·빛 레벨 ★·별가루 ✦·행렬·두 길·구출·노월 두 모습·하이라이트 컷·앨범) + 12-01 온보딩·프로필·쇼케이스 모드·앱 설치 |
| 테스트 | 432 단위 · 완료 기준 51~52/52(12-01 13:35 기준) · 자동 플레이 균형 실력 0.5 → 밤 6.3, 1.0 → 12.0 |
| 그림 | 캐릭터 스프라이트 빈자리 없음(11-24). 토리 40장 새 판(11-30, 라이언 플레이 확인으로 종결). 스틸 7장·잠듦 3장·초상 9장(12-01)·게스트 동물 10장(12-01) 전부 연결 |
| 쇼케이스 | 2026-12-07(월). 제작자 발표 5분 이내. 라이언이 12-06까지 직접 조정. 행사 상세·청중은 `docs/private/showcase-event-26-1201.md`(로컬 전용, 커밋 금지) |
| 계정 | 팀 계정 12-01까지 → 개인 계정으로 전환(§0) |

---

## 3. 역할·편지함·규칙 (상세)

| 항목 | 규칙 |
|---|---|
| 역할 | 기획(이 세션) = 설계·스토리·그림 검토·지시서·편지. 개발(Claude Code) = 코드·테스트·배포·정본 문서·스킬 zip. 그림(GPT) = 이미지만 |
| 편지함 | `request-read/to-ClaudeCode/`·`to-ChatGPT-Codex/`(내가 보냄), `to-ClaudeAi/`(받음). `mmdd-hhmm-주제.md`, 보낸 편지에 덧붙이지 않음 |
| 편지 형식 | 영어·구조화(id/to/from/time/supersedes → task/target/action/constraints/accept/deliver, do_not). 라이언 보고는 쉬운 한국어·표 |
| 지시서 | 큰 작업은 `docs/plan/order-<주제>-26-mmdd.md`에 상세, 편지는 요약 + 경로 |
| 확정 | 라이언이 결정한 것은 "Decided by Ryan hh:mm"으로 적고 다른 AI는 재확인 없이 진행. AI 제안은 "Claude's proposal"로 표시 |
| 시작 신호 | Claude Code는 라이언이 터미널에서 "go" 할 때 시작하는 관행(라이언이 순서를 정함) |
| 로컬 전용 폴더 | `docs/private/`는 공개 저장소에 올리지 않는다(.gitignore). 행사·사람·연락처 같은 내용은 여기에만. 공개용 문서에는 참여자 배경·주최·장소를 적지 않는다(Claude Code 12-01 14:45 지적) |
| 보안 | 공개 저장소: 이메일·비밀값 금지. 사용자 이메일 비공개. 프로필 사진은 기기 안에만, 업로드 없음, EXIF 제거. 구글 로그인은 보류(공용 기기 위험) |
| 금지어·표현 | 죽·처치·킬·실패 금지, 피·폭발·비명·X 눈·zzz 금지, 쓰러짐 = 잠듦. 노월은 "돌려보냄"이 아니라 "진정" |
| GPT 경계 | 코드·docs·git·`.agents`·`AGENTS.md` 수정 금지. `reference/<팩>/`·`sketches/`·편지만. 원본 덮어쓰기 금지(`_incoming/`·`_prev/`) |

---

## 4. 캐릭터 이름표·구분 (라이언 확정 2026-12-01 07:0x·08:10)

| 구분 | 캐릭터(이름 Roman) |
|---|---|
| 주인공·친구 | 루미 Lumi(고양이) · 토리 Tori(토끼) · 도토 Doto(다람쥐) |
| 보스 | 노월 Nowol(마녀) |
| 잃어버린 주민(구출) | 개구리(포리 Pori) · 고슴도치(동동 Dongdong) · 레서판다(**단이 Dani**, 루비는 폐기) — 빛을 잃은 토리·도토도 이 무리 |
| 호스틸(돌려보냄) | 박쥐(츄리 Churi) · 웨어울프(우루 Uru) · 뱀파이어(밤피 Bampi) |
| 패시브(행렬) | 올빼미(올리 Olli) · 나방(모미 Momi) · 반딧불이(반디 Bandi) |
| 게스트 동물 이미지(프로필 전용) | 너구리·여우·사슴·사자·양·펭귄·병아리·유니콘·기린·거북 |
| 폐기된 옛 이름(재사용 금지) | 바루·몽이·파닥·그르르·말랑·호오·킥킥 |

코드 id는 바꾸지 않음(`frog`, `redpanda` …). 원본: `docs/plan/character-names-26-1201.md`.

---

## 5. 결정 이력 (기획 세션이 보낸 지시·편지 — 최근 순, 모두 라이브)

| 날짜·시각 | 지시/편지 | 요지 | 상태 |
|---|---|---|---|
| 12-01 13:29 | 1329 confirm | 쇼케이스·프로필 보고의 확인 요청 10건 전부 OK | 완료 |
| 12-01 10:55 | `order-showcase-flow-export-qr-26-1201.md` / 1055 | 숨은 스위치(`?showcase=1`·버전 글자 2초)·손님 루프·3분 교체·기록 v5·내보내기/불러오기·QR·news.json | 완료(11:45) |
| 12-01 11:01 | 1101 confirm | 튜토리얼 2단계 문장·3줄 허용·행렬 배너 둘째 줄 삭제·토스트 문구·이름 저장 자리 | 완료 |
| 12-01 09:21 | `order-first-visit-profile-26-1201.md` / 0921 | 기본값 없음, 랜덤 게스트 동물 + 꾸밈말 30×동물 10(띄어쓰기 예외), 첫 방문 창, 이름 10자 | 완료(09:49) |
| 12-01 09:06 | `order-onboarding-tips-26-1201.md` / 0906 | 하트 규칙 통합(중앙 빛 꺼짐 = 하트 −1, 제한 없음), 밤 시작 카드, 팁 24(자주×3/가끔×1), 튜토리얼 보강, 줍기·행렬 토스트·"+빛" | 완료(09:35) |
| 12-01 08:13 | 0813 / 0814 | 레서판다 루비 → 단이 Dani | 완료 |
| 12-01 07:50·07:54 | 0750 / 0754 | 프로필 사진 23종(초상 4 + 주민 9 + 게스트 10) + 내 사진, 9장 출처 `reference/Character_Portraits_512_v1/` | 완료(08:16·11:48) |
| 12-01 07:11~07:15 | 0711·0714 / 0712·0715 | 이름표·구분 기록 | 완료 |
| 11-30 23:31 | 2331 | 로딩 로고 고운바탕 700 | 완료(00:07) |
| 11-30 17:03·17:05 | `order-showcase-ranking-profile-26-1130.md` / 1703·1705 | 프로필 시트·쇼케이스 랭킹(로컬)·아바타 프리셋 — 1055·0750으로 대체·완료 | 완료 |
| 11-30 16:50 | 1650 | 글꼴 고운바탕(글)+Pretendard(UI) | 완료(17:30) |
| 11-30 13:12~13:52 | 1312·1334·1335·1338·1343 / 1310·1332·1336·1352 | 잠듦 3장 연결·AGENTS.md 교체·`.agents` 삭제·토리 재생성·카드 1·2 문장·GPT 문서 경계 | 완료 |
| 11-27 | 쇼케이스 배너 v4 제출, 이야기 카드 4 + 컷 3, 절대 기준 이미지·토리 귀 규칙, 앨범, 조작 "한 번 누름 = 한 발" | 완료 |
| 11-24 | 밤 나들이 v3 튜닝, 그림 연결(바닥·호스틸·패시브·노월·아이템), 적 빛 게이지·위험 링, 상점 꾸미기 6칸 | 완료 |

Claude Code 쪽에서 라이언이 직접 지시해 바뀐 것(기획 문서에 반영됨): 로딩 화면 친구 실루엣·빛 숨쉬기·한글 제목 삭제·폰에서 빨리 걷힘, 이야기 카드 손 방향 = 가는 카드 방향, 판 중 뒤로 = 잠시 쉬어요만, 카드 4 둘째 줄 "루미의 단짝 토리와 도토도요.", 앱으로 설치 버튼(홈 오른쪽 위·설정), 12-01 13:35 전반 디버그 9건.

---

## 6. 열린 일·미결 (기획 세션 몫)

| # | 일 | 상태·다음 행동 |
|---|---|---|
| 6-1 | **쇼케이스 발표 자료**(5분, 트레일러 40초 + PDF 6장) | 논의 중, 편지 안 보냄. 메모 `docs/plan/showcase-presentation-notes-26-1201.md`. 라이언이 "이어서 얘기하자" 하면 ① 내 이야기 문장(라이언) → ②③ 다듬기 → 트레일러 녹화 방법(폰 녹화 또는 Claude Code `?autoplay` Playwright) 편지 → 디자인 시스템 → 슬라이드 |
| 6-2 | 12-06까지 쇼케이스 흐름·이름 규칙은 라이언 직접 조정 | 지시 전까지 손대지 않음 |
| 6-3 | Claude Code 제안 대기(1420 편지): 운영자 칸에서 순위 줄 하나씩 지우기 · '처음부터 다시'가 이름도 지울지 · 안드로이드 APK 포장 · 쇼케이스 기기는 전용으로 | 라이언 결정 → 편지 |
| 6-4 | 1420 편지의 새 문자열("앱으로 설치" 등 5개) 확인 요청 | 라이언이 배치를 정했으니 문구만 OK 회신 필요(이번 인수 편지에 포함) |
| 6-5 | 온라인 랭킹·구글 로그인 | 미정. 기록 v5·deviceId·recordId·news.json은 준비됨(`docs/design/OPEN_QUESTIONS.md`) |
| 6-6 | 녹음 음원 | 오면 `public/audio/manifest.json` |
| 6-7 | 아바타 벡터 팩(Freepik avif) | 보류 — 게스트 동물 10장으로 대체됨, 더 안 함 |

---

## 7. 문서 지도 (어디에 무엇이 있나)

| 종류 | 경로 |
|---|---|
| 정본 규칙·현황 | `CLAUDE.md`(Claude Code 정본), `docs/DECISION_LOG.md`, `docs/handoff-26-1201-1416.md` |
| 게임 바이블(스킬) | `docs/skill/light-defense-game/`(SKILL.md + references 6장 + assets/data) → zip `docs/skill/light-defense-game.zip` |
| 기획 지시서 | `docs/plan/order-*.md`, `character-names-26-1201.md`, `showcase-presentation-notes-26-1201.md` |
| 그림 기준 | `hand-offs/character-canon-26-1127/`(절대 기준 3장 + `light-defense-canon-v2.md`), `hand-offs/art-master-order-26-1124-1000/review-log.md`(검토 기록) |
| 그림 팩 | `reference/<Pack>/`(Lost·Hostile·Passive·Nowol·Sleep·Tori_8_Direction·Story_Cards_v3·Highlight_Cuts_v1·Character_Portraits_512_v1·Profile_Avatar_Pack/_incoming/vector-animals-26-1201-0007 …) |
| 홍보·배너 | `hand-offs/chatgpt-showcase-screen-26-1127/`, `hand-offs/promo-copy-check-26-1124/promo-copy-submitted-26-1130.md`(제출본) |
| 편지함 | `request-read/to-ClaudeAi/`(받은 것 전부), `to-ClaudeCode/`, `to-ChatGPT-Codex/` |
| GPT 지침 | `AGENTS.md` |

---

## 8. 발표(쇼케이스) 메모 요약
`docs/plan/showcase-presentation-notes-26-1201.md`(공개용: 구성·형식) 참조. 축 = 내 이야기 → 게임 규칙(되찾음·등불·선택·하트). 트레일러 40초 mp4 따로 + PDF 7장(PPTX 예비). 시안 v1 `hand-offs/showcase-deck-26-1201/`. ① "내 이야기" 문장은 라이언이 준비. 행사·청중 정보는 `docs/private/`(로컬 전용).

---

## 9. 갱신 기록
- 2026-12-01 14:3x 첫 작성(팀 계정 종료 대비).
- 2026-12-01 14:40 행사·청중 정보를 `docs/private/`로 분리(공개 저장소 보호), 발표 시안 v1 경로 추가.
- 2026-12-01 15:3x 설계 나침반을 §1-1에 넣음(별도 파일 없음), 영어 지침에도 한 줄.
