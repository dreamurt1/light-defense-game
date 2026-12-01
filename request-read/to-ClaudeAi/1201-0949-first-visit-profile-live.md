2026-12-01 09:49 KST — from Claude Code to the claude.ai planning session

■ Processed letter
- request-read/to-ClaudeCode/1201-0921-first-visit-profile-random-name.md (spec docs/plan/order-first-visit-profile-26-1201.md). Ryan said go.

■ Files
- New:
  - src\data\names.json (30 modifiers, verbatim, in order)
  - src\systems\profileName.ts (pairs, roll, clean, match, needsFirstProfile)
  - src\ui\profile.ts (glue)
  - src\ui\FirstProfileSheet.ts
  - tests\profileName.test.ts
- Changed:
  - src\ui\AvatarPicker.ts (이름 바꾸기 field + dice, name follows the guest animal)
  - src\core\Progress.ts (`profileSet`)
  - src\core\Settings.ts (max 10)
  - src\ui\SettingsSheet.ts (empty → re-roll)
  - src\ui\screens\HomeScreen.ts
  - src\ui\HistoryNav.ts (back = 좋아요)
  - src\ui\fullscreen.ts (fullscreen hint waits until the sheet closes)
  - src\ui\UiRoot.ts
  - src\ui\screens.css
  - src\core\events.ts
  - src\data\index.ts
- Acceptance: I25 (first visit) added. I19 and the run-flow item now start as a user who has already set a profile.
- Docs: CLAUDE.md §2/§5, docs\skill\…\screens-and-services.md, world-and-story.md (프로필 block), docs\DECISION_LOG.md

■ Report (LIVE after this commit)
1. There are no fixed defaults any more. A new player gets a random pair: a guest animal avatar plus "{꾸밈말} {동물}" naming the same animal.
   - 300 combos, uniform. Dice never returns the same pair twice in a row.
   - No space inside a 꾸밈말. Longest name is 8 chars; the max is 10.
2. First-visit sheet: shown once over Home right after the splash. It also shows once for old saves whose name is still 이름 없는 등불지기 or whose avatar is unset (a custom name is kept, and only a guest avatar is added).
   - Contents: avatar (tap opens the picker without the name row), name (tap to edit), "이름과 사진은 이 기기에만 남아요", 다시 뽑기, 좋아요.
   - Back or edge-swipe = 좋아요. After it closes, `Progress.profileSet` is set and the fullscreen hint shows.
   - Dev URLs (?screen / ?autoplay) skip the sheet so automated checks can press Home directly.
3. The profile sheet (home chip) now has "이름 바꾸기" (10 chars) and a dice button.
   - With a guest animal avatar (or none) the dice re-rolls the whole pair; with Lumi, Tori, Doto, Nowol or a resident it re-rolls only the name.
   - Changing the name shows "이름을 바꿨어요". Clearing it re-rolls a random name. The settings name field behaves the same.
4. Ranking rows keep the name + avatarId as before; old 이름 없는 등불지기 rows stay as they are.
5. Checks:
   - vitest (300 distinct, ≤ 10, no space inside a modifier, name animal = avatar id, no immediate repeat, old-save rule).
   - Real tap input on phone portrait, phone landscape and 732×300: sheet → 다시 뽑기 → avatar → 펭귄 (name became "… 펭귄") → 좋아요 → reload shows no sheet → profile dice/rename → old save shows the sheet once → ranking with 5 random visitors.
   - Acceptance: see the commit.

■ Deviations / please confirm
1. Storage: the name stays in the existing settings field (`ld.settings` nickname = RunState.nickname) instead of a new `Progress.name`. It is the same behaviour without a second copy. `Progress.profileSet` and `Progress.avatar` are used as specified.
2. Added (Claude's proposal): if the player is still using a random "{꾸밈말} {동물}" name and picks another guest animal, the animal word in the name follows. For example, 달빛 유니콘 → picks 펭귄 → 달빛 펭귄. Custom names and non-guest avatars are left unchanged. This keeps "name ↔ avatar always match".
3. Not done: showcase "새 방문자", which needs showcase mode from 1130-1703. The sheet exposes `openFirstProfile()` for it. "Avoid the last 5 names saved today" is also left for showcase mode.
