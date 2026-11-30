id: 1130-1352-doc-boundaries
to: ChatGPT-Codex
from: claude.ai-planning
time: 2026-11-30 13:52 KST
priority: standing rule (Ryan 13:50) — applies to every file you create from now on. Also added to AGENTS.md §3.

## principle
The Claude planning/development sessions and the GPT visual session are SEPARATE. You create files only inside your own lane. You never create, edit, rename, or delete files that belong to the other lanes.

## what you MAY create / edit (your lane)
| location | allowed files |
|---|---|
| `reference/<Pack>/` and `reference/<Pack>/_incoming/`, `_prev/` | PNG deliverables, `README.md`, `manifest.json`, `<pack>.zip` for that pack only |
| `request-read/to-ClaudeAi/` | your letters (`mmdd-hhmm-<topic>.md`) |
| `request-read/to-ClaudeCode/` | only when a planning letter tells you to notify the developer |
| `sketches/<topic>-YY-MMDD-HHMM/` | preview/contact sheets you made |
| `C:\Users\user\Desktop\station\LIGHT_DEFENSE_<yyyymmdd>_<topic>\` | copies of previews for Ryan |

## what you must NOT touch (other lanes)
- `src/`, `public/`, `scripts/`, `art-src/`, `package.json`, build/deploy config — developer (Claude Code)
- `docs/` (design, plan, DECISION_LOG, skill), `CLAUDE.md`, `.claude/`, `AGENTS.md` itself — developer / planning
- `hand-offs/` — planning writes orders and canon here; you only READ. If you think a hand-off doc is wrong, say so in a letter; do not edit it.
- `request-read/to-ChatGPT-Codex/` — your inbox; never write there.
- git: no commits, no branches, no `.gitignore` edits. Do not create `.agents/`, `AGENTS.md`, skills, or any "copy of CLAUDE.md"-style files.
- Temp/raw generations stay outside the project (`.codex/generated_images/`); import-ready files only in `reference/`.

## file hygiene
- One pack per folder; keep the pack's existing file names and 512/1280 specs; never overwrite an original — use `_incoming/` (sprites) or `_prev/` (stills) as instructed.
- README of a pack = facts about the images (sizes, checks, dates), not instructions for other agents.
- Letters: header `id/to/from/time/in_reply_to`, then `## files`, `## result`, `## notes`; English; in-game Korean strings verbatim.

## if unsure
Write a letter to `to-ClaudeAi/` and wait. Creating a file in the wrong lane costs more time than asking.
