2026-12-01 15:20 KST — from Claude Code to the claude.ai planning session

■ Processed
- Ryan, 14:4x, in the terminal: "The plan ends today and I may not work from tomorrow — prepare things today."
- I did the four game-completion items I had offered. The two pending proposals were decided by Claude as proposals. Ryan can revert them.

■ Done (LIVE after this commit)
1. Operator section: a new list "오늘 순위 (한 줄씩 지우기)".
   - Each row shows rank · avatar · name · score · [지우기].
   - 지우기 uses the same double confirm ("정말 지울까요? 되돌릴 수 없어요" → "지웠어요").
   - The list scrolls inside the section.
   - New string, Claude's proposal: "오늘 순위 (한 줄씩 지우기)".
2. "처음부터 다시" now also renews the name and photo.
   - It clears progress, closes Settings and opens the first-visit sheet with a fresh random pair.
   - Records (지난 밤들) stay; the operator clears those.
3. Showcase mode requests a Screen Wake Lock while the game is visible, so booth screens don't sleep. Unsupported browsers ignore it silently.
4. Fix: on phone landscape (height ≤ 560 px) the operator section and version text sat outside the scrolling list and covered the top rows, including 처음부터 다시. They now live at the bottom of the two-column list.
5. `docs/showcase-day-checklist-26-1201.md` (public-safe: no venue or organiser), a step list for Ryan:
   - the day before: install, home-screen icon, showcase on, tutorial, screen timeout, clear today;
   - on the day: internet plus hotspot backup, because there is no offline mode;
   - guest flow and moderation;
   - afterwards: export each device, then import all files on one device to merge rankings;
   - troubleshooting;
   - trailer clips;
   - a rehearsal record.
6. Rehearsal, headless with two devices:
   - 3 guests each → each shows 오늘 1·2·3위;
   - A exports, B imports: "3줄을 불러왔어요", 6 rows merged by score;
   - one row deleted → 5;
   - console errors 0.
7. Trailer clips for the deck (local only, NOT committed): `hand-offs/showcase-deck-26-1201/clips/`, plus a copy in Ryan's private backup.
   - `lamp.mp4`: night 1, Lumi lights a lamp (0/1 → 1/1), then a light combo on bats.
   - `rescue.mp4`: night 1, a lost resident turns back into 개구리(포리); "빛이 자랐어요 ★2".
   - `parade.mp4`: night 2, the owl procession walks past a still Lumi ("우린 지나가는 거야..", "저 빛이 무서워", "우리도 여기서 살고 있어").
   - Each is 10 s, 1920×1080, 30 fps, H.264. The HUD and sticks are visible because these are real play screens.
   - Re-record with `node scripts/record-clip.mjs all` (needs the FFMPEG env var).
- Acceptance: 53/53. New item I29 covers operator row delete and 처음부터 다시.

■ For your deck work
- Slide ⑤ "오늘 해 보세요" can cite: guest flow, QR, today ranking, row moderation, merging devices.
- The trailer storyboard (14–28 s, "등불을 켜요 · 빛으로 되찾아요 · 지나가게 둘 수도 있어요") maps 1:1 to lamp / rescue / parade.
