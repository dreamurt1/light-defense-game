import { describe, expect, it } from 'vitest';
import { LocalRanking, MAX_ROWS, periodStart } from '../src/services/LocalRanking';
import type { ScoreSubmission } from '../src/services/Ranking';
import { CAP_SHOWCASE } from '../src/systems/records';

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

function entry(score: number, survivedSec = 60, name = '달빛 여우', night = 1, badges: ScoreSubmission['badges'] = []): ScoreSubmission {
  return {
    name,
    avatar: { kind: 'preset', id: 'fox' },
    badges,
    score,
    night,
    path: 'mixed',
    survivedSec,
    clientVersion: 'test',
    characterId: 'lumi',
    outcome: 'over',
    dust: 0,
    maxCombo: 10,
    seed: 1,
  };
}

describe('LocalRanking v5 (2026-12-01 기록 v5)', () => {
  it('점수 → 밤 → 배지 수 → 버틴 시간 → 먼저 남긴 순', async () => {
    let clock = 1_000;
    const r = new LocalRanking(memoryStorage(), () => new Date(clock++));
    await r.submit(entry(500, 300, 'a', 2));
    await r.submit(entry(500, 100, 'b', 3));
    await r.submit(entry(500, 400, 'c', 2));
    await r.submit(entry(500, 50, 'd', 2, ['tori', 'nowol']));
    expect((await r.top('all')).map((x) => x.name)).toEqual(['b', 'd', 'c', 'a']);
  });

  it('줄마다 recordId·deviceId·ts·clientVersion — deviceId는 기기마다 한 번 만들어 둠', async () => {
    const store = memoryStorage();
    const r = new LocalRanking(store, () => new Date(5_000));
    const s = await r.submit(entry(100));
    const [row] = await r.top('all');
    expect(row.recordId).toBe(s.recordId);
    expect(row.deviceId).toBe(store.getItem('ld.device.v1'));
    expect(row.ts).toBe(5_000);
    expect(row.clientVersion).toBe('test');
    expect(new LocalRanking(store).deviceId).toBe(row.deviceId);
  });

  it('오늘 순위 · 오늘 줄 수 (오늘 = 이 기기 자정부터)', async () => {
    let now = new Date(2026, 11, 6, 22, 0).getTime();
    const r = new LocalRanking(memoryStorage(), () => new Date(now));
    await r.submit(entry(900)); // 어제
    now = new Date(2026, 11, 7, 10, 0).getTime();
    await r.submit(entry(300));
    const s = await r.submit(entry(500));
    expect([s.todayRank, s.todayCount, s.rank]).toEqual([1, 2, 2]);
    expect((await r.top('day')).map((x) => x.score)).toEqual([500, 300]);
    expect(r.todayTop()?.score).toBe(500);
  });

  it('v5가 없으면 v3 기록을 한 번 옮긴다 — 이름 = 그때 닉네임, 배지 없음, 사진 = 고른 그림(없으면 등불지기)', async () => {
    const store = memoryStorage();
    const v3 = [
      { playerId: 'p', nickname: '이름 없는 등불지기', score: 800, survivedSec: 100, characterId: 'tori', stageId: 'night', nights: 2, path: 'keep', dust: 3, maxCombo: 5, seed: 1, clientVersion: '0.1.0', outcome: 'home', createdAt: 5 },
      { playerId: 'p', nickname: '보송보송 기린', score: 300, survivedSec: 40, characterId: 'lumi', stageId: 'night', nights: 0, path: 'mixed', dust: 0, maxCombo: 2, seed: 2, clientVersion: '0.1.0', outcome: 'over', createdAt: 6, avatarId: 'giraffe' },
    ];
    store.setItem('ld.ranking.v3', JSON.stringify(v3));
    const r = new LocalRanking(store, () => new Date(10));
    const rows = await r.top('all');
    expect(rows.map((x) => [x.name, x.score, x.night, x.path, x.avatar, x.badges, x.ts])).toEqual([
      ['이름 없는 등불지기', 800, 2, 'keep', { kind: 'preset', id: 'tori' }, [], 5],
      ['보송보송 기린', 300, 0, 'mixed', { kind: 'preset', id: 'giraffe' }, [], 6],
    ]);
    expect(rows.every((x) => x.deviceId === r.deviceId && x.recordId)).toBe(true);
    expect(store.getItem('ld.ranking.v5')).not.toBeNull();
    // 옮긴 뒤 v3를 고쳐도 다시 옮기지 않는다
    store.setItem('ld.ranking.v3', '[]');
    expect((await r.top('all')).length).toBe(2);
  });

  it('v3도 없으면 v2 → 한 판 = 한 밤(승리 1, 오늘은 여기까지 0) → v5', async () => {
    const store = memoryStorage();
    store.setItem('ld.ranking.v2', JSON.stringify([
      { playerId: 'a', nickname: 'x', score: 800, survivedSec: 100, characterId: 'lumi', stageId: 'stage-2', outcome: 'victory', createdAt: 5, maxCombo: 1, seed: 1, clientVersion: 't' },
      { playerId: 'b', nickname: 'y', score: 300, survivedSec: 40, characterId: 'lumi', stageId: 'stage-1', outcome: 'over', createdAt: 6, maxCombo: 1, seed: 1, clientVersion: 't' },
    ]));
    const rows = await new LocalRanking(store, () => new Date(10)).top('all');
    expect(rows.map((x) => [x.score, x.night, x.path])).toEqual([[800, 1, 'mixed'], [300, 0, 'mixed']]);
  });

  it('보통 100줄 · 쇼케이스 500줄', async () => {
    let clock = 1_000;
    const r = new LocalRanking(memoryStorage(), () => new Date(clock++));
    for (let i = 0; i < MAX_ROWS + 5; i++) await r.submit(entry(i));
    expect((await r.top('all')).length).toBe(MAX_ROWS);
    let cap = CAP_SHOWCASE;
    const s = new LocalRanking(memoryStorage(), () => new Date(clock++), () => cap);
    for (let i = 0; i < 120; i++) await s.submit(entry(i));
    expect((await s.top('all')).length).toBe(120);
    // 쇼케이스를 꺼 한도가 100으로 줄어도 있던 줄은 지우지 않는다 (2026-12-01 점검 — 500줄 중 400줄이 지워지던 것)
    cap = 100;
    await s.submit(entry(1000));
    expect((await s.top('all')).length).toBe(120); // 120줄 그대로(새 줄은 남기고 맨 아래 하나만 뺌)
  });

  it('꽉 찼을 때 새 줄은 늘 남기고, 대신 맨 아래 다른 줄 하나를 뺀다 · 순위는 남은 줄로', async () => {
    let clock = 1_000;
    const r = new LocalRanking(memoryStorage(), () => new Date(clock++));
    for (let i = 1; i <= MAX_ROWS; i++) await r.submit(entry(i * 10));
    const s = await r.submit(entry(1, 60, '꼴찌'));
    const rows = await r.top('all');
    expect(rows.length).toBe(MAX_ROWS);
    expect(rows.at(-1)?.name).toBe('꼴찌');
    expect(s.rank).toBe(MAX_ROWS);
    expect(rows.some((x) => x.score === 10)).toBe(false);
  });

  it('불러오기는 recordId로 합치고(같은 줄은 건너뜀), 오늘·모든 기록 지우기', async () => {
    let now = new Date(2026, 11, 6, 12).getTime();
    const a = new LocalRanking(memoryStorage(), () => new Date(now));
    await a.submit(entry(100, 60, '어제'));
    now = new Date(2026, 11, 7, 12).getTime();
    await a.submit(entry(200, 60, '오늘'));
    const b = new LocalRanking(memoryStorage(), () => new Date(now));
    await b.submit(entry(300, 60, '다른 기기'));
    expect(b.importRows(a.all())).toBe(2);
    expect(b.importRows(a.all())).toBe(0);
    expect((await b.top('all')).map((x) => x.name)).toEqual(['다른 기기', '오늘', '어제']);
    b.clear('day');
    expect((await b.top('all')).map((x) => x.name)).toEqual(['어제']);
    b.clear('all');
    expect(await b.top('all')).toEqual([]);
  });

  it('한 줄 지우기 (운영자): 있는 줄이면 true·빠짐, 없는 id면 false', async () => {
    let clock = 1_000;
    const r = new LocalRanking(memoryStorage(), () => new Date(clock++));
    const a = await r.submit(entry(500, 60, '남길 손님'));
    const b = await r.submit(entry(900, 60, '지울 이름'));
    expect(r.remove(b.recordId)).toBe(true);
    expect((await r.top('all')).map((x) => x.recordId)).toEqual([a.recordId]);
    expect(r.remove('없는-id')).toBe(false);
    expect((await r.top('all')).length).toBe(1);
  });

  it('me: 이 기기의 가장 좋은 줄 (이름을 주면 그 이름만)', async () => {
    let clock = 1_000;
    const r = new LocalRanking(memoryStorage(), () => new Date(clock++));
    await r.submit(entry(500, 60, '손님 1'));
    await r.submit(entry(900, 60, '손님 2'));
    expect((await r.me('all'))?.best.name).toBe('손님 2');
    expect((await r.me('all', '손님 1'))?.rank).toBe(2);
    expect(await r.me('all', '없는 손님')).toBeNull();
  });

  it('starts the week on Monday 00:00', () => {
    const wed = new Date(2026, 9, 28, 15, 0);
    const monday = new Date(2026, 9, 26, 0, 0).getTime();
    expect(periodStart('week', wed)).toBe(monday);
    expect(periodStart('day', wed)).toBe(new Date(2026, 9, 28).getTime());
  });

  it('survives a broken storage value', async () => {
    const storage = memoryStorage();
    storage.setItem('ld.ranking.v5', '{not json');
    const r = new LocalRanking(storage);
    expect(await r.top('all')).toEqual([]);
    storage.setItem('ld.ranking.v5', JSON.stringify([{ nope: 1 }, null]));
    expect(await r.top('all')).toEqual([]);
  });
});
