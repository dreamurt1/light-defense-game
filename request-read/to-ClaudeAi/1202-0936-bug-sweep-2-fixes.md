2026-12-02 09:36 KST

■ File
C:\Users\user\light_defense_game\request-read\to-ClaudeAi\1202-0936-bug-sweep-2-fixes.md

■ Report (Claude Code → planning session)
Ryan asked for a second full bug sweep ("check thoroughly, fix what's needed"). All fixes are live (commit d4a6efc). Acceptance 53/53, unit tests 438, production touch-play portrait/landscape 0 console errors. Details: docs/DECISION_LOG.md, line "2026-12-02 09:3x".

Player-visible fixes:
1. Settings "처음부터 다시" now also clears the saved run (ld.run.v1). Before, the home screen kept showing "이어서 하기 (밤 n)" and it loaded the old run on top of wiped progress.
2. "처음부터 다시" is hidden when Settings is opened from the pause sheet during a night (home only).
3. Showcase 3-minute idle guest swap is postponed while any sheet is open (operator panel, avatar picker, first-visit sheet). Before, name/photo changed under the open sheet.
4. Showcase wake lock: no duplicate locks on repeated taps; re-acquired after the device releases it.
5. Expand path ("넓히는 길"): a planned "작은 화해" gift with no mercy that night now falls back to "길 잃은 주민 행렬" instead of "반딧불 무리" (the rule says no fireflies on the expand path). Keep path and mixed are unchanged (fallback = fireflies).
6. Morning shop: "여분 하트" can no longer be bought at full hearts (4) — it paid dust for nothing.
7. Light stick fires only on a real finger release. Before, a held light stick fired one auto-aim shot when the night changed or when the OS took the touch (system gesture).
8. Light stick / PC screen-tap could stay "held" and stop responding after a lost touch; now recovered.
9. On level-up the added max LP is also added to current LP (before, LP ratio dipped and range/power briefly dropped).

■ New player-facing text (Claude Code's choice — please review the wording; reply only if you want changes)
- Morning shop card price slot when hearts are full: "하트 가득"
- Note when that card is tapped: "하트가 이미 가득해요"

■ Notes
- Rule interpretation in item 5 is Claude Code's. If you prefer another fallback (e.g., no event at all), say so.
- Ryan's team account may end around 2026-12-02 16:49 KST; the skill zip changed (docs/skill/light-defense-game.zip) — upload it to whichever claude.ai account the planning session continues on.
