# Order — First-visit profile setup: random guest-animal avatar + random nickname
date: 2026-12-01 09:20 KST · from: claude.ai-planning → Claude-Code · decided by: Ryan (09:0x–09:18)
priority: normal — after the onboarding-tips order (1201-0906). Addendum to 1130-1703 (profile sheet) and 1201-0750/0754 (avatars). Local only.
reason (Ryan): with "Lumi + 이름 없는 등불지기" as defaults, every ranking row on the showcase device would look the same.

## A. Defaults change
- Remove the fixed defaults (avatar = lumi, name = 이름 없는 등불지기). A new player gets a **random pair**: one guest animal avatar + a nickname that names that same animal (name ↔ avatar always match).
- Lumi · Tori · Doto · Nowol and the 9 residents remain selectable presets (lock rules from 1130-1705 unchanged). Guest animals are always unlocked.
- Nickname max length **10** (was 8). Trim, no empty; if a player clears the field, re-roll a random name.

## B. First-visit sheet (`ui/FirstProfileSheet.ts`)
- Shown once, over Home, right after the splash on the first visit (before the player can press anything; story/tutorial order unchanged after it). Also shown once to existing saves whose name is still 이름 없는 등불지기 / avatar unset.
- Content: avatar circle 96 px (random guest animal) · nickname (random pair) · caption "이름과 사진은 이 기기에만 남아요" · buttons **다시 뽑기** (dice, re-rolls the pair) and **좋아요** (primary). Tapping the avatar opens the picker (1201-0750 §5); tapping the name edits it (keyboard). Back/edge-swipe = same as 좋아요 (accept current pair).
- Showcase mode: "새 방문자" (1130-1703 §A.5) opens this same sheet.
- Profile sheet (home top-left / name chip): gains **이름 바꾸기** field and a dice button that re-rolls the pair (replaces both unless the avatar is a non-guest preset, in which case only the name changes).

## C. Random nickname = 꾸밈말 (30) + 게스트 동물 (10) → 300 combos
Format: `{꾸밈말} {동물}` with ONE space between the two words. **Inside a 꾸밈말 there is never a space** (Ryan's grammar exception: 낮잠자는, 소풍가는, 책읽는, 별보는 are written joined). Longest = 4 + 1 + 3 = 8 chars.

꾸밈말 (verbatim, keep this order in `names.json`):
1 춤추는 · 2 졸린 · 3 씩씩한 · 4 느긋한 · 5 수줍은 · 6 신나는 · 7 포근한 · 8 용감한 · 9 호기심 · 10 다정한 ·
11 노래하는 · 12 달리는 · 13 꿈꾸는 · 14 웃는 · 15 산책하는 · 16 책읽는 · 17 콧노래 · 18 낮잠자는 · 19 소풍가는 · 20 별보는 ·
21 반짝이는 · 22 깜찍한 · 23 몽글몽글 · 24 꼬마 · 25 보송보송 · 26 달빛 · 27 별빛 · 28 새벽 · 29 노을 · 30 구름

게스트 동물 (id → word): raccoon 너구리 · fox 여우 · deer 사슴 · lion 사자 · sheep 양 · penguin 펭귄 · chick 병아리 · unicorn 유니콘 · giraffe 기린 · turtle 거북

Rolling: uniform over 30 × 10; the dice never returns the same pair twice in a row; on a showcase device also avoid the last 5 names saved today if possible.

## D. Storage / ranking
- `Progress.name` (≤ 10), `Progress.avatar` (shape from 1130-1705). First-visit done flag `Progress.profileSet = true`.
- Ranking rows keep name + avatar as before. Old rows with 이름 없는 등불지기 stay as they are.

## E. Strings (add to 문장표)
다시 뽑기 / 좋아요 / 이름과 사진은 이 기기에만 남아요 / 이름 바꾸기 / 이름을 바꿨어요 (existing)

## F. Do not
No upload, no login, no name filtering service; no Lumi default anywhere. No 노월 in names. Do not change the 꾸밈말/animal words without a planning letter.

## G. Tests / report
Vitest: 300 distinct combos, max length ≤ 10, no space inside 꾸밈말, pair consistency (name animal == avatar id), no immediate repeat, old-save migration shows the sheet once. Captures: first-visit sheet (portrait/landscape/732×300), profile sheet with 이름 바꾸기 + dice, a ranking with 5 random visitors. DECISION_LOG "2026-12-01 09:18 첫 방문 프로필: 게스트 동물 + 랜덤 이름(꾸밈말 30 × 동물 10, 띄어쓰기 예외), 이름 10자(라이언)". Skill docs (screens-and-services 프로필·홈) → zip → report with ETA.
