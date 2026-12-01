// 지난 밤들 기록 v5 (2026-12-01 10:50 라이언 — 기획 order-showcase-flow-export-qr-26-1201 §C, 바탕 1130-1703 §B).
//  - 한 줄 = { recordId, deviceId, name, avatar, badges, score, night, path, survivedSec, ts, clientVersion } — 나중에 온라인 순위(Firestore)
//    문서와 같은 이름이라 바꾸지 않는다. characterId·outcome·dust·maxCombo·seed는 이 기기에서 쓰는 덧붙임.
//  - night = 아침을 맞은 밤 수(지난 밤들의 '밤 n'), ts = 남긴 시각(ms).
//  - 내 사진 = avatar { kind: 'photo' } + 이 기기에만 남는 작은 그림(photo) — 내보낼 때는 루미 그림 자리로 바꾸고 그림은 뺀다.
//  - 정렬 = 점수 → 밤 → 배지 수 → 버틴 시간 → 먼저 남긴 순. 오늘 = 이 기기 시계의 자정부터.
//  - 옛 기록(v3 — 실제로 쓴 마지막 모양, v4는 나가지 않았음)은 처음 읽을 때 한 번 옮긴다(이름 = 그때 닉네임, 배지 없음).
//  - 순수 로직 — tests/records.test.ts
import type { CharacterId } from '../data';
import type { RunPath } from './nightRules';

export type RecordBadge = 'tori' | 'doto' | 'nowol' | 'complete';
export const BADGES: readonly RecordBadge[] = ['tori', 'doto', 'nowol', 'complete'];

export type RecordAvatar = { kind: 'preset'; id: string } | { kind: 'photo' };

export type RecordOutcome = 'over' | 'home' | 'victory' | 'complete';

export interface RecordRow {
  recordId: string;
  deviceId: string;
  name: string;
  avatar: RecordAvatar;
  badges: RecordBadge[];
  score: number;
  night: number;
  path: RunPath;
  survivedSec: number;
  ts: number;
  clientVersion: string;
  characterId?: CharacterId;
  outcome?: RecordOutcome;
  dust?: number;
  maxCombo?: number;
  seed?: number;
  /** 내 사진 작은 그림 (data URL) — 이 기기에만, 내보내지 않음 */
  photo?: string;
}

/** 옛 이름 없는 기록의 이름 */
export const LEGACY_NAME = '이름 없는 등불지기';
/** 보통 / 쇼케이스 모드 저장 줄 수 */
export const CAP_NORMAL = 100;
export const CAP_SHOWCASE = 500;

export function compareRecords(a: RecordRow, b: RecordRow): number {
  return b.score - a.score || b.night - a.night || b.badges.length - a.badges.length || b.survivedSec - a.survivedSec || a.ts - b.ts;
}

export function sortRecords(rows: readonly RecordRow[]): RecordRow[] {
  return [...rows].sort(compareRecords);
}

/** 오늘 = 이 기기 시계의 자정부터 */
export function startOfDay(now: Date): number {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
}

export function todayRows(rows: readonly RecordRow[], now: Date): RecordRow[] {
  const from = startOfDay(now);
  return sortRecords(rows.filter((r) => r.ts >= from));
}

/** 오늘 남긴 이름 중 최근 n개 (같은 이름은 한 번) — 쇼케이스 이름 뽑기에서 피함 */
export function recentNamesToday(rows: readonly RecordRow[], now: Date, n = 5): string[] {
  const from = startOfDay(now);
  const out: string[] = [];
  for (const r of [...rows].filter((x) => x.ts >= from).sort((a, b) => b.ts - a.ts)) {
    if (!out.includes(r.name)) out.push(r.name);
    if (out.length >= n) break;
  }
  return out;
}

/** 줄 수 제한: 정렬해 위에서 cap줄 */
export function capRecords(rows: readonly RecordRow[], cap: number): RecordRow[] {
  return sortRecords(rows).slice(0, Math.max(0, cap));
}

/** 런에서 얻은 배지: 토리·도토를 되찾음 · 노월을 진정시킴 · 완전 승리가 한 번이라도 */
export function runBadges(run: { friendNights?: Partial<Record<string, number>>; calmed?: boolean; completes?: number }): RecordBadge[] {
  const out: RecordBadge[] = [];
  if (run.friendNights?.tori !== undefined) out.push('tori');
  if (run.friendNights?.doto !== undefined) out.push('doto');
  if (run.calmed) out.push('nowol');
  if ((run.completes ?? 0) > 0) out.push('complete');
  return out;
}

const PATHS: readonly RunPath[] = ['keep', 'expand', 'mixed'];
const OUTCOMES: readonly RecordOutcome[] = ['over', 'home', 'victory', 'complete'];
const CHARS: readonly CharacterId[] = ['lumi', 'tori', 'doto'];
const num = (v: unknown, fallback = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const str = (v: unknown): v is string => typeof v === 'string' && v.length > 0;

/** 옛 v3 한 줄 (services/LocalRanking 옛 모양) */
export interface LegacyRow {
  playerId?: string;
  nickname?: string;
  score?: number;
  survivedSec?: number;
  characterId?: string;
  nights?: number;
  path?: string;
  dust?: number;
  maxCombo?: number;
  seed?: number;
  clientVersion?: string;
  outcome?: string;
  createdAt?: number;
  avatarId?: string;
}

/** v3 → v5 (이 기기의 기록이었으므로 deviceId = 이 기기) */
export function fromLegacy(r: LegacyRow, deviceId: string, i: number): RecordRow {
  const ts = num(r.createdAt);
  const character = CHARS.includes(r.characterId as CharacterId) ? (r.characterId as CharacterId) : 'lumi';
  return {
    recordId: `v3-${ts}-${i}`,
    deviceId,
    name: str(r.nickname) ? r.nickname : LEGACY_NAME,
    avatar: { kind: 'preset', id: str(r.avatarId) ? r.avatarId : character },
    badges: [],
    score: num(r.score),
    night: num(r.nights),
    path: PATHS.includes(r.path as RunPath) ? (r.path as RunPath) : 'mixed',
    survivedSec: num(r.survivedSec),
    ts,
    clientVersion: str(r.clientVersion) ? r.clientVersion : 'v3',
    characterId: character,
    outcome: OUTCOMES.includes(r.outcome as RecordOutcome) ? (r.outcome as RecordOutcome) : 'over',
    dust: num(r.dust),
    maxCombo: num(r.maxCombo),
    seed: num(r.seed),
  };
}

/** 저장·불러온 한 줄을 확인한다 — 모양이 틀리면 null */
export function parseRecord(raw: unknown): RecordRow | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (!str(r.recordId) || !str(r.name) || typeof r.score !== 'number' || !Number.isFinite(r.score)) return null;
  const a = r.avatar as { kind?: unknown; id?: unknown } | undefined;
  const avatar: RecordAvatar = a?.kind === 'photo' ? { kind: 'photo' } : { kind: 'preset', id: a?.kind === 'preset' && str(a.id) ? a.id : 'lumi' };
  const row: RecordRow = {
    recordId: r.recordId.slice(0, 80),
    deviceId: str(r.deviceId) ? r.deviceId.slice(0, 80) : 'unknown',
    name: [...r.name.trim()].slice(0, 24).join('') || LEGACY_NAME,
    avatar,
    badges: Array.isArray(r.badges) ? BADGES.filter((b) => (r.badges as unknown[]).includes(b)) : [],
    score: Math.max(0, Math.round(r.score)),
    night: Math.max(0, Math.round(num(r.night))),
    path: PATHS.includes(r.path as RunPath) ? (r.path as RunPath) : 'mixed',
    survivedSec: Math.max(0, num(r.survivedSec)),
    ts: num(r.ts),
    clientVersion: str(r.clientVersion) ? r.clientVersion.slice(0, 40) : '',
  };
  if (CHARS.includes(r.characterId as CharacterId)) row.characterId = r.characterId as CharacterId;
  if (OUTCOMES.includes(r.outcome as RecordOutcome)) row.outcome = r.outcome as RecordOutcome;
  for (const k of ['dust', 'maxCombo', 'seed'] as const) if (typeof r[k] === 'number') row[k] = num(r[k]);
  if (avatar.kind === 'photo' && typeof r.photo === 'string' && r.photo.startsWith('data:image/')) row.photo = r.photo;
  return row;
}

/** 내보낼 한 줄: 내 사진은 루미 그림 자리로, 작은 그림은 뺀다 */
export function exportRow(r: RecordRow): RecordRow {
  const { photo: _photo, ...rest } = r;
  return r.avatar.kind === 'photo' ? { ...rest, avatar: { kind: 'preset', id: 'lumi' } } : rest;
}

export interface RecordsFile {
  app: 'light-defense';
  kind: 'records';
  v: 5;
  exportedAt: number;
  rows: RecordRow[];
}

export function exportPayload(rows: readonly RecordRow[], now: Date): RecordsFile {
  return { app: 'light-defense', kind: 'records', v: 5, exportedAt: now.getTime(), rows: sortRecords(rows).map(exportRow) };
}

/** light-defense-records-YYYYMMDD.json */
export function exportFileName(now: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `light-defense-records-${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}.json`;
}

/** 불러온 파일 → 줄들 (내보낸 파일 또는 줄 배열). 읽을 수 없으면 null */
export function parseImport(text: string): RecordRow[] | null {
  try {
    const data: unknown = JSON.parse(text);
    const list = Array.isArray(data) ? data : data && typeof data === 'object' && Array.isArray((data as { rows?: unknown }).rows) ? (data as { rows: unknown[] }).rows : null;
    if (!list) return null;
    // 불러온 줄의 작은 그림은 받지 않는다(내보낸 파일에는 원래 없음)
    return list.map(parseRecord).filter((r): r is RecordRow => r !== null).map(({ photo: _p, ...r }) => r);
  } catch {
    return null;
  }
}

/** recordId로 합친다 — 이미 있는 줄은 건너뜀 */
export function mergeRecords(existing: readonly RecordRow[], incoming: readonly RecordRow[]): { rows: RecordRow[]; added: number } {
  const ids = new Set(existing.map((r) => r.recordId));
  const fresh: RecordRow[] = [];
  for (const r of incoming) {
    if (ids.has(r.recordId)) continue;
    ids.add(r.recordId);
    fresh.push(r);
  }
  return { rows: [...existing, ...fresh], added: fresh.length };
}

/** 순서 1부터 — 없으면 0 */
export function rankIn(rows: readonly RecordRow[], recordId: string): number {
  return sortRecords(rows).findIndex((r) => r.recordId === recordId) + 1;
}

/** uuid (보안 문맥이 아니면 Math.random으로) */
export function makeUuid(rand: () => number = Math.random): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  } catch {
    // 아래로
  }
  const hex = Array.from({ length: 32 }, () => Math.floor(rand() * 16).toString(16));
  hex[12] = '4';
  hex[16] = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  const s = hex.join('');
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`;
}
