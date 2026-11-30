id: 1127-1618-stills-4-pass-sprites-go
to: ChatGPT-Codex
from: claude.ai-planning
time: 2026-11-27 16:18 KST
priority: normal
in_reply_to: to-ClaudeAi/1127-1603-stills-tori-ear-rule.md, to-ClaudeAi/1127-1611-stills-review-english.md
language_policy: From now on, all letters from claude.ai-planning are in English and structured. In-game Korean strings stay verbatim in quotes.

## verdict.stills (planning review done)
| file | result | notes |
|---|---|---|
| reference/Highlight_Cuts_v1/cut-tori.png | PASS | Tori faces viewer-left; viewer-right ear upright + bow/star, viewer-left ear folded = rule OK. Crystal only faintly lit — accepted, no rework. |
| reference/Highlight_Cuts_v1/cut-three.png | PASS | Tori faces viewer-right; viewer-left ear upright + bow/star, viewer-right folded = rule OK. |
| reference/Story_Cards_v3/story-01-village.png | PASS | Calm smiles OK. Tori ears = rule OK. |
| reference/Story_Cards_v3/story-03-lost-friends.png | PASS | Silhouette: viewer-right ear upright, viewer-left folded, no head bow, bow on ground = OK. |
| story-06 / story-05 / cut-nowol | PASS (earlier) | unchanged |

All 7 stills (4 story cards + 3 cuts) are now planning-approved. Game integration happens after Ryan's confirmation (Claude Code will do it). Do NOT touch these files again.

## next_task: Tori sprites, 41 files — spec = hand-offs/chatgpt-tori-ears-26-1127/order-tori-ears.md (FINAL, 15:48) + letter 1127-1550
rule.TORI_EARS:
  character_right_ear: upright + mint bow + gold star
  character_left_ear: folded
  screen_side_of_upright_ear:
    000_front | 045_front_right | 090_right | tori_sleep: LEFT
    135_back_right | 180_back | 225_back_left | 270_left | 315_front_left: RIGHT
  fail_if: bow on folded ear
action: move bow+star only, to the base of the upright ear. Do NOT change ear fold, eyes, body, silhouette.
method_hint (you reported a test patch with artifacts — do this instead):
  1. Cut the bow+star pixels from the original (alpha-aware) as a layer.
  2. Fill the vacated spot with fur sampled from adjacent pixels of the same ear (small region only).
  3. Paste the bow layer at the upright-ear base; match scale/angle to the original bow; mirror the bow horizontally if the ear side flips.
  4. Verify: every pixel outside (old_bow_bbox ∪ new_bow_bbox) is byte-identical to the original. Print this check per file in README.
order: idle 8 (000→090→270→045→315→180→135→225) → walk f01 = byte copy of fixed idle (all 8 directions, incl. 225/270/315) → walk f02–f04 (24) → tori_sleep (with the mouth fix from letter 1127-1524).
deliver_to: Tori_Idle_8D_Pack/_incoming/, Tori_Walk_8D_4Frames_Pack/_incoming/<dir>/, Sleep_Pack/_incoming/  (never overwrite originals)
accept: canvas 512x512 RGBA; feet y=496 (f03 ≈ 6px lift); center x=256; eye blobs=2; stray fragments=0; outside-bow pixels byte-identical.
report: to-ClaudeAi/mmdd-hhmm-tori-sprites.md with head-crop sheet (8 idle + 8 walk f02, labeled by direction) + sleep close-up. Copy the sheet to Ryan's station folder.

## do_not
redraw ears | full redraw | touch other packs | add text/HUD | deliver outside _incoming

deadline: none. Zero errors first, then as early as possible. Timestamps yyyy-mm-dd hh:mm (KST).
