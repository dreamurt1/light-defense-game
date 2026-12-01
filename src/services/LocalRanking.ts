// localStorage 랭킹 — 기록 v5 'ld.ranking.v5'(2026-12-01 — systems/records.ts, 기획 order-showcase-flow-export-qr §C).
//  - 줄 수: 보통 100 · 쇼케이스 모드 500 (정렬해 위에서). 정렬 = 점수 → 밤 → 배지 수 → 버틴 시간 → 먼저 남긴 순.
//  - 처음 읽을 때 옛 기록을 한 번 옮긴다: v3(2026-11-23 밤 나들이) → v5, v3도 없으면 v2 → v3 규칙(한 판 = 한 밤) → v5.
//  - 기록 내보내기·불러오기(recordId로 합침)·오늘/모든 기록 지우기는 운영자 칸(ui/OperatorPanel.ts)에서.
//  - 이 기기 id = 'ld.device.v1'(처음 한 번 만든 uuid) — 나중 '구글로 로그인'에서 이 기기 기록을 계정으로 옮길 때 씀.
import type { Ranking, RankingPeriod, RankingRow, ScoreSubmission, SubmitResult } from './Ranking';
import { CAP_NORMAL, capRecords, fromLegacy, makeUuid, mergeRecords, parseRecord, rankIn, sortRecords, startOfDay, todayRows, type LegacyRow, type RecordRow } from '../systems/records';

const STORAGE_KEY = 'ld.ranking.v5';
const V3_KEY = 'ld.ranking.v3';
const V2_KEY = 'ld.ranking.v2';
const DEVICE_KEY = 'ld.device.v1';
/** 보통 모드 줄 수 (쇼케이스는 systems/records CAP_SHOWCASE) */
export const MAX_ROWS = CAP_NORMAL;

type Store = Pick<Storage, 'getItem' | 'setItem'>;

/** 주간 랭킹은 월요일 0시(로컬) 기준 */
export function periodStart(period: RankingPeriod, now: Date): number {
  if (period === 'all') return 0;
  const d = new Date(startOfDay(now));
  if (period === 'week') d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

/** v2 한 줄 → v3 (한 판 = 한 밤) */
export function migrateRowV2(r: LegacyRow): LegacyRow {
  return { ...r, nights: r.nights ?? (r.outcome === 'over' ? 0 : 1), path: r.path ?? 'mixed', dust: r.dust ?? 0 };
}

/** 정렬해 cap줄 — 새 줄은 늘 남긴다(밀려나면 그 위의 맨 아래 줄을 대신 뺌) */
export function keepNewest(prev: readonly RecordRow[], row: RecordRow, cap: number): RecordRow[] {
  const sorted = sortRecords([...prev, row]);
  if (sorted.length <= cap) return sorted;
  const top = sorted.slice(0, cap);
  if (top.includes(row)) return top;
  return [...sorted.filter((r) => r !== row).slice(0, Math.max(0, cap - 1)), row];
}

/** 이 기기 id (처음 한 번 만들어 둔다) */
export function localDeviceId(storage: Store): string {
  try {
    const existing = storage.getItem(DEVICE_KEY);
    if (existing) return existing;
    const id = makeUuid();
    storage.setItem(DEVICE_KEY, id);
    return id;
  } catch {
    return 'device-local';
  }
}

export class LocalRanking implements Ranking {
  readonly deviceId: string;

  constructor(
    private readonly storage: Store,
    private readonly now: () => Date = () => new Date(),
    /** 저장 줄 수 (쇼케이스 모드면 500) */
    private readonly cap: () => number = () => MAX_ROWS,
  ) {
    this.deviceId = localDeviceId(storage);
  }

  async submit(entry: ScoreSubmission): Promise<SubmitResult> {
    const row: RecordRow = { ...entry, recordId: makeUuid(), deviceId: this.deviceId, ts: this.now().getTime() };
    const prev = this.read();
    // 한도가 줄어도(쇼케이스를 끄면 500 → 100) 있던 줄은 지우지 않는다 — 꽉 찼으면 새 줄 대신 맨 아래 다른 줄 하나만 뺀다 (2026-12-01 점검)
    const kept = keepNewest(prev, row, Math.max(this.cap(), prev.length));
    this.write(kept);
    const today = todayRows(kept, this.now());
    return { recordId: row.recordId, rank: rankIn(kept, row.recordId), todayRank: rankIn(today, row.recordId), todayCount: today.length };
  }

  async top(period: RankingPeriod, limit = CAP_NORMAL * 5): Promise<RankingRow[]> {
    return this.inPeriod(period)
      .slice(0, limit)
      .map((r, i) => ({ ...r, rank: i + 1 }));
  }

  async me(period: RankingPeriod, name?: string): Promise<{ rank: number; best: RankingRow } | null> {
    const rows = this.inPeriod(period);
    const index = rows.findIndex((r) => r.deviceId === this.deviceId && (name === undefined || r.name === name));
    return index >= 0 ? { rank: index + 1, best: { ...rows[index], rank: index + 1 } } : null;
  }

  /** 모든 줄 (내보내기) */
  all(): RecordRow[] {
    return sortRecords(this.read());
  }

  /** 오늘 1위 (홈 칩) */
  todayTop(): RecordRow | null {
    return todayRows(this.read(), this.now())[0] ?? null;
  }

  /** 불러온 줄을 recordId로 합친다 → 새로 더한 줄 수 */
  importRows(incoming: readonly RecordRow[]): number {
    const { rows, added } = mergeRecords(this.read(), incoming);
    if (added > 0) this.write(capRecords(rows, Math.max(this.cap(), rows.length)));
    return added;
  }

  /** 한 줄 지우기 (운영자 — 쇼케이스에서 보기 나쁜 이름 등, 2026-12-01) */
  remove(recordId: string): boolean {
    const rows = this.read();
    const next = rows.filter((r) => r.recordId !== recordId);
    if (next.length === rows.length) return false;
    this.write(next);
    return true;
  }

  /** 오늘 기록만 / 모든 기록 지우기 (운영자) */
  clear(scope: 'day' | 'all'): void {
    if (scope === 'all') return this.write([]);
    const from = startOfDay(this.now());
    this.write(this.read().filter((r) => r.ts < from));
  }

  private inPeriod(period: RankingPeriod): RecordRow[] {
    const from = periodStart(period, this.now());
    return sortRecords(this.read().filter((r) => r.ts >= from));
  }

  private read(): RecordRow[] {
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (raw === null) return this.migrate();
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(parseRecord).filter((r): r is RecordRow => r !== null) : [];
    } catch {
      return [];
    }
  }

  /** v5가 아직 없으면 v3(없으면 v2) 기록을 옮겨 v5로 쓴다 (한 번) */
  private migrate(): RecordRow[] {
    let rows: RecordRow[] = [];
    try {
      const v3 = this.storage.getItem(V3_KEY);
      const v2 = v3 === null ? this.storage.getItem(V2_KEY) : null;
      const parsed: unknown = JSON.parse(v3 ?? v2 ?? '[]');
      const legacy = Array.isArray(parsed) ? (parsed as LegacyRow[]).filter((r) => r && typeof r === 'object') : [];
      rows = capRecords(
        legacy.map((r) => (v3 === null ? migrateRowV2(r) : r)).map((r, i) => fromLegacy(r, this.deviceId, i)),
        Math.max(MAX_ROWS, this.cap()),
      );
    } catch {
      rows = [];
    }
    this.write(rows);
    return rows;
  }

  private write(rows: RecordRow[]): void {
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(rows));
    } catch {
      // 저장 공간이 막힌 브라우저(사생활 보호 모드 등)에서는 조용히 넘어간다
    }
  }
}
