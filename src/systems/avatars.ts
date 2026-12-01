// 프로필 사진 (2026-12-01 라이언 — 기획 1201-0750·0754): 고를 수 있는 그림 23종 = 루미·토리·도토·노월 4 + 주민 9 + 게스트 동물 10.
//  - 잠금(보통): 토리·도토 = 그 친구를 되찾은 뒤, 노월 = 한 번 진정시킨 뒤(하이라이트 컷 cut-nowol을 본 기록). 나머지는 처음부터.
//    시연용 '모두 열기'(Progress.demo)·쇼케이스 모드(나중)면 모두 열림.
//  - 저장 모양 = { kind: 'preset', id } | 내 사진 { kind: 'photo', dataUrl }(128px JPEG, 이 기기에만 — 2026-12-01). 고르지 않았으면 고른 등불지기 얼굴.
//  - 순수 로직 — tests/avatars.test.ts

export type AvatarGroup = 'main' | 'resident' | 'guest';
export type AvatarLock = 'tori' | 'doto' | 'witch';

export interface AvatarDef {
  id: string;
  /** 칸 아래 이름 (코드 id는 그대로) */
  name: string;
  group: AvatarGroup;
  lock?: AvatarLock;
}

export type AvatarRef = { kind: 'preset'; id: string } | { kind: 'photo'; dataUrl: string };

/** 내 사진을 고른 상태의 id (2026-12-01 — 그림 주소는 저장된 dataUrl) */
export const PHOTO_ID = 'photo';

const isPhotoUrl = (v: unknown): v is string => typeof v === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(v) && v.length < 40_000;

/** 잠금 판정에 쓰는 진행 정보 */
export interface AvatarUnlocks {
  friends: readonly string[];
  seenCuts: readonly string[];
  demo?: boolean;
  /** 쇼케이스 모드(2026-12-01 — ui/showcase.ts) — 모두 열림 */
  showcase?: boolean;
}

export const LOCK_HINT: Record<AvatarLock, string> = {
  tori: '토리를 되찾으면 열려요',
  doto: '도토를 되찾으면 열려요',
  witch: '노월을 진정시키면 열려요',
};

/** 노월을 한 번 진정시켰다는 기록 = 그 아침의 하이라이트 컷을 봄 */
export const WITCH_CALMED_CUT = 'cut-nowol';

export function avatarLocked(def: Pick<AvatarDef, 'lock'>, u: AvatarUnlocks): boolean {
  if (!def.lock || u.demo || u.showcase) return false;
  if (def.lock === 'witch') return !u.seenCuts.includes(WITCH_CALMED_CUT);
  return !u.friends.includes(def.lock);
}

/** 저장된 값을 읽는다 — 모르는 모양·모르는 id는 null(고르지 않음). 옛 모양(id 글자만)도 받아 준다 */
export function normalizeAvatar(raw: unknown, defs: readonly AvatarDef[]): AvatarRef | null {
  if (raw && typeof raw === 'object' && (raw as { kind?: unknown }).kind === 'photo') {
    const url = (raw as { dataUrl?: unknown }).dataUrl;
    return isPhotoUrl(url) ? { kind: 'photo', dataUrl: url } : null;
  }
  const id = typeof raw === 'string' ? raw : raw && typeof raw === 'object' && (raw as { kind?: unknown }).kind === 'preset' ? (raw as { id?: unknown }).id : null;
  return typeof id === 'string' && defs.some((d) => d.id === id) ? { kind: 'preset', id } : null;
}

/** 지금 보일 프로필 그림 id: 고른 것(잠겨 있지 않을 때) → 없으면 고른 등불지기 → 루미 */
export function resolveAvatarId(stored: unknown, u: AvatarUnlocks, keeperId: string, defs: readonly AvatarDef[]): string {
  const ref = normalizeAvatar(stored, defs);
  if (ref?.kind === 'photo') return PHOTO_ID;
  const def = ref ? defs.find((d) => d.id === ref.id) : undefined;
  if (def && !avatarLocked(def, u)) return def.id;
  return defs.some((d) => d.id === keeperId) ? keeperId : 'lumi';
}

export const avatarUrl = (id: string): string => `assets/avatars/${id}.webp`;
