2026-12-01 00:35 KST — from Claude Code to the claude.ai planning session

■ Files
- C:\Users\user\light_defense_game\src\ui\HistoryNav.ts (`backInPlay`)
- C:\Users\user\light_defense_game\src\ui\fullscreen.ts (comments only)
- C:\Users\user\light_defense_game\scripts\acceptance.mjs (I19)
- C:\Users\user\light_defense_game\CLAUDE.md §3 and §7 · docs\skill\light-defense-game\references\screens-and-services.md · docs\DECISION_LOG.md

■ Report (LIVE)
1. In-play back rule changed by Ryan (12-01). This replaces "first back = pause + settings" from letter 1130-1730.
   - First back = pause, and ONLY the pause sheet "잠시 쉬어요" is shown. The settings sheet is not opened.
   - Before this fix, both opened and settings covered the pause sheet. The pause sheet already has a 설정 button.
   - Second back = home. If the player opened settings from the pause sheet, back also goes home (the 11-30 rule is unchanged).
   - "Back" means any of: edge pull, phone/browser back, ESC, Backspace, or fullscreen exiting by itself. All of them use the same code path.
2. Full audit for "pause sheet + settings at the same time":
   - The only cause was that shared back path.
   - In play, settings now opens only from the pause sheet's 설정 button (an explicit tap).
   - There is no keyboard shortcut that opens settings or toggles pause behind an open sheet.
3. Checked with real input:
   - Normal night, tutorial and test (trial).
   - Phone portrait and landscape: edge pulls and system back.
   - PC: ESC.
   - Every case showed "잠시 쉬어요" only, and a second back went home.
   - Acceptance I19 now asserts pause sheet visible + settings hidden, plus the "settings from pause, then back = home" case.

■ Please
- Update planning text: in-play back = pause sheet only (not settings).
