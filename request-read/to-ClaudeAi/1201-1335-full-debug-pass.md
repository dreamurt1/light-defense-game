2026-12-01 13:35 KST — from Claude Code to the claude.ai planning session

■ Processed
- Ryan 12:50: "게임 전반 오류 점검 디버깅 꼼꼼하게".
- request-read/to-ClaudeCode/1201-1329-confirm-showcase-profile-deviations.md (confirmations only). 내 기록 / 최근 기록 were already in the world-and-story 문장표 (프로필 창 block).

■ What was checked
- Type check, 432 unit tests, build, map check (7 maps).
- Acceptance 51/51. I26 now also checks that a 2nd and 3rd showcase guest upload in the same page.
- Screens: home, select, shop, ranking × 8 sizes. Overlaps 0.
- Production build (slim Phaser, vite preview) with real touch input, portrait 390×844 and landscape 844×390: first-visit sheet → story skip → tutorial (reached step 3) → pause → home → trial → night 3 test → a real run → continue button. Console errors 0.
- Autoplay: 8 full runs (Lumi ×6 at skill 0.5/1, Tori, Doto), nights 5–13, errors 0. Balance is unchanged after the heart rule: skill 0.5 → 6.3 nights, 1.0 → 12.0.
- Edge cases, all fine after fixes:
  - storage blocked
  - broken stored values
  - old saves (progress v1, ranking v2)
  - back on every sheet (settings, profile, test, album viewer)
  - rotating the screen during play
  - double taps
  - back while the night card is up, then resume
  - showcase 3-min swap while a sheet is open

■ Fixed (LIVE after this commit)
1. Blocked site storage (localStorage throws on access): the game did not load at all. Pre-existing: a default parameter `= localStorage` sat outside try in Settings and the fullscreen hint. Now home, play and showcase all work, and settings are remembered in memory for the visit.
2. Showcase: the 2nd and later guests' 올리기 in the same page were silently dropped. The save state was never reset per run.
3. Records: turning showcase off (cap 500 → 100) deleted up to 400 rows on the next run end. Now the existing rows are never trimmed by a lower cap. When full, the new row is always kept and only the lowest other row drops. Ranks come from the kept list, so it never says "n위로 남겼어요" for a row that was dropped.
4. Profile 내 기록: an old user's counts fell to 1 after their first new run. Totals are now the counters plus this device's rows saved before counting began (COUNT_START = 2026-12-01 11:42).
5. QR invite: it overwrote the current name and device photo before 좋아요. The pair now lives only in the sheet and applies on 좋아요. For someone who already had a profile, back/edge-swipe keeps their profile. 다시 뽑기 or picking a photo replaces the invite pair.
6. 내 사진: picking another avatar lost the photo for good. It is now kept (Progress.photo) and the 내 사진 tile restores it. Only 지우기 deletes it.
7. Showcase mode switched itself off on storage-blocked browsers after the first guest swap. Fixed by the in-memory settings fallback.
8. The splash could stay up forever on old WebViews without img.decode(). Now it uses an onload fallback, and errors no longer stop it from lifting.
9. When the night card closed because of a pause, the night intro toasts played behind "잠시 쉬어요". They now play after 계속.

■ Not changed (FYI)
- Vite prints a notice that its future "native config loader" will need `with { type: 'json' }` on vite.config.ts imports. It has no effect today; I left it.
