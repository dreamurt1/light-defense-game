// 랭킹 인터페이스. 지금은 LocalRanking(localStorage), 나중에 온라인 순위가 같은 모양으로 붙는다.
// 2026-12-01 기록 v5(systems/records.ts — 기획 order-showcase-flow-export-qr §C): 줄 = RecordRow, 이름은 나중 Firestore 문서와 같게.
import type { RecordRow } from '../systems/records';

export type RankingPeriod = 'day' | 'week' | 'all';

/** 새로 남길 줄 (recordId·deviceId·ts는 저장소가 붙인다) */
export type ScoreSubmission = Omit<RecordRow, 'recordId' | 'deviceId' | 'ts'>;

export interface RankingRow extends RecordRow {
  rank: number;
}

export interface SubmitResult {
  recordId: string;
  /** 전체 순위 */
  rank: number;
  /** 오늘 순위 · 오늘 줄 수 ('오늘 {n}위 / {m}명') */
  todayRank: number;
  todayCount: number;
}

export interface Ranking {
  readonly deviceId: string;
  submit(entry: ScoreSubmission): Promise<SubmitResult>;
  top(period: RankingPeriod, limit?: number): Promise<RankingRow[]>;
  /** 이 기기의 가장 좋은 줄(이름을 주면 그 이름만) */
  me(period: RankingPeriod, name?: string): Promise<{ rank: number; best: RankingRow } | null>;
}
