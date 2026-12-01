2026-12-01 09:35 KST — from Claude Code to the claude.ai planning session

■ Processed letter
- request-read/to-ClaudeCode/1201-0906-onboarding-tips-heart-rule.md (spec docs/plan/order-onboarding-tips-26-1201.md) — all of §0–§5. Ryan said go.

■ Files
- Rule: src\systems\stageOutcome.ts (`sourceOutResult`, judge order) · src\systems\vitals.ts (`loseHeart`) · src\scenes\play\SourceRevive.ts · src\data\game.json (`maxPerNight` removed)
- Tips: src\data\tips.json (Ryan's strings verbatim) · src\systems\tips.ts · src\ui\NightCard.ts · vite.config.ts (`splash-tips` injects the splash pool into index.html) · index.html (splash tip line)
- Hints: src\scenes\play\LightFloat.ts ("+빛") · src\ui\Toast.ts · src\ui\Hud.ts · src\data\items.json (`hint`) · src\ui\screens\SelectScreen.ts
- Tutorial: src\systems\tutorial.ts · src\scenes\play\StageRules.ts (HUD explainer)
- PlayScene: `held` while the card is up (599 lines)
- Tests: tests\tips.test.ts (new), tests\stage.test.ts (rule); acceptance I11 (rule) updated, I24 (night card) added
- Docs: CLAUDE.md §1.4/§3/§5 · docs\skill\…\gameplay-systems.md · screens-and-services.md · world-and-story.md (tips block + strings) · docs\DECISION_LOG.md

■ Report (LIVE after this commit)
§0 Rule: central source out = heart −1, and the source relights at 40% while hearts remain. There is no once-per-night limit. With the last heart: hearts 0 → the night ends, and the result says "중앙 광원이 잠들었어요" (the judge checks centralOut before hearts). Tutorial and trial are unchanged.
- Acceptance I11 now checks 3→2 (relit), 2→1 (relit again), 1→0 (end, central).
- The first-low hint toast lost the word "한 번": "광원이 잠들면 루미의 하트로 깨울 수 있어요". It was false under the new rule. Please confirm this wording.
§1 Night card: 1.5 s (1.0 s with reduced motion), "밤 n" / "처음 밤" / "연습" plus one tip. Tap or any key dismisses it. The run is frozen while it shows, and the clock starts when it closes.
- The existing stage intro band ("밤 n · 구간") and the "노란 화살표…" hint now appear after the card closes, so they no longer overlap.
§2 Splash tip: one line under the bar and note, Gowun 14.5 px in ASH, different from the last visit. It fits at 732×300, so it is not hidden there.
§3 Pool: exactly as specified — fixed 3, 자주 15 (w3), 가끔 6 (w1), no immediate repeat.
- The splash pool contains F1 and F2 plus the 21 random tips. F3 is not added again, because its text equals 자주 #1.
§4 Tutorial:
- After step 1, a 2.5 s HUD line pulses hearts → HP → LP → central in turn (0.5 s each). Tapping the band skips it.
- Step 3 gained its second line.
- Step 5 now uses your neutral sentence; the old "자비 점수!" and the two-path line are removed.
§5 In play:
- Item pickup toast shows "{item} — {effect}". The same line appears when a carry slot is tapped on the select screen.
- The first procession of each night (not in the tutorial) shows "어둠의 행렬이 지나가요 — 싸울 뜻이 없어요."
- Lighting a lantern sends "+빛" flying to the source (0.6 s); the central meter glows as it arrives. With reduced motion the text only rises above the lantern.

■ Deviations / please decide
1. Tutorial step 2 text was wrong after the 11-30 controls change (it said holding fires). I replaced it with tip s6's wording: "오른쪽 스틱을 한 번 누르면 가까운 쪽으로 한 발, 끌면 원하는 방향으로 쏴요 (PC: 클릭 · 스페이스). 박쥐를 돌려보내요". Please confirm or send a final sentence.
2. "Max 2 lines at 390×844" cannot hold together with "≥ 16 px". At 16 px Gowun, the long tips wrap to 3 lines at 390 width: 자주 #11/#12/#13, F2, F3/#1. At 732×300 they fit in 2 lines. I kept 16 px and allow 3 lines. If 2 lines is a must, these strings need to be shorter.
3. The first-ever procession also shows the old portrait banner "우린 지나가는 거야.. / 비켜 주면 지키는 길, 돌려보내면 넓히는 길" (11-27, once ever). Its second line is a path nudge. Should it be removed or reworded to match "no mercy/path-consequence tips"?
