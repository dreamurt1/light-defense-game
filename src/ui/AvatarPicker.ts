// 프로필 사진 고르기 (2026-12-01 라이언 — 기획 1201-0750·0754): 홈의 프로필 칸을 누르면 아래에서 올라오는 판.
//  - 칸 순서 = 루미·토리·도토·노월 → 주민 9(포리·동동·단이·올리·모미·반디·츄리·우루·밤피) → 게스트 동물 10. 칸 = 둥근 얼굴 + 이름.
//  - 잠긴 칸(토리·도토 = 되찾은 뒤, 노월 = 진정시킨 뒤)은 어둡게 + 자물쇠, 누르면 아래 줄에 열리는 방법.
//  - 고르면 바로 저장(Progress.avatar) → 홈 칸·지난 밤들 순위 줄에 그 얼굴. 고르기 전에는 고른 등불지기 얼굴.
//  - 닫기 = '닫기' 버튼 · 바깥 누르기 · ESC · 뒤로가기(HistoryNav) · 화면 이동.
//  - '내 사진'(기기 사진)은 다음 단계(1130-1703 §A.1) — 저장 모양은 그대로 넓힐 수 있게 둠(systems/avatars.ts).
import { bus } from '../core/events';
import { Progress } from '../core/Progress';
import { RunState } from '../core/RunState';
import { GameData } from '../data';
import { avatarLocked, avatarUrl, LOCK_HINT, resolveAvatarId, type AvatarDef, type AvatarUnlocks } from '../systems/avatars';
import { h, svg } from './dom';
import { lockIcon } from './icons';

let picker: AvatarPicker | null = null;

function unlocks(): AvatarUnlocks {
  const d = Progress.data;
  return { friends: d.friends, seenCuts: d.seenCuts, demo: d.demo };
}

/** 지금 보일 프로필 그림 id (고른 것 → 고른 등불지기 → 루미) */
export function currentAvatarId(): string {
  return resolveAvatarId(Progress.data.avatar, unlocks(), RunState.characterId, GameData.avatars);
}

/** 프로필 그림 주소 (순위 줄의 옛 기록처럼 모르는 id면 루미) */
export function avatarSrc(id: string | undefined): string {
  return avatarUrl(id && GameData.avatars.some((d) => d.id === id) ? id : 'lumi');
}

/** 홈 프로필 칸 */
export function openAvatarPicker(): void {
  picker?.toggle(true);
}

/** 열려 있으면 닫고 true (뒤로가기) */
export function closeAvatarPicker(): boolean {
  if (!picker || picker.el.hidden) return false;
  picker.toggle(false);
  return true;
}

export class AvatarPicker {
  readonly el: HTMLElement;
  private readonly panel: HTMLElement;
  private readonly note: HTMLElement;
  private readonly tiles: { def: AvatarDef; el: HTMLButtonElement }[] = [];

  constructor() {
    const make = (def: AvatarDef): HTMLButtonElement => {
      const b = h(
        'button',
        { class: 'avatar-tile', type: 'button', 'data-id': def.id },
        h('span', { class: 'avatar-tile__face' }, h('img', { src: avatarUrl(def.id), alt: '', width: 96, height: 96, loading: 'lazy', decoding: 'async' }), h('span', { class: 'avatar-tile__lock', 'aria-hidden': 'true' }, svg(lockIcon))),
        h('span', { class: 'avatar-tile__name' }, def.name),
      ) as HTMLButtonElement;
      b.addEventListener('click', () => this.pick(def));
      this.tiles.push({ def, el: b });
      return b;
    };
    const defs = GameData.avatars;
    const friends = defs.filter((d) => d.group !== 'guest').map(make);
    const guests = defs.filter((d) => d.group === 'guest').map(make);

    this.note = h('p', { class: 'avatar-sheet__note', role: 'status', 'aria-live': 'polite' });
    const close = h('button', { class: 'pill pill--secondary', type: 'button' }, '닫기');
    close.addEventListener('click', () => this.toggle(false));
    this.panel = h(
      'div',
      { class: 'sheet__panel', tabindex: -1 },
      h('h2', { class: 'sheet__title', id: 'avatar-title' }, '프로필 사진 고르기'),
      h('div', { class: 'avatar-sheet__scroll' }, h('p', { class: 'avatar-sheet__group' }, '친구들'), h('div', { class: 'avatar-sheet__grid' }, ...friends), h('p', { class: 'avatar-sheet__group' }, '게스트 동물'), h('div', { class: 'avatar-sheet__grid' }, ...guests)),
      this.note,
      h('div', { class: 'sheet__actions sheet__actions--single' }, close),
    );
    this.el = h('section', { class: 'sheet sheet--avatar', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'avatar-title' }, this.panel);
    this.el.hidden = true;
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el) this.toggle(false);
    });
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || this.el.hidden) return;
      e.preventDefault();
      this.toggle(false);
    });
    bus.on('ui:navigate', () => this.toggle(false));
    bus.on('progress:change', () => {
      if (!this.el.hidden) this.render();
    });
    picker = this;
  }

  private pick(def: AvatarDef): void {
    if (avatarLocked(def, unlocks())) {
      this.note.textContent = def.lock ? LOCK_HINT[def.lock] : '';
      return;
    }
    this.note.textContent = '';
    Progress.setAvatar(def.id);
  }

  private render(): void {
    const u = unlocks();
    const now = currentAvatarId();
    for (const { def, el } of this.tiles) {
      const locked = avatarLocked(def, u);
      el.classList.toggle('is-locked', locked);
      el.setAttribute('aria-pressed', String(def.id === now));
      el.setAttribute('aria-label', locked && def.lock ? `${def.name} — ${LOCK_HINT[def.lock]}` : def.name);
    }
  }

  toggle(open: boolean): void {
    if (open) {
      this.note.textContent = '';
      this.render();
    }
    this.el.hidden = !open;
    if (open) this.panel.focus({ preventScroll: true });
  }
}
