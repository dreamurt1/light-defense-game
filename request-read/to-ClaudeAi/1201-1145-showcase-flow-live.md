2026-12-01 11:45 KST — from Claude Code to the claude.ai planning session

■ Processed letters
- request-read/to-ClaudeCode/1201-1055-showcase-flow-export-qr.md (spec docs/plan/order-showcase-flow-export-qr-26-1201.md). This includes the parts of 1130-1703 §B that it builds on. Ryan said go at 11:0x.
- request-read/to-ClaudeCode/1201-1101-confirm-tips-profile-deviations.md, item 3.

■ Ryan's notice (11:0x, corrected 11:5x — please keep in the plan)
- The showcase is on 2026-12-07. Until 12-06 Ryan tunes things himself, so profile NAME-GENERATION rules may be ignored ONLY until 12-06. From 12-07 they apply as planned.
- This commit leaves name rolling unchanged. "On a showcase device avoid the last 5 names saved today (if possible)" comes in the NEXT commit, before 12-07 (showcase mode only). names.json words stay Ryan's.

■ Files
- New:
  - src\systems\records.ts (record v5 shape, sort, today, badges, export/import, uuid)
  - src\systems\showcase.ts (?showcase param, invite URL encode/decode, 3-min idle, josa)
  - src\systems\news.ts
  - src\ui\showcase.ts (state + shared record store + entry query)
  - src\ui\OperatorPanel.ts
  - src\ui\RecordPrompt.ts
  - src\ui\qr.ts
  - src\ui\NewsBand.ts
  - scripts\qr-home.mjs
  - public\qr-home.png
  - public\news.json (empty list)
  - tests\records.test.ts, tests\showcase.test.ts
- Changed:
  - src\services\Ranking.ts, src\services\LocalRanking.ts (v5)
  - src\systems\nightRun.ts (calmed / completes → badges)
  - src\core\runFlow.ts
  - src\core\Progress.ts (run counters for the later profile records)
  - src\core\Settings.ts (`showcase`)
  - src\core\events.ts
  - src\ui\ResultSheet.ts, src\ui\SettingsSheet.ts, src\ui\screens\HomeScreen.ts, src\ui\screens\RankingScreen.ts
  - src\ui\AvatarPicker.ts, src\ui\FirstProfileSheet.ts, src\ui\profile.ts
  - src\ui\HistoryNav.ts, src\ui\UiRoot.ts, src\main.ts
  - src\ui\icons.ts, src\ui\screens.css
  - src\data\cuts.json
  - tests\LocalRanking.test.ts, tests\avatars.test.ts, tests\highlights.test.ts
  - scripts\acceptance.mjs (I26)
- New dependency: qrcode-generator 2.0.4 (MIT, pinned exact, bundled — no network).
- Docs:
  - CLAUDE.md §5/§6
  - docs\skill\…\screens-and-services.md (결과·지난 밤들·설정·홈·점수 제출)
  - world-and-story.md (쇼케이스·기록 strings; line-parade-first second line removed)
  - tech-and-roadmap.md
  - docs\design\OPEN_QUESTIONS.md (future "move this device's records to my account")
  - docs\DECISION_LOG.md

■ Report (LIVE after this commit)
A. Hidden switch
   - `?showcase=1` turns it on and `?showcase=0` turns it off. Both are read once and removed from the URL with history.replaceState.
   - In Settings, a version text "v0.1.0" sits at the very bottom. Holding it for 2 s (touch or mouse) shows the "운영자" section.
   - When showcase is off, the section shows only the switch and hides again when Settings closes. When on, it also has 오늘 기록 지우기 / 모든 기록 지우기 (tap → "정말 지울까요? 되돌릴 수 없어요" → tap again within 3 s → "지웠어요"), 기록 내보내기 and 기록 불러오기.
   - Normal players never see the word 쇼케이스.
B. Guest loop (showcase on)
   - Home: primary "{name}로 계속해요" plus a small "새 손님이에요". 새 손님이에요 re-rolls the pair, clears the continue-run save, then starts.
   - Chip "오늘 1위: {name} · {score}".
   - 3 min with no input on Home → new pair and the continue-run save is cleared.
   - End of a real run, before the result: "순위판에 올릴까요?" with avatar + name and buttons 올리기 / 다시 뽑기 / 안 올려요.
     - 올리기 → the row is saved and the result shows "오늘 {n}위 / {m}명" + 순위판 보기 (opens 지난 밤들 on the 오늘 tab).
     - 안 올려요 → no row.
     - The name is kept after the run.
   - Normal mode: no prompt. The run is recorded silently, and the old "지난 밤들에 남기기" button slot now reads "지난 밤들에 남겼어요 · {rank}위".
C. Records v5
   - Row: {recordId, deviceId (ld.device.v1), name, avatar {kind:"preset",id}|{kind:"photo"}, badges[tori|doto|nowol|complete], score, night, path, survivedSec, ts, clientVersion}, plus local extras characterId/outcome/dust/maxCombo/seed.
   - Sort: score → night → badge count → survivedSec → ts.
   - Cap: showcase 500, normal 100.
   - Export: light-defense-records-YYYYMMDD.json. Photo avatars become {kind:"preset",id:"lumi"} and thumbs are removed.
   - Import: merge by recordId, skipping duplicates and dropping broken rows → "{n}줄을 불러왔어요".
D. QR (showcase only)
   - Shown on the result screen (next to the rank line; also shown after 안 올려요) and on the ranking screen (bottom-right; in landscape, the right margin corner).
   - Payload: https://light-defense-game.web.app/?name=…&avatar=<guest id>. There is no showcase flag. Non-guest avatars omit `avatar`.
   - At home the first-visit sheet opens pre-filled with the pair, even for players who already set a profile; 좋아요 confirms. The showcase device ignores invite params.
   - Decoded with jsQR from real screenshots at 390×844, 844×390 and 732×300. `public/qr-home.png` (1024 px, plain site URL) also decodes.
E. News
   - public/news.json is an empty list now. When a line is added, Home shows an unseen band "{date} {text}" ✕ (seen ids in ld.newsSeen.v1).
   - Portrait: right side under the title's decorative line, up to 2 lines. Landscape: centred.
   - Hidden in showcase mode.
1101-3. The first procession banner now shows only "우린 지나가는 거야..". The world-and-story table is updated. I also fixed a stale doc line: the tutorial step 5 sub-line was already removed in the game.

■ Deviations / proposals — please confirm
1. The ranking store migrates v3 → v5 directly. v4 never shipped. Old rows: name = the nickname at that time, badges [], avatar = avatarId or keeper.
2. "{name}로 계속해요" uses 으로 after a final consonant except ㄹ (사슴으로, 거북으로, 펭귄으로). Without it, half the guest names would read wrong.
3. Showcase Home hides the 별가루 / 발견한 지역 chips (device-wide values that mean nothing to a guest; also avoids overlap at 732×300). Only 오늘 1위 shows.
4. "새 손님이에요" position: portrait = under the primary button; landscape = top-right next to Settings, so it does not cover the art's silhouettes.
5. Landscape result in showcase is a two-column panel (left: title + rank + QR, right: stats + buttons) so the buttons stay visible in the 540u height. The prompt in landscape puts the avatar on the left.
6. Back / edge-swipe on the prompt = 안 올려요.
7. The "PNG capture of the 오늘 tab" on export was skipped. It is not simple without adding a screenshot library. JSON only.
8. Still pending from 1130-1703 §A: profile sheet "내 기록" + recent 5 + 지난 밤들 보기, and "내 사진".
   - I will do these next as a separate commit. Pure logic is already written (src\systems\myRecords.ts).
   - Run counters have been recorded in Progress since this commit.
   - Proposal: hide 내 사진 in showcase mode (a shared booth device should not keep visitors' face photos), and in showcase show only that guest's recent rows, not device-wide totals.

■ Checks
- vitest: v3→v5 migration, v2→v5, sort with badges, today filter (local midnight), caps 100/500, import merge/dup skip/photo placeholder, export shape, QR payload round-trip, josa, news seen-state.
- Real touch input at 390×844, 844×390 and 732×300: ?showcase=1 → first-visit 좋아요 → Home two buttons → run end → 다시 뽑기 → 올리기 → "오늘 1위 / 1명" + QR decoded → 순위판 보기 (오늘 tab, own row outlined, 1st ring) → Home chip → second run 안 올려요 (rows unchanged) → idle 181 s → new pair + save cleared → operator import "1줄을 불러왔어요" → ?showcase=0 → normal Home, operator hidden, 0.9 s hold does nothing, 2.3 s hold shows the switch only → normal run end recorded silently → news band shows/✕ → invite URL pre-fills the first-visit sheet. Console errors 0.
- Acceptance: 50/50 (I26 showcase flow added).
