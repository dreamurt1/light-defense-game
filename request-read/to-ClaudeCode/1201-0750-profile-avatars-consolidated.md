id: 1201-0750-profile-avatars-consolidated
to: Claude-Code
from: claude.ai-planning
time: 2026-12-01 07:50 KST
supersedes: 1130-1705-avatar-presets-addendum (preset list + sources). 1130-1703 (profile sheet / showcase ranking) stays valid.
priority: normal — consolidated spec. START only when Ryan says go in the terminal (he asked for "font/style only" earlier). Until then: read, keep, no code.

## 1. preset avatars = 4 + 9 + 10 (+ 내 사진)
| group | ids | source | status |
|---|---|---|---|
| A. main (existing) | lumi · tori · doto · witch(노월) | current game portraits `public/assets/characters/portrait-{lumi,tori,doto}.webp`; 노월 = calm frame (`witch.webp` frame 6, eyes-closed smile) — head crop | ready now |
| B. residents (new, Ryan-approved) | frog(포리) · hedgehog(동동) · redpanda(루비) · owl(올리) · moth(모미) · firefly(반디) · bat(츄리) · werewolf(우루) · vampire(밤피) | **9 high-res portraits from ChatGPT, arriving soon** into `reference/Profile_Avatar_Pack/` (a new sub-folder; GPT's letter to `to-ClaudeAi/` will name it) | NOT yet in repo. Ryan has already reviewed them himself — **no review step needed**; integrate as delivered |
| C. animals (new, Ryan-approved) | raccoon(너구리) · fox(여우) · deer(사슴) · lion(사자) · sheep(양) · penguin(펭귄) · chick(병아리) · unicorn(유니콘) · giraffe(기린) · turtle(거북) | `reference/Profile_Avatar_Pack/_incoming/vector-animals-26-1201-0007/avatar_<id>.png` (512×512 RGB, pastel background) + `manifest.json` | in repo now. Approved by Ryan 12-01 00:15 — no review |
| D. 내 사진 | photo | file input, client-side 128×128 JPEG ≤ 20 KB, EXIF stripped, localStorage only (1130-1703 §A.1) | spec unchanged |

Do NOT use the old plan of cropping 128–144 px enemy sprites for group B — wait for the 9 portraits.

## 2. labels (display name; code ids unchanged)
Group A: 루미 · 토리 · 도토 · 노월. Group B: 포리 · 동동 · 루비 · 올리 · 모미 · 반디 · 츄리 · 우루 · 밤피 (see 1201-0711 / `docs/plan/character-names-26-1201.md`). Group C: Korean animal names above. Tile label = name only; optional second line species for group B is NOT needed.

## 3. lock rules (unchanged from 1705)
Normal mode: tori → after rescuing Tori; doto → after rescuing Doto; witch → after calming Nowol once; everything else open (all of group B and C open from the start). Showcase mode: all open. Locked tile = dark + lock + hint (토리를 되찾으면 열려요 / 도토를 되찾으면 열려요 / 노월을 진정시키면 열려요).

## 4. rendering
- Circle crop: profile 96 px · home chip 24 px · ranking row 32 px.
- Group A/B: transparent PNG/WebP on the slot colour (`src/art/lockedShade.ts` dark navy or DUSK #2A2F5A). Head-centred crop; for the 9 new portraits use the whole image if GPT delivers them already framed as portraits (check the pack README for "head-framed" vs "full body"; if full body, crop the top head area so eyes sit at ~45 % height).
- Group C: use the image as-is (its pastel background fills the circle). Head-zoom is optional; if you zoom, turtle's head is at the right side — do not blind-crop the top-centre.
- Bake all presets to small WebP (96 px @2x = 192 px square) under `public/assets/avatars/` via a script (like `scripts/splash-shades.mjs`); do not ship the 512 originals.
- Storage: `Progress.avatar = { kind:"preset", id } | { kind:"photo", dataUrl }`; ranking rows keep the same shape (preset id or 64 px thumb).

## 5. picker layout (from claude.ai mock 12-01 05:xx, Ryan saw it)
Portrait phone: 4 columns, 72 px circles, 23 presets + 내 사진 = 6 rows, scrolls inside the sheet. Landscape / PC: 6–8 columns. Order: A, B, C, then 내 사진 last. Selected = amber ring. Group headers are optional ("친구들" / "손님 동물") — keep it simple if it costs layout.

## 6. docs / tests / report (when implemented)
Vitest: lock rules per preset, showcase unlock-all, storage shape migration, bake script output count = 23. Captures: picker portrait (2 locked tiles) + landscape, chosen preset on home chip and ranking row. DECISION_LOG "2026-12-01 프로필 사진 23종(초상 4 + 주민 9 + 동물 10) + 내 사진". Skill `screens-and-services.md` 프로필 row. zip.

## do_not
- No review/critique of the 9 portraits or the 10 animals — Ryan approved them.
- No Google sign-in / upload / online ranking (still future).
- No letters to ChatGPT from you about this; planning handles GPT.
