// 휴대폰 전체 화면 (2026-11-20 라이언: 폰으로 접속하면 바로 전체 화면 + 해제 안내).
// - 홈 화면 앱(PWA, public/manifest.webmanifest의 display: fullscreen)으로 열면 탭 없이 처음부터 전체 화면 — 여기서 할 일 없음.
// - 브라우저 주소로 열면: 브라우저는 사용자의 손길(탭) 직후에만 전체 화면을 허락하므로 페이지를 연 뒤 첫 탭에서 한 번 들어간다.
//   설정 '전체 화면' 스위치나 홈 화면 빈 곳 누르기(2026-11-30)로 끄면 다음부터 자동으로 들어가지 않는다(phoneFullscreen).
// - 저절로 풀림(2026-11-30 라이언: 모바일 크롬 판 중 옆에서 밀면 주소창이 뜸): 안드로이드 크롬은 옆 밀기(시스템 뒤로)에 전체 화면부터 푼다 —
//   페이지에는 뒤로가기가 오지 않고 fullscreenchange만 와서, 주소창이 뜨는 그 순간은 웹에서 막을 수 없다(브라우저 규칙, 다시 들어가려면 사용자의 탭이 필요).
//   그래서 우리가 풀지 않았는데 풀리면: 판 중이면 멈추고 '잠시 쉬어요'를 띄우고(12-01 — 설정창은 열지 않음), 다음 탭에서 곧바로 전체 화면으로 되돌린다(주소창이 다시 숨음).
//   홈 화면 앱(PWA)으로 열면 처음부터 전체 화면이라 주소창이 아예 없다 — 옆 밀기 = 뒤로(판 중 일시정지, HistoryNav).
// - 안내(2026-11-30 라이언 — 하나로): '전체화면은 홈 화면의 빈 곳을 누르거나 설정 창에서 켜고 꺼요' — 처음 방문한 홈 화면에서 곧바로, 첫 클릭·터치 때까지만,
//   그 뒤로는(다음 방문 포함, ld.fsHint.v1) 띄우지 않는다. 세로 화면에서는 홈 '게임하기' 바로 위. (안내가 사라진 뒤에도 첫 탭은 그대로 전체 화면으로 바꾼다.) 크롬이 위쪽에 띄우는 '위에서 아래로 드래그…'는 브라우저 문구라 바꿀 수 없다.
import { bus } from '../core/events';
import { loadSettings, saveSettings } from '../core/Settings';
import { h } from './dom';
import { isTouchDevice } from './layout';
import { whenSplashGone } from './Splash';
import { firstProfilePending } from './FirstProfileSheet';

/** 전체 화면 안내 — 하나로 통일 (2026-11-30 라이언 문구 그대로). 처음 방문한 홈 화면에서 곧바로 뜨고 첫 클릭·터치 때까지만, 그 뒤로는 띄우지 않는다(산만함) */
export const FS_HINT = '전체화면은 홈 화면의 빈 곳을 누르거나 설정 창에서 켜고 꺼요';
/** 옛 이름 (접속 안내·해제 안내 — 이제 같은 문구) */
export const TAP_HINT = FS_HINT;
export const EXIT_HINT = FS_HINT;
/** 안내를 이미 보고 한 번 눌렀음 (다음 방문부터 띄우지 않음) */
const HINT_SEEN_KEY = 'ld.fsHint.v1';
export function hintSeen(storage?: Pick<Storage, 'getItem'>): boolean {
  try {
    return (storage ?? localStorage).getItem(HINT_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}
function markHintSeen(): void {
  try {
    localStorage.setItem(HINT_SEEN_KEY, '1');
  } catch {
    /* 저장이 막힌 브라우저: 이번 방문만 */
  }
}
/** '게임하기'와 안내 사이 여백 · 화면 가장자리 여백 (px) */
const GAP = 10;
const EDGE = 8;

/** 첫 탭에서 자동으로 들어갈지 (순수 판단) */
export function autoFullscreenWanted(o: { coarse: boolean; pref: boolean; supported: boolean; active: boolean; tried: boolean; app?: boolean }): boolean {
  return o.coarse && o.pref && o.supported && !o.active && !o.tried && !o.app;
}

/** 안내의 가운데 x: '게임하기' 가운데에 두되 화면 밖으로 나가지 않게 (순수 계산) */
export function hintCenterX(buttonCenter: number, hintWidth: number, viewWidth: number, edge = EDGE): number {
  const half = hintWidth / 2;
  return Math.min(Math.max(buttonCenter, half + edge), viewWidth - half - edge);
}

/** 홈 화면 앱으로 열림(이미 전체 화면·독립 창) */
export function isAppMode(): boolean {
  return matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches;
}

function enter(): void {
  const root = document.documentElement as HTMLElement & { requestFullscreen(o?: FullscreenOptions): Promise<void> };
  void root
    .requestFullscreen({ navigationUI: 'hide' })
    // PC 크롬·엣지: 전체 화면에서 Esc를 판이 받게(키보드 잠금 — 길게 누르면 브라우저가 전체 화면을 풂). 없는 브라우저는 Esc로 풀리고 = 위 '저절로 풀림'
    .then(() => (navigator as Navigator & { keyboard?: { lock?(keys: string[]): Promise<void> } }).keyboard?.lock?.(['Escape']))
    .catch(() => undefined);
}

/** 우리가(설정 스위치·홈 빈 곳) 푼 것인지 — fullscreenchange에서 '저절로 풀림'과 가른다 */
let selfExit = false;
/** 첫 탭·되돌리기로 저절로 들어간 시각 — 같은 탭이 홈 빈 곳 누르기로 곧바로 다시 끄지 않게 (기기마다 손길 인정 시점이 touchend·click으로 달라 둘 다 올 수 있음) */
let autoEnteredAt = -Infinity;
const AUTO_GUARD_MS = 1000;

/** 설정 스위치·홈 빈 곳 누르기: 지금 상태를 바꾸고, 휴대폰이면 다음 방문의 기본값으로도 기억한다 */
export function toggleFullscreen(): void {
  if (isAppMode()) return; // 설치한 앱은 이미 전체 화면 (크롬 안내가 다시 뜨지 않게)
  const on = document.fullscreenElement === null;
  if (on) enter();
  else {
    selfExit = true;
    void document.exitFullscreen().catch(() => (selfExit = false));
  }
  if (isTouchDevice()) saveSettings({ ...loadSettings(), phoneFullscreen: on });
}

/** 세로 화면에서 안내를 홈 '게임하기' 바로 위(가운데 맞춤)에 둔다(2026-11-21 라이언: 세로 기준).
 *  가로이거나 '게임하기'가 보이지 않으면(판 중 등) 원래 자리 — 접속 안내 = 화면 아래 가운데, 해제 안내 = 가운데 */
function placeAboveStart(el: HTMLElement): void {
  // 2026-11-23: 저장된 런이 있으면 '밤 나들이 시작' 위에 '이어서 하기'가 있다 → 보이는 버튼 중 맨 위 것의 위에
  const cont = document.querySelector<HTMLElement>('.home__continue');
  const start = cont && !cont.hidden && !cont.closest('[hidden]') ? cont : document.querySelector<HTMLElement>('.home__start');
  const r = start?.getBoundingClientRect();
  const root = document.documentElement;
  const visible = !!r && r.width > 0 && r.height > 0 && root.dataset.screen === 'home' && root.dataset.layout !== 'landscape';
  el.classList.toggle('is-anchored', visible);
  if (!visible || !r) return;
  const x = hintCenterX(r.left + r.width / 2, el.offsetWidth, innerWidth);
  el.style.setProperty('--hint-x', `${Math.round(x)}px`);
  el.style.setProperty('--hint-y', `${Math.round(r.top - GAP)}px`);
}

/** 설정·테스트·이야기 같은 창이 열려 있나 — 열려 있으면 안내를 띄우지 않는다(창 위에 겹쳐 보임, 2026-11-21 라이언) */
export function sheetOpen(): boolean {
  return [...document.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]')].some((d) => !d.hidden && d.offsetParent !== null);
}

/** 안내 하나를 보여 준다 — 첫 클릭·터치(아무 데나)까지 떠 있다가 사라지고 onDismiss (보이는 동안 화면 크기가 바뀌면 — 회전·전체 화면 — 자리를 다시 잰다) */
function makeHint(text: string, extraClass = '', onDismiss?: () => void): { show(): void; hide(): void } {
  const el = h('div', { class: `fs-hint ${extraClass}`.trim(), role: 'status', 'aria-live': 'polite' }, text);
  document.body.append(el);
  let timer = 0;
  const replace = (): void => {
    if (el.classList.contains('is-on')) placeAboveStart(el);
  };
  addEventListener('resize', replace);
  // 떠 있는 동안 아무 데나 누르면 사라진다 (그 탭이 연 창 위에 남지 않게)
  addEventListener(
    'click',
    () => {
      if (!el.classList.contains('is-on')) return;
      window.clearTimeout(timer);
      el.classList.remove('is-on');
      onDismiss?.();
    },
    true,
  );
  return {
    show() {
      if (sheetOpen()) return;
      placeAboveStart(el);
      el.classList.add('is-on');
      window.clearTimeout(timer);
      // 전체 화면이 되며 화면이 커지는 동안 '게임하기'가 움직인다 → 조금 뒤 한 번 더
      window.setTimeout(replace, 300);
    },
    hide() {
      window.clearTimeout(timer);
      el.classList.remove('is-on');
    },
  };
}

/** 첫 탭을 기다리는 이벤트. 크롬은 터치를 touchend 뒤 click부터 '사용자 손길'로 인정한다(헤드리스로 확인) — 인정되는 첫 순간에 들어간다 */
const GESTURES = ['pointerup', 'touchend', 'click'] as const;

export function installAutoFullscreen(): void {
  let tried = false;
  const wanted = (): boolean =>
    autoFullscreenWanted({
      coarse: isTouchDevice(),
      pref: loadSettings().phoneFullscreen,
      supported: document.fullscreenEnabled === true,
      active: document.fullscreenElement !== null,
      tried,
      app: isAppMode(),
    });

  // 전체 화면 안내(2026-11-30 라이언): 처음 방문해 홈 화면이 뜨면 곧바로, 첫 클릭·터치 때까지만 — 그 뒤로(다음 방문 포함)는 띄우지 않는다.
  // 전체 화면을 쓸 수 없는 브라우저(아이폰 사파리 등)·홈 화면 앱·판으로 바로 열린 경우는 띄우지 않는다
  const tapHint = makeHint(FS_HINT, 'fs-hint--tap', markHintSeen);
  const showTapHint = (): void => {
    if (hintSeen() || !document.fullscreenEnabled || isAppMode()) return;
    if (document.documentElement.dataset.screen !== 'home') return;
    tapHint.show();
  };
  // 첫 방문 프로필 창(2026-12-01)이 뜨면 그 창을 닫은 뒤에
  whenSplashGone(() => {
    if (firstProfilePending()) bus.on('ui:first-profile-done', showTapHint);
    else showTapHint();
  });
  bus.on('run:start', () => tapHint.hide());

  const onGesture = (e: Event): void => {
    const ua = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation;
    // 손길로 인정되기 전이면 다음 이벤트를 기다린다 (확인 수단이 없는 브라우저는 click에서)
    if (ua ? !ua.isActive : e.type !== 'click') return;
    const want = wanted();
    tried = true;
    for (const t of GESTURES) removeEventListener(t, onGesture, true);
    if (want) {
      autoEnteredAt = performance.now();
      enter();
    }
  };
  // 잡는 단계(capture)라 그 탭이 누른 버튼도 그대로 눌린다
  for (const t of GESTURES) addEventListener(t, onGesture, true);

  // 저절로 풀린 뒤 다음 탭에서 되돌리기 (손길로 인정되는 첫 순간, 첫 탭과 같은 방식)
  const restore = (e: Event): void => {
    const ua = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation;
    if (ua ? !ua.isActive : e.type !== 'click') return;
    for (const t of GESTURES) removeEventListener(t, restore, true);
    if (document.fullscreenElement === null && loadSettings().phoneFullscreen) {
      autoEnteredAt = performance.now();
      enter();
    }
  };
  document.addEventListener('fullscreenchange', () => {
    // 전체 화면에 들어갈 때마다 띄우던 해제 안내는 없앰(2026-11-30 라이언 — 산만함)
    if (document.fullscreenElement !== null) return;
    const mine = selfExit;
    selfExit = false;
    // 우리가 푼 것(설정 스위치·홈 빈 곳)은 그대로. 저절로 풀리면(모바일 크롬 옆 밀기 = 시스템 뒤로, PC Esc) 판 중에는 뒤로 한 번(멈추고 '잠시 쉬어요' → 한 번 더 = 홈),
    // 휴대폰은 다음 탭에서 전체 화면으로 되돌린다(주소창이 다시 숨음)
    if (mine) return;
    // 판 중·이야기 카드 중이면 뒤로 한 번(HistoryNav가 판 = 멈추고 '잠시 쉬어요', 이야기 = 홈으로), 메뉴에서는 그대로
    if (document.documentElement.dataset.screen === 'play' || document.querySelector('.story:not([hidden])')) bus.emit('ui:back');
    if (isTouchDevice() && !isAppMode()) for (const t of GESTURES) addEventListener(t, restore, true);
  });
}

/** 홈 화면 빈 곳(버튼·창 밖)을 누르면 전체 화면을 켜고 끈다 (2026-11-30 라이언: "홈 화면에서는 자유자재로") */
export function installHomeFullscreenToggle(home: HTMLElement): void {
  home.addEventListener('click', (e) => {
    // 홈 화면 앱(설치한 앱)으로 열렸으면 이미 전체 화면 — 전체 화면 요청을 다시 부르면 크롬 '위에서 드래그…' 안내가 또 뜬다 (2026-12-01 라이언)
    if (!document.fullscreenEnabled || isAppMode()) return;
    const t = e.target as Element | null;
    if (performance.now() - autoEnteredAt < AUTO_GUARD_MS) return;
    if (!t || t.closest('button, a, input, select, label, textarea, [role="dialog"], [role="switch"], [role="button"], .profile, .home__chips')) return;
    toggleFullscreen();
  });
}
