# Order — Showcase ranking (local) + Profile sheet (name · photo · my records)
date: 2026-11-30 17:02 KST · from: claude.ai-planning → Claude-Code · decided by: Ryan (16:58)
priority: after the font task (1130-1650). Local only — no server, no login. Error-free first.

## A. Profile sheet (tap the name chip "이름 없는 등불지기" on Home)
- New sheet `ui/ProfileSheet.ts` (DOM overlay, same glass style as pause sheet). Opens from the home name chip (portrait + landscape). Back/edge-swipe closes.
- Contents (top → bottom):
  1. **Avatar** (circle 96 px): default = Lumi portrait (`portrait-lumi`). Buttons: "사진 올리기" (file input `accept="image/*"`), "지우기". Processing fully client-side: draw to canvas, center-crop square, resize to **128×128**, export JPEG q0.8 (strips EXIF), store as data URL in `Progress.avatar` (localStorage; ≤ 20 KB). Never uploaded anywhere. Caption under it: "사진은 이 기기에만 저장돼요".
  2. **Name**: text field, max 8 chars, default "이름 없는 등불지기"; stored `Progress.name`. Save on blur/enter; toast "이름을 바꿨어요".
  3. **My records** (from Progress + LocalRanking rows with this name): 최고 기록 밤 {n} · {점수}점 / 나들이 {n}번 / 지킨 밤 {n} / 되찾은 친구 🐰🐿 / 노월 🌙 {n}번 / 완전 승리 ☀ {n}번 / 발견한 지역 {n}/7 / 별가루 ✦{n}. Numbers in --font-ui, labels --font-text.
  4. **Recent 5 records** rows (date · 밤 · 점수 · 길 dot · badges) + button "지난 밤들 보기".
  5. In showcase mode (B) an extra button: "새 방문자" → clears name/avatar (not records), returns to Home.
- Home chip shows avatar (24 px) + name; landscape profile button top-left already exists → same sheet.

## B. Showcase mode (Settings switch "쇼케이스 모드", default off; stored `Settings.showcase`)
- **End of every real run** (result sheet, both "오늘은 여기까지" and "집으로"): before the summary, a **name prompt** — field (max 8, prefilled with `Progress.name` if set, placeholder "이름 없는 등불지기"), recent-name chips (last 5 distinct names), caption "이름은 이 기기에만 남아요". Confirm → save the record immediately (skip the "지난 밤들에 남기기" button), then show the summary with one extra line: **"오늘 {rank}위 / {count}명"** + button "순위판 보기".
- Record row gains fields: `name`, `avatar` (64 px data URL or null), `badges` (array of `tori|doto|nowol|complete`), `ts`. Migrate `ld.ranking.v3` → v4 (old rows: name = "이름 없는 등불지기", badges []).
- Ranking screen ("지난 밤들 → 기록"): in showcase mode default tab = **오늘**; rows show avatar (or Lumi portrait) · name · 점수 · 밤 · path dot · badge icons; top 3 with gold/silver/bronze ring; current profile's rows outlined amber. Sort: score → nights → badge count → survived time.
- Home: showcase mode adds a chip "오늘 1위: {name} · {score}" (hidden when no records today).
- Operator: Settings → "오늘 기록 지우기" (double confirm) and "모든 기록 지우기" (double confirm). Showcase mode also clears `ld.run.v1` (continue-run save) after each run so the next visitor starts fresh.
- Test runs / tutorial: unchanged (never recorded).

## C. Strings (verbatim; add to world-and-story.md 문장표)
프로필 / 사진 올리기 / 지우기 / 사진은 이 기기에만 저장돼요 / 이름을 바꿨어요 / 새 방문자 / 쇼케이스 모드 / 이름은 이 기기에만 남아요 / 오늘 {n}위 / {m}명 / 순위판 보기 / 오늘 1위: {name} · {score} / 오늘 기록 지우기 / 모든 기록 지우기 / 정말 지울까요? 되돌릴 수 없어요 / 지웠어요

## D. Do not
Online sync, login, QR/share, photo filters, face detection, any upload. No forbidden words. No layout change to HUD/play.

## E. Tests / report
Vitest: ranking v3→v4 migration, sort with badges, "today" filter (local midnight), name validation (trim, 8 chars, fallback), avatar size ≤ 20 KB. Acceptance items: profile sheet opens/edits/saves; showcase prompt → record → rank line; operator clear. Captures: profile sheet (portrait/landscape), name prompt, result with rank line, ranking today tab with top-3, home chip, 732×300 check. DECISION_LOG "2026-11-30 16:58 쇼케이스 랭킹(로컬) + 프로필(라이언)". Skill docs (`screens-and-services.md` 지난 밤들·설정·프로필) → zip → report with ETA.
