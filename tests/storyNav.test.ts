import { describe, expect, it } from 'vitest';
import { keyIntent, slideSign, storyMove, swipeIntent } from '../src/systems/storyNav';

// 2026-11-30 라이언(다시 정리한 판 + 23:3x 밀기 방향 정정): 이야기 카드 좌우로 넘기기
const N = 6;

describe('이야기 카드 넘기기 — 입력 → 할 일', () => {
  it('가운데 카드: 이전·다음으로 미끄러진다', () => {
    expect(storyMove('next', 2, N)).toEqual({ kind: 'go', to: 3, dir: 1 });
    expect(storyMove('swipe-next', 2, N)).toEqual({ kind: 'go', to: 3, dir: 1 });
    expect(storyMove('prev', 2, N)).toEqual({ kind: 'go', to: 1, dir: -1 });
    expect(storyMove('swipe-prev', 2, N)).toEqual({ kind: 'go', to: 1, dir: -1 });
  });

  it('첫 카드에서 이전(왼쪽 → 오른쪽 밀기·A·←·Backspace) = 안내 없이 홈 화면', () => {
    expect(storyMove('prev', 0, N)).toEqual({ kind: 'home' });
    expect(storyMove('swipe-prev', 0, N)).toEqual({ kind: 'home' });
  });

  it('마지막 카드에서 다음(오른쪽 → 왼쪽 밀기·D·→·스페이스) = 안내 없이 튜토리얼 판', () => {
    expect(storyMove('swipe-next', N - 1, N)).toEqual({ kind: 'done' });
    expect(storyMove('next', N - 1, N)).toEqual({ kind: 'done' });
  });

  it('ESC·가장자리 당기기·뒤로가기 = 어느 카드에서든 확인 창', () => {
    for (let i = 0; i < N; i++) expect(storyMove('home', i, N)).toEqual({ kind: 'ask-home' });
  });
});

describe('밀기 판정 — 손가락을 오른쪽 → 왼쪽으로 밀면 다음, 왼쪽 → 오른쪽이면 이전 (손 방향 = 가는 카드 방향)', () => {
  it('카드 칸 폭의 18% 넘게 밀면 넘김, 모자라면 제자리', () => {
    expect(swipeIntent(-80, 0, 400)).toBe('swipe-next');
    expect(swipeIntent(80, 0, 400)).toBe('swipe-prev');
    expect(swipeIntent(60, 0, 400)).toBeNull();
  });

  it('짧아도 빠르게 튕기면 넘김(30px 넘게)', () => {
    expect(swipeIntent(40, 0.8, 400)).toBe('swipe-prev');
    expect(swipeIntent(-40, -0.8, 400)).toBe('swipe-next');
    expect(swipeIntent(-20, -1.2, 400)).toBeNull();
  });

  it('카드는 손가락이 민 쪽으로 미끄러진다: 다음 = 왼쪽으로 나가고 새 카드는 오른쪽에서, 이전 = 오른쪽으로 나가고 새 카드는 왼쪽에서', () => {
    expect(slideSign(1)).toBe(-1);
    expect(slideSign(-1)).toBe(1);
    // 오른쪽 → 왼쪽(dx < 0)으로 밀면 다음 카드로, 지금 카드는 손가락처럼 왼쪽으로 나간다 (반대도 같게)
    for (const dx of [-80, 80]) {
      const m = storyMove(swipeIntent(dx, 0, 400)!, 2, N);
      expect(m.kind).toBe('go');
      if (m.kind === 'go') expect(slideSign(m.dir)).toBe(Math.sign(dx));
    }
  });
});

describe('키보드', () => {
  const k = (key: string, code = '') => keyIntent({ key, code });
  it('← · A · Backspace = 이전, → · D · 스페이스 · 엔터 = 다음, ESC = 홈(확인 창)', () => {
    expect(k('ArrowLeft')).toBe('prev');
    expect(k('Backspace')).toBe('prev');
    expect(k('ㅁ', 'KeyA')).toBe('prev'); // 한글 자판에서도 자리로
    expect(k('ArrowRight')).toBe('next');
    expect(k('ㅇ', 'KeyD')).toBe('next');
    expect(k(' ', 'Space')).toBe('next');
    expect(k('Enter')).toBe('next');
    expect(k('Escape')).toBe('home');
    expect(k('x', 'KeyX')).toBeNull();
  });
});
