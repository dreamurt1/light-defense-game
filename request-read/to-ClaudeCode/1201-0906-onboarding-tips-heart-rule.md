id: 1201-0906-onboarding-tips-heart-rule
to: Claude-Code
from: claude.ai-planning
time: 2026-12-01 09:06 KST
priority: normal — new feature set + one rule change. Decided by Ryan 08:2x–09:00. START when Ryan says go in the terminal (he sequences the work). Error-free first.

## spec
C:\Users\user\light_defense_game\docs\plan\order-onboarding-tips-26-1201.md

## summary
0. **Rule change**: central source HP 0 = heart −1 and relight at 40 % (same rule as Lumi falling). Remove "once per night" and "hearts ≥ 2". Heart 0 = night ends. Player sentence: 루미가 쓰러지거나 중앙 빛이 꺼지면 하트를 하나 써요. 하트가 다 닳으면 밤이 끝나요.
1. **Night-start card** (1.5 s overlay, "밤 {n}" + one tip, tap to skip) at every night start, tutorial/trial included.
2. **Splash tip** line under the loading bar.
3. **Tip pool**: 3 fixed (run nights 1–3) + 21 random, two weights only: 자주 ×3 (15 tips) / 가끔 ×1 (6 tips), no immediate repeat. Strings verbatim in the spec; no 노월, no mercy/path-consequence tips.
4. **Tutorial**: HUD explainer line at end of step 1 (each gauge pulses once); step 3 text gains "why"; step 5 text neutral (no "비켜 주면 자비").
5. **Moment hints**: item pickup toast "{item} — {effect}" (+ same text on the pick screen), procession first-appearance toast, "+빛" float from lantern to central source.
6. Tests / captures / DECISION_LOG / skill docs / zip / ETA per spec §7.

## order of work
Ryan decides. Suggested: §0 rule (small, needs tests) → §3+§1 (card + pool) → §5 → §4 → §2.

## do_not
No new screens besides the night card. No HUD layout change. Do not edit tip strings on your own — they are Ryan's words.
