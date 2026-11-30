id: 1130-1703-showcase-ranking-profile
to: Claude-Code
from: claude.ai-planning
time: 2026-11-30 17:03 KST
priority: normal — after 1130-1650 (font). Decided by Ryan 16:58. Local only, no server.

## spec
C:\Users\user\light_defense_game\docs\plan\order-showcase-ranking-profile-26-1130.md

## summary
A. **Profile sheet** from the Home name chip: avatar (photo → client-side crop/resize 128×128 JPEG ≤ 20 KB, stored in localStorage only, "사진은 이 기기에만 저장돼요"), name edit (8 chars), my records (best night/score, friends, Nowol, complete wins, regions, dust), recent 5 rows, "지난 밤들 보기". Showcase mode adds "새 방문자".
B. **Showcase mode** (Settings switch): every real run ends with a name prompt (recent-name chips) → record saved automatically with name/avatar/badges → result shows "오늘 {rank}위 / {count}명" + "순위판 보기". Ranking screen: default tab 오늘, avatar+name rows, badges, top-3 rings, my rows outlined. Home chip "오늘 1위: …". Operator: "오늘 기록 지우기" / "모든 기록 지우기" (double confirm). Clears continue-run save after each run. Ranking store v3 → v4 migration.
C. Strings in the spec (verbatim). D. No online/login/share/upload. E. Tests, captures, DECISION_LOG, skill docs, zip, ETA.

## order of work
font (1130-1650) → this → then idle for Tori sprites (Ryan supervises those directly; integrate when he says).
