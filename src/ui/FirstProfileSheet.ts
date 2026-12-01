// 첫 방문 프로필 창 (2026-12-01 09:18 라이언 — 기획 order-first-visit-profile-26-1201 §B): 처음 온 사람(또는 이름이 아직 '이름 없는 등불지기'인 옛 저장)에게
// 로딩 화면이 걷히자마자 홈 위에 한 번 — 게스트 동물 사진(96px) · 그 동물 이름 · '이름과 사진은 이 기기에만 남아요' · '다시 뽑기'(주사위) · '좋아요'.
//  - 사진을 누르면 프로필 사진 고르기, 이름을 누르면 바로 고치기(10자). 뒤로가기·가장자리 당기기 = '좋아요'(지금 짝 그대로).
//  - 닫히면 Progress.profileSet — 다시 뜨지 않는다. 이야기·튜토리얼 순서는 그대로(이 창을 닫은 뒤 '밤 나들이 시작').
//  - 쇼케이스 '새 방문자'(1130-1703 §A.5)가 생기면 이 창을 다시 연다(openFirstProfile).
//  - 집에서 연 QR 주소(?name=…&avatar=…, 2026-12-01 기획 order-showcase-flow-export-qr §D)면 그 이름·게스트 동물을 넣고 한 번 더 연다(좋아요로 정함).
import { bus } from '../core/events';
import { Progress } from '../core/Progress';
import { RunState } from '../core/RunState';
import { NAME_MAX } from '../systems/profileName';
import { avatarSrc, currentAvatarId, openAvatarPicker } from './AvatarPicker';
import { h, svg } from './dom';
import { refreshIcon } from './icons';
import { applyInvite, prepareFirstProfile, rollProfile, setName } from './profile';
import { takeInvite } from './showcase';
import { whenSplashGone } from './Splash';

let sheet: FirstProfileSheet | null = null;

/** 열려 있으면 '좋아요'처럼 닫고 true (뒤로가기) — 이미 프로필을 정한 사람이 QR 초대 창을 뒤로 닫으면 지금 프로필 그대로 */
export function closeFirstProfile(): boolean {
  if (!sheet || sheet.el.hidden) return false;
  sheet.back();
  return true;
}

/** 첫 방문 창이 곧 뜨거나 떠 있는가 (전체 화면 안내를 그 뒤로 미룸) */
export function firstProfilePending(): boolean {
  return !!sheet?.pending;
}

/** 다시 열기 (쇼케이스 '새 방문자' 자리) */
export function openFirstProfile(): void {
  rollProfile();
  sheet?.open();
}

export class FirstProfileSheet {
  readonly el: HTMLElement;
  pending = false;
  private readonly panel: HTMLElement;
  private readonly face: HTMLImageElement;
  private readonly name: HTMLInputElement;

  constructor() {
    this.face = h('img', { alt: '', width: 96, height: 96 }) as HTMLImageElement;
    const faceBtn = h('button', { class: 'first-profile__face', type: 'button', 'aria-label': '프로필 사진 고르기' }, this.face);
    faceBtn.addEventListener('click', () => {
      // 사진을 직접 고르면 QR의 사진 대신 그것으로
      if (this.invite) this.invite = { ...this.invite, avatarId: null };
      openAvatarPicker(false);
    });
    this.name = h('input', { class: 'first-profile__name', type: 'text', maxlength: NAME_MAX, autocomplete: 'off', enterkeyhint: 'done', 'aria-label': '이름' }) as HTMLInputElement;
    this.name.addEventListener('change', () => {
      if (this.invite) this.invite = { ...this.invite, name: this.name.value };
      else this.name.value = setName(this.name.value);
    });
    this.name.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.name.blur();
    });
    const again = h('button', { class: 'pill pill--secondary', type: 'button' }, svg(refreshIcon), '다시 뽑기');
    again.addEventListener('click', () => {
      this.invite = null;
      rollProfile();
    });
    const ok = h('button', { class: 'pill pill--primary', type: 'button' }, '좋아요');
    ok.addEventListener('click', () => this.accept());
    this.panel = h(
      'div',
      { class: 'sheet__panel', tabindex: -1 },
      faceBtn,
      this.name,
      h('p', { class: 'first-profile__note' }, '이름과 사진은 이 기기에만 남아요'),
      h('div', { class: 'sheet__actions first-profile__actions' }, again, ok),
    );
    this.el = h('section', { class: 'sheet sheet--first-profile', role: 'dialog', 'aria-modal': 'true', 'aria-label': '프로필' }, this.panel);
    this.el.hidden = true;
    bus.on('ui:profile-change', () => this.render());
    bus.on('progress:change', () => this.render());
    sheet = this;
    // 처음 온 사람이면 지금 짝을 넣어 두고, 로딩 화면이 걷힌 뒤 홈 위에 연다
    const quick = import.meta.env.DEV && /[?&](autoplay|screen)=/.test(location.search);
    // 집에서 연 QR의 짝은 창 안에만 두고 '좋아요'에서 정한다(그 전에 지금 프로필·내 사진을 덮어쓰지 않게 — 2026-12-01 점검)
    this.invite = quick ? null : takeInvite();
    this.inviteOverExisting = !!this.invite && !!Progress.data.profileSet;
    this.pending = !quick && (prepareFirstProfile() || !!this.invite);
    if (this.pending) {
      whenSplashGone(() => {
        if (document.documentElement.dataset.screen === 'home') this.open();
        else this.pending = false; // 판으로 바로 열린 경우(새로고침으로 다시 하는 판)는 다음 방문에
      });
    }
  }

  open(): void {
    this.pending = true;
    this.render();
    this.el.hidden = false;
    this.panel.focus({ preventScroll: true });
  }

  /** 집에서 연 QR의 이름·게스트 동물 ('좋아요'에서 정함) */
  private invite: { name: string; avatarId: string | null } | null = null;
  /** 이미 프로필을 정한 사람에게 뜬 QR 초대 창 (뒤로 = 그대로 둠) */
  private inviteOverExisting = false;

  /** 뒤로가기·가장자리 당기기 */
  back(): void {
    if (this.invite && this.inviteOverExisting) {
      this.invite = null;
      this.close();
      return;
    }
    this.accept();
  }

  /** '좋아요': 지금 짝(QR 초대면 그 짝) 그대로 정하고 닫는다 */
  accept(): void {
    if (this.el.hidden) return;
    if (this.invite) applyInvite(this.invite);
    this.invite = null;
    setName(this.name.value);
    this.close();
  }

  private close(): void {
    Progress.markProfileSet();
    this.el.hidden = true;
    this.pending = false;
    this.inviteOverExisting = false;
    bus.emit('ui:first-profile-done');
  }

  private render(): void {
    if (this.el.hidden && !this.pending) return;
    const src = avatarSrc(this.invite?.avatarId ?? currentAvatarId());
    if (!this.face.src.endsWith(src)) this.face.src = src;
    if (document.activeElement !== this.name) this.name.value = this.invite?.name ?? RunState.nickname;
  }
}
