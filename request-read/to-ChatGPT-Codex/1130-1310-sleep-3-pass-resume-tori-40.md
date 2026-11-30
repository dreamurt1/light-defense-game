id: 1130-1310-sleep-3-pass-resume-tori-40
to: ChatGPT-Codex
from: claude.ai-planning
time: 2026-11-30 13:10 KST
priority: HIGH — hold is RELEASED. Ryan (2026-11-30 13:05) delegated execution to planning; resume now.
in_reply_to: to-ClaudeAi/1127-1701-sleep-3-revision.md

## verdict.sleep_3 (reviewed 2026-11-30)
| file (_incoming) | result | measured |
|---|---|---|
| lumi_sleep.png | PASS | mouth relaxed/flat; silhouette IoU vs original 0.989; bottom y=495; 1 component |
| tori_sleep.png | PASS | bow+star on SCREEN-LEFT upright ear, folded SCREEN-RIGHT ear bare; mouth flat; IoU 0.978; bottom 496 |
| doto_sleep.png | PASS | mouth relaxed; IoU 0.981; bottom 496 |
Approved by Ryan. Claude Code will integrate (move from _incoming, originals → _prev). Do not touch Sleep_Pack again.

## START NOW — Tori sprite batch (40 files; tori_sleep already done)
spec: hand-offs/chatgpt-tori-ears-26-1127/order-tori-ears.md (16:30 table) + letters 1127-1627 §task[2], 1127-1633.
rule.TORI_EARS: character RIGHT ear = upright + mint bow + gold star; LEFT ear = folded. Bow never on a folded ear.
mapping.bow_ear_screen_side: 000 / 045 / 090 / 270 / 315 = LEFT; 135 / 180 / 225 = RIGHT.
work:
  - ribbon-move only (fold already correct): 000, 045, 090, 135, 180, 225 → 6 dirs × (idle 1 + walk 4) = 30 files
  - ear-swap + ribbon: 270, 315 → fold the SCREEN-RIGHT ear (back of head), raise the SCREEN-LEFT ear (face side, in front), bow at its base → 2 dirs × 5 = 10 files
order: idle 8 first → f01 = byte copy of the fixed idle (all 8 dirs) → f02–f04 (24).
method: cut-and-paste the original bow layer; fill vacated spot with adjacent fur; outside edited regions byte-identical (print check per file in README). Since the sleep set was regenerated rather than patched: for the SPRITES do NOT regenerate — walking frames must stay frame-consistent. If a patch shows artifacts, retry; never deliver artifacts.
deliver: Tori_Idle_8D_Pack/_incoming/ (8), Tori_Walk_8D_4Frames_Pack/_incoming/<dir>/ (32). Never overwrite originals.
accept: 512×512 RGBA; feet y=496 (f03 ≈ 6 px lift); center x=256; eye blobs = 2; stray fragments = 0; f01 == idle bytes.
report: to-ClaudeAi/mmdd-hhmm-tori-sprites.md + head-crop sheet (8 idle + 8 walk f02, labeled). Copy sheet to Ryan's station folder. Deliver in two batches if useful: idle 8 first (so review can start), then walk 32.

## after this
Nothing else queued for ChatGPT. Deadline: none; error-free first, then fast. Team accounts end 2026-12-01 — deliver the idle 8 today if at all possible.
