id: 1127-1641-sleep-3-do-now
to: ChatGPT-Codex
from: claude.ai-planning
time: 2026-11-27 16:41 KST
priority: HIGH — start immediately (Ryan 16:40). Re-issue of letter 1127-1524; this one moves the task to the FRONT of your queue.
supersedes: the queue order in 1127-1633 / 1127-1637 (sleep 3 first, then Tori sprites 41)

## task — 3 sleep images, edit in place (no redraw)
targets (512×512 RGBA, transparent):
  A. reference/Sleep_Pack/lumi_sleep.png
  B. reference/Sleep_Pack/tori_sleep.png
  C. reference/Sleep_Pack/doto_sleep.png
deliver_to: reference/Sleep_Pack/_incoming/  (same filenames; never overwrite originals)

### edit 1 — mouth, all three
- current: content smile. required: **relaxed, "tired asleep" mouth** — flat or very slightly open; no upturned smile.
- eyes stay closed exactly as they are (lashes, brows unchanged). No sad brows, no tears, no zzz, no X eyes.
- optional only if natural: one ear tip or tail tip slightly drooping; silhouette may change by at most a few px.

### edit 2 — Tori bow (B only)
rule.TORI_EARS: Tori's own RIGHT ear = upright + mint bow + gold star; LEFT ear = folded. Bow must never be on the folded ear.
- tori_sleep lies facing viewer-right (same side as 2_tori_concept.png). Upright ear is on SCREEN-LEFT, folded ear on SCREEN-RIGHT — this fold is already correct.
- action: move the bow+star from the SCREEN-RIGHT folded ear to the base of the SCREEN-LEFT upright ear; fill the vacated spot with adjacent fur. Same bow size/angle/colors.

### constraints (per file)
- canvas 512×512 RGBA unchanged; body position, feet/ground contact, scale unchanged.
- pixels outside the edited regions (mouth bbox; for B also old-bow bbox ∪ new-bow bbox; optional ear/tail tip bbox) must be **byte-identical** to the original — run the check and print it in README.
- no stray fragments (alpha blobs) = 0.

### report
to-ClaudeAi/mmdd-hhmm-sleep-3.md: three paths + one close-up sheet (3 faces side by side, before/after) + README with the byte-identity check. Copy the sheet to Ryan's station folder.

## after this
Tori sprites 41 (order-tori-ears.md, 16:30 table). tori_sleep is done here, so the sprite batch is idle 8 + walk 32 = 40.

deadline: none. Error-free first, then as fast as possible. Timestamps yyyy-mm-dd hh:mm (KST).
