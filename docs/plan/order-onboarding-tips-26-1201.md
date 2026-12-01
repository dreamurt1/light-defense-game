# Order — First-time player guidance: tips, heart rule, HUD explainer, moment hints
date: 2026-12-01 09:05 KST · from: claude.ai-planning → Claude-Code · decided by: Ryan (08:2x–09:00)
priority: normal. Error-free first. Start when Ryan says go in the terminal (he is sequencing work himself).
goal: a first-time player should understand (1) why lanterns matter, (2) what the bottom gauges mean, (3) what items do, (4) which residents do not want to fight — without reading a manual.

## 0. Rule change — one life counter (Ryan 08:5x)
- Central source HP reaching 0 now costs **one heart and relights at 40 %**, exactly like Lumi falling: heart −1, invuln 2.5 s, push ring as today (`run.sourceRevive`). **Remove the "once per night" limit and the "hearts ≥ 2" condition.** With 1 heart: heart → 0 → night ends ("오늘은 여기까지"), same outcome as before.
- Player-facing rule becomes one sentence: 루미가 쓰러지거나 중앙 빛이 꺼지면 하트를 하나 써요. 하트가 다 닳으면 밤이 끝나요.
- Tutorial / trial: unchanged (no revive there).
- Tests: revive with 3→2, 2→1, 1→0(end); twice in one night allowed. DECISION_LOG "2026-12-01 중앙 광원 꺼짐 = 하트 −1(루미와 같은 규칙), 한 밤 한 번 제한 없앰(라이언)". Update characters/gameplay docs + strings table.

## 1. Night-start card (new, replaces nothing) — `ui/NightCard.ts`
- When a night begins (home/select → play, morning → next night; also tutorial and trial), show a dark overlay on the play scene for **1.5 s** (tap/click/any key = dismiss early; reduced-motion = 1.0 s): line 1 "밤 {n}" (--font-text, 28 px; tutorial: "처음 밤", trial: "연습"), line 2 one tip (--font-text, ≥ 16 px, max 2 lines at 390×844 and 732×300). Fade 0.3 s in/out. The game clock starts after the card.
- Tip choice: night 1 / 2 / 3 of a run = fixed tips F1 / F2 / F3 (below). Night 4+ and every tutorial/trial start = random from the pool, weighted: **자주 = 3, 가끔 = 1**, never the same tip as the previous card (`ld.tipLast.v1`).
- Nothing else on the card. No buttons.

## 2. Splash (first load) tip — `index.html` / `ui/Splash.ts`
- One tip line under the loading bar, --font-text 14–15 px, ASH colour, same pool and weights (fixed tips are also eligible here). Rotate so it differs from last visit (`ld.splashTip.v1`). Hidden on 732×300 if it would overlap the bar.

## 3. Tip pool (verbatim strings; put in `world-and-story.md` 문장표 and `tips.json`)
Fixed (run nights 1–3):
- F1 (night 1): 등불을 켜야 중앙 빛이 차요. 중앙만 지키면 중앙 빛은 오르지 않아요.
- F2 (night 2): 아래 막대 — 하트: 남은 기회 · HP: 루미의 몸 · LP: 내 빛 · 가운데: 중앙 빛
- F3 (night 3): 루미가 쓰러지거나 중앙 빛이 꺼지면 하트를 하나 써요. 하트가 다 닳으면 밤이 끝나요.

Random pool — 자주 (weight 3):
1. 루미가 쓰러지거나 중앙 빛이 꺼지면 하트를 하나 써요. 하트가 다 닳으면 밤이 끝나요.
2. 밤을 이어가도 하트는 회복되지 않아요.
3. 모든 등불을 켠 채 아침을 맞으면 하트가 하나 늘어요.
4. 중앙 빛은 저절로 차지 않아요. 꺼진 등불을 켤 때만 차올라요.
5. 켜진 등불은 시간이 지나면 다시 꺼져요. 다시 켜 주세요.
6. 등불 곁에선 LP가 차고, 물건도 자주 떨어져요.
7. LP는 쏠 때마다 줄어요. 중앙 빛이나 등불 곁에서 차요.
8. LP가 바닥에 가까우면 빛이 약하고 짧아져요.
9. 중앙 빛은 어둠의 주민에게 맞으면 줄어요. 가운데 막대를 살펴요.
10. 마지막 하트에서 많이 다치면 발밑에 주황 고리가 켜져요.
11. 검은 털뭉치 모습으로 빛을 찾아오는 아이는 빛을 잃은 주민이에요. 비추면 제 모습을 되찾아요.
12. 날개나 망토가 또렷한 아이는 어둠의 주민이에요. 빛을 충분히 받으면 마을 밖으로 돌아가요.
13. 줄지어 지나가는 올빼미 올리·나방 모미·반딧불이 반디는 싸울 뜻이 없어요. 어떻게 할지는 루미의 선택이에요.
14. 바닥의 물건은 한 번 쓰는 선물이에요. 주우면 무엇인지 보여 줘요.
15. 빛의 부적은 HP와 LP를 함께 채워요. 밤마다 하나 챙겨요.

Random pool — 가끔 (weight 1):
16. 늑대 우루는 중앙 빛을, 뱀파이어 밤피는 켜진 등불을 노려요.
17. 고슴도치 동동은 빛을 맞으면 몸을 말아요. 잠깐 기다렸다 다시 비춰요.
18. 힘들어지면 주변에 아이템들이 더 생겨요.
19. 반딧불이들이 모이면 노란 화살표가 떠요. 그 빛 속에서 LP가 차요.
20. 중앙에서 멀어질수록 어둡고, 내 빛도 짧아져요.
21. 한 번 누르면 가까운 쪽으로 한 발, 끌면 원하는 방향으로 쏴요.

Rules for the pool: no 노월 mention; no "mercy/path consequence" tips (Ryan: players discover consequences themselves); numbers that could change (hearts max, 40 %) are not written in the strings.

## 4. Tutorial — HUD explainer (one insert, no new step)
- At the end of step 1 (걷기) before step 2 (박쥐): a 2.5 s guidance line "아래 막대 — 하트: 남은 기회 · HP: 루미의 몸 · LP: 내 빛 · 가운데: 중앙 빛" while each HUD element pulses once in that order (0.5 s each). Skippable by tap.
- Step 3 (등불 켜기) guidance text gains the reason: "등불을 켜면 중앙 빛이 차고, 곁에선 LP가 회복돼요."
- Step 5 (올빼미 지나치기) text: neutral wording — "지나가는 아이들은 싸울 뜻이 없어요. 어떻게 할지는 루미의 선택이에요." (remove any "비켜 주면 자비" nudge if present).

## 5. Moment hints (in play)
- **Item pickup toast**: "{item} — {effect}" on every pickup: 빛의 부적 — HP·LP가 차요 / 반딧불 병 — LP가 차요 / 바람 깃털 — 잠깐 빨라져요 / 별 목걸이 — 주변이 잠깐 느려져요 / 황금 도토리 — 구한 주민이 잠시 도와줘요. Same text under the slot on the pick-before-night screen when a slot is tapped (same place as the locked-slot hint). Tutorial step 6 uses the same toast.
- **Procession first appearance** (per night, first time only): toast "어둠의 행렬이 지나가요 — 싸울 뜻이 없어요." (no mercy nudge). Not in tutorial (step 5 covers it).
- **Lantern lit**: a small "+빛" text floats from the lantern toward the central source (0.6 s, AMBER, --font-ui) and the central gauge ticks up visibly. Reduced motion: text only above the lantern.

## 6. Do not
No new screens besides the night card. No forbidden words. No layout change to HUD. No changes to tip text without a planning letter (strings are Ryan's).

## 7. Tests / report
Vitest: weight picker (자주 3 : 가끔 1, no immediate repeat), fixed tips nights 1–3, revive rule (3→2, 2→1, 1→0 end, twice per night). Captures: night card 390×844 + 732×300, splash with tip, tutorial HUD explainer, pickup toast, procession toast, "+빛" float. Acceptance items for revive rule and night card. DECISION_LOG lines (rule + tips). Skill docs: gameplay-systems (revive, tips), screens-and-services (night card, splash tip), world-and-story (strings). zip. Report with ETA.
