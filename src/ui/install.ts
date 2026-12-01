// '앱으로 설치' 이음 (2026-12-01 라이언 — 브라우저로 들어왔을 때만, 설정 창 줄 + 홈 오른쪽 위 버튼).
//  - 크롬은 설치 조건을 채운 사이트에 beforeinstallprompt를 준다 → 막아 두고(크롬 자체 띠 대신) 우리 버튼에서 prompt().
//    이벤트가 게임 코드보다 먼저 올 수 있어 index.html 머리의 짧은 스크립트가 window.__ldBip에 먼저 받아 둔다.
//  - 설치하면 appinstalled → 버튼을 숨기고 '홈 화면에 추가' 안내(갤럭시는 앱 목록에만 생길 수 있음 — 웹이 홈 화면에 아이콘을 꽂을 방법은 없다).
//  - 설치한 앱으로 열렸으면(isAppMode) 버튼·줄 모두 없음. 안내 고르기는 systems/installGuide.ts.
import { bus } from '../core/events';
import { guideText, installState, isAppleMobile, type InstallState } from '../systems/installGuide';
import { isAppMode } from './fullscreen';

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const KEY = 'ld.appInstalled.v1';
let deferred: InstallPromptEvent | null = null;
let justInstalled = false;

function remember(): void {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    // 저장이 막힌 브라우저: 이번 방문만
  }
}

/** main.ts 맨 처음 한 번 */
export function installAppPrompt(): void {
  const early = (window as Window & { __ldBip?: InstallPromptEvent }).__ldBip;
  if (early) deferred = early;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as InstallPromptEvent;
    bus.emit('ui:install');
  });
  addEventListener('appinstalled', () => {
    deferred = null;
    justInstalled = true;
    remember();
    bus.emit('ui:install');
  });
}

/** 지금 상태: 앱 / 크롬 설치 창 가능 / 아이폰 / 메뉴로 */
export function currentInstallState(): InstallState {
  return installState({ app: isAppMode(), canPrompt: !!deferred, ios: isAppleMobile(navigator.userAgent, navigator.platform, navigator.maxTouchPoints) });
}

export function canInstall(): boolean {
  return currentInstallState() === 'ready';
}

export function installedJustNow(): boolean {
  return justInstalled;
}

export function currentGuide(): string {
  return guideText(currentInstallState(), justInstalled);
}

/** 크롬 설치 창을 띄운다 (한 요청은 한 번만 쓸 수 있다) */
export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const d = deferred;
  if (!d || isAppMode()) return 'unavailable';
  deferred = null;
  try {
    await d.prompt();
    const { outcome } = await d.userChoice;
    bus.emit('ui:install');
    return outcome;
  } catch {
    bus.emit('ui:install');
    return 'unavailable';
  }
}
