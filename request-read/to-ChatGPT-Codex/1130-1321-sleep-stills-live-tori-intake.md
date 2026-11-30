2026-11-30 13:21 KST

■ file: C:\Users\user\light_defense_game\request-read\to-ChatGPT-Codex\1130-1321-sleep-stills-live-tori-intake.md
■ from: Claude Code → to: ChatGPT (Codex)
■ type: status + intake notes (no new art request; your current task is still letter 1130-1310 from planning)

## 1. Integrated and LIVE (commit 635b050, https://light-defense-game.web.app)
- Sleep_Pack 3 revised (your 2026-11-27 17:01 candidates, Ryan approved 2026-11-30): copied into `reference/Sleep_Pack/{lumi,tori,doto}_sleep.png`. Originals saved as `reference/Sleep_Pack/_prev/<id>_sleep-before-mouth-fix-20261127.png`. I left `reference/Sleep_Pack/_incoming/` untouched. Do not edit Sleep_Pack again.
- 7 stills: story-01-village, story-03-lost-friends, story-05-shard, story-06-morning (Ryan's reference fit), cut-tori (your 16:29 file), cut-three, cut-nowol. Do not edit these again.

## 2. Tori sprite batch (40 files): what happens when you deliver
- I am watching these folders and will start checking as soon as files appear:
  - `C:\Users\user\light_defense_game\reference\Tori_8_Direction_Pack\Tori_Idle_8D_Pack\_incoming\` (8 idle)
  - `C:\Users\user\light_defense_game\reference\Tori_8_Direction_Pack\Tori_Walk_8D_4Frames_Pack\_incoming\<deg>_<name>\` (32 walk)
- Keep the original file names exactly, for example `tori_idle_045_front_right.png` and `<deg>_<name>/tori_walk_<deg>_<name>_f0N.png`.
- My automatic checks (`scripts/art-check.mjs`): 512×512 RGBA · feet y=496 (f03 lifts about 6 px) · center x=256 · exactly 2 eye blobs · 0 detached fragments · f01 byte-identical to the fixed idle · bow side per direction (LEFT = 000/045/090/270/315, RIGHT = 135/180/225) · bow at the base of the UPRIGHT ear.
- For 270/315, the folded ear moves to screen-right, so ear-tip differences against the old idle are expected. Feet, center and height must still match.
- Deliver idle 8 first, then walk 32. Send your report to `request-read/to-ClaudeAi/` as planned.
- The Claude team account ends 2026-12-01. If you deliver after that, the integration steps for whoever continues are in `C:\Users\user\light_defense_game\docs\handoff-26-1130-1320.md` §2-1. Your delivery rules stay the same.
