import { describe, expect, it } from 'vitest';
import { DEFAULT_NICKNAME } from '../src/core/RunState';
import { NICKNAME_MAX, cleanNickname } from '../src/core/Settings';
import { GameData } from '../src/data';
import { allPairs, cleanName, matchNameToAvatar, NAME_MAX, needsFirstProfile, randomNameAnimal, rollNameFor, rollPair } from '../src/systems/profileName';
import { recentNamesToday } from '../src/systems/records';

// 2026-12-01 09:18 라이언 — 기획 order-first-visit-profile-26-1201
const MODS = GameData.names;
const ANIMALS = GameData.avatars.filter((d) => d.group === 'guest').map((d) => ({ id: d.id, word: d.name }));

describe('무작위 이름 낱말 (라이언 낱말 그대로)', () => {
  it('꾸밈말 30(순서 그대로) × 게스트 동물 10', () => {
    expect(MODS).toHaveLength(30);
    expect(MODS.slice(0, 3)).toEqual(['춤추는', '졸린', '씩씩한']);
    expect(MODS.slice(15, 20)).toEqual(['책읽는', '콧노래', '낮잠자는', '소풍가는', '별보는']);
    expect(MODS.slice(-3)).toEqual(['새벽', '노을', '구름']);
    expect(ANIMALS.map((a) => `${a.id}:${a.word}`)).toEqual(['raccoon:너구리', 'fox:여우', 'deer:사슴', 'lion:사자', 'sheep:양', 'penguin:펭귄', 'chick:병아리', 'unicorn:유니콘', 'giraffe:기린', 'turtle:거북']);
  });

  it('꾸밈말 안에는 띄어쓰기가 없다(낮잠자는·소풍가는·책읽는·별보는 붙여 씀) · 노월 없음', () => {
    for (const m of MODS) expect(m, m).not.toMatch(/\s/);
    expect(MODS.join()).not.toContain('노월');
  });
});

describe('짝 (이름 ↔ 사진이 같은 동물)', () => {
  const pairs = allPairs(MODS, ANIMALS);
  it('300가지가 모두 다르고 10자 이하(가장 긴 것 8자), 동물 앞에 한 칸', () => {
    expect(pairs).toHaveLength(300);
    expect(new Set(pairs.map((p) => p.name)).size).toBe(300);
    expect(Math.max(...pairs.map((p) => [...p.name].length))).toBe(8);
    for (const p of pairs) {
      expect([...p.name].length).toBeLessThanOrEqual(NAME_MAX);
      expect(p.name.split(' ')).toHaveLength(2);
    }
  });

  it('이름의 동물 = 사진 id', () => {
    for (const p of pairs) expect(randomNameAnimal(p.name, MODS, ANIMALS)).toBe(p.avatarId);
  });

  it('고르게 뽑음(굴림 300칸이면 300가지 모두) · 바로 앞과 같은 짝은 안 나옴', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) seen.add(rollPair(MODS, ANIMALS, (i + 0.5) / 300).name);
    expect(seen.size).toBe(300);
    for (let i = 0; i < 300; i++) {
      const roll = (i + 0.5) / 300;
      const first = rollPair(MODS, ANIMALS, roll);
      expect(rollPair(MODS, ANIMALS, roll, first.name).name).not.toBe(first.name);
    }
    const fox = ANIMALS.find((a) => a.id === 'fox')!;
    expect(rollNameFor(MODS, fox, 0, '춤추는 여우')).not.toBe('춤추는 여우');
    expect(rollNameFor(MODS, fox, 0.99)).toMatch(/ 여우$/);
  });
});

describe('이름 정리와 사진 맞추기', () => {
  it('앞뒤 빈칸 지우고 10자까지, 비면 다시 뽑기(null) · 설정도 10자', () => {
    expect(cleanName('  별빛 기린  ')).toBe('별빛 기린');
    expect(cleanName('가나다라마바사아자차카타')).toBe('가나다라마바사아자차');
    expect(cleanName('   ')).toBeNull();
    expect(NICKNAME_MAX).toBe(10);
    expect([...cleanNickname('가나다라마바사아자차카타')]).toHaveLength(10);
  });

  it('무작위 이름이면 다른 게스트 동물을 골랐을 때 동물 낱말도 바뀜, 직접 지은 이름·루미 사진은 그대로', () => {
    expect(matchNameToAvatar('춤추는 너구리', 'fox', MODS, ANIMALS)).toBe('춤추는 여우');
    expect(matchNameToAvatar('낮잠자는 기린', 'turtle', MODS, ANIMALS)).toBe('낮잠자는 거북');
    expect(matchNameToAvatar('춤추는 너구리', 'lumi', MODS, ANIMALS)).toBe('춤추는 너구리');
    expect(matchNameToAvatar('라이언', 'fox', MODS, ANIMALS)).toBe('라이언');
  });
});

describe('첫 방문 창을 띄울지 (옛 저장은 한 번)', () => {
  it('처음 · 이름이 옛 기본값 · 사진을 고른 적 없음 → 띄움, 마친 뒤(profileSet)·이름과 사진이 다 있으면 안 띄움', () => {
    expect(needsFirstProfile({ nickname: DEFAULT_NICKNAME }, DEFAULT_NICKNAME)).toBe(true);
    expect(needsFirstProfile({ nickname: DEFAULT_NICKNAME, avatar: { kind: 'preset', id: 'lumi' } }, DEFAULT_NICKNAME)).toBe(true);
    expect(needsFirstProfile({ nickname: '라이언' }, DEFAULT_NICKNAME)).toBe(true);
    expect(needsFirstProfile({ nickname: '라이언', avatar: { kind: 'preset', id: 'fox' } }, DEFAULT_NICKNAME)).toBe(false);
    expect(needsFirstProfile({ nickname: DEFAULT_NICKNAME, profileSet: true }, DEFAULT_NICKNAME)).toBe(false);
  });
});

describe('쇼케이스: 오늘 남긴 이름 최근 5개 피하기 (가능하면 — 2026-12-07부터)', () => {
  const MODS = ['책읽는', '낮잠자는', '별보는'];
  const ANIMALS = [{ id: 'fox', word: '여우' }, { id: 'deer', word: '사슴' }];

  it('뽑힌 자리가 피할 이름이면 다음 짝으로, 모두 피할 이름이면 처음 자리', () => {
    expect(rollPair(MODS, ANIMALS, 0, null, ['책읽는 여우', '책읽는 사슴']).name).toBe('낮잠자는 여우');
    const all = allPairs(MODS, ANIMALS).map((p) => p.name);
    expect(rollPair(MODS, ANIMALS, 0, null, all).name).toBe('책읽는 여우');
    expect(rollNameFor(MODS, ANIMALS[1], 0, '책읽는 사슴', ['낮잠자는 사슴']).valueOf()).toBe('별보는 사슴');
  });

  it('오늘 남긴 이름 중 최근 5개 (같은 이름은 한 번, 어제 것은 빼고)', () => {
    const now = new Date(2026, 11, 7, 15);
    const at = (h: number, name: string, day = 7) => ({ recordId: name + h, deviceId: 'd', name, avatar: { kind: 'preset' as const, id: 'fox' }, badges: [], score: 1, night: 0, path: 'mixed' as const, survivedSec: 1, ts: new Date(2026, 11, day, h).getTime(), clientVersion: 't' });
    const rows = [at(9, 'a'), at(10, 'b'), at(11, 'a'), at(12, 'c'), at(13, 'd'), at(14, 'e'), at(14, 'f'), at(23, 'old', 6)];
    expect(recentNamesToday(rows, now, 5)).toEqual(['e', 'f', 'd', 'c', 'a']);
  });
});

