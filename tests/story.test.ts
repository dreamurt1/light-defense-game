import { describe, expect, it } from 'vitest';
import { storyCard } from '../src/ui/Story';

// 이야기 카드 글·그림 (2026-11-30 13:42 라이언 — 카드 1·2 문장 손질, 그림 6장 모두 연결)
describe('이야기 카드', () => {
  it('카드 1·2는 손질한 문장 그대로', () => {
    expect(storyCard('villages').lines).toEqual(['숲 너머에 빛의 마을과 어둠의 마을이 있었어요.', '빛의 마을이 자라며, 밝은 땅이 조금씩 넓어졌지요.']);
    expect(storyCard('voices').lines).toEqual(['빛을 더 멀리 심자는 다람쥐 도토, 어둠에도 집이 있다는 토끼 토리.', '고양이 루미는 아직 정하지 않았어요.']);
  });

  it('6장 모두 그림이 있고, 글은 1~2줄 · 금지어 없음', () => {
    for (const kind of ['villages', 'voices', 'source', 'lost', 'shard', 'dawn']) {
      const c = storyCard(kind);
      expect(c.src, kind).toMatch(/^assets\/backgrounds\/story-0\d-[a-z-]+\.webp$/);
      expect(c.lines.length).toBeGreaterThanOrEqual(1);
      expect(c.lines.length).toBeLessThanOrEqual(2);
      for (const l of c.lines) expect(l).not.toMatch(/죽|처치|킬|실패/);
    }
  });
});
