// 쇼케이스 운영 흐름의 순수 규칙 (2026-12-01 10:50 라이언 — 기획 order-showcase-flow-export-qr-26-1201 §A·B·D).
//  - 숨은 스위치: 주소 ?showcase=1 켬 / ?showcase=0 끔 (읽은 뒤 주소에서 지움). 설정의 버전 글자를 2초 누르면 '운영자' 칸.
//  - 손님 바꾸기: 홈에서 3분 동안 아무 입력이 없으면 새 짝.
//  - 집에서도 해 보세요 QR: https://light-defense-game.web.app/?name=…&avatar=<게스트 동물 id> — 쇼케이스 표시는 넣지 않음,
//    게스트 동물이 아닌 사진(루미·주민·내 사진)은 avatar를 빼고 이름만.
//  - 순수 로직 — tests/showcase.test.ts
import { cleanName } from './profileName';

export const SITE_URL = 'https://light-defense-game.web.app/';
/** 홈에서 입력이 없으면 다음 손님으로 (3분) */
export const IDLE_SWAP_MS = 3 * 60 * 1000;
/** 버전 글자를 누르고 있는 시간 */
export const OPERATOR_HOLD_MS = 2000;

/** ?showcase=1 → true, ?showcase=0 → false, 없으면 null */
export function readShowcaseParam(search: string): boolean | null {
  const v = new URLSearchParams(search).get('showcase');
  if (v === '1' || v === 'on' || v === 'true') return true;
  if (v === '0' || v === 'off' || v === 'false') return false;
  return null;
}

/** 주소에서 그 이름들을 뺀 search ('' 또는 '?…') */
export function stripParams(search: string, keys: readonly string[]): string {
  const p = new URLSearchParams(search);
  for (const k of keys) p.delete(k);
  const s = p.toString();
  return s ? `?${s}` : '';
}

/** QR 주소: 게스트 동물이면 avatar를 붙이고, 아니면 이름만 */
export function invitePayload(name: string, avatarId: string | null, guestIds: readonly string[], base = SITE_URL): string {
  const p = new URLSearchParams({ name });
  if (avatarId && guestIds.includes(avatarId)) p.set('avatar', avatarId);
  return `${base}?${p.toString()}`;
}

/** 집에서 연 주소 → 이름(10자로 다듬음)·게스트 동물 id. 이름이 없으면 null */
export function readInvite(search: string, guestIds: readonly string[]): { name: string; avatarId: string | null } | null {
  const p = new URLSearchParams(search);
  const name = cleanName(p.get('name') ?? '');
  if (!name) return null;
  const avatar = p.get('avatar');
  return { name, avatarId: avatar && guestIds.includes(avatar) ? avatar : null };
}

/** '{name}로 계속해요'의 조사: 받침이 있으면 '으로'(ㄹ 받침은 '로') */
export function withRo(name: string): string {
  const last = name.trim().slice(-1);
  const code = last.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return `${name}로`;
  const jong = code % 28;
  return jong === 0 || jong === 8 ? `${name}로` : `${name}으로`;
}
