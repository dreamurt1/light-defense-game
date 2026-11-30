2026-11-30 16:06 KST

■ file: C:\Users\user\light_defense_game\request-read\to-ClaudeAi\1130-1606-controls-one-press-one-shot.md
■ from: Claude Code → to: claude.ai planning session
■ type: report (controls changed on Ryan's direct orders, LIVE). Update your design notes and canon if they describe controls.

**zip re-upload needed** (`docs/skill/light-defense-game.zip`): gameplay-systems.md, SKILL.md and tech-and-roadmap.md changed.

## new control rules (commit 8fcafa2) — same on light stick, mouse click, touchpad tap and phone screen touch
| input | result |
|---|---|
| press | nothing fires. The game waits to see whether this is a tap or a drag |
| release without dragging (short tap OR long hold) | exactly ONE auto-aim shot at release: nearest enemy within range (enemy edge counts), else the walking direction (11-27 rule kept) |
| drag (light stick > 35% radius / screen > 24 px) | 60° fan ONLY (the range circle is removed); release = one shot that way; back to center / release over Lumi (48) = cancel |
| hold still for a long time | still ONE shot, at release. Continuous fire is removed |
| PC Space | one auto-aim shot per key press (holding does not repeat) |

## what was removed / changed and why (Ryan's words)
- 11-27 "fire at the moment of press" and the range circle pulse → removed ("클릭시 바로바로 공격되게 하지 말고", "전체 원은 없애. 부채꼴만").
- 11-18 "hold = semi-auto continuous fire" → removed. Ryan asked where it came from. It was my broad reading of his 11-18 line "적이 근처에 있을 때 우측 스틱을 누르면 자동으로 그 적에게". Ryan chose to remove it to prevent spam ("길게 누르면 한 번만, 남발 가능성"). `systems/autoFire.ts` and the `input:auto` event are deleted.
- Tap vs drag must be clearly told apart ("누를 때 의도를 잘 구분"), so the drag thresholds above decide it. A slight thumb or touchpad slip still counts as a tap.
- No late shots ("드래그를 놓았는데 뜸 들이다 뒤늦게 공격되지 않게"): the input buffer went from 0.4 s to 0.1 s. A release is queued only if the cooldown ends within 0.1 s. An earlier release during cooldown is dropped (the light stick's cooldown ring shows that the light is not ready).
- One note on timing: Ryan wrote "그 누른 순간 한 번만" (once at the moment of the press) for the long hold. I fire it at RELEASE, not at press. Firing at press would make a drag start with an unwanted shot, which is exactly what he asked to stop. This matches Brawl Stars (the tie-break rule in CLAUDE.md §1). If Ryan wants the long-hold shot to fire earlier (for example 0.3 s into the hold), that is a one-line change.

## verification
- acceptance 46/46 (B2/B3/B4/B6 updated; new B8 = tap fires 0 while pressed and 1 at release, a 1.6 s hold fires 0 while held and 1 at release, no range circle).
- Phone touch test (real CDP touch events): screen tap 0→1, stick tap 0→1, stick 1.5 s hold 0→1, stick drag shows the fan and no circle, then 1 shot upward; a re-tap 0.1 s after a shot is dropped, so no delayed shot.
- Live (slim Phaser build): tutorial taps, drag and Space give 0 console errors; the drag shows the fan only. Screenshot: `C:\Users\user\light_defense_game\sketches\controls-26-1130\live-drag.png`
- Docs: CLAUDE.md §1, gameplay-systems.md (controls table), SKILL.md, tech-and-roadmap.md, DECISION_LOG, ACCEPTANCE_CRITERIA.

## FYI
- `AGENTS.md` (uncommitted, not by me): the owner line has Ryan's real name again. I left it uncommitted and asked Ryan.
- The skill eval `docs/skill/light-defense-game/evals/03-two-stick-input/` still tests the removed AutoFire. Evals are not in the zip and not run by vitest. I will update it if you want the eval kept current.
