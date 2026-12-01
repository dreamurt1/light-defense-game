// 앱으로 설치 안내 고르기 (2026-12-01 라이언 — 브라우저로 들어왔을 때만)
import { describe, expect, it } from 'vitest';
import { guideText, installState, isAppleMobile, INSTALL_TEXT } from '../src/systems/installGuide';

describe('앱으로 설치', () => {
  it('설치한 앱이면 아무것도 없음 · 크롬 설치 요청이 있으면 설치 창 · 없으면 아이폰/메뉴 안내', () => {
    expect(installState({ app: true, canPrompt: true, ios: false })).toBe('app');
    expect(installState({ app: false, canPrompt: true, ios: false })).toBe('ready');
    expect(installState({ app: false, canPrompt: false, ios: true })).toBe('ios');
    expect(installState({ app: false, canPrompt: false, ios: false })).toBe('menu');
  });

  it('설치 직후면 홈 화면에 추가 안내, 요청 없으면 상황별 방법', () => {
    expect(guideText('ready', false)).toBe('');
    expect(guideText('menu', true)).toBe(INSTALL_TEXT.done);
    expect(guideText('ios', false)).toBe(INSTALL_TEXT.ios);
    expect(guideText('menu', false)).toBe(INSTALL_TEXT.menu);
    expect(INSTALL_TEXT.done).toContain('홈 화면에 추가');
  });

  it('아이폰·아이패드 알아보기', () => {
    expect(isAppleMobile('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 'iPhone', 5)).toBe(true);
    expect(isAppleMobile('Mozilla/5.0 (Macintosh)', 'MacIntel', 5)).toBe(true);
    expect(isAppleMobile('Mozilla/5.0 (Linux; Android 14; SM-S921N)', 'Linux armv8l', 5)).toBe(false);
  });
});
