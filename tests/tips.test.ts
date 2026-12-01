import { describe, expect, it } from 'vitest';
import { GameData } from '../src/data';
import { nightTip, nightTitle, pickTip, randomPool, splashPool } from '../src/systems/tips';

// 2026-12-01 라이언 — 기획 order-onboarding-tips-26-1201 §1·§2·§3
const T = GameData.tips;
const all = [...T.fixed, ...T.often, ...T.sometimes];

describe('팁 목록 (라이언 문장 그대로)', () => {
  it('고정 3 · 자주 15 · 가끔 6, 무게 3 : 1, id가 겹치지 않음', () => {
    expect([T.fixed.length, T.often.length, T.sometimes.length]).toEqual([3, 15, 6]);
    expect(T.weights).toEqual({ often: 3, sometimes: 1 });
    expect(new Set(all.map((t) => t.id)).size).toBe(all.length);
  });

  it('고정 팁 1·2·3 문장', () => {
    expect(T.fixed.map((t) => t.text)).toEqual([
      '등불을 켜야 중앙 빛이 차요. 중앙만 지키면 중앙 빛은 오르지 않아요.',
      '아래 막대 — 하트: 남은 기회 · HP: 루미의 몸 · LP: 내 빛 · 가운데: 중앙 빛',
      '루미가 쓰러지거나 중앙 빛이 꺼지면 하트를 하나 써요. 하트가 다 닳으면 밤이 끝나요.',
    ]);
  });

  it('노월·자비·길 결과·금지어가 없다', () => {
    for (const t of all) {
      expect(t.text, t.id).not.toMatch(/노월|자비|지키는 길|넓히는 길|죽|처치|킬|실패/);
    }
  });
});

describe('밤 시작 카드', () => {
  it('런의 밤 1·2·3 = 고정 팁, 밤 4부터 = 무작위', () => {
    for (const n of [1, 2, 3]) expect(nightTip(T, { stageId: 'night', night: n, test: false }, null, 0.5).id).toBe(`f${n}`);
    // 런의 판 이름은 그 밤의 규칙 이름(예: 맵 id)이어도 밤 번호로 판단
    expect(nightTip(T, { stageId: 'A1', night: 2, test: false }, null, 0.5).id).toBe('f2');
    expect(nightTip(T, { stageId: 'night', night: 4, test: false }, null, 0.5).id).toMatch(/^[os]\d+$/);
  });

  it('튜토리얼·트라이얼·테스트 판(밤 n 체험)은 늘 무작위', () => {
    expect(nightTip(T, { stageId: 'tutorial', test: false }, null, 0.1).id).toMatch(/^[os]/);
    expect(nightTip(T, { stageId: 'trial', test: true }, null, 0.1).id).toMatch(/^[os]/);
    expect(nightTip(T, { stageId: 'night', night: 1, test: true }, null, 0.1).id).toMatch(/^[os]/);
  });

  it('첫 줄: 튜토리얼 = 처음 밤 · 트라이얼 = 연습 · 그 밖 = 밤 n', () => {
    expect(nightTitle({ stageId: 'tutorial' })).toBe('처음 밤');
    expect(nightTitle({ stageId: 'trial' })).toBe('연습');
    expect(nightTitle({ stageId: 'night', night: 7 })).toBe('밤 7');
  });
});

describe('무게대로 고르기', () => {
  const pool = randomPool(T);
  it('자주 3 : 가끔 1 — 고르게 굴리면 팁 하나당 3 : 1', () => {
    const count = new Map<string, number>();
    const N = 51 * 40; // 무게 합 51의 배수
    for (let i = 0; i < N; i++) {
      const t = pickTip(pool, null, (i + 0.5) / N);
      count.set(t.id, (count.get(t.id) ?? 0) + 1);
    }
    expect(count.get('o2')).toBe(120);
    expect(count.get('s3')).toBe(40);
    expect(count.size).toBe(21);
  });

  it('바로 앞 팁은 다시 안 나온다 (같은 문장도)', () => {
    for (let i = 0; i < 200; i++) {
      const roll = i / 200;
      expect(pickTip(pool, 'o5', roll).id).not.toBe('o5');
    }
    const sp = splashPool(T);
    for (let i = 0; i < 200; i++) expect(pickTip(sp, 'o1', i / 200).text).not.toBe(T.often[0].text);
  });

  it('로딩 화면 목록 = 무작위 21 + 고정 F1·F2 (F3는 자주 1과 같은 문장이라 한 번만)', () => {
    const sp = splashPool(T);
    expect(sp).toHaveLength(23);
    expect(sp.filter((t) => t.text === T.fixed[2].text)).toHaveLength(1);
    expect(sp.find((t) => t.id === 'f1')?.weight).toBe(3);
  });

  it('index.html에 빌드 때 팁 목록이 들어갈 자리가 있다 (vite splash-tips)', () => {
    const html = Object.values(import.meta.glob('../index.html', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>)[0];
    expect(html).toContain('<!-- splash-tips -->');
    expect(html).toContain('ld.splashTip.v1');
  });
});
