// 설정 (기획서 SettingsOverlay): 배경음악·효과음·진동, 닉네임, 조작 설명 1장. 홈의 ⚙와 일시정지에서 연다.
// 2026-11-06 가로 화면: '가로 화면'(PC만 — 휴대폰은 기기 방향), '전체 화면'(브라우저가 허락할 때만, 아이폰 사파리는 없음).
// 가로에서는 왼쪽(소리·닉네임) / 오른쪽(조작·화면) 두 열.
// 2026-11-13 컨셉 시연판: 소리·진동 토글이 실제로 연결됨(audio/Sound.ts가 onSettingsChange로 받음), '스틱 좌우 바꾸기',
// '이야기 다시 보기'(ui/Story.ts), '처음부터 다시'(진행 저장 지우기, 한 번 더 눌러 확인).
// 2026-11-19 Phase 6: 배경음악·효과음 = 켜기 스위치 + 음량 슬라이더(놓으면 효과음 한 번 들려줌), 휴대폰 '화면 방향'(자동·세로·가로).
// 설정은 다른 화면(선택 화면의 챙겨 갈 아이템, 상점의 빛 색)도 저장하므로 늘 마지막 저장값을 받아 쓴다(onSettingsChange).
import { bus } from '../core/events';
import { Progress } from '../core/Progress';
import { RunState } from '../core/RunState';
import { Sfx } from '../audio/Sound';
import { audio } from '../audio/AudioEngine';
import type { PhoneOrientation } from '../core/layout';
import { NICKNAME_MAX, loadSettings, onSettingsChange, saveSettings, type SettingsData } from '../core/Settings';
import { setName } from './profile';
import { h } from './dom';
import { openStory } from './Story';
import { isTouchDevice, lockOrientation, refreshLayout } from './layout';
import { isAppMode, toggleFullscreen } from './fullscreen';
import { currentGuide, currentInstallState, installedJustNow, promptInstall } from './install';
import { INSTALL_TEXT } from '../systems/installGuide';
import { OperatorPanel } from './OperatorPanel';
import { openFirstProfile } from './FirstProfileSheet';
import { OPERATOR_HOLD_MS } from '../systems/showcase';
import { clearRun } from '../core/runSave';

type Toggle = 'bgm' | 'sfx' | 'vibration';

const TOGGLES: { id: Toggle; label: string; volume?: 'bgmVolume' | 'sfxVolume' }[] = [
  { id: 'bgm', label: '배경음악', volume: 'bgmVolume' },
  { id: 'sfx', label: '효과음', volume: 'sfxVolume' },
  { id: 'vibration', label: '진동' },
];

const PHONE_ORIENTATIONS: { id: PhoneOrientation; label: string }[] = [
  { id: 'auto', label: '자동' },
  { id: 'portrait', label: '세로' },
  { id: 'landscape', label: '가로' },
];

/** 두 스틱 조작 그림: 왼쪽 이동 스틱, 오른쪽 빛 스틱과 퍼지는 부채꼴 */
const controlArt = `
<svg viewBox="0 0 120 64" aria-hidden="true">
  <circle cx="22" cy="42" r="16" fill="#14152E" stroke="#F6F1E7" stroke-opacity=".6" stroke-width="2"/>
  <circle cx="16" cy="37" r="7" fill="#F6F1E7"/>
  <path d="M84 30 L108 8 A32 32 0 0 1 116 30 Z" fill="#FFC857" opacity=".55"/>
  <circle cx="84" cy="42" r="17" fill="#14152E" stroke="#FFC857" stroke-width="2"/>
  <circle cx="91" cy="35" r="8" fill="#FFC857"/>
</svg>`;

export class SettingsSheet {
  readonly el: HTMLElement;
  private data: SettingsData = loadSettings();
  private readonly switches: Record<Toggle, HTMLButtonElement>;
  private readonly sliders: { key: 'bgmVolume' | 'sfxVolume'; on: Toggle; el: HTMLInputElement }[] = [];
  private readonly phoneTabs: { id: PhoneOrientation; el: HTMLButtonElement }[] = [];
  /** PC 화면 방향: 켜짐 = 가로(창을 꽉 채움) */
  private readonly landscape: HTMLButtonElement;
  private readonly fullscreen: HTMLButtonElement;
  private readonly swapSticks: HTMLButtonElement;
  private readonly resetButton: HTMLButtonElement;
  private resetTimer: number | null = null;
  /** 조작 설명 첫 줄 (스틱 좌우에 따라 바뀜) */
  private readonly helpLine = h('span', {}, '왼쪽으로 걷고, 오른쪽으로 겨눠요');
  private readonly nickname: HTMLInputElement;
  private readonly panel: HTMLElement;
  /** 앱으로 설치 줄 (2026-12-01 — 브라우저로 들어왔을 때만) */
  private readonly installRow: HTMLElement;
  private readonly installNote = h('p', { class: 'settings__install-note', role: 'status', 'aria-live': 'polite' });
  private installAsked = false;
  private installBtn!: HTMLButtonElement;
  /** 운영자 칸 (2026-12-01 — 쇼케이스가 켜져 있거나 버전 글자를 2초 누르면) */
  private readonly operator = new OperatorPanel();

  constructor() {
    RunState.nickname = this.data.nickname;
    this.switches = {} as Record<Toggle, HTMLButtonElement>;
    // 다른 화면이 저장한 값(챙겨 갈 아이템·빛 색 등)을 덮어쓰지 않게 늘 최신으로
    onSettingsChange((d) => (this.data = { ...d }));
    const rows = TOGGLES.map(({ id, label, volume }) => {
      const sw = h('button', { class: 'switch', type: 'button', role: 'switch', 'aria-label': label }, h('span', { class: 'switch__knob' }));
      sw.addEventListener('click', () => {
        this.data[id] = !this.data[id];
        this.persist();
      });
      this.switches[id] = sw;
      if (!volume) return h('div', { class: 'settings__row' }, h('span', {}, label), sw);
      const slider = h('input', { class: 'settings__slider', type: 'range', min: 0, max: 100, step: 5, 'aria-label': `${label} 음량` });
      slider.addEventListener('input', () => {
        this.data[volume] = Number(slider.value) / 100;
        // 음량을 올리면 꺼져 있던 소리도 켠다
        if (this.data[volume] > 0) this.data[id] = true;
        this.persist();
      });
      // 효과음은 손을 놓을 때 한 번 들려준다
      if (id === 'sfx') slider.addEventListener('change', () => audio.sfxOn && Sfx.pickup());
      this.sliders.push({ key: volume, on: id, el: slider });
      return h('div', { class: 'settings__row settings__row--volume' }, h('span', {}, label), slider, sw);
    });

    this.nickname = h('input', {
      class: 'settings__input',
      type: 'text',
      maxlength: NICKNAME_MAX,
      autocomplete: 'off',
      'aria-label': '닉네임',
    });
    // 비우면 무작위 이름으로 다시 뽑는다 (2026-12-01 라이언 — ui/profile.ts)
    this.nickname.addEventListener('change', () => {
      this.data.nickname = setName(this.nickname.value);
      this.nickname.value = this.data.nickname;
    });
    bus.on('ui:profile-change', () => {
      this.data.nickname = RunState.nickname;
      if (document.activeElement !== this.nickname) this.nickname.value = RunState.nickname;
    });

    const sw = (label: string) => h('button', { class: 'switch', type: 'button', role: 'switch', 'aria-label': label }, h('span', { class: 'switch__knob' }));
    this.landscape = sw('가로 화면');
    this.landscape.addEventListener('click', () => {
      this.data.orientation = this.data.orientation === 'landscape' ? 'portrait' : 'landscape';
      this.persist();
      refreshLayout();
    });
    this.fullscreen = sw('전체 화면');
    // 휴대폰은 다음 방문의 기본값으로도 기억한다(끄면 첫 탭에 자동으로 들어가지 않음, ui/fullscreen.ts)
    this.fullscreen.addEventListener('click', () => toggleFullscreen());
    document.addEventListener('fullscreenchange', () => this.render());
    this.swapSticks = sw('스틱 좌우 바꾸기');
    this.swapSticks.addEventListener('click', () => {
      this.data.sticksSwapped = !this.data.sticksSwapped;
      this.persist();
    });

    const storyButton = h('button', { class: 'pill pill--secondary', type: 'button' }, '이야기 다시 보기');
    storyButton.addEventListener('click', () => {
      this.toggle(false);
      openStory();
    });
    // 처음부터 다시: 실수로 지우지 않게 3초 안에 한 번 더 눌러야 지운다
    this.resetButton = h('button', { class: 'pill pill--secondary', type: 'button' }, '처음부터 다시');
    this.resetButton.addEventListener('click', () => {
      if (this.resetTimer === null) {
        this.resetButton.textContent = '한 번 더 누르면 지워져요';
        this.resetButton.classList.add('is-confirm');
        this.resetTimer = window.setTimeout(() => this.disarmReset(), 3000);
        return;
      }
      this.disarmReset();
      // 처음부터 다시 (2026-12-01): 진행 + 이름·사진도 새로 — 설정창을 닫고 첫 방문 창(새 무작위 짝)을 연다. 지난 밤들 기록은 그대로(운영자 칸이 따로 지움)
      // 이어서 하기 저장도 지운다(2026-12-02 점검 — 남아 있으면 홈에 '이어서 하기 (밤 n)'이 그대로 떠 옛 런으로 들어갔음)
      clearRun();
      Progress.reset();
      this.toggle(false);
      openFirstProfile();
    });
    // 휴대폰 화면 방향 고정 (2026-11-19): 자동 = 기기 방향
    const phoneRow = h(
      'div',
      { class: 'settings__row settings__row--seg' },
      h('span', {}, '화면 방향'),
      h(
        'div',
        { class: 'tabs tabs--seg', role: 'radiogroup', 'aria-label': '화면 방향' },
        ...PHONE_ORIENTATIONS.map(({ id, label }) => {
          const b = h('button', { class: 'tab', type: 'button', role: 'radio' }, label);
          b.addEventListener('click', () => {
            this.data.phoneOrientation = id;
            this.persist();
            lockOrientation();
            refreshLayout();
          });
          this.phoneTabs.push({ id, el: b });
          return b;
        }),
      ),
    );
    // 앱으로 설치 (2026-12-01 라이언): 설치한 앱으로 열면 크롬 '전체 화면을 종료하려면…' 안내가 안 뜬다 — 브라우저일 때만 이 줄
    const installBtn = h('button', { class: 'pill pill--secondary settings__install-btn', type: 'button' }, INSTALL_TEXT.button) as HTMLButtonElement;
    this.installBtn = installBtn;
    installBtn.addEventListener('click', () => {
      this.installAsked = true;
      if (currentInstallState() === 'ready') void promptInstall().then(() => this.renderInstall());
      else this.renderInstall();
    });
    this.installRow = h('div', { class: 'settings__install' }, h('div', { class: 'settings__row' }, h('span', { class: 'settings__install-lead' }, INSTALL_TEXT.lead), installBtn), this.installNote);
    bus.on('ui:install', () => this.renderInstall());
    const screenRows = [
      // 휴대폰은 기기를 돌리면 바뀌므로 PC에서만
      h('div', { class: 'settings__row' }, h('span', {}, '스틱 좌우 바꾸기'), this.swapSticks),
      isTouchDevice() ? phoneRow : h('div', { class: 'settings__row' }, h('span', {}, '가로 화면'), this.landscape),
      // 설치한 앱으로 열렸으면 이미 전체 화면이라 이 줄을 숨김(켜고 끌 때마다 크롬 안내가 뜨지 않게 — 2026-12-01)
      document.fullscreenEnabled && !isAppMode() ? h('div', { class: 'settings__row' }, h('span', {}, '전체 화면'), this.fullscreen) : null,
      this.installRow,
    ].filter((r): r is HTMLDivElement => r !== null);

    const close = h('button', { class: 'pill pill--primary', type: 'button' }, '닫기');
    close.addEventListener('click', () => this.toggle(false));

    const art = document.createElement('span');
    art.className = 'settings__art';
    art.innerHTML = controlArt;

    this.panel = h(
      'div',
      { class: 'sheet__panel', tabindex: -1 },
      h('h2', { class: 'sheet__title', id: 'settings-title' }, '설정'),
      h(
        'div',
        { class: 'settings__cols' },
        h(
          'div',
          { class: 'settings__col' },
          ...rows,
          h('label', { class: 'settings__label' }, '닉네임', this.nickname),
          h('div', { class: 'settings__buttons' }, storyButton, this.resetButton),
        ),
        h(
          'div',
          { class: 'settings__col' },
          h('div', { class: 'settings__label' }, '조작', h('div', { class: 'settings__help' }, art, h('span', { class: 'settings__help-text' }, this.helpLine, h('small', {}, 'PC는 WASD로 걷고, 마우스를 끌었다 놓아 빛을 보내요')))),
          ...screenRows,
        ),
        // 운영자 칸·버전 글자는 두 칸 목록 안 맨 아래(두 칸에 걸침) — 낮은 가로(폰 가로)에서는 이 목록만 넘기므로 밖에 두면 위 줄을 덮었다 (2026-12-01)
        this.operator.el,
        this.versionText(),
      ),
      h('div', { class: 'sheet__actions sheet__actions--single' }, close),
    );
    this.el = h('section', { class: 'sheet sheet--settings', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'settings-title' }, this.panel);
    this.el.hidden = true;
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el) this.toggle(false);
    });

    bus.on('ui:open-settings', () => this.toggle(true));
    bus.on('ui:close-settings', () => this.toggle(false));
    // ESC: 열려 있으면 설정만 닫는다
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || this.el.hidden) return;
      // 게임(PlayScene)의 ESC 일시정지가 이 키를 다시 쓰지 않게 표시한다
      e.preventDefault();
      this.toggle(false);
    });
    bus.on('ui:navigate', () => this.toggle(false));
    this.render();
  }

  private persist(): void {
    saveSettings(this.data);
    this.render();
  }

  /** 앱으로 설치 줄: 앱이면 숨김, 안내는 설치 직후·버튼을 눌렀는데 크롬 설치 창이 없을 때 */
  private renderInstall(): void {
    const state = currentInstallState();
    this.installRow.hidden = state === 'app';
    const guide = currentGuide();
    this.installNote.textContent = state === 'ready' && !guide ? '' : this.installAsked || guide === INSTALL_TEXT.done ? guide : '';
    this.installNote.hidden = !this.installNote.textContent;
    // 방금 설치했으면 버튼 대신 '홈 화면에 추가' 안내만
    this.installBtn.hidden = installedJustNow();
  }

  private render(): void {
    this.renderInstall();
    for (const { id } of TOGGLES) this.switches[id].setAttribute('aria-checked', String(this.data[id]));
    for (const s of this.sliders) {
      s.el.value = String(Math.round(this.data[s.key] * 100));
      s.el.classList.toggle('is-off', !this.data[s.on]);
      s.el.style.setProperty('--fill', `${Math.round(this.data[s.key] * 100)}%`);
    }
    for (const t of this.phoneTabs) {
      t.el.classList.toggle('is-on', t.id === this.data.phoneOrientation);
      t.el.setAttribute('aria-checked', String(t.id === this.data.phoneOrientation));
    }
    this.landscape.setAttribute('aria-checked', String(this.data.orientation === 'landscape'));
    this.swapSticks.setAttribute('aria-checked', String(this.data.sticksSwapped));
    this.helpLine.textContent = this.data.sticksSwapped ? '오른쪽으로 걷고, 왼쪽으로 겨눠요' : '왼쪽으로 걷고, 오른쪽으로 겨눠요';
    this.fullscreen.setAttribute('aria-checked', String(document.fullscreenElement !== null));
    this.nickname.value = this.data.nickname;
  }

  /** 버전 글자: 2초 누르고 있으면(터치·마우스) 운영자 칸 (기획 order-showcase-flow-export-qr §A — 보통 사용자에게는 그냥 버전) */
  private versionText(): HTMLElement {
    const el = h('p', { class: 'settings__version' }, 'v' + __APP_VERSION__);
    let timer: number | null = null;
    const stop = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
    };
    el.addEventListener('pointerdown', () => {
      stop();
      timer = window.setTimeout(() => {
        timer = null;
        this.operator.reveal();
      }, OPERATOR_HOLD_MS);
    });
    for (const t of ['pointerup', 'pointerleave', 'pointercancel'] as const) el.addEventListener(t, stop);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    return el;
  }

  private disarmReset(): void {
    if (this.resetTimer !== null) window.clearTimeout(this.resetTimer);
    this.resetTimer = null;
    this.resetButton.textContent = '처음부터 다시';
    this.resetButton.classList.remove('is-confirm');
  }

  private toggle(open: boolean): void {
    const was = !this.el.hidden;
    this.el.hidden = !open;
    if (was !== open) bus.emit('ui:settings', { open });
    if (!open) {
      this.disarmReset();
      this.operator.onClose();
      this.installAsked = false;
    }
    if (open) {
      // 판 중(일시정지에서 연 설정)에는 '처음부터 다시'를 감춘다 — 하던 런 위에서 진행을 지우면 판과 첫 방문 창이 엉킴(2026-12-02 점검), 홈에서만
      this.resetButton.hidden = document.documentElement.dataset.screen === 'play';
      this.render();
      this.operator.refresh();
      this.panel.focus({ preventScroll: true });
    }
  }
}
