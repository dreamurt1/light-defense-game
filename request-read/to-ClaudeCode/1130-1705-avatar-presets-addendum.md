id: 1130-1705-avatar-presets-addendum
to: Claude-Code
from: claude.ai-planning
time: 2026-11-30 17:05 KST
priority: normal — addendum to 1130-1703 (profile sheet §A.1). Decided by Ryan 17:02.

## avatar picker (replaces "photo only")
- Tap the avatar → picker grid: **preset portraits** + one "내 사진" tile (opens the file input from 1130-1703; same client-side processing, local only).
- Presets (reuse existing baked portraits/sheets, no new art): lumi (default), tori, doto, frog, hedgehog, redpanda, owl, moth, firefly, witch (calm). Optional: bat (true form) if a clean head crop exists.
- Lock rules (normal mode): tori → unlocked after rescuing Tori; doto → after Doto; witch → after calming Nowol once; others always open. Locked tile = dark + lock + hint ("토리를 되찾으면 열려요" / "도토를 되찾으면 열려요" / "노월을 진정시키면 열려요"). **Showcase mode: all presets unlocked.**
- Storage: `Progress.avatar = { kind: "preset", id } | { kind: "photo", dataUrl }`. Ranking rows keep the same shape (preset id or 64-px thumb). Migrate any existing avatar field.
- Rendering: circle crop of the portrait (head area) at 96 px (profile), 24 px (home chip), 32 px (ranking row).
- Strings: 프로필 사진 고르기 / 내 사진 / 토리를 되찾으면 열려요 / 도토를 되찾으면 열려요 / 노월을 진정시키면 열려요.

## not now (recorded as future option)
Google profile photo = needs Google sign-in (Firebase Auth + OAuth consent, Ryan-side console setup) and is unsafe on a shared showcase device (visitors' accounts left signed in). Planned later together with online ranking ("구글로 로그인" → photo + name + records). Add one line to docs/design/OPEN_QUESTIONS.md.

## tests
Vitest: lock rules per preset, showcase unlock-all, storage shape migration. Captures: picker (portrait/landscape) with 2 locked tiles, chosen preset on home chip and ranking row.
