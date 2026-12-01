// 프로필 창 '내 기록'·최근 5줄·내 사진 크기 (2026-11-30 기획 order-showcase-ranking-profile §A)
import { describe, expect, it } from 'vitest';
import { COUNT_START, dataUrlBytes, myStats, recentRows, shortDate, squareCrop } from '../src/systems/myRecords';
import type { RecordRow } from '../src/systems/records';

const row = (over: Partial<RecordRow>): RecordRow => ({ recordId: 'r', deviceId: 'me', name: '달빛 여우', avatar: { kind: 'preset', id: 'fox' }, badges: [], score: 100, night: 1, path: 'mixed', survivedSec: 60, ts: 1, clientVersion: 't', ...over });
const P = { bestNight: 4, bestScore: 3200, friends: ['doto', 'tori'], discovered: ['A1', 'A2', 'B1'], dust: 12 };

describe('내 기록', () => {
  it('진행 저장에 셈이 있으면 그것', () => {
    expect(myStats({ ...P, runs: 7, nightsKept: 15, calms: 1, completeWins: 2 }, [])).toEqual({ bestNight: 4, bestScore: 3200, runs: 7, nightsKept: 15, friends: ['tori', 'doto'], calms: 1, completeWins: 2, regions: 3, dust: 12 });
  });

  it('셈 + 세기 시작하기 전에 남긴 줄을 더한다 (옛 사용자의 수가 첫 런 뒤 줄지 않게)', () => {
    const mine = [row({ night: 2, ts: 5 }), row({ night: 4, ts: COUNT_START + 1000, badges: ['nowol'] })];
    expect(myStats({ ...P, runs: 1, nightsKept: 4, calms: 1 }, mine)).toMatchObject({ runs: 2, nightsKept: 6, calms: 1 });
  });

  it('옛 저장(셈 없음)은 이 기기의 줄로 채운다', () => {
    const mine = [row({ night: 3, badges: ['nowol', 'complete'] }), row({ night: 2 })];
    expect(myStats({ ...P, friends: [] }, mine)).toMatchObject({ runs: 2, nightsKept: 5, calms: 1, completeWins: 1, friends: [] });
  });
});

describe('최근 5줄', () => {
  it('이 기기에서 남긴 줄을 최근 순으로 5줄 (이름을 주면 그 이름만)', () => {
    const rows = [1, 2, 3, 4, 5, 6, 7].map((i) => row({ recordId: `r${i}`, ts: i * 10, name: i % 2 ? '홀' : '짝' }));
    rows.push(row({ recordId: 'other', deviceId: 'x', ts: 999 }));
    expect(recentRows(rows, 'me').map((r) => r.recordId)).toEqual(['r7', 'r6', 'r5', 'r4', 'r3']);
    expect(recentRows(rows, 'me', 5, '짝').map((r) => r.recordId)).toEqual(['r6', 'r4', 'r2']);
    expect(shortDate(new Date(2026, 11, 7, 13).getTime())).toBe('12.7');
  });
});

describe('내 사진', () => {
  it('가운데 정사각형으로 자르고, data URL 크기를 잰다', () => {
    expect(squareCrop(400, 300)).toEqual({ sx: 50, sy: 0, size: 300 });
    expect(squareCrop(300, 500)).toEqual({ sx: 0, sy: 100, size: 300 });
    expect(dataUrlBytes('data:image/jpeg;base64,QUJD')).toBe(3);
    expect(dataUrlBytes('data:image/jpeg;base64,QUI=')).toBe(2);
  });
});
