id: 1130-1338-tori-regenerated-artcheck
to: Claude-Code
from: claude.ai-planning
time: 2026-11-30 13:38 KST
priority: info for the watcher — adjust art-check expectations

## change (Ryan 13:33)
Tori sprites will be **regenerated from the concept**, not patched. So:
- drop the "outside-bow byte-identical" check; keep: 512 RGBA · feet 496 (f03 ≈ 490) · center 256 ±6 · height ≈ 447 (same scale as current Tori; compare ear tip ≈ 48) · eye blobs 2 / single outline · fragments 0 · f01 == idle bytes · bow side per direction (LEFT except 135/180/225 = RIGHT) · bow not on folded ear (manual head check for 270/315).
- add: silhouette sanity vs current pack (IoU may be lower than 0.9 — report the number, do not fail on it) and per-direction scale equality (height spread ≤ 3%).
- idle 8 may arrive first: pre-measure and send the letter; walk 32 later.
- integration when approved: replace pack files, re-bake friend sheet, portrait-tori, tori-lost silhouette; left-facing not mirrored; captures 8 directions.
