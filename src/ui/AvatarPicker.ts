// 프로필 사진 고르기 (2026-12-01 라이언 — 기획 1201-0750·0754): 홈의 프로필 칸을 누르면 아래에서 올라오는 판.
//  - 칸 순서 = 루미·토리·도토·노월 → 주민 9(포리·동동·단이·올리·모미·반디·츄리·우루·밤피) → 게스트 동물 10. 칸 = 둥근 얼굴 + 이름.
//  - 잠긴 칸(토리·도토 = 되찾은 뒤, 노월 = 진정시킨 뒤)은 어둡게 + 자물쇠, 누르면 아래 줄에 열리는 방법.
//  - 고르면 바로 저장(Progress.avatar) → 홈 칸·지난 밤들 순위 줄에 그 얼굴. 고르기 전에는 고른 등불지기 얼굴.
//  - 닫기 = '닫기' 버튼 · 바깥 누르기 · ESC · 뒤로가기(HistoryNav) · 화면 이동.
//  - 2026-12-01(기획 1130-1703 §A · 1201-0750 D): 홈에서 열면 제목 '프로필' — 이름 바꾸기 · 내 기록 · 최근 기록 5줄 · 지난 밤들 보기(ui/ProfileRecords.ts) · 사진 칸들.
//    첫 방문 창의 사진에서 열면 '프로필 사진 고르기'(사진 칸만). 맨 끝 '내 사진' 칸 = 기기 사진(가운데 정사각형 128px JPEG 20KB 이하, 이 기기에만 — ui/photo.ts),
//    사진이 있으면 그 아래 '사진은 이 기기에만 저장돼요' · 지우기. 쇼케이스 모드에서는 내 사진 칸을 숨김(함께 쓰는 기기 — 제안).
import { bus } from '../core/events';
import { Progress } from '../core/Progress';
import { RunState } from '../core/RunState';
import { GameData } from '../data';
import { avatarLocked, avatarUrl, LOCK_HINT, PHOTO_ID, resolveAvatarId, type AvatarDef, type AvatarUnlocks } from '../systems/avatars';
import { ProfileRecords } from './ProfileRecords';
import { photoFromFile } from './photo';
import { h, svg } from './dom';
import { lockIcon, refreshIcon } from './icons';
import { rollFromProfile, setName, syncNameToAvatar } from './profile';
import { NAME_MAX } from '../systems/profileName';
import { isShowcase } from './showcase';

let picker: AvatarPicker | null = null;

function unlocks(): AvatarUnlocks {
  const d = Progress.data;
  return { friends: d.friends, seenCuts: d.seenCuts, demo: d.demo, showcase: isShowcase() };
}

/** 지금 보일 프로필 그림 id (고른 것 → 고른 등불지기 → 루미) */
export function currentAvatarId(): string {
  return resolveAvatarId(Progress.data.avatar, unlocks(), RunState.characterId, GameData.avatars);
}

/** 내 사진 data URL (골라 둔 경우) */
export function currentPhotoUrl(): string | undefined {
  const a = Progress.data.avatar;
  return a?.kind === 'photo' ? a.dataUrl : undefined;
}

/** 프로필 그림 주소 (내 사진이면 저장된 그림, 순위 줄의 옛 기록처럼 모르는 id면 루미) */
export function avatarSrc(id: string | undefined): string {
  if (id === PHOTO_ID) return currentPhotoUrl() ?? avatarUrl('lumi');
  return avatarUrl(id && GameData.avatars.some((d) => d.id === id) ? id : 'lumi');
}

/** 홈 프로필 칸(이름 바꾸기 칸 포함) · 첫 방문 창의 사진(withName false) */
export function openAvatarPicker(withName = true): void {
  picker?.toggle(true, withName);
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
  private readonly nameRow: HTMLElement;
  private readonly nameInput: HTMLInputElement;
  private readonly title: HTMLElement;
  private readonly records = new ProfileRecords();
  private readonly photoTile: HTMLButtonElement;
  private readonly photoImg: HTMLImageElement;
  private readonly photoGroup: HTMLElement;
  private readonly photoNote: HTMLElement;
  private readonly fileInput: HTMLInputElement;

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
    // 이름 바꾸기 + 주사위 (2026-12-01 라이언 — 기획 order-first-visit-profile §B: 게스트 동물이면 짝을 통째로, 루미·주민 사진이면 이름만)
    this.nameInput = h('input', { class: 'avatar-sheet__name-input', type: 'text', maxlength: NAME_MAX, autocomplete: 'off', enterkeyhint: 'done', 'aria-label': '이름 바꾸기' }) as HTMLInputElement;
    this.nameInput.addEventListener('change', () => {
      const before = RunState.nickname;
      this.nameInput.value = setName(this.nameInput.value);
      if (this.nameInput.value !== before) this.note.textContent = '이름을 바꿨어요';
    });
    this.nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.nameInput.blur();
    });
    const dice = h('button', { class: 'icon-button avatar-sheet__dice', type: 'button', 'aria-label': '다시 뽑기' }, svg(refreshIcon));
    dice.addEventListener('click', () => {
      rollFromProfile();
      this.note.textContent = '';
    });
    this.nameRow = h('div', { class: 'avatar-sheet__name' }, h('label', { class: 'avatar-sheet__name-label' }, h('span', {}, '이름 바꾸기'), this.nameInput), dice);
    bus.on('ui:profile-change', () => {
      if (document.activeElement !== this.nameInput) this.nameInput.value = RunState.nickname;
    });
    // 내 사진 (기기 사진 — 이 기기에만): 없으면 누르면 고르기, 있으면 누르면 그 사진으로, 이미 그 사진이면 다시 고르기
    this.fileInput = h('input', { type: 'file', accept: 'image/*', hidden: true }) as HTMLInputElement;
    this.fileInput.addEventListener('change', () => void this.takePhoto());
    this.photoImg = h('img', { alt: '', width: 96, height: 96 }) as HTMLImageElement;
    this.photoTile = h('button', { class: 'avatar-tile avatar-tile--photo', type: 'button', 'data-id': PHOTO_ID }, h('span', { class: 'avatar-tile__face' }, this.photoImg, h('span', { class: 'avatar-tile__plus', 'aria-hidden': 'true' }, '+')), h('span', { class: 'avatar-tile__name' }, '내 사진')) as HTMLButtonElement;
    this.photoTile.addEventListener('click', () => {
      if (!currentPhotoUrl() && !this.storedPhoto()) return this.fileInput.click();
      if (currentAvatarId() === PHOTO_ID) return this.fileInput.click();
      const url = this.storedPhoto();
      if (url) Progress.setPhoto(url);
    });
    const clearPhoto = h('button', { class: 'avatar-sheet__photo-clear', type: 'button' }, '지우기');
    clearPhoto.addEventListener('click', () => {
      this.keptPhoto = undefined;
      Progress.clearPhoto();
      this.render();
    });
    this.photoNote = h('p', { class: 'avatar-sheet__photo-note' }, h('span', {}, '사진은 이 기기에만 저장돼요'), clearPhoto);
    this.photoGroup = h('div', { class: 'avatar-sheet__photo' }, h('p', { class: 'avatar-sheet__group' }, '내 사진'), h('div', { class: 'avatar-sheet__grid' }, this.photoTile), this.photoNote, this.fileInput);
    const close = h('button', { class: 'pill pill--secondary', type: 'button' }, '닫기');
    close.addEventListener('click', () => this.toggle(false));
    this.panel = h(
      'div',
      { class: 'sheet__panel', tabindex: -1 },
      (this.title = h('h2', { class: 'sheet__title', id: 'avatar-title' }, '프로필 사진 고르기')),
      this.nameRow,
      h('div', { class: 'avatar-sheet__scroll' }, this.records.el, h('p', { class: 'avatar-sheet__group' }, '친구들'), h('div', { class: 'avatar-sheet__grid' }, ...friends), h('p', { class: 'avatar-sheet__group' }, '게스트 동물'), h('div', { class: 'avatar-sheet__grid' }, ...guests), this.photoGroup),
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
    bus.on('ui:showcase', () => {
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
    // 무작위 이름을 쓰는 중이면 그 동물 낱말도 맞춘다 (사진 ↔ 이름이 같은 동물)
    syncNameToAvatar(def.id);
  }

  /** 지금 쓰거나 지난번에 올린 내 사진 (다른 그림을 골라도 이 창이 열려 있는 동안은 남겨 둠) */
  private keptPhoto: string | undefined;

  private storedPhoto(): string | undefined {
    return currentPhotoUrl() ?? this.keptPhoto;
  }

  private async takePhoto(): Promise<void> {
    const f = this.fileInput.files?.[0];
    this.fileInput.value = '';
    if (!f) return;
    const url = await photoFromFile(f);
    if (!url) {
      this.note.textContent = '';
      return;
    }
    this.keptPhoto = url;
    Progress.setPhoto(url);
    this.render();
  }

  private render(): void {
    const u = unlocks();
    const now = currentAvatarId();
    const photo = this.storedPhoto();
    if (currentPhotoUrl()) this.keptPhoto = currentPhotoUrl();
    this.photoGroup.hidden = !!u.showcase;
    this.photoTile.classList.toggle('is-empty', !photo);
    if (photo) this.photoImg.src = photo;
    else this.photoImg.removeAttribute('src');
    this.photoTile.setAttribute('aria-pressed', String(now === PHOTO_ID));
    this.photoTile.setAttribute('aria-label', photo ? '내 사진' : '내 사진 올리기');
    this.photoNote.hidden = !photo;
    for (const { def, el } of this.tiles) {
      const locked = avatarLocked(def, u);
      el.classList.toggle('is-locked', locked);
      el.setAttribute('aria-pressed', String(def.id === now));
      el.setAttribute('aria-label', locked && def.lock ? `${def.name} — ${LOCK_HINT[def.lock]}` : def.name);
    }
  }

  toggle(open: boolean, withName = true): void {
    if (open) {
      this.note.textContent = '';
      this.nameRow.hidden = !withName;
      this.records.el.hidden = !withName;
      this.title.textContent = withName ? '프로필' : '프로필 사진 고르기';
      this.nameInput.value = RunState.nickname;
      if (withName) this.records.render();
      this.render();
    }
    this.el.hidden = !open;
    if (open) this.panel.focus({ preventScroll: true });
  }
}
