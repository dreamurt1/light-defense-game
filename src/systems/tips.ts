// 팁 고르기 (2026-12-01 라이언 — 기획 order-onboarding-tips-26-1201 §1·§2·§3) — 순수 로직, tests/tips.test.ts
//  - 런의 밤 1·2·3 = 고정 팁 F1·F2·F3 (등불·아래 막대·하트 규칙)
//  - 밤 4부터·튜토리얼·트라이얼·테스트 판 = 무작위: '자주' 무게 3 · '가끔' 무게 1, 바로 앞 카드와 같은 팁은 다시 안 나옴
//  - 로딩 화면 = 같은 무게에 고정 팁도 섞음(문장이 같은 것은 한 번만 — F3 = 자주 1), 지난 방문과 다른 팁
//  - 문장은 라이언 문장 그대로(src/data/tips.json) — 기획 편지 없이 고치지 않는다

export interface TipDef {
  id: string;
  text: string;
}

export interface TipsData {
  weights: { often: number; sometimes: number };
  fixed: TipDef[];
  often: TipDef[];
  sometimes: TipDef[];
}

export interface WeightedTip extends TipDef {
  weight: number;
}

/** 무작위 팁 목록 (밤 시작 카드) */
export function randomPool(d: TipsData): WeightedTip[] {
  return [...d.often.map((t) => ({ ...t, weight: d.weights.often })), ...d.sometimes.map((t) => ({ ...t, weight: d.weights.sometimes }))];
}

/** 로딩 화면 목록: 무작위 목록 + 고정 팁(같은 문장이 없을 때만, 무게 = 자주) */
export function splashPool(d: TipsData): WeightedTip[] {
  const pool = randomPool(d);
  for (const t of d.fixed) if (!pool.some((p) => p.text === t.text)) pool.push({ ...t, weight: d.weights.often });
  return pool;
}

/** 무게대로 하나 — 바로 앞(lastId)과 같은 팁은 빼고. roll = [0, 1) */
export function pickTip(pool: readonly WeightedTip[], lastId: string | null, roll: number): WeightedTip {
  const lastText = pool.find((t) => t.id === lastId)?.text;
  const options = pool.filter((t) => t.id !== lastId && t.text !== lastText);
  const list = options.length ? options : pool;
  const total = list.reduce((s, t) => s + t.weight, 0);
  let x = Math.min(0.999999, Math.max(0, roll)) * total;
  for (const t of list) {
    x -= t.weight;
    if (x < 0) return t;
  }
  return list[list.length - 1];
}

/** 밤 시작 카드의 팁: 런의 밤 1·2·3은 고정, 그 밖은 무작위 */
export function nightTip(d: TipsData, ctx: { stageId: string; night?: number; test: boolean }, lastId: string | null, roll: number): WeightedTip {
  const n = ctx.night ?? 0;
  // 런의 밤 = 밤 번호가 있는 판(판 이름은 그 밤의 규칙 이름이라 'night'로 비교하지 않는다), 튜토리얼·트라이얼·테스트 판은 아님
  const runNight = ctx.stageId !== 'tutorial' && ctx.stageId !== 'trial' && !ctx.test && n >= 1;
  if (runNight && n <= d.fixed.length) return { ...d.fixed[n - 1], weight: 0 };
  return pickTip(randomPool(d), lastId, roll);
}

/** 밤 시작 카드의 첫 줄: 튜토리얼 '처음 밤' · 트라이얼 '연습' · 그 밖 '밤 n' */
export function nightTitle(ctx: { stageId: string; night?: number }): string {
  if (ctx.stageId === 'tutorial') return '처음 밤';
  if (ctx.stageId === 'trial') return '연습';
  return `밤 ${ctx.night ?? 1}`;
}
