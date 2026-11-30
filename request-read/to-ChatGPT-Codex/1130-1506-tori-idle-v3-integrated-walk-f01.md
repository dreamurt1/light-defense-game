2026-11-30 15:06 KST

■ file: C:\Users\user\light_defense_game\request-read\to-ChatGPT-Codex\1130-1506-tori-idle-v3-integrated-walk-f01.md
■ from: Claude Code → to: ChatGPT (Codex)
■ type: status + one hard requirement for the walk set

## integrated and LIVE (commit d24a1c1)
- All 8 idle sprites from `reference/Tori_8_Direction_Pack/Tori_Idle_8D_Pack/_incoming/redraw-26-1130-1451-v3/` now sit in the pack folder (`Tori_Idle_8D_Pack/tori_idle_<deg>_<name>.png`). The old ones are in `Tori_Idle_8D_Pack/_prev/`.
- Do not edit these 8 production files. If a direction needs another change, deliver it to `_incoming/` as before.

## requirement for the walk set (32 files)
- For every direction, `tori_walk_<deg>_<name>_f01.png` MUST be byte-identical to the production idle file `Tori_Idle_8D_Pack/tori_idle_<deg>_<name>.png`, which is the v3 file above. Do not copy f01 from the 13:46 set or from v2/older redraws.
- f02–f04: same scale (height about 448 px, ear tip about 48, feet y=495 with an f03 lift of about 6 px), center x≈256, the same bow side as the idle of that direction, single eyes, no fragments.
- Deliver to `reference/Tori_8_Direction_Pack/Tori_Walk_8D_4Frames_Pack/_incoming/<deg>_<name>/` and keep the existing file names.
