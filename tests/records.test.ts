// 기록 v5 · 내보내기·불러오기 (2026-12-01 10:50 라이언 — 기획 order-showcase-flow-export-qr §C)
import { describe, expect, it } from 'vitest';
import { compareRecords, exportFileName, exportPayload, exportRow, mergeRecords, parseImport, parseRecord, runBadges, todayRows, makeUuid, type RecordRow } from '../src/systems/records';
import { morningAfter, newRunData, recordNight, summarize, type NightOutcome } from '../src/systems/nightRun';

const row = (over: Partial<RecordRow> = {}): RecordRow => ({
  recordId: 'r1',
  deviceId: 'd1',
  name: '달빛 여우',
  avatar: { kind: 'preset', id: 'fox' },
  badges: [],
  score: 100,
  night: 1,
  path: 'mixed',
  survivedSec: 60,
  ts: 1000,
  clientVersion: '0.1.0',
  ...over,
});

describe('기록 v5 모양', () => {
  it('나중 온라인 문서와 같은 이름의 칸을 가진다 (이름을 바꾸지 않음)', () => {
    expect(Object.keys(row()).sort()).toEqual(['avatar', 'badges', 'clientVersion', 'deviceId', 'name', 'night', 'path', 'recordId', 'score', 'survivedSec', 'ts'].sort());
  });

  it('정렬: 점수 → 밤 → 배지 수 → 버틴 시간 → 먼저', () => {
    const rows = [row({ recordId: 'a', badges: ['tori'] }), row({ recordId: 'b', badges: ['tori', 'doto'] }), row({ recordId: 'c', night: 2 }), row({ recordId: 'd', score: 101 })];
    expect([...rows].sort(compareRecords).map((r) => r.recordId)).toEqual(['d', 'c', 'b', 'a']);
  });

  it('오늘 = 이 기기 자정부터', () => {
    const now = new Date(2026, 11, 7, 0, 30);
    const rows = [row({ recordId: 'y', ts: new Date(2026, 11, 6, 23, 59).getTime() }), row({ recordId: 't', ts: new Date(2026, 11, 7, 0, 0).getTime() })];
    expect(todayRows(rows, now).map((r) => r.recordId)).toEqual(['t']);
  });

  it('깨진 줄은 버리고, 모르는 배지·길은 걸러낸다', () => {
    expect(parseRecord(null)).toBeNull();
    expect(parseRecord({ recordId: 'x', name: 'n' })).toBeNull(); // 점수 없음
    const r = parseRecord({ recordId: 'x', name: '  손님  ', score: 12.4, badges: ['tori', 'boss', 'complete'], path: 'weird', avatar: { kind: 'preset', id: 'deer' } });
    expect(r).toMatchObject({ name: '손님', score: 12, badges: ['tori', 'complete'], path: 'mixed', avatar: { kind: 'preset', id: 'deer' }, night: 0 });
  });
});

describe('배지 (런에서)', () => {
  const o = (over: Partial<NightOutcome> = {}): NightOutcome => ({ outcome: 'victory', score: 100, survivedSec: 100, heartsLeft: 3, rescued: 0, retreated: 0, stationsLit: 0, maxCombo: 0, mercy: 0, itemsUsed: 0, ...over });
  const cfg = { maxHearts: 4, morningHeal: 0, completeLitStations: 1 };

  it('토리·도토를 되찾음 · 노월을 진정시킴 · 완전 승리가 한 번이라도', () => {
    expect(runBadges({ friendNights: {}, calmed: false, completes: 0 })).toEqual([]);
    expect(runBadges({ friendNights: { tori: 2, doto: 4 }, calmed: true, completes: 2 })).toEqual(['tori', 'doto', 'nowol', 'complete']);
  });

  it('런을 따라 쌓여 요약에 실린다', () => {
    let run = newRunData(1, 'lumi', 3);
    run = morningAfter(run, o({ outcome: 'complete' }), cfg);
    run = morningAfter(run, o({ friends: ['tori'] }), cfg);
    run = recordNight(run, o({ outcome: 'over', calmed: true }));
    const s = summarize(run, 'over', 'hearts', 50);
    expect(s.badges).toEqual(['tori', 'nowol', 'complete']);
    expect([s.calmed, s.completes]).toEqual([true, 1]);
  });
});

describe('기록 내보내기 · 불러오기', () => {
  it('내보낸 파일: 이름은 light-defense-records-YYYYMMDD.json, 내 사진은 루미 그림 자리로 · 작은 그림은 빠짐', () => {
    expect(exportFileName(new Date(2026, 11, 7, 15))).toBe('light-defense-records-20261207.json');
    const photo = row({ recordId: 'p', avatar: { kind: 'photo' }, photo: 'data:image/jpeg;base64,AAAA' });
    expect(exportRow(photo)).toEqual({ ...row({ recordId: 'p' }), avatar: { kind: 'preset', id: 'lumi' } });
    const file = exportPayload([photo, row()], new Date(5));
    expect(file).toMatchObject({ app: 'light-defense', kind: 'records', v: 5, exportedAt: 5 });
    expect(JSON.stringify(file)).not.toContain('data:image');
  });

  it('불러오기: 내보낸 파일·줄 배열 모두 받고, recordId가 같은 줄은 건너뜀', () => {
    const mine = [row({ recordId: 'a' }), row({ recordId: 'b' })];
    const text = JSON.stringify(exportPayload([row({ recordId: 'b', name: '다른 이름' }), row({ recordId: 'c' })], new Date(1)));
    const incoming = parseImport(text)!;
    const { rows, added } = mergeRecords(mine, incoming);
    expect(added).toBe(1);
    expect(rows.map((r) => r.recordId)).toEqual(['a', 'b', 'c']);
    expect(rows.find((r) => r.recordId === 'b')?.name).toBe('달빛 여우');
    expect(parseImport(JSON.stringify([row({ recordId: 'z' })]))?.length).toBe(1);
    expect(parseImport('{not json')).toBeNull();
    expect(parseImport('{"rows": 3}')).toBeNull();
  });

  it('불러온 줄에 그림이 들어 있어도 받지 않는다', () => {
    const text = JSON.stringify([{ ...row({ recordId: 'q', avatar: { kind: 'photo' } }), photo: 'data:image/png;base64,AAAA' }]);
    expect(parseImport(text)?.[0].photo).toBeUndefined();
  });

  it('uuid는 겹치지 않는다 (보안 문맥이 아니어도)', () => {
    let seed = 1;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const ids = new Set(Array.from({ length: 200 }, () => makeUuid(rand)));
    expect(ids.size).toBe(200);
    expect([...ids][0]).toMatch(/^[0-9a-f-]{36}$/);
  });
});
