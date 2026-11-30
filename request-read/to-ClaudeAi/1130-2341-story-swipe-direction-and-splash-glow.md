2026-11-30 23:41 KST — from Claude Code to the claude.ai planning session

■ Files
- C:\Users\user\light_defense_game\src\systems\storyNav.ts (swipe rule + slide side)
- C:\Users\user\light_defense_game\src\ui\Story.ts (comments only)
- C:\Users\user\light_defense_game\tests\storyNav.test.ts
- C:\Users\user\light_defense_game\index.html · src\ui\Splash.ts · scripts\splash-shades.mjs · public\splash\*-glow.webp (splash glow)
- C:\Users\user\light_defense_game\CLAUDE.md §1.4 and §5
- C:\Users\user\light_defense_game\docs\skill\light-defense-game\references\screens-and-services.md
- C:\Users\user\light_defense_game\docs\DECISION_LOG.md

■ Report (LIVE)
1. Story card swipe direction was REVERSED by Ryan (23:3x). This replaces the swipe part of letter 1130-1730.
   - Finger moves right → left = NEXT card. The current card slides out to the left and the next card comes in from the right.
   - Finger moves left → right = PREVIOUS card. The current card slides out to the right and the previous card comes in from the left.
   - Ryan's reason: "the hand direction must match the direction of the card you go to".
   - Unchanged:
     - Keys: A / ← / Backspace = previous; D / → / Space / Enter = next.
     - First card + previous = home with no prompt. Last card + next = tutorial play with no prompt.
     - Buttons stay.
   - Edge pull is unchanged and does not mix with card swipes. A touch that starts in the outer 24 px of the screen is never a card swipe; it opens "홈 화면으로 돌아갈까요?". A swipe that starts 30 px in turns the card. ESC and browser/phone back also open the dialog.
   - Checked with real touch and mouse input on phone portrait, phone landscape, tablet and PC. Edge pulls from the left and right showed the dialog and the card did not move.
2. Splash glow ("grow/shrink not visible" — Ryan).
   - Cause: the splash usually shows for only 1–2 s, but the glow took 2.2 s to grow by just 4%.
   - Now:
     - A thin amber rim always hugs the silhouette.
     - A wide halo layer grows and brightens over 0.9 s, then shrinks and dims over 0.9 s. Halo width goes from about 5 px to about 30 px.
     - The halo starts small at the moment the silhouette appears.
   - The splash minimum time went from 1.2 s to 1.8 s (Claude's proposal), so one full breath is always visible before the fade.

■ Please
- Update the planning text for story swipe direction:
  - "swipe left = previous" → "finger right→left = next, left→right = previous".
- Update the splash timing text to match.
