// 홈(엔트리) — 2026-11-18 새 기획(docs/design/HOME_SCREEN.md, 라이언: 그림의 캐릭터·등불과 버튼이 엇갈리고 리본이 틀림 → 여기서 처음부터).
// 가로 배경 그림(ChatGPT)에는 캐릭터·제목·버튼이 없다. 별 등불이 놓인 빈터 풍경만 있다. 게임이 그 위에 얹는다:
//  - 제목 PNG(최신 제목 그대로) + 한글 이름·슬로건
// 2026-11-21 라이언: 세로(폰 세로·PC 세로)는 웹 썸네일 그림(제목·등불 둘레 실루엣이 그림에 있음) — 제목 PNG·한글 문구는 화면 읽기용으로만 숨겨 둔다(screens.css)
//  (2026-11-18 라이언: 홈은 캐릭터 없이 풍경만 — 잠깐 넣었던 '무대의 고른 등불지기'는 뺐다)
//  - 둥근 버튼 넷(지난 밤들·상점·튜토리얼·테스트, 둥근 배지 규칙) + '게임하기' 알약
//  - 프로필(아바타 = 고른 등불지기)·설정
// 배경은 그림 비율 그대로 화면을 덮는 장면 상자(.home__scene)에 깐다.
// 제목·버튼·프로필은 화면 기준으로 놓아 비율이 달라도 잘리지 않는다. 세로·가로 배치는 screens.css 홈 절.
// 메뉴 동작은 그대로: 처음 하는 유저의 '게임하기' = 이야기 → 튜토리얼(2026-11-13), 튜토리얼 버튼은 언제든 다시, 테스트 = 고르기 창.
// 2026-11-23 밤 나들이 v3: '게임하기' → '밤 나들이 시작', 저장된 런이 있으면 그 위에 '이어서 하기 (밤 n)'(그 밤을 처음부터),
// 프로필에 최고 기록 '밤 n · 점수', 아래 칩 '별가루 ✦n'·'발견한 지역 n/6'(값이 있을 때만).
// 2026-12-01 10:50 라이언(기획 order-showcase-flow-export-qr §B·E): 쇼케이스 모드 = 주요 버튼 '{이름}로 계속해요' + 작은 '새 손님이에요'(짝을 새로 뽑고 시작),
//   칩 '오늘 1위: {이름} · {점수}', 홈에서 3분 동안 입력이 없으면 다음 손님(새 짝 + 이어서 하기 저장 지움). 보통 모드 = 새 소식 띠(ui/NewsBand.ts).
import { bus } from '../../core/events';
import { Progress } from '../../core/Progress';
import { RunState } from '../../core/RunState';
import { continueRun, savedRun } from '../../core/runFlow';
import { clearRun } from '../../core/runSave';
import { IDLE_SWAP_MS, withRo } from '../../systems/showcase';
import { isShowcase, recordStore } from '../showcase';
import { rollProfile } from '../profile';
import { NewsBand } from '../NewsBand';
import { canInstall, installedJustNow, promptInstall } from '../install';
import { INSTALL_TEXT } from '../../systems/installGuide';
import { GameData } from '../../data';
import { startTutorial } from '../Story';
import { openTestSheet } from '../TestSheet';
import { formatScore, h, svg } from '../dom';
import { gearIcon, pawIcon, playIcon, podiumIcon, shopIcon, tutorialIcon } from '../icons';
import { screenShell } from './common';
import { avatarSrc, currentAvatarId, openAvatarPicker } from '../AvatarPicker';
import { v3Icon } from '../v3Icons';
import { installHomeFullscreenToggle, sheetOpen } from '../fullscreen';

/** 둥근 버튼: 남색 유리 원 + 굵은 선 아이콘 + 아래 글자 (5절 둥근 배지 규칙) */
function badge(label: string, icon: string, onClick: () => void, aria?: string): HTMLButtonElement {
  const b = h(
    'button',
    { class: 'home-badge', type: 'button', ...(aria ? { 'aria-label': aria } : {}) },
    h('span', { class: 'home-badge__icon' }, svg(icon)),
    h('span', { class: 'home-badge__label' }, label),
  ) as HTMLButtonElement;
  b.addEventListener('click', onClick);
  return b;
}

export class HomeScreen {
  readonly el: HTMLElement;
  private readonly name: HTMLElement;
  private readonly avatar: HTMLImageElement;
  private readonly best = h('span', { class: 'profile__best' });
  private readonly chips = h('div', { class: 'home__chips' });
  private readonly continueBtn: HTMLButtonElement;
  private readonly continueLabel = h('span', {});
  private readonly startLabel = h('span', {}, '밤 나들이 시작');
  private readonly guestBtn: HTMLButtonElement;
  private readonly news = new NewsBand();
  /** 앱으로 설치 (2026-12-01 라이언 — 브라우저이고 크롬 설치 요청이 있을 때만, 오른쪽 위) */
  private readonly installBtn: HTMLButtonElement;
  private readonly installNote: HTMLElement;
  /** 마지막 입력 시각 (쇼케이스 3분 손님 바꾸기) */
  private lastInput = Date.now();

  constructor() {
    const settings = h('button', { class: 'icon-button home__settings', type: 'button', 'aria-label': '설정' }, svg(gearIcon));
    settings.addEventListener('click', () => bus.emit('ui:open-settings'));

    const start = h('button', { class: 'pill pill--primary home__start', type: 'button' }, svg(playIcon), this.startLabel);
    this.continueBtn = h('button', { class: 'pill pill--secondary home__continue', type: 'button' }, svg(playIcon), this.continueLabel) as HTMLButtonElement;
    this.continueBtn.addEventListener('click', () => continueRun());
    const go = (): void => {
      if (Progress.tutorialDone) bus.emit('ui:navigate', { to: 'select' });
      else startTutorial();
    };
    start.addEventListener('click', go);
    this.installBtn = h('button', { class: 'pill pill--ghost home__install', type: 'button' }, INSTALL_TEXT.button) as HTMLButtonElement;
    this.installBtn.addEventListener('click', () => void promptInstall());
    const noteClose = h('button', { class: 'home__install-close', type: 'button', 'aria-label': '닫기' }, '✕');
    this.installNote = h('div', { class: 'home__install-note', role: 'status' }, h('span', {}, INSTALL_TEXT.done), noteClose);
    this.installNote.hidden = true;
    noteClose.addEventListener('click', (e) => {
      e.stopPropagation();
      this.installNote.hidden = true;
    });
    bus.on('ui:install', () => this.renderInstall());
    // 쇼케이스: 새 손님 = 짝을 새로 뽑고 바로 시작
    this.guestBtn = h('button', { class: 'pill pill--ghost home__guest', type: 'button' }, '새 손님이에요') as HTMLButtonElement;
    this.guestBtn.addEventListener('click', () => {
      this.nextGuest();
      go();
    });

    // 프로필 사진 (2026-12-01 라이언): 고른 그림 → 없으면 고른 등불지기 얼굴. 칸을 누르면 고르기 창
    this.avatar = h('img', { class: 'profile__avatar', src: avatarSrc(currentAvatarId()), alt: '', width: 40, height: 40 }) as HTMLImageElement;
    this.name = h('span', { class: 'profile__name' }, RunState.nickname);
    bus.on('progress:change', () => {
      this.renderRecord();
      this.renderAvatar();
      this.renderContinue();
    });
    bus.on('ui:profile-change', () => {
      this.name.textContent = RunState.nickname;
      if (isShowcase()) this.startLabel.textContent = `${withRo(RunState.nickname)} 계속해요`;
      this.renderAvatar();
    });
    this.el = screenShell(
      'home',
      h('div', { class: 'home__scene', 'aria-hidden': 'true' }),
      settings,
      h(
        'header',
        { class: 'home__title' },
        h(
          'h1',
          { class: 'logo' },
          h('img', { class: 'home__logo', src: 'assets/backgrounds/home-title.webp', alt: 'LIGHT DEFENSE', width: 600, height: 464 }),
          h('span', { class: 'logo__ko' }, '라이트 디펜스'),
        ),
        h('p', { class: 'home__slogan' }, '작은 빛으로, 밤을 지켜요.'),
      ),
      h(
        'nav',
        { class: 'home__menu', 'aria-label': '메뉴' },
        h(
          'div',
          { class: 'home__badges' },
          badge('지난 밤들', podiumIcon, () => bus.emit('ui:navigate', { to: 'ranking' })),
          badge('상점', shopIcon, () => bus.emit('ui:navigate', { to: 'shop' })),
          badge('튜토리얼', tutorialIcon, () => startTutorial(), '튜토리얼: 처음 밤을 다시 해 봐요'),
          // 2026-11-14 라이언: 연습장(트라이얼)·튜토리얼·모든 스테이지 중 골라 바로 플레이(TestSheet). 항상 보인다
          badge('테스트', pawIcon, () => openTestSheet(), '테스트: 트라이얼이나 스테이지를 골라 바로 해 봐요'),
        ),
        this.continueBtn,
        start,
        this.guestBtn,
      ),
      this.news.el,
      this.installBtn,
      this.installNote,
      (() => {
        const profile = h('button', { class: 'profile', type: 'button', 'aria-label': '프로필 사진 고르기' }, this.avatar, h('span', { class: 'profile__text' }, this.name, this.best));
        profile.addEventListener('click', () => openAvatarPicker());
        return profile;
      })(),
      this.chips,
    );
    // 빈 바탕(버튼·창 밖)을 누르면 전체 화면 켜고 끄기 (2026-11-30 라이언)
    installHomeFullscreenToggle(this.el);
    this.renderRecord();
    bus.on('ui:showcase', () => this.show());
    bus.on('records:change', () => this.renderRecord());
    // 쇼케이스: 홈에서 3분 동안 아무 입력이 없으면 다음 손님 (기획 §B.4)
    for (const t of ['pointerdown', 'keydown', 'wheel'] as const) addEventListener(t, () => (this.lastInput = Date.now()), { capture: true, passive: true });
    window.setInterval(() => {
      if (!isShowcase() || document.documentElement.dataset.screen !== 'home' || Date.now() - this.lastInput < IDLE_SWAP_MS) return;
      // 창(운영자 칸·사진 고르기·첫 방문 창 등)이 열려 있으면 바꾸지 않는다 — 창 아래에서 이름·사진이 바뀌던 것(2026-12-02 점검)
      if (sheetOpen()) return;
      this.lastInput = Date.now();
      this.nextGuest();
    }, 5000);
  }

  /** 앱으로 설치 버튼: 브라우저 + 크롬 설치 요청이 있고 쇼케이스가 아닐 때만, 설치 직후에는 '홈 화면에 추가' 안내 띠 */
  private renderInstall(): void {
    this.installBtn.hidden = !canInstall() || isShowcase();
    if (installedJustNow() && this.installNote.dataset.shown !== '1') {
      this.installNote.dataset.shown = '1';
      this.installNote.hidden = false;
    }
  }

  /** 다음 손님: 이름·사진 짝을 새로 + 이어서 하기 저장을 지움 */
  private nextGuest(): void {
    rollProfile();
    clearRun();
    bus.emit('ui:guest-swap');
    this.show();
  }

  /** 화면에 들어올 때마다 닉네임·프로필 사진(고른 등불지기)·저장된 런·기록을 새로 읽는다 */
  show(): void {
    this.lastInput = Date.now();
    this.name.textContent = RunState.nickname;
    const showcase = isShowcase();
    this.startLabel.textContent = showcase ? `${withRo(RunState.nickname)} 계속해요` : '밤 나들이 시작';
    this.guestBtn.hidden = !showcase;
    this.el.classList.toggle('is-showcase', showcase);
    this.news.show();
    this.renderInstall();
    this.renderAvatar();
    this.renderContinue();
    this.renderRecord();
  }

  /** '이어서 하기 (밤 n)' — 진행이 바뀔 때도(처음부터 다시 등) 다시 읽는다 */
  private renderContinue(): void {
    const saved = Progress.tutorialDone ? savedRun() : null;
    this.continueBtn.hidden = !saved;
    this.el.classList.toggle('has-continue', !!saved);
    this.continueLabel.textContent = saved ? `이어서 하기 (밤 ${saved.night})` : '';
  }

  private renderAvatar(): void {
    const src = avatarSrc(currentAvatarId());
    if (!this.avatar.src.endsWith(src)) this.avatar.src = src;
  }

  /** 최고 기록 '밤 n · 점수'와 칩(별가루 · 발견한 지역) */
  private renderRecord(): void {
    const d = Progress.data;
    this.best.hidden = d.bestNight <= 0 && d.bestScore <= 0;
    this.best.textContent = `최고 기록 밤 ${d.bestNight} · ${formatScore(d.bestScore)}점`;
    const maps = GameData.nights.bands.reduce((n, b) => n + b.maps.length, 0);
    const chips: HTMLElement[] = [];
    // 쇼케이스는 손님이 바뀌며 함께 쓰는 기기라 별가루·발견한 지역 칩은 숨기고 '오늘 1위'만 (낮은 가로에서 둥근 버튼과 겹치지 않게)
    const shared = isShowcase();
    if (d.dust > 0 && !shared) chips.push(h('span', { class: 'home-chip home-chip--dust' }, '별가루 ', v3Icon('stardust'), String(d.dust)));
    if (d.discovered.length > 0 && !shared) chips.push(h('span', { class: 'home-chip' }, `발견한 지역 ${d.discovered.length}/${Math.max(6, maps)}`));
    // 쇼케이스: 오늘 1위 (오늘 기록이 없으면 숨김)
    const top = isShowcase() ? recordStore().todayTop() : null;
    if (top) chips.unshift(h('span', { class: 'home-chip home-chip--top' }, `오늘 1위: ${top.name} · ${formatScore(top.score)}`));
    this.chips.replaceChildren(...chips);
    this.chips.hidden = chips.length === 0;
  }
}
