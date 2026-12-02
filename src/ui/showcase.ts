// 쇼케이스 모드 (2026-12-01 10:50 라이언 — 기획 order-showcase-flow-export-qr-26-1201 §A·B·D).
//  - 보통 사용자에게는 보이지 않는다: 주소 ?showcase=1(켬)·?showcase=0(끔)을 한 번 열면 기억하고 주소에서 지움 → 홈.
//    예비 길: 설정의 버전 글자를 2초 누르면 '운영자' 칸(ui/OperatorPanel.ts).
//  - 켜지면 <html data-showcase>, 'ui:showcase' 이벤트. 기록 저장 줄 수 500(보통 100), 프로필 사진 모두 열림.
//  - 집에서 연 QR 주소(?name=…&avatar=…)는 첫 방문 창에 그 짝을 넣어 연다(쇼케이스 기기에서는 무시) — takeInvite.
//  - 기록 저장소(LocalRanking)는 이 파일의 recordStore() 하나를 모두 같이 쓴다.
import { bus } from '../core/events';
import { loadSettings, onSettingsChange, saveSettings } from '../core/Settings';
import { GameData } from '../data';
import { LocalRanking } from '../services/LocalRanking';
import { CAP_NORMAL, CAP_SHOWCASE } from '../systems/records';
import { readInvite, readShowcaseParam, stripParams } from '../systems/showcase';

/** 처음 물어볼 때 읽는다 (모듈을 불러오기만 해도 저장소를 건드리지 않게 — 테스트) */
let onCache: boolean | null = null;
const readOn = (): boolean => {
  if (onCache === null) {
    try {
      onCache = loadSettings().showcase;
    } catch {
      onCache = false;
    }
  }
  return onCache;
};
let invite: { name: string; avatarId: string | null } | null = null;

function reflect(): void {
  document.documentElement.toggleAttribute('data-showcase', readOn());
}

onSettingsChange((d) => {
  if (d.showcase === readOn()) return;
  onCache = d.showcase;
  reflect();
  bus.emit('ui:showcase', { on: d.showcase });
});

export function isShowcase(): boolean {
  return readOn();
}

export function setShowcase(value: boolean): void {
  if (value === readOn()) return;
  saveSettings({ ...loadSettings(), showcase: value });
}

export function guestIds(): string[] {
  return GameData.avatars.filter((d) => d.group === 'guest').map((d) => d.id);
}

function storage(): Storage | { getItem: () => null; setItem: () => void } {
  try {
    return localStorage;
  } catch {
    return { getItem: () => null, setItem: () => undefined };
  }
}

let store: LocalRanking | null = null;

/** 지난 밤들 기록 (모두 같이 씀, 처음 부를 때 만듦) */
export function recordStore(): LocalRanking {
  store ??= new LocalRanking(storage(), undefined, () => (readOn() ? CAP_SHOWCASE : CAP_NORMAL));
  return store;
}

/** main.ts 맨 처음: ?showcase · ?name·avatar를 읽고 주소에서 지운다 */
export function applyEntryQuery(): void {
  reflect();
  const search = location.search;
  const sc = readShowcaseParam(search);
  if (sc !== null) setShowcase(sc);
  if (!readOn()) invite = readInvite(search, guestIds());
  const keys = ['showcase', 'name', 'avatar'];
  const next = stripParams(search, keys);
  if (next !== search && !(search === '' && next === '')) {
    try {
      history.replaceState(history.state, '', `${location.pathname}${next}${location.hash}`);
    } catch {
      // 주소를 못 바꾸는 환경: 그대로
    }
  }
}

/** 쇼케이스 모드: 게임이 보이는 동안 화면이 저절로 꺼지지 않게 (Screen Wake Lock, 2026-12-01 — 부스 기기, 지원 안 하면 조용히 넘어감) */
export function installShowcaseWakeLock(): void {
  type Sentinel = { release(): Promise<void>; addEventListener(t: 'release', fn: () => void): void };
  const nav = navigator as Navigator & { wakeLock?: { request(type: 'screen'): Promise<Sentinel> } };
  if (!nav.wakeLock) return;
  let lock: Sentinel | null = null;
  // 요청 중에는 또 요청하지 않는다(연달아 누르면 잠금이 여러 개 잡혀 끄지 못하던 것, 2026-12-02 점검)
  let pending = false;
  const want = (): boolean => readOn() && document.visibilityState === 'visible';
  const sync = (): void => {
    if (want() && !lock && !pending) {
      pending = true;
      nav.wakeLock
        ?.request('screen')
        .then((s) => {
          lock = s;
          s.addEventListener('release', () => {
            if (lock !== s) return;
            lock = null;
            // 기기가 스스로 풀었으면(절전 등) 조금 뒤 다시 잡는다 — 손님이 없는 동안에도 화면이 켜져 있게
            if (want()) window.setTimeout(sync, 1000);
          });
          if (!want()) {
            lock = null;
            void s.release().catch(() => undefined);
          }
        })
        .catch(() => undefined)
        .finally(() => (pending = false));
    } else if (!want() && lock) {
      void lock.release().catch(() => undefined);
      lock = null;
    }
  };
  document.addEventListener('visibilitychange', sync);
  bus.on('ui:showcase', sync);
  // 브라우저에 따라 첫 손길 뒤에만 허락 → 누를 때마다 한 번 더 시도(이미 잡았으면 아무 일도 없음)
  addEventListener('pointerup', sync, { capture: true, passive: true });
  sync();
}

/** 집에서 연 QR의 이름·사진 (한 번만) */
export function takeInvite(): { name: string; avatarId: string | null } | null {
  const v = invite;
  invite = null;
  return v;
}
