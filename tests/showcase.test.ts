// 쇼케이스 숨은 스위치 · 집에서도 해 보세요 QR 주소 · 새 소식 (2026-12-01 10:50 라이언 — 기획 order-showcase-flow-export-qr §A·B·D·E)
import { describe, expect, it } from 'vitest';
import { IDLE_SWAP_MS, OPERATOR_HOLD_MS, SITE_URL, invitePayload, readInvite, readShowcaseParam, stripParams, withRo } from '../src/systems/showcase';
import { firstUnseen, parseNews } from '../src/systems/news';
import { NAME_MAX } from '../src/systems/profileName';
import avatars from '../src/data/avatars.json';

const GUESTS = avatars.avatars.filter((d) => d.group === 'guest').map((d) => d.id);

describe('숨은 스위치', () => {
  it('?showcase=1 켬 · ?showcase=0 끔 · 없으면 그대로', () => {
    expect(readShowcaseParam('?showcase=1')).toBe(true);
    expect(readShowcaseParam('?a=2&showcase=0')).toBe(false);
    expect(readShowcaseParam('')).toBeNull();
    expect(readShowcaseParam('?showcase=maybe')).toBeNull();
  });

  it('읽은 칸만 주소에서 지운다', () => {
    expect(stripParams('?showcase=1', ['showcase'])).toBe('');
    expect(stripParams('?screen=home&showcase=1&name=x', ['showcase', 'name'])).toBe('?screen=home');
  });

  it('버전 글자 2초 · 홈에서 3분', () => {
    expect(OPERATOR_HOLD_MS).toBe(2000);
    expect(IDLE_SWAP_MS).toBe(180_000);
  });
});

describe('집에서도 해 보세요 QR', () => {
  it('주소 = 사이트 + 이름 + 게스트 동물 (쇼케이스 표시 없음) → 집에서 그대로 읽힌다', () => {
    const url = invitePayload('책읽는 너구리', 'raccoon', GUESTS);
    expect(url.startsWith(SITE_URL + '?')).toBe(true);
    expect(url).not.toContain('showcase');
    const back = readInvite(new URL(url).search, GUESTS);
    expect(back).toEqual({ name: '책읽는 너구리', avatarId: 'raccoon' });
  });

  it('게스트 동물이 아닌 사진(루미·주민)은 이름만', () => {
    const url = invitePayload('별보는 양', 'lumi', GUESTS);
    expect(new URL(url).searchParams.has('avatar')).toBe(false);
    expect(readInvite(new URL(url).search, GUESTS)).toEqual({ name: '별보는 양', avatarId: null });
  });

  it('이름이 없거나 길면: 없으면 null, 길면 10자로', () => {
    expect(readInvite('?avatar=fox', GUESTS)).toBeNull();
    expect(readInvite('?name=%20%20', GUESTS)).toBeNull();
    expect([...(readInvite('?name=' + encodeURIComponent('가나다라마바사아자차카타'), GUESTS)?.name ?? '')].length).toBe(NAME_MAX);
    expect(readInvite('?name=x&avatar=witch', GUESTS)?.avatarId).toBeNull();
  });

  it("'{이름}로 계속해요'의 조사: 받침 있으면 '으로', ㄹ 받침·받침 없음은 '로'", () => {
    expect(withRo('달빛 여우')).toBe('달빛 여우로');
    expect(withRo('달빛 사슴')).toBe('달빛 사슴으로');
    expect(withRo('달빛 거북')).toBe('달빛 거북으로');
    expect(withRo('달빛 펭귄')).toBe('달빛 펭귄으로');
    expect(withRo('하늘')).toBe('하늘로');
    expect(withRo('Ryan')).toBe('Ryan로');
  });
});

describe('새 소식', () => {
  it('모양이 맞는 줄만 · 안 본 것 중 맨 앞', () => {
    const items = parseNews([{ id: 'a', date: '12.07', text: '쇼케이스' }, { id: '', text: 'x' }, { id: 'b', date: '12.08', text: '새 맵', url: 'javascript:alert(1)' }, { id: 'c', text: '링크', url: 'https://example.com' }, 7]);
    expect(items.map((n) => n.id)).toEqual(['a', 'b', 'c']);
    expect(items[1].url).toBeUndefined();
    expect(items[2].url).toBe('https://example.com');
    expect(firstUnseen(items, [])?.id).toBe('a');
    expect(firstUnseen(items, ['a'])?.id).toBe('b');
    expect(firstUnseen(items, ['a', 'b', 'c'])).toBeNull();
    expect(parseNews({})).toEqual([]);
  });
});
