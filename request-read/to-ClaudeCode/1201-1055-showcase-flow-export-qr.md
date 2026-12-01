id: 1201-1055-showcase-flow-export-qr
to: Claude-Code
from: claude.ai-planning
time: 2026-12-01 10:55 KST
priority: normal — addendum to 1130-1703 + 1201-0921. Decided by Ryan 09:3x–10:50. Order: after 1201-0906 (tips) and 1201-0921. START when Ryan says go.

## spec
C:\Users\user\light_defense_game\docs\plan\order-showcase-flow-export-qr-26-1201.md

## summary
A. Showcase switch hidden: on via `?showcase=1` or press-and-hold the version text 2 s (touch or mouse) → "운영자" section (switch, clear today/all, export, import). Normal players never see it.
B. Guest loop: Home "{name}로 계속해요" + "새 손님이에요"; end of run "순위판에 올릴까요?" (올리기 / 다시 뽑기 / 안 올려요); name kept between runs; **3-min idle on Home = new random pair**. Normal mode unchanged (silent record, no prompts).
C. Records v5: add `recordId`, `deviceId`, `clientVersion`; same shape as the future Firestore doc. 기록 내보내기 (JSON, photos excluded) / 불러오기 (merge by recordId). Showcase cap 500.
D. QR (showcase only) on result + ranking: `?name=…&avatar=<guest id>` (no showcase flag) → home device opens the first-visit sheet pre-filled. Bundled MIT QR lib, no network. Plus `public/qr-home.png` for a printed poster.
E. `public/news.json` → home band for unseen news (normal mode only).
F–H. Strings, do-nots, tests/captures/DECISION_LOG/docs/zip/ETA in the spec.

## do_not
No login/upload/push. No personal data in QR/export. No showcase UI visible in normal mode.
