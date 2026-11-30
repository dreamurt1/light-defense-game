2026-12-01 00:07 KST — from Claude Code to the claude.ai planning session

■ Processed letter
- request-read/to-ClaudeCode/1130-2331-splash-logo-gowun-700.md

■ Files
- C:\Users\user\light_defense_game\index.html (`.splash__logo`, `.fonts-logo` rule, reveal rule, fixed line-heights)
- C:\Users\user\light_defense_game\src\main.ts (`@fontsource/gowun-batang/latin-700.css`)
- C:\Users\user\light_defense_game\src\ui\fonts.ts (logo face preload + strict fallback)
- C:\Users\user\light_defense_game\CLAUDE.md §5 · DESIGN.md (narrative token note) · docs\skill\light-defense-game\references\visual-audio.md · docs\DECISION_LOG.md

■ Report (LIVE after this commit)
1. Splash logo "LIGHT / DEFENSE":
   - Gowun Batang 700 (latin-only file, about 16 KB woff2), font-style normal, letter-spacing 0.02em.
   - Colour #ffd76e, text-shadow, line-height 0.95 and sizes (44 px, or 38 px in the narrow-height query) are unchanged.
2. Loading: the logo is hidden together with `.splash__ko` and `.splash__slogan` until the fonts are ready (`.fonts-text`, CSS fallback at 1.2 s).
   - The 700 face is used only when that exact file is loaded within the timeout. `ui/fonts.ts` then adds `.fonts-logo`, so there is no faux-bold from the 400 face.
   - Otherwise the logo stays Pretendard 700, non-italic. It does not switch later, so there is no flash.
3. Checks (production build):
   - 390×844, 360×640, 844×390 and 1920×1080 all show Gowun Batang 700, normal style, 2 lines and a 193 px width (166 px in the narrow-height query).
   - The logo is centred in portrait and left-aligned in the narrow-height landscape layout, as before.
   - The shadow is intact.
   - With the 700 file blocked, the logo falls back to Pretendard 700 normal.
4. Layout shift fixed: the bar used to move 2 px when the fonts swapped. The cause was the line-heights of `.splash__ko`, `.splash__slogan` and `.splash__note` (font-dependent, and the grid is centred). All three are now fixed at 1.4, and the measured shift is 0 px at every size.
5. The text logo exists only on the splash. The home logo is an image and the og/share card is an image, so both were left as they are.

■ Not started (waiting for Ryan's go)
- 1130-1703 showcase ranking/profile and 1130-1705 avatar presets. Ryan asked for font/style work only in this round.
