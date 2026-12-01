// '앱으로 설치' 안내 고르기 (2026-12-01 라이언 — 브라우저로 들어왔을 때만 앱 형태로 설치) — 순수 로직, tests/installGuide.test.ts
//  - 설치한 앱(display-mode fullscreen·standalone)으로 열렸으면 아무것도 보이지 않는다(이미 앱).
//  - 크롬이 설치 요청(beforeinstallprompt)을 줬으면 버튼 = 크롬 설치 창.
//  - 요청이 없으면: 아이폰·아이패드 사파리는 '공유 → 홈 화면에 추가', 그 밖(이미 설치함·다른 브라우저)은 '이미 설치돼 있으면 … · 크롬 메뉴 ⋮ → 앱 설치'.
//  - 설치가 끝나면(appinstalled) 갤럭시는 앱 목록에만 생길 수 있어(삼성 홈 설정 '새 앱을 홈 화면에 추가'가 꺼져 있으면) '홈 화면에 추가' 안내.

export type InstallState = 'app' | 'ready' | 'ios' | 'menu';

export const INSTALL_TEXT = {
  button: '앱으로 설치',
  lead: '설치해서 열면 크롬 안내 없이 전체 화면이에요',
  done: "앱 목록에 설치됐어요. 앱 목록에서 아이콘을 길게 눌러 '홈 화면에 추가'를 누르면 홈 화면에 생겨요",
  menu: '이미 설치돼 있으면 홈 화면이나 앱 목록의 라이트 디펜스로 열어 주세요 · 크롬 메뉴 ⋮ → 앱 설치',
  ios: '공유 → 홈 화면에 추가',
} as const;

export function installState(o: { app: boolean; canPrompt: boolean; ios: boolean }): InstallState {
  if (o.app) return 'app';
  if (o.canPrompt) return 'ready';
  return o.ios ? 'ios' : 'menu';
}

/** 설정 줄 아래 안내 한 줄 ('' = 없음): 설치 직후면 홈 화면 안내, 요청이 없으면 상황별 방법 */
export function guideText(state: InstallState, justInstalled: boolean): string {
  if (justInstalled) return INSTALL_TEXT.done;
  if (state === 'ios') return INSTALL_TEXT.ios;
  if (state === 'menu') return INSTALL_TEXT.menu;
  return '';
}

/** 아이폰·아이패드(사파리 계열 — 설치 요청 이벤트가 없다) */
export function isAppleMobile(ua: string, platform: string, touchPoints: number): boolean {
  return /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && touchPoints > 1);
}
