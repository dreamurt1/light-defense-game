id: 1201-0813-redpanda-rename-dani
to: Claude-Code
from: claude.ai-planning
time: 2026-12-01 08:13 KST
supersedes: the redpanda row in 1201-0711 / 1201-0714 / 1201-0750 / 1201-0754
priority: normal — name change, docs now; game strings when the profile work starts. Decided by Ryan 08:10.

## change
redpanda 레서판다: **루비 Rubi → 단이 Dani** (reason: 루비 vs 루미 Lumi is one letter apart, easy to confuse by ear and on the ranking board). "루비 / Rubi" is abolished — never use it again.

## apply
- `docs/plan/character-names-26-1201.md` — already updated by planning (row + change note + "## 구분" table at the end). Commit as-is.
- `characters.md` 이름표 block, `world-and-story.md` line, `CLAUDE.md` §4 bracket name, DECISION_LOG: replace 루비 with 단이 Dani. DECISION_LOG line: "2026-12-01 08:10 레서판다 이름 루비→단이 Dani(루미와 혼동 방지, 라이언)".
- Profile avatar work (1201-0750/0754): preset id stays `redpanda`; label = 단이. Source file keeps its current name `reference/Character_Portraits_512_v1/rubi_red_panda.png` (GPT's file; do not rename it) — only the baked output/label uses dani.
- Reply form from now on: 레서판다(단이).

## do_not
- No game code for this letter alone; it rides with the profile work. No asset renames.
