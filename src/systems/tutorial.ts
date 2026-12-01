// 튜토리얼 단계 (순수 로직, 2026-11-13 라이언: 처음 하는 유저는 튜토리얼을 꼭 거친다).
// 단계마다 안내 문구, 들어갈 때 낼 것(spawn), 넘어가는 조건(until)이 있다. 마지막 단계를 넘기면 끝.
export type TutorialSignal = 'walked' | 'retreated' | 'lit' | 'rescued' | 'mercy' | 'upset' | 'itemUsed';
export type TutorialSpawn = 'bat' | 'frog' | 'owl' | 'item' | null;

export interface TutorialStep {
  text: string;
  /** 안내 아래 작은 줄 (2026-11-24 — 5단계: 두 길이 첫 아침 전에 한 번 설명되게) */
  sub?: string;
  spawn: TutorialSpawn;
  until: readonly TutorialSignal[];
}

export const TUTORIAL_STEPS: readonly TutorialStep[] = [
  { text: '왼쪽 스틱으로 걸어 봐요 (PC: WASD)', spawn: null, until: ['walked'] },
  // 2026-12-01: 11-30 조작(한 번 누름 = 한 발, 길게 눌러도 연속 발사 없음)에 맞게 — 문장은 팁 s6(라이언)과 같게
  { text: '오른쪽 스틱을 한 번 누르면 가까운 쪽으로 한 발, 끌면 원하는 방향으로 쏴요 (PC: 클릭 · 스페이스). 박쥐를 돌려보내요', spawn: 'bat', until: ['retreated'] },
  // 2026-12-01 라이언(기획 §4): 왜 켜는지 한 줄
  { text: '노란 화살표를 따라가 꺼진 등불에 빛을 보내 켜요', sub: '등불을 켜면 중앙 빛이 차고, 곁에선 LP가 회복돼요.', spawn: null, until: ['lit'] },
  { text: '빛을 잃은 친구에게 빛을 보내면 제 모습을 되찾아요', spawn: 'frog', until: ['rescued'] },
  // 2026-12-01 라이언(기획 §4): 자비로 이끄는 말 없이 — 결과는 플레이어가 스스로 알아간다
  { text: '지나가는 아이들은 싸울 뜻이 없어요. 어떻게 할지는 루미의 선택이에요.', spawn: 'owl', until: ['mercy', 'upset'] },
  { text: '반짝이는 아이템을 주워서 아래 칸을 눌러 써요 (PC: Q)', spawn: 'item', until: ['itemUsed'] },
];

export class TutorialScript {
  index = 0;

  constructor(private readonly steps: readonly TutorialStep[] = TUTORIAL_STEPS) {}

  get step(): TutorialStep | null {
    return this.steps[this.index] ?? null;
  }

  get total(): number {
    return this.steps.length;
  }

  get done(): boolean {
    return this.index >= this.steps.length;
  }

  /** 신호가 지금 단계의 조건이면 다음 단계로. @returns 넘어갔으면 true */
  signal(s: TutorialSignal): boolean {
    const step = this.step;
    if (!step || !step.until.includes(s)) return false;
    this.index += 1;
    return true;
  }
}
