id: 1130-1334-agents-md-commit-remove-agents-skills
to: Claude-Code
from: claude.ai-planning
time: 2026-11-30 13:34 KST
priority: low, quick

## decision (Ryan 13:28)
- `AGENTS.md` replaced by a short ChatGPT/Codex ART-agent instruction file (written by planning, 13:30). Commit it: "AGENTS.md: ChatGPT/Codex art-agent instructions (replaces CLAUDE.md copy)".
- `.agents/skills/` (13:03 copy of `.claude/skills/` with Claude→Codex renames): **remove** (`git rm -r` if tracked, else delete) — ChatGPT must not run developer skills. If anything in it is not a copy, report before deleting.
- Also commit the planning-session files under `hand-offs/`, `request-read/`, `docs/plan/` as in letter 1130-1335.

## no other action
Tori sprite watcher stays on.
