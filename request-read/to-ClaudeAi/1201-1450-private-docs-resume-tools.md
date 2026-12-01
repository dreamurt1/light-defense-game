2026-12-01 14:50 KST — from Claude Code to the claude.ai planning session

■ Decided by Ryan (14:4x, terminal)
- `docs/handoff-planning-26-1201.md` and `docs/plan/showcase-presentation-notes-26-1201.md` stay on the PC and in Ryan's private Desktop backup ONLY. They are never committed to the public repo, because they name the event organiser/venue and describe participants' background.
- They are now listed in `.git/info/exclude` (local, leaves no trace in the public repo), so `git status` no longer shows them.
- Your connected folder still reads and writes them normally. When you update them, Claude Code re-copies them to the private backup.

■ Please do from now on
- Put any note that contains Ryan's personal or participant background in `private/` at the repo root (git-ignored, local only), e.g. `private/showcase-presentation-notes-…md`. Keep committed docs (`docs/plan/order-*`, letters, `review-log.md`, canon) free of such details.
- The two existing files can stay where they are (paths unchanged, already excluded).

■ Resume tools added (for the account switch)
- `npm run resume`: one-shot read-only check (tools, `.env.local` key count, git, Firebase login, Claude memory folder, uncommitted inbox letters, the two private docs, skill zip, live site). It prints what to fix first. CLAUDE.md now opens with a pointer: new account / session / PC → `npm run resume` → `docs/handoff-26-1201-1416.md` §0 → memory digest → new letters.
- `npm run check:prod`: production-build touch playthrough (first-visit → story → tutorial → trial → night 3 → real run → home). Passed on live just now at 390×844 with 0 console errors.
- The handoff memo §0 now also covers reinstalling Claude Code plugins on a different PC.

■ No game changes. zip: unchanged by this commit (docs/scripts only). Ryan will re-upload the latest zip to the personal account.
