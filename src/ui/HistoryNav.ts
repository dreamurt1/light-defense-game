// 뒤로가기·앞으로가기 (2026-11-13 라이언): 휴대폰 뒤로 버튼·제스처, 브라우저의 뒤로·앞으로를 앱 안의 단계 이동으로.
//  - 메뉴 화면(홈·선택·지난 밤들·상점)은 하나씩 방문 기록이 되어 뒤로·앞으로 오간다.
//    예: 게임하기 → 선택, 뒤로 → 홈, 앞으로 → 다시 선택
//  - **게임 화면은 기록에 넣지 않는다 → 앞으로가기로 게임에 들어갈 수 없다**(라이언). 게임 중(정식 판·튜토리얼·테스트 모두)에는
//    **뒤로 한 번 = 판을 멈추고 '잠시 쉬어요'(설정창은 열지 않음 — 12-01 라이언), 한 번 더(멈춰 있거나 설정창이 떠 있을 때) = 홈 화면**(2026-11-30 라이언 — 어떤 기기·전체 화면·가로·세로·작은 창 모두 같게).
//    뒤로 = 브라우저 뒤로 버튼 · 휴대폰 뒤로 제스처·버튼 · 양옆에서 당기기(EdgeSwipe) · ESC · Backspace(입력칸에 글을 쓰는 중이면 Backspace는 글자 지우기)
//    · 전체 화면이 저절로 풀림(모바일 크롬 옆 밀기 = 시스템 뒤로가 전체 화면부터 풂, PC Esc — ui/fullscreen.ts가 ui:back). 앞으로 = 아무 일도 하지 않음.
//    (옛 2026-11-24·25 '뒤로 = 일시정지 창, 한 번 더 = 창 닫고 판 계속'은 바꿈)
//  - 결과 화면(판이 끝난 뒤): 뒤로 → 판에 들어오기 전 화면, 앞으로 → 다음 기록 화면(게임이 아닌 메뉴)
//  - 테스트 판·튜토리얼 판도 판 중 뒤로 = 일시정지(2026-11-24 — 옛 "홈 + 테스트 창"은 일시정지 창의 나가기로). 두 판 모두 새로고침하면 그 판을 다시(Router)
//  - 화면 가장자리에서 당기기(ui/EdgeSwipe.ts)도 같은 뒤로 — installHistoryNav가 돌려주는 back()
//  - 이야기·설정·테스트 고르기 창이 열려 있으면 뒤로가기는 창만 닫는다
//  - 맨 처음 기록(바탕)까지 오면 "한 번 더 누르면 나가요" → 그다음 뒤로가기는 브라우저 그대로(나감)
//  - 화면 안의 ← 버튼처럼 바로 앞 화면으로 돌아가면 기록을 새로 쌓지 않고 되짚는다(앞으로가기가 살아 있게)
// 첫 기록은 첫 입력 뒤에 쌓는다 — 입력 없이 쌓은 기록은 크롬이 뒤로가기에서 건너뛴다(기록 가로채기 방지).
import { bus, type ScreenId } from '../core/events';
import { h } from './dom';
import type { Router } from './Router';
import { closeAlbumViewer } from './AlbumViewer';
import { closeHighlightCut } from './HighlightCut';
import { closeStory, requestStoryHome, storyIsOpen } from './Story';
import { closeTestSheet } from './TestSheet';
import { closeAvatarPicker } from './AvatarPicker';
import { closeFirstProfile } from './FirstProfileSheet';
import { closeRecordPrompt } from './RecordPrompt';

/** 기록 한 칸 = 메뉴 화면 하나. 'exit' = 바탕(여기서 뒤로가면 사이트를 나감) */
type Step = Exclude<ScreenId, 'play' | 'morning'> | 'exit';
interface NavState {
  ld: 'nav';
  i: number;
  s: Step;
}

/** 나가기 안내가 보이는 시간 (ms, 제안) */
const HINT_MS = 2200;

/** 돌려주는 함수 = 앱 안의 뒤로 한 번 (가장자리 당기기 등): 판 중이면 일시정지, 아니면 브라우저 뒤로(아래 popstate 규칙) */
export function installHistoryNav(router: Router, root: HTMLElement): () => void {
  const steps: Step[] = ['exit'];
  let pos = 0;
  /** 우리가 부른 history.go의 popstate 수 (사용자 조작이 아니므로 그냥 위치만 맞춘다) */
  let quiet = 0;
  /** popstate로 화면을 옮기는 중: 그 이동은 기록을 다시 쌓지 않는다 */
  let applying = false;
  let activated = false;
  let settingsOpen = false;
  let runEnded = false;
  bus.on('ui:settings', (e) => (settingsOpen = e.open));
  bus.on('game:over', () => (runEnded = true));
  bus.on('game:clear', () => (runEnded = true));
  bus.on('run:start', () => (runEnded = false));
  bus.on('ui:navigate', () => (runEnded = false));
  // 런의 끝(아침에 집으로 — 결과가 아침 화면 위에 뜸, 2026-11-23)
  bus.on('run:end', () => (runEnded = true));
  let paused = false;
  bus.on('run:pause', (e) => (paused = e.paused));
  bus.on('run:start', () => (paused = false));
  /** 판 중 뒤로 (2026-11-30 라이언 → 12-01 정정): 판이 돌고 있으면 멈추고 '잠시 쉬어요'만(설정창은 열지 않음 — 설정창이 '잠시 쉬어요'를 가렸음,
   *  거기 설정 버튼이 있다), 이미 멈췄거나 설정창이 떠 있으면(잠시 쉬어요에서 연 것) 홈 화면 */
  const backInPlay = (): void => {
    if (!paused && !settingsOpen) {
      bus.emit('ui:pause');
      return;
    }
    if (settingsOpen) bus.emit('ui:close-settings');
    bus.emit('ui:navigate', { to: 'home' });
  };

  const hint = h('div', { class: 'back-hint', role: 'status', 'aria-live': 'polite' }, '한 번 더 누르면 나가요');
  hint.hidden = true;
  root.append(hint);
  let hintTimer = 0;
  const showHint = (): void => {
    hint.hidden = false;
    window.clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => (hint.hidden = true), HINT_MS);
  };

  const stateAt = (i: number): NavState => ({ ld: 'nav', i, s: steps[i] });
  /** 지금 메뉴 화면 (게임 중이면 판에 들어오기 전 화면) */
  const menuScreen = (): Step => {
    const s = router.screen;
    return !s || s === 'play' || s === 'morning' ? (router.cameFrom as Step) : s;
  };
  const push = (s: Step): void => {
    steps.length = pos + 1;
    steps.push(s);
    pos++;
    history.pushState(stateAt(pos), '');
  };
  /** 기록 위치를 옮긴다 (그 popstate는 조용히) */
  const shift = (delta: number): void => {
    if (!delta) return;
    quiet++;
    history.go(delta);
  };
  const show = (to: Step): void => {
    if (to === 'exit') return;
    applying = true;
    closeStory();
    bus.emit('ui:navigate', { to });
    applying = false;
  };
  const closeOverlay = (): boolean => {
    if (closeStory() || closeTestSheet() || closeAvatarPicker() || closeFirstProfile() || closeRecordPrompt() || closeHighlightCut() || closeAlbumViewer()) return true;
    if (!settingsOpen) return false;
    bus.emit('ui:close-settings');
    return true;
  };

  // 지금 기록을 바탕으로 (새로고침 뒤에도 바탕부터 다시)
  history.replaceState(stateAt(0), '');

  // 첫 입력 뒤 첫 기록. 터치는 손을 뗄 때(pointerup) 사용자 입력으로 인정되므로 그때 쌓는다
  const arm = (): void => {
    activated = true;
    if (pos !== 0) return;
    push(menuScreen());
    hint.hidden = true;
  };
  addEventListener('pointerup', arm, true);
  addEventListener('keydown', arm, true);

  // 앱이 화면을 옮김(버튼) → 기록에 반영
  bus.on('ui:screen', ({ to }) => {
    if (applying || !activated || to === 'play' || to === 'morning' || pos === 0) return;
    if (steps[pos] === to) return;
    if (pos >= 2 && steps[pos - 1] === to) {
      pos--;
      shift(-1);
      return;
    }
    push(to);
  });

  // 사용자가 뒤로·앞으로를 누름
  addEventListener('popstate', (e) => {
    const st = e.state as NavState | null;
    if (st?.ld !== 'nav') return;
    if (quiet > 0) {
      quiet--;
      pos = st.i;
      return;
    }
    const i = st.i;
    const dir = Math.sign(i - pos);
    if (!dir) return;
    // 게임 중(결과 전, 모든 판): 뒤로 = 멈추고 '잠시 쉬어요'(12-01 — 설정창은 열지 않음) → 한 번 더 = 홈, 앞으로 = 아무 일도 (2026-11-30 라이언 — 설정창이 떠 있어도 닫지 않고 홈으로)
    if (router.screen === 'play' && !runEnded && !storyIsOpen()) {
      shift(pos - i);
      if (dir < 0) backInPlay();
      return;
    }
    // 이야기 카드 중 뒤로(브라우저·휴대폰 뒤로·가장자리 당기기) = '홈 화면으로 돌아갈까요?' 확인 창, 한 번 더 = 홈 (2026-11-30 라이언 — 실수 막기)
    if (dir < 0 && requestStoryHome()) {
      shift(pos - i);
      return;
    }
    if (dir < 0 && closeOverlay()) {
      shift(pos - i);
      return;
    }
    // 아침 화면(2026-11-23): 뒤로·앞으로는 아무 일도 하지 않는다(다음 밤으로 / 집으로를 고름). 결과가 떠 있으면 판에 들어오기 전 화면으로
    if (router.screen === 'morning') {
      shift(pos - i);
      if (dir < 0 && runEnded) show(menuScreen());
      return;
    }
    if (router.screen === 'play') {
      // 결과 화면에서 뒤로 → 판에 들어오기 전 화면 (기록은 그 화면 칸 그대로)
      if (dir < 0) {
        shift(pos - i);
        show(menuScreen());
        return;
      }
    }
    pos = i;
    const to = steps[i] ?? st.s;
    if (to === 'exit') {
      showHint();
      return;
    }
    hint.hidden = true;
    show(to);
  });

  const playing = (): boolean => router.screen === 'play' && !runEnded;
  // ESC·Backspace (2026-11-30 라이언): 판 중이면 뒤로 한 번과 같다 — 판·설정 창의 다른 ESC 처리보다 먼저 받는다(잡는 단계)
  addEventListener(
    'keydown',
    (e) => {
      if ((e.key !== 'Escape' && e.key !== 'Backspace') || !playing() || storyIsOpen()) return;
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t.isContentEditable);
      if (e.key === 'Backspace' && typing) return; // 닉네임 칸 글자 지우기
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) backInPlay();
    },
    true,
  );
  // 전체 화면이 저절로 풀림(모바일 크롬 옆 밀기·PC Esc) = 판 중 뒤로 한 번 (ui/fullscreen.ts)
  bus.on('ui:back', () => {
    if (requestStoryHome()) return;
    if (playing()) backInPlay();
  });

  // 앱 안의 뒤로 한 번 (가장자리 당기기): 판 중(결과 전)이면 위 규칙(멈추고 '잠시 쉬어요' → 홈), 아니면 브라우저 뒤로 → 위 popstate 규칙 그대로
  return (): void => {
    if (requestStoryHome()) return;
    if (playing()) {
      backInPlay();
      return;
    }
    history.back();
  };
}
