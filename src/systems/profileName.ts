// 첫 방문 프로필 — 무작위 이름과 게스트 동물 사진 (2026-12-01 09:18 라이언 — 기획 order-first-visit-profile-26-1201) — 순수 로직, tests/profileName.test.ts
//  - 고정 기본값(루미 · 이름 없는 등불지기)을 없애고 처음 온 사람에게 '{꾸밈말} {동물}' 이름 + 그 동물 사진을 짝으로 준다(이름 ↔ 사진이 늘 같은 동물)
//  - 꾸밈말 30 × 게스트 동물 10 = 300, 고르게 뽑고 '다시 뽑기'는 바로 앞과 같은 짝을 다시 주지 않는다
//  - 이름은 10자까지, 앞뒤 빈칸을 지우고 비우면 다시 뽑는다
//  - 무작위 이름을 쓰는 중에 다른 게스트 동물 사진을 고르면 이름의 동물 낱말도 그 동물로 (짝이 어긋나지 않게)
//  - 쇼케이스 기기는 오늘 남긴 이름 중 최근 5개도 피한다(가능하면 — 기획 §A 'avoid the last 5 names saved today', 2026-12-07 쇼케이스부터 — 라이언 12-01 공지)

export const NAME_MAX = 10;

export interface GuestAnimal {
  id: string;
  word: string;
}

export interface ProfilePair {
  name: string;
  avatarId: string;
}

/** 300가지 짝 (꾸밈말 순서 × 동물 순서) */
export function allPairs(modifiers: readonly string[], animals: readonly GuestAnimal[]): ProfilePair[] {
  return modifiers.flatMap((m) => animals.map((a) => ({ name: `${m} ${a.word}`, avatarId: a.id })));
}

/** 뽑은 자리에서 피할 이름이면 다음으로 (한 바퀴 돌아도 없으면 처음 자리) */
function skipAvoided(start: number, n: number, nameAt: (i: number) => string, avoid: ReadonlySet<string>): number {
  for (let k = 0; k < n; k++) {
    const i = (start + k) % n;
    if (!avoid.has(nameAt(i))) return i;
  }
  return start;
}

/** 고르게 하나 — roll = [0, 1). 바로 앞(lastName)·피할 이름(avoid — 쇼케이스 오늘 최근 5개)과 같으면 다음 짝으로 */
export function rollPair(modifiers: readonly string[], animals: readonly GuestAnimal[], roll: number, lastName: string | null = null, avoid: readonly string[] = []): ProfilePair {
  const pairs = allPairs(modifiers, animals);
  const start = Math.min(pairs.length - 1, Math.floor(Math.max(0, roll) * pairs.length));
  const skip = new Set([...avoid, ...(lastName === null ? [] : [lastName])]);
  return pairs[skipAvoided(start, pairs.length, (i) => pairs[i].name, skip)];
}

/** 이 동물로 무작위 이름 하나 (사진은 그대로, 이름만 다시 뽑을 때) */
export function rollNameFor(modifiers: readonly string[], animal: GuestAnimal, roll: number, lastName: string | null = null, avoid: readonly string[] = []): string {
  const start = Math.min(modifiers.length - 1, Math.floor(Math.max(0, roll) * modifiers.length));
  const nameAt = (i: number) => `${modifiers[i]} ${animal.word}`;
  const skip = new Set([...avoid, ...(lastName === null ? [] : [lastName])]);
  return nameAt(skipAvoided(start, modifiers.length, nameAt, skip));
}

/** 이름 정리: 앞뒤 빈칸을 지우고 10자까지 — 비면 null(다시 뽑기) */
export function cleanName(input: string): string | null {
  const t = [...input.trim()].slice(0, NAME_MAX).join('');
  return t || null;
}

/** 무작위 이름 모양('{꾸밈말} {동물}')이면 그 동물 id */
export function randomNameAnimal(name: string, modifiers: readonly string[], animals: readonly GuestAnimal[]): string | null {
  const sp = name.lastIndexOf(' ');
  if (sp <= 0) return null;
  const mod = name.slice(0, sp);
  const word = name.slice(sp + 1);
  if (!modifiers.includes(mod)) return null;
  return animals.find((a) => a.word === word)?.id ?? null;
}

/** 무작위 이름을 쓰는 중에 다른 게스트 동물 사진을 고르면 이름의 동물 낱말도 맞춘다 (직접 지은 이름·게스트가 아닌 사진이면 그대로) */
export function matchNameToAvatar(name: string, avatarId: string, modifiers: readonly string[], animals: readonly GuestAnimal[]): string {
  const now = randomNameAnimal(name, modifiers, animals);
  const to = animals.find((a) => a.id === avatarId);
  if (!now || !to || now === avatarId) return name;
  return `${name.slice(0, name.lastIndexOf(' '))} ${to.word}`;
}

/** 첫 방문 창을 띄울지: 아직 정하지 않았고(profileSet 없음) 이름이 옛 기본값이거나 사진을 고른 적이 없으면 */
export function needsFirstProfile(s: { profileSet?: boolean; nickname: string; avatar?: unknown }, defaultName: string): boolean {
  if (s.profileSet) return false;
  return s.nickname === defaultName || !s.avatar;
}
