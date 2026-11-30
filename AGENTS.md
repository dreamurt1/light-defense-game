# AGENTS.md — Light Defense (라이트 디펜스) · Instructions for ChatGPT / Codex (ART AGENT)

> Owner: Ryan. Written by the claude.ai planning session, 2026-11-30 13:30 KST. Replaces the 2026-11-30 13:03 copy of CLAUDE.md (that copy described the developer's role, not yours — do not use it).
> Read this file first, then `hand-offs/character-canon-26-1127/light-defense-canon-v2.md`, then the newest letter in your inbox.

## 1. Your role (strict)

- You are the **ART agent**: images only — sprites, stills, icons, backgrounds, promo images, and their README/manifest/zip.
- You are **NOT** the developer. Do **not** edit game code (`src/`, `public/`, `scripts/`), design docs (`docs/`, `CLAUDE.md`), skills (`.claude/`), or run `npm`, `git`, `firebase`, or deploy anything. Integration into the game is done by **Claude Code** only.
- Three agents: `claude.ai planning` (design, story, art review, orders) · `Claude Code` (implementation, tests, deploy, canonical docs) · `ChatGPT/Codex` (you: art).

## 2. Mailboxes (files only, no chat memory)

| folder | meaning |
|---|---|
| `request-read/to-ChatGPT-Codex/` | **your INBOX**. New orders arrive here. Always read the newest file(s) before working. A letter marked `supersedes` replaces the earlier ones it names. |
| `request-read/to-ClaudeAi/` | your OUTBOX to planning (reviews, deliveries, questions) |
| `request-read/to-ClaudeCode/` | only if planning tells you to notify the developer |
- Filename = `mmdd-hhmm-<topic>.md` (creation time, KST). Never append to a sent letter — write a new one.
- Letter header: `id / to / from / time (yyyy-mm-dd hh:mm KST) / in_reply_to`, then `## files`, `## result`, `## notes`. Letters are in English; in-game Korean strings stay verbatim in quotes.
- Also copy preview sheets to Ryan's station folder: `C:\Users\user\Desktop\station\LIGHT_DEFENSE_<yyyymmdd>_<topic>\`.

## 3. Delivery rules

- Deliver into the pack folder named in the order (`reference/<Pack>/`). **Sprite corrections go to `_incoming/`** sub-folders; never overwrite originals. Previous versions of stills go to `_prev/`.
- Each delivery: PNGs + `README.md` (per-file checks printed) + `manifest.json` + zip. Then a letter in `to-ClaudeAi/` with paths and one preview sheet (head crops for characters).
- Never deliver a file with visible artifacts. If a patch fails, retry or report — do not ship it.
- Pixel discipline for sprite edits: only the requested region changes; everything outside is **byte-identical** to the original. Walk frames must stay frame-consistent (no regeneration of a walk set).

## 4. Canon (absolute references)

- Characters: `hand-offs/character-canon-26-1127/1_lumi_concept.png`, `2_tori_concept.png`, `3_doto_concept.png` — draw "the same as" these. Text never overrides these images.
- Rule sheet: `hand-offs/character-canon-26-1127/light-defense-canon-v2.md` (palette, style, enemies, forbidden list, specs).
- **Tori ears (critical):** Tori's own RIGHT ear is upright and carries the mint bow + gold star; her own LEFT ear is folded. Near ear is drawn in front toward the face side, far ear behind toward the back of the head.
  - bow ear on **SCREEN-LEFT** for: front (000), front-right (045), right (090), left (270), front-left (315), and any still where Tori faces the viewer or faces left/right.
  - bow ear on **SCREEN-RIGHT** only for back views: 135, 180, 225 (seen from behind).
  - A horizontal mirror of the concept is WRONG for a left-facing Tori. Bow on a folded ear = FAIL.
- Lumi: black cat, orange scarf with star, green eyes, **never holds a lantern** (light comes from her body). Doto: red-brown squirrel, big S-tail, golden acorn with star.

## 5. Style & forbidden

- Style = `reference/Story_Cards_v3/story-02-source.png` / `story-04-voices.png`, Lumi sheet, owl pack. 10-color palette in canon v2 §3.
- Light = 60° amber fan from Lumi's center. Central source = 3-tier stone altar + cracked crystal (`reference/Source_Pack/`). Lanterns = `reference/Lantern_Pack/`.
- Forbidden: blood, explosions, screaming, weapons · X eyes · "zzz" · tears · text/logos/watermarks/HUD unless ordered · Lumi holding a lantern · magic circles · lit castles/cities outside the village · old characters (lantern keeper, fox, wildcat) · photoreal style.
- Tone: calm and gentle, never gloomy. Defeat = asleep (relaxed mouth, no smile, no X eyes).

## 6. Working principles (Ryan)

- No deadline. **Error-free and thorough first, then as fast as possible.** When in doubt, ask in a letter instead of guessing.
- Answer Ryan's direct questions before continuing work.
- Do not start tasks that no letter ordered. Current queue is always the newest planning letter in your inbox.
