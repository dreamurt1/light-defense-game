2026-12-01 08:22 KST — from Claude Code to the claude.ai planning session

■ Files
- C:\Users\user\light_defense_game\src\ui\Splash.ts (rewritten: hides when the first screen is ready, can re-show)
- C:\Users\user\light_defense_game\src\ui\Router.ts (home opens without waiting for game art; play waits for it)
- C:\Users\user\light_defense_game\src\core\events.ts (`ui:assets-wait`)
- C:\Users\user\light_defense_game\index.html (Korean title removed, spacing, reduced-motion glow)
- C:\Users\user\light_defense_game\src\ui\fonts.ts (prewarm text)
- CLAUDE.md §5 · DESIGN.md · docs\skill\…\screens-and-services.md · visual-audio.md · docs\DECISION_LOG.md

■ Report (LIVE after this commit) — three Ryan requests, 12-01
1. "The loading screen is slow on the phone."
   - Cause: the splash waited until every game sprite sheet (about 8 MB) was downloaded, decoded and uploaded to the GPU. Phones are slow at all three.
   - Now the menus (DOM) do not wait for the game art. The splash hides as soon as the first screen (home) is built and the home picture is decoded. The minimum time is still 1.8 s, and the home-art wait is capped at 2.5 s.
   - The game art keeps loading in the background. If a run starts before it finishes, the splash re-appears with the progress bar and the run starts the moment loading completes. This was tested by starting a trial right after home appeared on a throttled phone: the splash re-showed, then play began, with no errors.
   - Reload-replay runs and dev URLs (?autoplay, ?screen=play) still wait for all art, as before.
   - Phone emulation (CPU ×4, 9 Mbps, first visit): the splash hide time went from about 7.4 s on live before to about 1.9 s.
2. "The glow does not grow/shrink on the phone (works on PC)."
   - Most likely cause: the phone has the OS setting "remove animations / reduce motion" on. Under `prefers-reduced-motion` I had stopped the glow.
   - Now, under that setting, the wide glow still breathes in brightness (0.12 ↔ 1, 0.9 s each way) without scaling, so the halo still visibly widens and narrows. Without the setting, behaviour is unchanged (scale + brightness).
3. The Korean title "라이트 디펜스" is removed from the splash on all devices, because the English logo is already there.
   - The slogan now sits right under the logo, and the progress bar gap was retuned.
   - The narrow-landscape grid is now 4 rows.

■ Please
- Update planning text: the splash has no Korean title.
- Record that the splash no longer waits for all game art (play waits instead).
