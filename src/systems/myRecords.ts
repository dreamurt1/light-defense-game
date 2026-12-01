// 프로필 창의 '내 기록'·최근 5줄 (2026-11-30 16:58 라이언 — 기획 order-showcase-ranking-profile-26-1130 §A.3·A.4).
//  - 수는 진행 저장(Progress — 2026-12-01부터 런의 끝마다 셈)에서, 그 전 옛 저장은 이 기기의 지난 밤들 줄로 채운다.
//  - 최근 5줄 = 이 기기에서 남긴 줄 중 최근 순 (쇼케이스 모드는 지금 손님 이름만).
//  - 순수 로직 — tests/myRecords.test.ts
import type { RecordRow } from './records';

export interface MyStatsInput {
  bestNight: number;
  bestScore: number;
  friends: readonly string[];
  discovered: readonly string[];
  dust: number;
  runs?: number;
  nightsKept?: number;
  calms?: number;
  completeWins?: number;
}

export interface MyStats {
  bestNight: number;
  bestScore: number;
  runs: number;
  nightsKept: number;
  /** 되찾은 친구 (tori·doto 순) */
  friends: ('tori' | 'doto')[];
  calms: number;
  completeWins: number;
  regions: number;
  dust: number;
}

/** 내 기록 수: 진행 저장의 셈이 있으면 그것, 없으면(옛 저장) 이 기기의 줄로 */
export function myStats(p: MyStatsInput, mine: readonly RecordRow[]): MyStats {
  const counted = p.runs !== undefined;
  return {
    bestNight: p.bestNight,
    bestScore: p.bestScore,
    runs: counted ? p.runs ?? 0 : mine.length,
    nightsKept: counted ? p.nightsKept ?? 0 : mine.reduce((n, r) => n + r.night, 0),
    friends: (['tori', 'doto'] as const).filter((id) => p.friends.includes(id)),
    calms: counted ? p.calms ?? 0 : mine.filter((r) => r.badges.includes('nowol')).length,
    completeWins: counted ? p.completeWins ?? 0 : mine.filter((r) => r.badges.includes('complete')).length,
    regions: p.discovered.length,
    dust: p.dust,
  };
}

/** 최근 n줄 (이 기기, 이름을 주면 그 이름만) */
export function recentRows(rows: readonly RecordRow[], deviceId: string, n = 5, name?: string): RecordRow[] {
  return rows
    .filter((r) => r.deviceId === deviceId && (name === undefined || r.name === name))
    .sort((a, b) => b.ts - a.ts)
    .slice(0, n);
}

/** 날짜 'M.D' (이 기기 시계) */
export function shortDate(ts: number): string {
  const d = new Date(ts);
  return `${d.getMonth() + 1}.${d.getDate()}`;
}

/** 사진을 가운데 정사각형으로 자를 자리 (원본 px) */
export function squareCrop(w: number, h: number): { sx: number; sy: number; size: number } {
  const size = Math.max(1, Math.min(w, h));
  return { sx: Math.round((w - size) / 2), sy: Math.round((h - size) / 2), size };
}

/** data URL 크기(바이트, base64 기준) */
export function dataUrlBytes(url: string): number {
  const i = url.indexOf(',');
  const b64 = i >= 0 ? url.slice(i + 1) : url;
  const pad = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.floor((b64.length * 3) / 4) - pad;
}

/** 내 사진 한도 (기획 §A.1) */
export const PHOTO_PX = 128;
export const PHOTO_MAX_BYTES = 20 * 1024;
/** 순위 줄에 남기는 작은 그림 */
export const PHOTO_THUMB_PX = 64;
