// 프로필(이름 + 사진) 바꾸기 이음 (2026-12-01 09:18 라이언 — 기획 order-first-visit-profile-26-1201).
// 이름은 지금처럼 설정(ld.settings — RunState.nickname)에, 사진은 Progress.avatar에 둔다. 바뀌면 ui:profile-change.
// 규칙은 systems/profileName.ts(순수), 낱말은 src/data/names.json(꾸밈말)·avatars.json(게스트 동물 이름).
import { bus } from '../core/events';
import { Progress } from '../core/Progress';
import { DEFAULT_NICKNAME, RunState } from '../core/RunState';
import { makeSeed, Rng } from '../core/rng';
import { loadSettings, saveSettings } from '../core/Settings';
import { GameData } from '../data';
import { cleanName, matchNameToAvatar, needsFirstProfile, rollNameFor, rollPair, type GuestAnimal } from '../systems/profileName';
import { currentAvatarId } from './AvatarPicker';
import { recentNamesToday } from '../systems/records';
import { isShowcase, recordStore } from './showcase';

/** 쇼케이스 기기: 오늘 남긴 이름 중 최근 5개는 피한다(가능하면) */
function avoidNames(): string[] {
  return isShowcase() ? recentNamesToday(recordStore().all(), new Date(), 5) : [];
}

const roll = (): number => new Rng(makeSeed()).next();

export function guestAnimals(): GuestAnimal[] {
  return GameData.avatars.filter((d) => d.group === 'guest').map((d) => ({ id: d.id, word: d.name }));
}

/** 이름을 바꾼다 (빈 이름이면 다시 뽑음) */
export function setName(input: string): string {
  const name = cleanName(input) ?? rollName();
  if (name !== RunState.nickname) {
    RunState.nickname = name;
    saveSettings({ ...loadSettings(), nickname: name });
    bus.emit('ui:profile-change');
  }
  return name;
}

/** 사진은 그대로 두고 이름만 새로: 게스트 동물 사진이면 그 동물로, 아니면 아무 짝의 이름 */
export function rollName(): string {
  const animal = guestAnimals().find((a) => a.id === currentAvatarId());
  const avoid = avoidNames();
  return animal ? rollNameFor(GameData.names, animal, roll(), RunState.nickname, avoid) : rollPair(GameData.names, guestAnimals(), roll(), RunState.nickname, avoid).name;
}

/** 이름 + 사진을 함께 새로 (다시 뽑기) */
export function rollProfile(): void {
  const pair = rollPair(GameData.names, guestAnimals(), roll(), RunState.nickname, avoidNames());
  Progress.setAvatar(pair.avatarId);
  setName(pair.name);
}

/** 프로필 창의 주사위: 게스트 동물(또는 아직 안 고름)이면 짝을 통째로, 루미·주민·내 사진이면 이름만 */
export function rollFromProfile(): void {
  const a = Progress.data.avatar;
  if (a?.kind === 'photo') return void setName(rollName());
  const avatar = a?.id;
  if (!avatar || guestAnimals().some((a) => a.id === avatar)) rollProfile();
  else setName(rollName());
}

/** 사진을 고른 뒤: 무작위 이름을 쓰는 중이면 동물 낱말도 맞춘다 */
export function syncNameToAvatar(avatarId: string): void {
  const next = matchNameToAvatar(RunState.nickname, avatarId, GameData.names, guestAnimals());
  if (next !== RunState.nickname) setName(next);
}

/** 집에서 연 QR의 짝을 넣는다: 게스트 동물이면 그 사진, 이름은 그대로 (2026-12-01) */
export function applyInvite(invite: { name: string; avatarId: string | null }): void {
  if (invite.avatarId) Progress.setAvatar(invite.avatarId);
  setName(invite.name);
}

/** 첫 방문 창이 필요한가 — 필요하면 지금 짝을 먼저 넣어 둔다(창을 닫지 않고 나가도 루미·이름 없는 등불지기가 남지 않게) */
export function prepareFirstProfile(): boolean {
  const s = { profileSet: Progress.data.profileSet, nickname: RunState.nickname, avatar: Progress.data.avatar };
  if (!needsFirstProfile(s, DEFAULT_NICKNAME)) return false;
  if (RunState.nickname === DEFAULT_NICKNAME) rollProfile();
  else if (!Progress.data.avatar) {
    // 직접 지은 이름은 그대로 두고 사진만 게스트 동물 하나
    const animals = guestAnimals();
    Progress.setAvatar(animals[Math.floor(roll() * animals.length)].id);
  }
  return true;
}
