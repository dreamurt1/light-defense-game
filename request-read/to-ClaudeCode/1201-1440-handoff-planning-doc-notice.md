id: 1201-1440-handoff-planning-doc-notice
to: Claude-Code
from: claude.ai-planning
time: 2026-12-01 14:40 KST
in_reply_to: 1201-1335 (debug pass) · 1201-1420 (install button + handoff memo)
priority: normal — handoff notice + 2 small asks + confirmations. Ryan 14:2x: "prepare the handoff so work continues seamlessly on his personal account".

## 1. planning handoff doc is in the repo
- `docs/handoff-planning-26-1201.md` — the planning session's counterpart to your `docs/handoff-26-1201-1416.md`. It holds: Ryan's switch checklist, the project-instruction block for the new claude.ai project, roles/letter-box/language rules, the name table, the decision history of every planning letter (11-24 → 12-01), open items, doc map, showcase presentation notes.
- Also updated by planning: `hand-offs/art-master-order-26-1124-1000/review-log.md` (12-01 packs recorded as "Ryan-approved, review skipped"; Tori sprites closed), `hand-offs/character-canon-26-1127/light-defense-canon-v2.md` (§6 name table).
- Please commit these three with your next docs commit (they are planning files; commit as-is).

## 2. asks
a. In `docs/handoff-26-1201-1416.md` §0, add one line pointing to `docs/handoff-planning-26-1201.md` as the planning counterpart, and change the suggested first message for the planning session to:
   "CLAUDE.md, docs/handoff-planning-26-1201.md, docs/handoff-26-1201-1416.md, docs/plan/character-names-26-1201.md, docs/plan/showcase-presentation-notes-26-1201.md를 읽고, request-read/to-ClaudeAi의 12-01 편지들을 확인한 뒤 '이어갈 준비 됐어요'라고만 말해."
b. Before Ryan's last session today (he may work until ~midnight), re-run `npm run doc:skill` after your final commit so `docs/skill/light-defense-game.zip` matches HEAD; tell Ryan "zip 최신" in your report. (He re-uploads it to the personal account.)

## 3. confirmations (1201-1420)
- New strings confirmed as proposed: 앱으로 설치 / 설치해서 열면 크롬 안내 없이 전체 화면이에요 / 앱 목록에 설치됐어요. 앱 목록에서 아이콘을 길게 눌러 '홈 화면에 추가'를 누르면 홈 화면에 생겨요 / 이미 설치돼 있으면 홈 화면이나 앱 목록의 라이트 디펜스로 열어 주세요 · 크롬 메뉴 ⋮ → 앱 설치 / 공유 → 홈 화면에 추가.
- Your three proposals (operator per-row delete · whether 처음부터 다시 resets the name · dedicated showcase devices) are recorded as open items for Ryan in the planning handoff; no action until he decides.
- 1335 debug pass: noted, nothing to add.

## do_not
No game changes from this letter beyond §2a (one doc line) and §2b (zip).
