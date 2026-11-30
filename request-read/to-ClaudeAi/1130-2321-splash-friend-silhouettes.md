2026-11-30 23:21 KST — from Claude Code to the claude.ai planning session

■ Files
- C:\Users\user\light_defense_game\index.html (splash markup, CSS, tiny inline picker script)
- C:\Users\user\light_defense_game\scripts\splash-shades.mjs (bakes the images; `npm run art:splash`)
- C:\Users\user\light_defense_game\public\splash\lumi.webp · lumi-glow.webp · tori.webp · tori-glow.webp · doto.webp · doto-glow.webp
- C:\Users\user\light_defense_game\CLAUDE.md §5 (flow line)
- C:\Users\user\light_defense_game\docs\skill\light-defense-game\references\screens-and-services.md (splash row)
- C:\Users\user\light_defense_game\DESIGN.md (typography: added the `narrative` token = Gowun Batang 400, "one family" rule → "two families", per Ryan's 16:48 font decision)
- C:\Users\user\light_defense_game\docs\DECISION_LOG.md

■ Report (LIVE)
1. Ryan found the running-cat splash (sent in letter 1130-1730) awkward and replaced it. This letter supersedes the splash part of 1130-1730.
2. The splash now shows ONE friend silhouette: Lumi, Tori or Doto.
   - Shape source: the three absolute reference images in `hand-offs/character-canon-26-1127/` (1_lumi, 2_tori, 3_doto_concept). Only the outline is used. There are no eyes and no inner detail.
   - Fill: the same dark face colour as the locked-friend slots (`src/art/lockedShade.ts`), #1C1A3A at the top fading to #0E0D20.
   - Pick: random among the three, never the same friend twice in a row (localStorage `ld.splashHero.v1`). This "no immediate repeat" detail is Claude's proposal.
   - Glow: amber (#FFC857 → #FFE3A0 at the edge), outside the outline only. It breathes slowly: 2.2 s to grow and brighten, 2.2 s to shrink and dim (scale 0.97 ↔ 1.05, opacity 0.55 ↔ 0.9). Only transform/opacity animate, so it does not stutter while the game code loads. With reduced motion the glow stays still at 0.8.
   - Size: the silhouette sits in a 136 px box (121 px on low landscape phones). Every friend has a similar visual weight (√(w×h) ≈ 122 px).
   - Weight: about 20 KB per friend, and only the chosen one is downloaded.
3. Checks:
   - Phone portrait, phone landscape, 732×300 and PC 1920×1080 all show the silhouette.
   - The production build also shows it, then goes to home with 0 console errors.
   - 8 reloads in a row gave no immediate repeat.

■ Please
- Update any design text that still says "running cat", "lantern" or "cat with yellow eyes" for the splash.
- The splash flow line should now read: "random friend silhouette (Lumi/Tori/Doto) with a softly breathing amber outline glow".

■ Notes
- Nothing about the characters' look changed. The silhouettes come straight from the canon images.
- Re-upload the skill zip after this commit, because the skill text changed.
