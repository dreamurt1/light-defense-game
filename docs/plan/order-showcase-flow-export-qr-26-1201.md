# Order — Showcase flow (operator switch, guest loop), record export/import, QR, news, future-online hooks
date: 2026-12-01 10:53 KST · from: claude.ai-planning → Claude-Code · decided by: Ryan (09:3x–10:50)
addendum to: 1130-1703 (profile/showcase ranking), 1201-0921 (first-visit profile). Local only — still no server/login.
priority: normal, after 1201-0906 (tips) and 1201-0921. Error-free first.

## A. Showcase switch — hidden from normal players
- Remove the visible "쇼케이스 모드" switch from Settings.
- Turn ON: open `?showcase=1` once → save `Settings.showcase = true` → strip the query (history.replaceState) → Home. Backup: in Settings, **press-and-hold the version text 2 s** (pointerdown→pointerup, touch or mouse) → "운영자" section appears with the switch.
- Turn OFF: `?showcase=0`, or the switch inside "운영자".
- "운영자" section exists only while showcase is on: switch · 오늘 기록 지우기 · 모든 기록 지우기 (double confirm each) · **기록 내보내기** · **기록 불러오기** (§C).
- Normal players never see the word 쇼케이스 anywhere.

## B. Guest loop (showcase on)
1. Operator opens the device once → first-visit sheet (1201-0921) → 좋아요 → Home.
2. **Home**: primary button "{name}로 계속해요" (same guest keeps playing) + small button "새 손님이에요" (re-roll pair, then start). Replaces the plain 게임하기 in showcase mode only.
3. **End of run** (before the result): sheet "순위판에 올릴까요?" — avatar + name · buttons **올리기** (primary) · **다시 뽑기** (dice) · **안 올려요**. 올리기 = save row + result line "오늘 {n}위 / {m}명" + 순위판 보기 (1703). 안 올려요 = no row, result as usual. **The name is kept after the run** (guest may play again).
4. **Idle swap**: on Home with no input for **3 min**, re-roll a new pair automatically (next guest). Also clear the continue-run save (1703 §B) at that moment.
5. Tutorial / trial: never recorded (unchanged).
Normal mode (showcase off): none of §B — Home = 게임하기, end of run records silently under the player's own profile (1703 normal rule), first-visit sheet once.

## C. Records — export / import / future-online shape
- Row shape (ranking v4 → **v5**): `{ recordId (uuid), deviceId (per-device uuid, created once, `ld.device.v1`), name, avatar: { kind:"preset", id } | { kind:"photo" } (photo thumb kept ONLY in local storage, never exported), badges[], score, night, path, survivedSec, ts, clientVersion }`. Same field names will be the Firestore document later — do not rename.
- Showcase mode row cap 500 (normal 100).
- **기록 내보내기**: downloads `light-defense-records-YYYYMMDD.json` (+ a PNG capture of the 오늘 tab if simple). Photo avatars exported as `{kind:"preset", id:"lumi"}` placeholder.
- **기록 불러오기**: file input → merge by recordId (skip duplicates) → toast "{n}줄을 불러왔어요".
- Progress/profile also carries `deviceId`; later "구글로 로그인" can offer "이 기기의 기록을 계정에 옮길까요?" (not now — record one line in OPEN_QUESTIONS).

## D. QR (showcase only)
- Result screen (next to the rank line) and ranking screen corner: QR + caption "집에서도 해 보세요". Hidden in normal mode.
- Payload: `https://light-defense-game.web.app/?name={encoded name}&avatar={guest id}` — NO showcase flag. At home, first-visit sheet opens pre-filled with that pair; 좋아요 confirms. Only guest-animal avatars are encoded (photo/preset → omit avatar param).
- Generate client-side with a small MIT QR library bundled in the app (no network). Also save a static `public/qr-home.png` (plain site URL, 1024 px) for a printed poster.

## E. News line (no server)
- `public/news.json`: `[{ id, date, text, url? }]` (Korean one-liners). Home reads it on open (same-origin fetch, fail silently); unseen id → small band under the title "{date} {text}" with ✕; seen ids in `ld.newsSeen.v1`. Showcase mode hides the band.

## F. Strings
{name}로 계속해요 / 새 손님이에요 / 순위판에 올릴까요? / 올리기 / 다시 뽑기 / 안 올려요 / 집에서도 해 보세요 / 운영자 / 기록 내보내기 / 기록 불러오기 / {n}줄을 불러왔어요 / 오늘 기록 지우기 / 모든 기록 지우기 / 정말 지울까요? 되돌릴 수 없어요 / 지웠어요

## G. Do not
No login, no upload, no push, no analytics. No personal data in QR or export beyond the random nickname. No visible showcase UI in normal mode.

## H. Tests / report
Vitest: switch via query/hold, operator section visibility, 3-min idle swap, end-run sheet paths (올리기/안 올려요/다시 뽑기), v4→v5 migration, export/import merge (dup skip, photo placeholder), QR payload encode/decode round-trip, news seen-state. Captures: Home showcase (two buttons), end-run sheet, result with QR, ranking with QR, operator section, news band (normal mode). DECISION_LOG "2026-12-01 10:50 쇼케이스 운영 흐름(숨은 스위치·손님 루프·3분 교체)·기록 내보내기/불러오기·QR·새 소식(라이언)". Skill docs (screens-and-services 홈·설정·지난 밤들·결과) → zip → report with ETA.
