id: 1201-0711-character-names-record
to: Claude-Code
from: claude.ai-planning
time: 2026-12-01 07:11 KST
priority: low — RECORD ONLY, no code work. Decided by Ryan 2026-12-01 07:0x.

## task
Record the official given names for the non-main characters. Remember them and use them in every future letter, doc and reply. Do NOT implement anything in the game yet; Ryan will send a separate instruction for where they appear (profile picker labels, speech bubbles, docs).

## names (code id stays unchanged; this is the display name)
| id | species | Korean | Roman |
|---|---|---|---|
| frog | 개구리 | 포리 | Pori |
| hedgehog | 고슴도치 | 동동 | Dongdong |
| redpanda | 레서판다 | 루비 | Rubi |
| owl | 올빼미 | 올리 | Olli |
| moth | 나방 | 모미 | Momi |
| firefly | 반딧불이 | 반디 | Bandi |
| bat | 박쥐 | 츄리 | Churi |
| werewolf | 웨어울프 | 우루 | Uru |
| vampire | 뱀파이어 | 밤피 | Bampi |
Existing: lumi 루미 Lumi · tori 토리 Tori · doto 도토 Doto · witch 노월 Nowol (unchanged).

## source of truth
`docs/plan/character-names-26-1201.md` (already in the repo, written by claude.ai 07:08).

## do now (docs only, no game code)
- Add the table to `docs/skill/light-defense-game/references/characters.md` (new column "이름" next to the species, or a short "이름표" block) and one line in `world-and-story.md` 캐릭터 section. Keep species words where they already appear; the name is an addition, not a replacement.
- DECISION_LOG: "2026-12-01 07:08 주민·호스틸·패시브 고유 이름(라이언): 포리·동동·루비·올리·모미·반디·츄리·우루·밤피".
- Commit with the next docs commit; zip re-upload at Ryan's usual timing.
- When Ryan names a species in an instruction, reply using "species(name)" form, e.g. 개구리(포리), so both of you stay aligned.

## do_not
- No string/UI changes in the game, no new tests, no deploy for this letter.
- Do not rename code ids, asset files or JSON keys.
