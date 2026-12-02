// 진행 저장 — localStorage. 2026-11-23 밤 나들이 v3로 v2: 깬 스테이지 대신 최고 기록(아침을 맞은 밤 수·점수)·별가루·발견한 지역·가진 빛 색.
//  - 처음 하는 유저는 튜토리얼을 꼭 거친다(라이언 2026-11-13)
//  - 친구(토리·도토)는 런에서 되찾으면 열린다(영구 해금, 그대로)
//  - 챙겨 갈 아이템은 최고 밤 수로 열린다(items.json carryUnlock 'night-n', systems/unlocks.ts)
//  - 빛 색은 별가루로 산다(cosmetics.json price). 별가루는 런이 끝나도 남는다
//  - v1(깬 스테이지)에서 옮길 때 이미 열려 있던 준비물·빛 색은 잃지 않게: stage-1·2·3·4 → 최고 밤 2·4·6·6, 열린 빛 색 → 가진 색
//  - 시연용 '모두 열기'는 튜토리얼·친구·준비물·빛 색을 모두 연다
import { bus } from './events';
import { RunState } from './RunState';
import type { CharacterId } from '../data';
import type { AvatarRef } from '../systems/avatars';

const KEY = 'ld.progress.v2';
const OLD_KEY = 'ld.progress.v1';

export interface ProgressData {
  tutorialDone: boolean;
  friends: CharacterId[];
  demo: boolean;
  /** 런에서 아침을 맞은 최고 밤 수 */
  bestNight: number;
  bestScore: number;
  /** 별가루 잔액 */
  dust: number;
  /** 발견한 격자 맵 id (Phase 10) */
  discovered: string[];
  /** 가진 빛 색 id (호박빛은 늘 가짐) */
  cosmetics: string[];
  /** 이미 본 하이라이트 컷·처음 한 번 배너 id (2026-11-27 — 런이 끝나도 남음, 테스트 판·튜토리얼은 남기지 않음) */
  seenCuts: string[];
  /** 이야기 카드를 끝까지 보거나 건너뛴 적이 있다 (2026-11-27 밤의 기억 앨범 — 없으면 옛 저장: systems/album.ts storySeen) */
  storySeen?: boolean;
  /** 고른 프로필 사진 (2026-12-01 — systems/avatars.ts, 없으면 고른 등불지기 얼굴) */
  avatar?: AvatarRef;
  /** 첫 방문 프로필 창을 마쳤다 (2026-12-01 — ui/FirstProfileSheet.ts) */
  profileSet?: boolean;
  /** 내 사진을 고르기 전 그림 (지우면 이리로) */
  avatarBeforePhoto?: string;
  /** 올린 내 사진 (다른 그림을 골라도 남겨 둠 — 지우기로만 지움, 2026-12-01 점검) */
  photo?: string;
  /** 내 기록 (2026-12-01 — 1130-1703 §A.3 프로필 기록): 나들이 수 · 지킨 밤 · 노월을 진정시킨 런 · 완전 승리 밤 */
  runs?: number;
  nightsKept?: number;
  calms?: number;
  completeWins?: number;
}

export const EMPTY_PROGRESS: ProgressData = { tutorialDone: false, friends: [], demo: false, bestNight: 0, bestScore: 0, dust: 0, discovered: [], cosmetics: [], seenCuts: [] };

/** v1 → v2 (순수, 테스트용으로 내보냄) */
export function migrateProgressV1(old: { tutorialDone?: boolean; cleared?: string[]; friends?: CharacterId[]; demo?: boolean }): ProgressData {
  const cleared = old.cleared ?? [];
  const NIGHT_OF: Record<string, number> = { 'stage-1': 2, 'stage-2': 4, 'stage-3': 6, 'stage-4': 6 };
  const COLOR_OF: Record<string, string> = { 'stage-1': 'dawn', 'stage-2': 'mint', 'stage-3': 'moon', 'stage-4': 'star' };
  return {
    ...EMPTY_PROGRESS,
    tutorialDone: !!old.tutorialDone,
    friends: [...(old.friends ?? [])],
    demo: !!old.demo,
    bestNight: cleared.reduce((m, id) => Math.max(m, NIGHT_OF[id] ?? 0), 0),
    cosmetics: cleared.map((id) => COLOR_OF[id]).filter((c): c is string => !!c),
  };
}

/**
 * 저장에서 읽은 값 다듬기 (순수, 테스트용으로 내보냄 — 2026-12-02 점검): 칸 하나가 깨져도 나중에 예외·NaN이 나지 않게.
 * 목록 칸 = 글자만 남긴 배열, 수 칸 = 0 이상 유한수(아니면 0, 내 기록 수는 빼서 옛 저장처럼), 참/거짓 칸 = true일 때만. 그 밖의 칸은 그대로.
 */
export function sanitizeProgress(raw: unknown): ProgressData {
  const o = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const strs = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
  const ok = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
  const out = { ...EMPTY_PROGRESS, ...o } as ProgressData;
  out.tutorialDone = o.tutorialDone === true;
  out.demo = o.demo === true;
  out.friends = strs(o.friends) as CharacterId[];
  out.discovered = strs(o.discovered);
  out.cosmetics = strs(o.cosmetics);
  out.seenCuts = strs(o.seenCuts);
  out.bestNight = ok(o.bestNight) ? o.bestNight : 0;
  out.bestScore = ok(o.bestScore) ? o.bestScore : 0;
  out.dust = ok(o.dust) ? o.dust : 0;
  for (const k of ['runs', 'nightsKept', 'calms', 'completeWins'] as const) if (o[k] !== undefined && !ok(o[k])) delete out[k];
  for (const k of ['photo', 'avatarBeforePhoto'] as const) if (o[k] !== undefined && typeof o[k] !== 'string') delete out[k];
  return out;
}

function load(): ProgressData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return sanitizeProgress(JSON.parse(raw));
    const old = localStorage.getItem(OLD_KEY);
    if (old) {
      const migrated = migrateProgressV1(JSON.parse(old) as Parameters<typeof migrateProgressV1>[0]);
      // 옮긴 결과는 저장이 실패해도 이번 방문에 쓴다(2026-12-02 점검 — 전엔 저장 실패 때 빈 진행으로 시작)
      try {
        localStorage.setItem(KEY, JSON.stringify(migrated));
      } catch {
        // 이번 방문 동안만
      }
      return migrated;
    }
  } catch {
    // 깨진 저장·막힌 저장소: 처음부터
  }
  return { ...EMPTY_PROGRESS };
}

let data = load();

function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // 저장이 막힌 브라우저: 이번 방문 동안만
  }
  bus.emit('progress:change');
}

export const Progress = {
  get data(): Readonly<ProgressData> {
    return data;
  },
  get tutorialDone(): boolean {
    return data.tutorialDone || data.demo;
  },
  /** 준비물 잠금 판정에 쓰는 최고 밤 수 (시연이면 모두) */
  get unlockNight(): number {
    return data.demo ? Number.MAX_SAFE_INTEGER : data.bestNight;
  },
  markTutorial(): void {
    if (data.tutorialDone) return;
    data = { ...data, tutorialDone: true };
    save();
  },
  rescue(id: CharacterId): void {
    if (data.friends.includes(id)) return;
    data = { ...data, friends: [...data.friends, id] };
    save();
  },
  /** 런의 끝: 최고 기록을 고친다. 갱신했으면 true */
  recordRun(nights: number, score: number): boolean {
    const better = nights > data.bestNight || score > data.bestScore;
    if (!better) return false;
    data = { ...data, bestNight: Math.max(data.bestNight, nights), bestScore: Math.max(data.bestScore, score) };
    save();
    return true;
  },
  /** 런의 끝: 내 기록 수를 더한다 (테스트 판은 여기 오지 않음) */
  countRun(r: { nights: number; calmed: boolean; completes: number }): void {
    data = { ...data, runs: (data.runs ?? 0) + 1, nightsKept: (data.nightsKept ?? 0) + r.nights, calms: (data.calms ?? 0) + (r.calmed ? 1 : 0), completeWins: (data.completeWins ?? 0) + r.completes };
    save();
  },
  addDust(n: number): void {
    if (n <= 0) return;
    data = { ...data, dust: data.dust + Math.round(n) };
    save();
  },
  /** 별가루를 쓴다. 모자라면 false */
  spendDust(n: number): boolean {
    if (n < 0 || data.dust < n) return false;
    data = { ...data, dust: data.dust - n };
    save();
    return true;
  },
  /** 처음 발견한 맵만 더하고 그 id들을 돌려준다 */
  discover(mapIds: readonly string[]): string[] {
    const fresh = mapIds.filter((id) => !data.discovered.includes(id));
    if (fresh.length) {
      data = { ...data, discovered: [...data.discovered, ...fresh] };
      save();
    }
    return fresh;
  },
  /** 빛 색을 가졌는가 (값 0 = 처음부터) */
  owns(colorId: string, price = 1): boolean {
    return price <= 0 || data.demo || data.cosmetics.includes(colorId);
  },
  /** 빛 색 사기: 별가루가 모자라면 false */
  /** 꾸미기 사기 (2026-11-24): 빛 색과 같은 목록에 종류를 붙인 id(systems/cosmetics.ts ownedId)로 */
  buyCosmetic(id: string, price: number): boolean {
    return this.buyColor(id, price);
  },

  buyColor(colorId: string, price: number): boolean {
    if (this.owns(colorId, price)) return true;
    if (data.dust < price) return false;
    data = { ...data, dust: data.dust - price, cosmetics: [...data.cosmetics, colorId] };
    save();
    return true;
  },
  /** 시연용: 모두 열기 */
  unlockAll(): void {
    data = { ...data, demo: true, tutorialDone: true };
    save();
  },
  /** 처음부터 (확인용) */
  reset(): void {
    data = { ...EMPTY_PROGRESS };
    save();
  },
  /** 프로필 사진을 고른다 (2026-12-01 — 잠금 판정은 고르기 창이 함) */
  setAvatar(id: string): void {
    if (data.avatar?.kind === 'preset' && data.avatar.id === id) return;
    data = { ...data, avatar: { kind: 'preset', id } };
    save();
  },
  /** 내 사진을 고른다 (128px JPEG data URL — ui/photo.ts, 이 기기에만) */
  setPhoto(dataUrl: string): void {
    const before = data.avatar?.kind === 'preset' ? data.avatar.id : data.avatarBeforePhoto;
    data = { ...data, avatar: { kind: 'photo', dataUrl }, avatarBeforePhoto: before, photo: dataUrl };
    save();
  },
  /** 내 사진을 지우고 그 전 그림(없으면 고른 등불지기 얼굴)으로 */
  clearPhoto(): void {
    if (data.avatar?.kind !== 'photo' && !data.photo) return;
    const before = data.avatarBeforePhoto;
    const avatar = data.avatar?.kind === 'photo' ? (before ? { kind: 'preset' as const, id: before } : undefined) : data.avatar;
    data = { ...data, avatar, photo: undefined };
    save();
  },
  /** 첫 방문 프로필 창을 마침 (2026-12-01) */
  markProfileSet(): void {
    if (data.profileSet) return;
    data = { ...data, profileSet: true };
    save();
  },
  /** 하이라이트 컷을 이미 봤는가 (2026-11-27) */
  hasSeen(id: string): boolean {
    return data.seenCuts.includes(id);
  },
  /** 하이라이트 컷을 본 것으로 (처음이면 true) */
  markSeen(id: string): boolean {
    if (data.seenCuts.includes(id)) return false;
    data = { ...data, seenCuts: [...data.seenCuts, id] };
    save();
    return true;
  },
  /** 이야기를 봄 (끝까지 또는 건너뛰기, 2026-11-27 밤의 기억) */
  markStorySeen(): void {
    if (data.storySeen) return;
    data = { ...data, storySeen: true };
    save();
  },
  isFriendOpen(id: CharacterId): boolean {
    return id === 'lumi' || data.demo || data.friends.includes(id);
  },
};

/** 판 결과를 진행에 남긴다 (main.ts에서 한 번). 테스트 판은 남기지 않는다. 런의 기록·별가루는 core/runFlow.ts */
export function watchProgress(): void {
  bus.on('game:clear', (e) => {
    if (!RunState.test && e.result.reason === 'tutorial') Progress.markTutorial();
  });
  bus.on('friend:rescued', (e) => {
    if (!RunState.test) Progress.rescue(e.characterId);
  });
}
