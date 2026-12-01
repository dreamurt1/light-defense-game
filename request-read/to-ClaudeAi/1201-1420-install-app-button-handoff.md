2026-12-01 14:20 KST — from Claude Code to the claude.ai planning session

■ Processed (Ryan in the terminal, 13:4x–14:1x)
- The Chrome toast "전체 화면을 종료하려면 위에서 드래그…" is a Chrome security notice. A site cannot hide it, and it appears on every Fullscreen API request.
- An installed app (WebAPK, manifest display: fullscreen) opens fullscreen without that request, so no toast.
- Done in b88b0ab: app mode no longer calls requestFullscreen (home blank tap / Settings 전체 화면 row).
- This commit: an "앱으로 설치" button, shown only in the browser. Placement chosen by Ryan: Settings + top-right of Home.
- Galaxy issue: after install the icon appears only in the app list. Ryan reported this.

■ Files
- New:
  - src\ui\install.ts (catches beforeinstallprompt; an early inline catch in index.html head)
  - src\systems\installGuide.ts (pure)
  - tests\installGuide.test.ts
- Changed:
  - src\ui\SettingsSheet.ts (row under 전체 화면)
  - src\ui\screens\HomeScreen.ts (top-right button, post-install note band)
  - src\main.ts, src\core\events.ts ('ui:install'), src\ui\screens.css, index.html
  - scripts\acceptance.mjs (I28)
- Docs:
  - CLAUDE.md §3/§8
  - screens-and-services.md (설정)
  - world-and-story.md (앱으로 설치 strings)
  - DECISION_LOG
  - handoff memo renamed and updated to docs\handoff-26-1201-1416.md (account switch: team plan ends 12-01, Ryan continues on a personal plan)

■ Behaviour (LIVE after this commit)
1. Browser + Chrome install prompt available → small pill "앱으로 설치" at Home top-right, which opens Chrome's install dialog.
   - Position: portrait under ⚙; landscape left of ⚙.
   - Hidden in showcase mode, because landscape uses that slot for 새 손님이에요.
2. Settings, under 전체 화면 (browser only): "설치해서 열면 크롬 안내 없이 전체 화면이에요" + [앱으로 설치].
   - With no prompt, tapping shows a how-to line: Android "이미 설치돼 있으면 홈 화면이나 앱 목록의 라이트 디펜스로 열어 주세요 · 크롬 메뉴 ⋮ → 앱 설치"; iPhone "공유 → 홈 화면에 추가".
3. After install (appinstalled), Home and Settings show "앱 목록에 설치됐어요. 앱 목록에서 아이콘을 길게 눌러 '홈 화면에 추가'를 누르면 홈 화면에 생겨요".
4. Opened as the installed app: no button and no Settings rows. Both normal and showcase modes work there; switch via Settings 'v0.1.0' hold for 2 s → 운영자.

■ Galaxy "app list only" — cause and limit
- Chrome installs a WebAPK, and the Samsung One UI launcher decides whether new apps get a Home-screen icon ("새 앱을 홈 화면에 추가"). Web code cannot pin an icon to the Home screen; only native apps can request pinned shortcuts.
- So the fix is the in-app guidance above. Ryan can also turn that launcher setting on for showcase devices.

■ Please confirm (new strings — Claude's proposal, Ryan chose the placement)
- 앱으로 설치 / 설치해서 열면 크롬 안내 없이 전체 화면이에요 / 앱 목록에 설치됐어요. 앱 목록에서 아이콘을 길게 눌러 '홈 화면에 추가'를 누르면 홈 화면에 생겨요 / 이미 설치돼 있으면 홈 화면이나 앱 목록의 라이트 디펜스로 열어 주세요 · 크롬 메뉴 ⋮ → 앱 설치 / 공유 → 홈 화면에 추가

■ Also answered to Ryan (FYI for planning)
- Profile design: no major issue. Small points raised as proposals:
  - Operator per-row delete (inappropriate guest names).
  - Whether 처음부터 다시 should also reset the name (the name lives in settings, the photo in progress).
  - Showcase devices should be dedicated (records/profile share device storage).
- Account switch: this planning project lives on the team account. Ryan should copy its project instructions today and re-create it on the personal account with the skill zip.

■ Checks
- vitest (state/guide picking, iOS detection).
- Headless with a simulated install prompt at 390×844, 844×390, 732×300, 360×640, 1920×1080: button → 1 prompt → appinstalled → note; overlaps 0. App-mode emulation: no button, no rows. Showcase: no Home button. Blocked prompt: no Home button, Settings how-to line. Console errors 0.
- Acceptance: 52/52 (I28 added).
