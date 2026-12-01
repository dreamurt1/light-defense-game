import { describe, expect, it } from 'vitest';
import { GameData } from '../src/data';
import { LocalRanking } from '../src/services/LocalRanking';
import { avatarLocked, LOCK_HINT, normalizeAvatar, resolveAvatarId, WITCH_CALMED_CUT } from '../src/systems/avatars';

// 2026-12-01 라이언 — 기획 1201-0750·0754: 프로필 사진 23종 = 루미·토리·도토·노월 4 + 주민 9 + 게스트 동물 10
const defs = GameData.avatars;
const byId = (id: string) => defs.find((d) => d.id === id)!;
const none = { friends: [] as string[], seenCuts: [] as string[] };

describe('프로필 사진 목록', () => {
  it('23종: 주인공과 친구·보스 4 · 주민 9 · 게스트 동물 10, id가 겹치지 않음', () => {
    expect(defs).toHaveLength(23);
    expect(defs.filter((d) => d.group === 'main').map((d) => d.id)).toEqual(['lumi', 'tori', 'doto', 'witch']);
    expect(defs.filter((d) => d.group === 'resident')).toHaveLength(9);
    expect(defs.filter((d) => d.group === 'guest').map((d) => d.id)).toEqual(['raccoon', 'fox', 'deer', 'lion', 'sheep', 'penguin', 'chick', 'unicorn', 'giraffe', 'turtle']);
    expect(new Set(defs.map((d) => d.id)).size).toBe(23);
  });

  it('주민 이름 = 이름표(2026-12-01 07:08 라이언 · 레서판다 = 단이 08:10)', () => {
    const names = Object.fromEntries(defs.filter((d) => d.group === 'resident').map((d) => [d.id, d.name]));
    expect(names).toEqual({ frog: '포리', hedgehog: '동동', redpanda: '단이', owl: '올리', moth: '모미', firefly: '반디', bat: '츄리', werewolf: '우루', vampire: '밤피' });
    expect(byId('witch').name).toBe('노월');
  });

  it('구운 그림이 23장 모두 있다 (npm run art:avatars → public/assets/avatars)', () => {
    const baked = Object.keys(import.meta.glob('../public/assets/avatars/*.webp')).map((p) => p.split('/').pop()!.replace('.webp', ''));
    expect(baked.sort()).toEqual(defs.map((d) => d.id).sort());
  });
});

describe('잠금 (보통)', () => {
  it('토리·도토 = 되찾은 뒤, 노월 = 진정시킨 뒤(cut-nowol), 나머지는 처음부터', () => {
    expect(avatarLocked(byId('tori'), none)).toBe(true);
    expect(avatarLocked(byId('tori'), { ...none, friends: ['tori'] })).toBe(false);
    expect(avatarLocked(byId('doto'), { ...none, friends: ['tori'] })).toBe(true);
    expect(avatarLocked(byId('doto'), { ...none, friends: ['doto'] })).toBe(false);
    expect(avatarLocked(byId('witch'), none)).toBe(true);
    expect(avatarLocked(byId('witch'), { ...none, seenCuts: [WITCH_CALMED_CUT] })).toBe(false);
    for (const d of defs.filter((x) => !['tori', 'doto', 'witch'].includes(x.id))) expect(avatarLocked(d, none), d.id).toBe(false);
  });

  it('시연 모두 열기·쇼케이스 = 모두 열림', () => {
    for (const d of defs) {
      expect(avatarLocked(d, { ...none, demo: true })).toBe(false);
      expect(avatarLocked(d, { ...none, showcase: true })).toBe(false);
    }
  });

  it('잠긴 칸 안내 문구', () => {
    expect(LOCK_HINT).toEqual({ tori: '토리를 되찾으면 열려요', doto: '도토를 되찾으면 열려요', witch: '노월을 진정시키면 열려요' });
  });
});

describe('저장 모양과 보일 그림', () => {
  it('{ kind: preset, id }, 옛 모양(id 글자)도 받고, 모르는 것은 null', () => {
    expect(normalizeAvatar({ kind: 'preset', id: 'fox' }, defs)).toEqual({ kind: 'preset', id: 'fox' });
    expect(normalizeAvatar('owl', defs)).toEqual({ kind: 'preset', id: 'owl' });
    expect(normalizeAvatar({ kind: 'preset', id: 'baru' }, defs)).toBeNull(); // 폐지된 옛 이름
    expect(normalizeAvatar({ kind: 'photo', dataUrl: 'x' }, defs)).toBeNull(); // 그림 data URL이 아님
    expect(normalizeAvatar({ kind: 'photo', dataUrl: 'data:image/jpeg;base64,AAAA' }, defs)).toEqual({ kind: 'photo', dataUrl: 'data:image/jpeg;base64,AAAA' });
    expect(resolveAvatarId({ kind: 'photo', dataUrl: 'data:image/jpeg;base64,AAAA' }, none, 'lumi', defs)).toBe('photo');
    expect(normalizeAvatar({ kind: 'photo', dataUrl: 'data:image/jpeg;base64,' + 'A'.repeat(50_000) }, defs)).toBeNull(); // 20KB 한도를 크게 넘음
    expect(normalizeAvatar(undefined, defs)).toBeNull();
    expect(normalizeAvatar(42, defs)).toBeNull();
  });

  it('고른 것 → 잠겼거나 없으면 고른 등불지기 → 루미', () => {
    expect(resolveAvatarId({ kind: 'preset', id: 'penguin' }, none, 'lumi', defs)).toBe('penguin');
    expect(resolveAvatarId(undefined, none, 'doto', defs)).toBe('doto');
    expect(resolveAvatarId({ kind: 'preset', id: 'witch' }, none, 'tori', defs)).toBe('tori'); // 노월이 잠김
    expect(resolveAvatarId({ kind: 'preset', id: 'witch' }, { ...none, seenCuts: [WITCH_CALMED_CUT] }, 'tori', defs)).toBe('witch');
    expect(resolveAvatarId(undefined, none, 'nobody', defs)).toBe('lumi');
  });

  it('지난 밤들 기록에 프로필 사진이 남는다 (기록 v5 avatar)', async () => {
    const mem = new Map<string, string>();
    const store = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    const r = new LocalRanking(store, () => new Date(2026, 11, 1, 9));
    const base = { name: '등불지기', badges: [], score: 100, night: 1, path: 'mixed' as const, survivedSec: 60, clientVersion: 't' };
    await r.submit({ ...base, avatar: { kind: 'preset', id: 'fox' } });
    await r.submit({ ...base, score: 50, avatar: { kind: 'preset', id: 'lumi' } });
    const rows = await r.top('all');
    expect(rows[0].avatar).toEqual({ kind: 'preset', id: 'fox' });
    expect(rows[1].avatar).toEqual({ kind: 'preset', id: 'lumi' });
  });
});
