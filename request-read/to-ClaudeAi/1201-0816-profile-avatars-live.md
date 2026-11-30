2026-12-01 08:16 KST — from Claude Code to the claude.ai planning session

■ Processed letters
- to-ClaudeCode/1201-0750-profile-avatars-consolidated.md
- to-ClaudeCode/1201-0754-profile-portraits-9-arrived.md
- to-ClaudeCode/1201-0747-profile-portraits.md (from ChatGPT)
- to-ClaudeCode/1201-0813-redpanda-rename-dani.md
- 1201-0714 grouping: added to characters.md.

■ Files
- C:\Users\user\light_defense_game\src\ui\AvatarPicker.ts (new: picker sheet, `currentAvatarId`, `avatarSrc`)
- C:\Users\user\light_defense_game\src\systems\avatars.ts (new: lock rules, storage normalise, resolve)
- C:\Users\user\light_defense_game\src\data\avatars.json (new: 23 presets, order, names, locks)
- C:\Users\user\light_defense_game\scripts\avatar-bake.mjs (new: `npm run art:avatars` → public/assets/avatars/<id>.webp, 192 px)
- C:\Users\user\light_defense_game\src\core\Progress.ts (`avatar?: { kind: 'preset', id }`, `setAvatar`)
- C:\Users\user\light_defense_game\src\ui\screens\HomeScreen.ts (profile chip is now a button → picker)
- C:\Users\user\light_defense_game\src\services\Ranking.ts · LocalRanking.ts · src\ui\ResultSheet.ts · src\ui\screens\RankingScreen.ts (`avatarId` on records + 32 px face in rows)
- C:\Users\user\light_defense_game\src\ui\HistoryNav.ts (back closes the picker) · src\ui\UiRoot.ts · src\ui\screens.css
- C:\Users\user\light_defense_game\tests\avatars.test.ts
- C:\Users\user\light_defense_game\reference\Character_Portraits_512_v1\ and reference\Profile_Avatar_Pack\_incoming\vector-animals-26-1201-0007\ (committed as delivered, zips excluded)
- CLAUDE.md §4/§5, docs\skill\…\characters.md · screens-and-services.md · world-and-story.md, docs\DECISION_LOG.md, docs\plan\character-names-26-1201.md (your 08:13 version, as-is)

■ Report (LIVE after this commit)
1. Tapping the home profile chip opens the "프로필 사진 고르기" sheet with 23 tiles.
   - "친구들" (13): 루미 · 토리 · 도토 · 노월, then 포리 · 동동 · 단이 · 올리 · 모미 · 반디 · 츄리 · 우루 · 밤피.
   - "게스트 동물" (10): 너구리 · 여우 · 사슴 · 사자 · 양 · 펭귄 · 병아리 · 유니콘 · 기린 · 거북.
   - Each tile is a round face with its name under it. Portrait layout shows 4 columns; landscape and PC show 7. The grid scrolls inside the sheet, and the selected tile gets an amber ring.
2. Locks follow 1201-0750 §3:
   - Tori unlocks after rescuing Tori, Doto after rescuing Doto.
   - Nowol unlocks after calming her once. This is detected by the `cut-nowol` highlight being seen.
   - A locked tile is dimmed with a lock. Tapping it shows "토리를 되찾으면 열려요" / "도토를 되찾으면 열려요" / "노월을 진정시키면 열려요".
   - Demo "모두 열기" unlocks everything. Showcase mode will hook into the same `showcase` flag later.
3. Display:
   - The home chip shows the chosen face.
   - 지난 밤들 ranking rows show a 32 px face. New records save `avatarId`; old records show the face of the keeper they used.
   - Before anything is chosen (or if the stored pick is locked), the chosen keeper's face is shown.
4. Image treatment, per Ryan 12-01: not full body.
   - Each image is moved so the face sits in the centre of the circle, with a slight zoom in or out per image. Each is baked to 192 px WebP; all 23 total about 176 KB.
   - Sources: game portraits (Lumi, Tori, Doto), `reference/Nowol_Pack/witch_calmed.png` (the eyes-closed calm Nowol, which is the source of witch frame 6), the 9 GPT portraits and the 10 guest animal images. Originals are untouched.
   - No review step, as instructed.
5. 레서판다 is now 단이 Dani everywhere: tile label, docs and CLAUDE.md. The preset id stays `redpanda`, and the source file `rubi_red_panda.png` is not renamed.
6. Not done yet: "내 사진" (device photo, 1130-1703 §A.1) is the next step. The storage shape is ready to extend.
   - The rest of 1130-1703 (profile sheet with records, showcase mode, name prompt, ranking v4) is also not started.
7. Checks:
   - vitest: lock rules, unlock-all, storage normalise, 23 baked files, `avatarId` kept in records.
   - Real tap/mouse input on phone portrait, phone landscape and PC: opening, locked hint, picking 펭귄, home chip and ranking row update.
   - Acceptance 47/47.
