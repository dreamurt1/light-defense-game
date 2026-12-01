// 쇼케이스 모드의 런 끝 '순위판에 올릴까요?' (2026-12-01 10:50 라이언 — 기획 order-showcase-flow-export-qr-26-1201 §B.3)
//  - 결과 화면보다 먼저: 사진 + 이름 · 올리기(주요) · 다시 뽑기(주사위 — 이름·사진 짝을 새로) · 안 올려요.
//  - 올리기 = 줄을 남기고 결과에 '오늘 {n}위 / {m}명' + 순위판 보기, 안 올려요 = 남기지 않고 결과 그대로.
//  - 이름은 런 뒤에도 그대로(같은 손님이 다시 해도 됨). 뒤로가기·가장자리 당기기 = 안 올려요.
//  - 보통 모드에는 없다(조용히 남김 — ui/ResultSheet.ts).
import { bus } from '../core/events';
import { RunState } from '../core/RunState';
import { avatarSrc, currentAvatarId } from './AvatarPicker';
import { h, svg } from './dom';
import { refreshIcon } from './icons';
import { rollFromProfile } from './profile';

export type RecordChoice = 'upload' | 'skip';

let prompt: RecordPrompt | null = null;

/** 열려 있으면 '안 올려요'로 닫고 true (뒤로가기) */
export function closeRecordPrompt(): boolean {
  if (!prompt || prompt.el.hidden) return false;
  prompt.choose('skip');
  return true;
}

export class RecordPrompt {
  readonly el: HTMLElement;
  private readonly panel: HTMLElement;
  private readonly face: HTMLImageElement;
  private readonly name = h('p', { class: 'record-prompt__name' });
  private done: ((c: RecordChoice) => void) | null = null;

  constructor() {
    this.face = h('img', { class: 'record-prompt__face', alt: '', width: 96, height: 96 }) as HTMLImageElement;
    const upload = h('button', { class: 'pill pill--primary', type: 'button' }, '올리기');
    upload.addEventListener('click', () => this.choose('upload'));
    const again = h('button', { class: 'pill pill--secondary', type: 'button' }, svg(refreshIcon), '다시 뽑기');
    again.addEventListener('click', () => rollFromProfile());
    const skip = h('button', { class: 'pill pill--ghost', type: 'button' }, '안 올려요');
    skip.addEventListener('click', () => this.choose('skip'));
    this.panel = h(
      'div',
      { class: 'sheet__panel', tabindex: -1 },
      h('h2', { class: 'sheet__title record-prompt__title', id: 'record-prompt-title' }, '순위판에 올릴까요?'),
      this.face,
      this.name,
      h('div', { class: 'sheet__actions record-prompt__actions' }, upload, again, skip),
    );
    this.el = h('section', { class: 'sheet sheet--record-prompt', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'record-prompt-title' }, this.panel);
    this.el.hidden = true;
    bus.on('ui:profile-change', () => this.render());
    bus.on('progress:change', () => this.render());
    // 다른 화면으로 가면 아무것도 남기지 않고 닫기만
    bus.on('ui:navigate', () => {
      this.el.hidden = true;
      this.done = null;
    });
    prompt = this;
  }

  open(done: (c: RecordChoice) => void): void {
    this.done = done;
    this.el.hidden = false;
    this.render();
    this.panel.focus({ preventScroll: true });
  }

  choose(c: RecordChoice): void {
    if (this.el.hidden) return;
    this.el.hidden = true;
    const done = this.done;
    this.done = null;
    done?.(c);
  }

  private render(): void {
    if (this.el.hidden) return;
    const src = avatarSrc(currentAvatarId());
    if (!this.face.src.endsWith(src)) this.face.src = src;
    this.name.textContent = RunState.nickname;
  }
}
