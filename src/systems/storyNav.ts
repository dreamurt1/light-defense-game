// 이야기 카드 넘기기 규칙 (2026-11-30 라이언 — 다시 정리한 판) — 순수 로직, tests/storyNav.test.ts
//  - 카드는 좌우로 미끄러지듯 넘어간다. 손가락을 오른쪽 → 왼쪽으로 밀기 · D · → · 스페이스(· 엔터) = 다음 카드(마지막 카드면 안내 없이 튜토리얼 판),
//    왼쪽 → 오른쪽으로 밀기 · A · ← · Backspace = 이전 카드(첫 카드면 안내 없이 홈 화면)
//    (2026-11-30 23:3x 라이언 정정: 넘기는 손 방향과 가는 카드 방향이 맞게 — 카드는 손가락을 따라 밀려 나가고, 다음 카드는 오른쪽에서·이전 카드는 왼쪽에서 들어온다)
//    화면 맨 가장자리(EdgeSwipe.EDGE 24px)에서 시작한 터치는 넘기기에 쓰지 않는다 — 그 자리는 아래 확인 창(뒤로가기) 몫.
//  - ESC · 화면 맨 가장자리 당기기 · 브라우저/휴대폰 뒤로 = '홈 화면으로 돌아갈까요?' 확인 창(실수 막기), 한 번 더 하면 홈 (ui/Story.ts·HistoryNav)

export type StoryInput = 'prev' | 'next' | 'swipe-prev' | 'swipe-next' | 'home';
export type StoryMove = { kind: 'go'; to: number; dir: 1 | -1 } | { kind: 'home' } | { kind: 'done' } | { kind: 'ask-home' };

/** 입력 하나 → 할 일 (index = 지금 카드, count = 카드 수). home(ESC 등) = 확인 창 */
export function storyMove(input: StoryInput, index: number, count: number): StoryMove {
  if (input === 'home') return { kind: 'ask-home' };
  if (input === 'prev' || input === 'swipe-prev') return index <= 0 ? { kind: 'home' } : { kind: 'go', to: index - 1, dir: -1 };
  if (index >= count - 1) return { kind: 'done' };
  return { kind: 'go', to: index + 1, dir: 1 };
}

/** 이만큼(카드 칸 폭 대비) 넘게 밀거나, 빠르게(px/ms) 일정 거리 넘게 튕기면 넘김 — 제안 */
export const SWIPE_RATIO = 0.18;
export const SWIPE_FAST = 0.5;
export const SWIPE_MIN_PX = 30;

/** 손가락을 뗄 때 넘길지: 오른쪽 → 왼쪽으로 민 것(dx < 0) = 다음, 왼쪽 → 오른쪽 = 이전, 모자라면 null(제자리) */
export function swipeIntent(dx: number, vx: number, width: number): 'swipe-prev' | 'swipe-next' | null {
  const far = Math.abs(dx) > width * SWIPE_RATIO;
  const fast = Math.abs(vx) > SWIPE_FAST && Math.abs(dx) > SWIPE_MIN_PX;
  if (!far && !fast) return null;
  return dx < 0 ? 'swipe-next' : 'swipe-prev';
}

/** 넘김 방향 → 지금 카드가 나가는 쪽: 다음(+1) = 왼쪽(-1)으로 나가고 새 카드는 오른쪽에서, 이전(-1) = 오른쪽(+1)으로 나가고 새 카드는 왼쪽에서 (손가락이 민 쪽과 같게) */
export function slideSign(dir: 1 | -1): 1 | -1 {
  return dir === 1 ? -1 : 1;
}

/** 키 → 입력 (글자는 자판 배열과 상관없이 자리(code)로 — 한글 자판에서도 A·D) */
export function keyIntent(e: { key: string; code: string }): 'prev' | 'next' | 'home' | null {
  if (e.key === 'Escape') return 'home';
  if (e.key === 'ArrowLeft' || e.key === 'Backspace' || e.code === 'KeyA') return 'prev';
  if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ' || e.code === 'Space' || e.code === 'KeyD') return 'next';
  return null;
}
