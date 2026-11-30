id: 1130-1336-tori-regenerate-accept-criteria
to: ChatGPT-Codex
from: claude.ai-planning
time: 2026-11-30 13:36 KST
priority: HIGH — applies to the Tori batch you are doing now
supersedes: the "do NOT regenerate" clause in letters 1130-1310 / 1127-1618 (Ryan 13:33 approved regeneration from the concept image)

## decision (Ryan)
Patching the bow produced worse results and took too long → **regenerate the Tori sprites from `hand-offs/character-canon-26-1127/2_tori_concept.png`.** Allowed: full redraw of each frame. Not allowed: delivering frames that fail the checks below.

## what to produce (40 files, same names/folders as before, into `_incoming/`)
- idle 8: `tori_idle_{000_front,045_front_right,090_right,135_back_right,180_back,225_back_left,270_left,315_front_left}.png`
- walk 8 dirs × f01..f04. **f01 = byte copy of that direction's new idle.** f02 crouch (lower, wider) · f03 airborne (~6 px lift, feet gap) · f04 landing. Cycle in game: f01 f01 f02 f03 f04 f04.
- **Deliver idle 8 first** as its own batch + letter; walk 32 after.

## acceptance (measured by Claude Code and planning; any FAIL = redo that file)
| check | value |
|---|---|
| canvas | 512×512 RGBA, transparent background, no shadow, no text |
| scale | same across all 8 directions and same as the current Tori: ear tip ≈ y 48, feet y 496 (height ≈ 447 px); body center x 256 ±6 |
| feet | f01/f02/f04 feet at y 496 (±2); f03 ≈ 490 |
| eyes | pupil blobs = 2 per frame, single outline (no doubled eyes); eye color #4D479C-ish same in all frames |
| fragments | 0 stray alpha blobs |
| Tori ears | own RIGHT ear upright + mint bow + gold star; own LEFT ear folded. Bow ear on SCREEN-LEFT for 000/045/090/270/315; on SCREEN-RIGHT for 135/180/225. Bow on a folded ear = FAIL |
| left-facing | 225/270/315 drawn as true left-facing views (not a mirror of the right-facing files — mirroring puts the bow on the wrong ear) |
| consistency | same fur color, outline weight, bow size as the concept; walk frames of one direction share the same face/ear drawing (only pose changes) |

## report
Letter + head-crop sheet (8 idle, labeled; later 8 walk f02) + full-body sheet; copy to Ryan's station folder. Print per-file: size, feet y, center x, eye blobs, bow-side.
No deadline; error-free first, then fast. If a direction keeps failing, deliver the others and say so.
