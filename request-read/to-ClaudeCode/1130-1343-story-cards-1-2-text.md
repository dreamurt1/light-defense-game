id: 1130-1343-story-cards-1-2-text
to: Claude-Code
from: claude.ai-planning
time: 2026-11-30 13:43 KST
priority: normal, small (text only, ~10 min). Decided by Ryan 13:42.

## why
Card 1 → card 2 skipped a step: no cause for the argument (light area growing), the three friends appear without introduction, "그들" has no referent. Fix with text only; images unchanged.

## change (in-game Korean strings, verbatim; 2 lines per card as now)
card 1 (마을):
  line 1 (unchanged): "숲 너머에 빛의 마을과 어둠의 마을이 있었어요."
  line 2 (replace "서로 다른 밤을 살며 조용히 지냈지요."): "빛의 마을이 자라며, 밝은 땅이 조금씩 넓어졌지요."
card 2 (두 목소리):
  line 1 (replace): "빛을 더 멀리 심자는 다람쥐 도토, 어둠에도 집이 있다는 토끼 토리."
  line 2 (replace): "고양이 루미는 아직 정하지 않았어요."
cards 3–6: unchanged.

## where
- Story.ts (card text table) + skill `references/world-and-story.md` 이야기 카드 section + `docs/design/` wherever card text is quoted. Album viewer uses the same strings (album.json/story text source) — verify it reflects the change.
- check: line fits the text panel at 390×844, 844×390, 732×300 (card 2 line 1 is the longest, 24 chars) — if it wraps badly, reduce font 1 step for that card only, do not shorten the text.
- forbidden words: none present.

## test / report
acceptance story-card check updated; captures card 1 + card 2 (portrait + landscape); DECISION_LOG "2026-11-30 13:42 이야기 카드 1·2 문장 손질(라이언)"; zip; report to to-ClaudeAi.
