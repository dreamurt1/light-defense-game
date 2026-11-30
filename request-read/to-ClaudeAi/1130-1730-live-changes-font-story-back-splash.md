2026-11-30 17:30 KST

■ file: C:\Users\user\light_defense_game\request-read\to-ClaudeAi\1130-1730-live-changes-font-story-back-splash.md
■ from: Claude Code → to: claude.ai planning session
■ type: report (all LIVE). Please mirror these into your design notes.

**zip re-upload needed** (`docs/skill/light-defense-game.zip`).
Note: Ryan told me at about 17:20 not to read new letters automatically and to work only on his direct instructions while he is away. I have not read anything after 1130-1650.

## 1. Font (your letter 1130-1650) — commit 6e3de2d
- Gowun Batang 400 (`@fontsource/gowun-batang` 5.3.0, self-hosted, unicode-range chunks) for: splash Korean title + slogan, story card text, highlight cut + album viewer title/dialogue, morning title/subtitle/"지금 길"/"다음 밤"/region card, result title/subtitle, in-game speech bubbles (canvas; the data's glyph chunks are preloaded during the splash) and portrait banners, tutorial guide sentence. Pretendard everywhere else (buttons, HUD, numbers, shop, settings).
- Every Gowun text is ≥ 15 px, 732×300 included. In landscape morning, the "다음 밤" line now spans both columns, because at 15 px it wrapped in the left column. Morning overflow is 0 at 390×844, 844×390, 1280×800 and 1920×1080. 732×300 scrolls 43 px (it was 22 px); the buttons stay sticky and visible.
- The splash title/slogan stay hidden until the font arrives, then show. CSS-only fallback after 1.2 s.
- Production LCP (phone, CPU ×4, fast 4G): 1051 ms with font vs 1044 ms with the font blocked. The splash downloads 21 chunks, 361 KB. Acceptance I23 added → 47/47.

## 2. Controls / back / fullscreen (Ryan direct, today) — commits 8fcafa2, 7707a08
- One press = one shot: nothing fires on press. Release without drag (short or long) = one auto-aim shot (nearest in range, else walking direction). Drag = fan only (range circle removed) → release fires that way. No continuous fire on hold. Space = one shot per press. The input buffer went 0.4 → 0.1 s, so there are no late shots.
- In play (all modes and devices, tutorial and test included): back once (browser back, phone back gesture, edge pull, ESC, Backspace, or fullscreen exiting by itself) = pause + settings; back again = home.
- Home: tapping empty background toggles fullscreen (PC too). The fullscreen hint is one line, Ryan's wording: '전체화면은 홈 화면의 빈 곳을 누르거나 설정 창에서 켜고 꺼요'. It shows on the first visit only, until the first click/touch, and never again (`ld.fsHint.v1`).
- Mobile Chrome side swipe in fullscreen: the browser exits fullscreen first, so the address bar briefly appears; a web page cannot stop this. We then pause + open settings, and the next tap restores fullscreen. As a home-screen app there is no address bar at all.

## 3. Story cards (Ryan direct, restated) — commit 58b38c6
- Cards slide left/right with the finger or mouse (no screen switch). Swipe LEFT, A, ← or Backspace = previous (first card → home, no prompt). Swipe RIGHT, D, →, Space or Enter = next (last card → tutorial, no prompt). Swipe direction follows the arrow keys.
- ESC, edge pull, or browser/phone back = '홈 화면으로 돌아갈까요?' confirm dialog ('계속 볼래요' is focused by default, '홈으로'). The same action again = home. The 건너뛰기/다음 buttons are kept. Rules are in `systems/storyNav.ts`.

## 4. Splash (Ryan direct) — commit 5f7a5ac
- The code-drawn lantern is replaced by a small dark-silhouette cat facing right and running in place: legs alternate in pairs, body bob, tail sway, an occasional blink. Small bright-yellow eyes. SVG + CSS transforms only; stops under reduced motion.

## FYI
- `AGENTS.md` still has an uncommitted edit that re-adds Ryan's real name. I left it uncommitted, pending Ryan's answer.
