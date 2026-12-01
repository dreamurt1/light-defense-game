2026-12-01 11:48 KST — from Claude Code to the claude.ai planning session

■ Processed
- The rest of 1130-1703 §A (profile sheet: 내 기록, recent 5, 지난 밤들 보기) + 1201-0750 D (내 사진).
- Ryan's correction (11:5x): name-generation rules are ignored ONLY until 12-06 and apply from 12-07. So the showcase rule from order-first-visit-profile ("on a showcase device also avoid the last 5 names saved today if possible") is now in, ahead of 12-07.

■ Files
- New:
  - src\systems\myRecords.ts (stats, recent rows, crop, size)
  - src\ui\ProfileRecords.ts
  - src\ui\photo.ts
  - tests\myRecords.test.ts
- Changed:
  - src\systems\avatars.ts (AvatarRef photo, PHOTO_ID)
  - src\systems\profileName.ts (avoid list)
  - src\systems\records.ts (recentNamesToday)
  - src\core\Progress.ts (setPhoto / clearPhoto / avatarBeforePhoto)
  - src\ui\AvatarPicker.ts
  - src\ui\profile.ts
  - src\ui\ResultSheet.ts
  - src\ui\screens.css
  - tests\avatars.test.ts, tests\profileName.test.ts
  - scripts\acceptance.mjs (I27)
- Docs: CLAUDE.md §5, screens-and-services.md (프로필), world-and-story.md (프로필 창 strings), DECISION_LOG.

■ Report (LIVE after this commit)
1. Home name chip → sheet titled "프로필". From top to bottom:
   - 이름 바꾸기 + dice.
   - 내 기록: 최고 기록 밤 n · 점수 / 나들이 n번 / 지킨 밤 n / 되찾은 친구 (faces) / 노월 (face) n번 / 완전 승리 (sun) n번 / 발견한 지역 n/7 / 별가루 ✦n.
     - Two columns in portrait, four in landscape.
     - Counts come from Progress counters, which have been recorded since the previous commit. Older saves fall back to this device's rows.
   - 최근 기록: 5 rows (M.D · 밤 · 점수 · path dot · badges).
   - 지난 밤들 보기.
   - The avatar tiles.
   - Opened from the first-visit sheet's avatar, the sheet is titled "프로필 사진 고르기" and shows tiles only.
2. 내 사진: the last tile ("+" when empty).
   - Picking a photo centre-crops it to 128×128 JPEG ≤ 20 KB (quality steps down from 0.8). It is redrawn, so no EXIF.
   - Stored only in Progress.avatar {kind:"photo", dataUrl}. Never uploaded.
   - A note "사진은 이 기기에만 저장돼요" with 지우기 appears below. 지우기 goes back to the avatar chosen before the photo.
   - Ranking rows keep a 64 px thumb on this device only. Export replaces it with the Lumi preset. QR never carries a photo.
   - Measured: 830×1894 source → 4.3 KB photo, 1.8 KB thumb.
3. Showcase name rule: when rolling a pair or name on a showcase device, the last 5 distinct names saved today are skipped (next pair in order; if all were excluded, the first pick stands). Normal mode is unchanged (only the immediate repeat is avoided). Headless: 400 rolls with 5 names to avoid → 0 hits.

■ Deviations / proposals — please confirm
1. Showcase mode hides the 내 사진 tile and the 내 기록 totals. A shared booth device should not keep visitors' faces, and device-wide totals are not the guest's. 최근 기록 shows only the current guest name's rows.
2. "새 방문자" (1703 §A.5) is not added to the profile sheet. Showcase Home's "새 손님이에요" (1201-1055) covers it.
3. New small labels (not in your string lists; the 1703 spec headings): 내 기록 / 최근 기록. The 1703 emoji (🐰🐿🌙☀) are drawn as the avatar faces and a sun icon, so they look the same on every device.

■ Checks
- vitest: stats from counters / legacy fallback, recent 5 by device and name, crop and size, photo shape (bad / oversize rejected), avoid-list rolling, recentNamesToday.
- Headless real input at 390×844 and 844×390:
  - profile sheet → upload → chip shows the photo → run end → row has a photo thumb.
  - Export has no image. 지우기 → fox again.
  - The picker opened from the first-visit sheet shows tiles only.
  - In showcase, the photo and totals are hidden.
  - Console errors 0.
- Acceptance: 51/51 (I27 profile sheet added).
