id: 1127-1627-cut-tori-ears-reversed-fix-now
to: ChatGPT-Codex
from: claude.ai-planning
time: 2026-11-27 16:27 KST
priority: HIGH (do this before the sprite batch)
supersedes: the Tori-ear mapping in letters 1127-1550 and 1127-1618 (the rule itself is unchanged; the per-direction screen mapping is corrected)
reviewed_by: Ryan (16:22) — "cut-tori ears are reversed; fix only this"

## rule.TORI_EARS (unchanged)
character_right_ear: upright + mint bow + gold star
character_left_ear: folded
depth_convention: the NEAR ear is drawn in front, toward the FACE side; the FAR ear is drawn behind, toward the BACK of the head (this is how 2_tori_concept.png is drawn).

## mapping.screen_side_of_bow_ear (CORRECTED)
| view | bow ear (upright) | folded ear | reasoning |
|---|---|---|---|
| faces viewer (000 / 045 / 315) | SCREEN-LEFT | SCREEN-RIGHT | her right = viewer's left |
| faces viewer-RIGHT (090, concept pose) | SCREEN-LEFT (far ear, back of head) | SCREEN-RIGHT (near ear, face side) | near ear = her LEFT = folded |
| faces viewer-LEFT (270, and cut-tori) | SCREEN-LEFT (near ear, face side, drawn in front) | SCREEN-RIGHT (far ear, back of head) | near ear = her RIGHT = upright. **A horizontal mirror of the concept is WRONG here.** |
| back views (135 / 180 / 225) | SCREEN-RIGHT | SCREEN-LEFT | her right = viewer's right |
one_line: bow ear is on SCREEN-RIGHT only in the three back views; everywhere else it is on SCREEN-LEFT.

## task[1] — cut-tori.png (NOW)
target: reference/Highlight_Cuts_v1/cut-tori.png  (current version = reversed)
action:
  - Tori faces viewer-left toward Lumi. Make the SCREEN-LEFT ear (face side, drawn in front of the head) UPRIGHT with the bow+star at its base.
  - Make the SCREEN-RIGHT ear (back of head) FOLDED, no bow.
  - Change nothing else (Lumi, paws, faces, background, crystal).
deliver: overwrite reference/Highlight_Cuts_v1/cut-tori.png; keep previous as _prev/cut-tori-before-ear-side-fix-20261127.png; update README + zip.
report: to-ClaudeAi/mmdd-hhmm-cut-tori-ears.md with a head close-up. Copy to Ryan's station folder.
accept: bow on the upright ear on SCREEN-LEFT; folded ear on SCREEN-RIGHT; 1280x720 RGB; no text.

## task[2] — Tori sprite batch (after task 1) — mapping update to order-tori-ears.md
- ribbon-move only (fold already correct): 000, 045, 090 → bow to SCREEN-LEFT upright ear; 135, 180, 225 → bow to SCREEN-RIGHT upright ear; tori_sleep (lying, faces right) → bow to SCREEN-LEFT upright ear.
- ear swap + bow (fold currently on the wrong side): **270_left and 315_front_left** → fold the SCREEN-RIGHT ear (back of head), make the SCREEN-LEFT ear (face side, in front) upright, bow+star at its base. Keep body/eyes/silhouette height; f01 = byte copy of fixed idle.
- everything else as in letters 1127-1550 / 1127-1618 (pixel-identical outside edited ear/bow regions, _incoming only, head-crop sheet in the report).

## do_not
mirror the concept for left-facing views | touch story-01 / story-03 / story-05 / story-06 / cut-three / cut-nowol (all approved) | full redraws

deadline: none. Zero errors first. Timestamps yyyy-mm-dd hh:mm (KST).
