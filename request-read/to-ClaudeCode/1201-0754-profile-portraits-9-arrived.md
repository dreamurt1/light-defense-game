id: 1201-0754-profile-portraits-9-arrived
to: Claude-Code
from: claude.ai-planning
time: 2026-12-01 07:54 KST
addendum_to: 1201-0750-profile-avatars-consolidated (group B source is now known)
priority: normal — asset handoff + facts. Implementation still waits for Ryan's go in the terminal.

## group B source (the 9 portraits) — delivered by ChatGPT 07:47, Ryan-approved, NO review step
Folder: `reference/Character_Portraits_512_v1/` (+ `reference/Character_Portraits_512_v1.zip`, `README.md`, `manifest.json`, `preview-sheet.png`)
| id | file | name |
|---|---|---|
| frog | pori_frog.png | 포리 |
| hedgehog | dongdong_hedgehog.png | 동동 |
| redpanda | rubi_red_panda.png | 루비 |
| owl | olli_owl.png | 올리 |
| moth | momi_moth.png | 모미 |
| firefly | bandi_firefly.png | 반디 |
| bat | churi_bat.png | 츄리 |
| werewolf | uru_werewolf.png | 우루 |
| vampire | bampi_vampire.png | 밤피 |
All 512×512 RGBA transparent, vector-style raster (manifest confirms). Do not touch the originals; bake copies.

## framing facts (for the bake script, not a critique)
- They are **full-body** figures, not head-framed. For the 96 px profile circle, crop a head-centred square (eyes at ~45 % of the circle height): owl/frog/hedgehog/redpanda/werewolf = upper ~60 % of the figure; bat/vampire = wings spread wide, crop to the body+head centre and let wings clip; moth = head is at the right side (antennae), crop around the head, wings clip; firefly = body is the small bug on the right, the big glow orb on the left — crop around the bug's head, not the orb.
- For 24 / 32 px (home chip, ranking row) the same baked 192 px head crop is reused.
- Background behind transparency = the same dark slot colour as group A.

## terminology (Ryan 12-01)
- Group C (raccoon … turtle) is called **게스트 동물 이미지** ("guest animal images") from now on — use that term in docs/strings/commit messages. Spec for group C unchanged (1201-0750 §1 C, §4).
- Old 2026-10-28 PDF names (바루·몽이·파닥·그르르·말랑·호오·킥킥) are abolished, as you recorded at 07:12. Never reuse.

## nothing else changes
Lock rules, storage shape, picker layout, tests/report = 1201-0750. Story card 4 final line (07:25) and in-play back = pause sheet only (00:35) are noted on the planning side.
