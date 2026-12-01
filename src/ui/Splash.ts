// 스플래시: index.html에 미리 그려 둔 #splash(스크립트가 오기 전부터 보임)에 불러오기 진행을 채우고 부드럽게 사라진다.
// 너무 빨리 지나가 깜빡이지 않게 최소 시간만큼은 보여 준다(제안: 기획서에 없음).
// 2026-12-01 라이언 "폰에서 로딩 화면이 느림": 홈·메뉴는 DOM이라 판 그림(약 8MB — 폰은 받기·풀기·그래픽 올리기가 느림)을 기다리지 않는다.
//  - 첫 화면(홈)이 뜨면(ui:screen) 홈 그림을 받은 뒤 걷힌다 — 판 그림은 뒤에서 마저 받는다(PreloadScene).
//  - 판 그림을 다 받기 전에 판을 시작하면(Router → ui:assets-wait) 이 화면이 다시 떠서 진행 막대를 보여 주고, 다 받으면 판으로.
//  - 새로고침으로 다시 하는 판·개발 주소(?autoplay·?screen=play)는 예전처럼 판 그림을 다 받은 뒤 판이 첫 화면.
import { bus } from '../core/events';

/** 페이지를 연 뒤 스플래시를 보여 주는 최소 시간 — 1.2 → 1.8초(2026-11-30 제안: 실루엣 빛이 한 번 커졌다 작아지는 1.8초를 볼 수 있게, 라이언 "안 드러남") */
const MIN_MS = 1800;
const FADE_MS = 600;
/** 홈 그림을 기다리는 한도 — 그보다 늦으면 그림 없이 먼저 걷는다(남색 바탕 위에 곧 그림이 들어옴) */
const HOME_ART_WAIT_MS = 2500;

/** 스플래시가 다 사라진 뒤 할 일 (전체 화면 탭 안내 등, 2026-11-20) */
const goneListeners: (() => void)[] = [];
let gone = false;

export function whenSplashGone(fn: () => void): void {
  if (gone || !document.getElementById('splash')) window.setTimeout(fn, 0);
  else goneListeners.push(fn);
}

/** 지금 화면 방식의 홈 그림 (screens.css 홈 절 --art와 같은 파일) */
function homeArt(): string {
  return document.documentElement.dataset.layout === 'landscape' ? 'assets/backgrounds/home-thumb-wide.webp' : 'assets/backgrounds/home-thumb.webp';
}

/** 그림 하나를 받아 풀 때까지(또는 한도까지) */
function decodeImage(src: string, limitMs: number): Promise<void> {
  return new Promise((resolve) => {
    const done = (): void => resolve();
    const timer = window.setTimeout(done, limitMs);
    const img = new Image();
    const finish = (): void => {
      window.clearTimeout(timer);
      done();
    };
    img.src = src;
    // decode가 없는 옛 브라우저(오래된 웹뷰)는 onload로 — 예외로 걷기가 멈추지 않게 (2026-12-01 점검)
    if (typeof img.decode === 'function') img.decode().then(finish, finish);
    else {
      img.onload = finish;
      img.onerror = finish;
    }
  });
}

export function runSplash(): void {
  const el = document.getElementById('splash');
  if (!el) return;
  const fill = el.querySelector<HTMLElement>('.splash__fill');
  // 개발 중 자동 확인(?autoplay·?screen)은 기다리지 않는다
  const quick = import.meta.env.DEV && /[?&](autoplay|screen)=/.test(location.search);
  let progress = 0.04;
  let assetsReady = false;
  let first = true;
  /** 걷히는 중·걷힌 뒤(true) / 떠 있음(false) */
  let hiding = false;
  let token = 0;
  const setFill = (p: number): void => fill?.style.setProperty('--p', String(Math.max(0.04, p)));

  bus.on('ui:load-progress', ({ value }) => {
    progress = value;
    if (!hiding) setFill(value);
  });
  bus.on('ui:assets-ready', () => {
    assetsReady = true;
    progress = 1;
    setFill(1);
    // 이미 걷혀 숨겨져 있으면 이제 지운다 (다시 띄울 일이 없음)
    if (hiding && el.hidden) el.remove();
  });

  const hide = async (): Promise<void> => {
    if (hiding) return;
    hiding = true;
    const mine = ++token;
    if (first) {
      // 홈 그림을 받은 뒤 걷는다(빈 바탕이 보이지 않게) + 최소 시간
      await Promise.all([quick ? Promise.resolve() : decodeImage(homeArt(), HOME_ART_WAIT_MS), new Promise((r) => window.setTimeout(r, quick ? 0 : Math.max(0, MIN_MS - performance.now())))]).catch(() => undefined);
    }
    if (mine !== token) return; // 그사이 다시 띄움
    setFill(1);
    el.classList.add('is-done');
    window.setTimeout(() => {
      if (mine !== token) return;
      // 판 그림을 다 받았으면 지우고, 아직이면 숨겨 둔다(빛 움직임도 멈춤) — 판을 일찍 시작하면 다시 띄운다
      if (assetsReady) el.remove();
      else el.hidden = true;
      if (first) {
        first = false;
        gone = true;
        goneListeners.splice(0).forEach((fn) => fn());
      }
    }, FADE_MS + 50);
  };

  const show = (): void => {
    if (!el.isConnected) return;
    token++;
    hiding = false;
    setFill(progress);
    el.hidden = false;
    // 다음 그리기에서 is-done을 떼야 옅어졌다가 다시 밝아지는 전환이 걸린다
    void el.offsetWidth;
    el.classList.remove('is-done');
  };

  // 첫 화면이 뜨면 걷는다 · 판을 기다리는 동안은 다시 띄운다
  bus.on('ui:screen', () => void hide());
  bus.on('ui:assets-wait', show);
}
