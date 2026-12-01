// 밤 시작 카드 (2026-12-01 라이언 — 기획 order-onboarding-tips-26-1201 §1): 밤이 시작될 때마다(홈·선택 → 판, 아침 → 다음 밤, 튜토리얼·트라이얼도)
// 판 위에 어두운 막 1.5초(움직임 줄이기면 1.0초) — 첫 줄 '밤 n'(튜토리얼 '처음 밤', 트라이얼 '연습'), 둘째 줄 팁 하나. 버튼 없음.
//  - 누르기·아무 키 = 바로 닫기. 떠 있는 동안 판은 멈춰 있고(PlayScene held), 닫히면 밤 시계가 간다.
//  - 팁: 런의 밤 1·2·3 = 고정, 그 밖 = 무작위(바로 앞 카드와 다른 팁, ld.tipLast.v1) — systems/tips.ts
import { bus } from '../core/events';
import { makeSeed, Rng } from '../core/rng';
import { GameData } from '../data';
import { nightTip, nightTitle } from '../systems/tips';
import { h, prefersReducedMotion } from './dom';

const LAST_KEY = 'ld.tipLast.v1';
const SHOW_MS = 1500;
const REDUCED_MS = 1000;
const FADE_MS = 300;

function lastTip(): string | null {
  try {
    return localStorage.getItem(LAST_KEY);
  } catch {
    return null;
  }
}

function rememberTip(id: string): void {
  try {
    localStorage.setItem(LAST_KEY, id);
  } catch {
    // 저장이 막혀도 카드는 뜬다
  }
}

export class NightCard {
  readonly el: HTMLElement;
  private readonly title = h('p', { class: 'night-card__title' });
  private readonly tip = h('p', { class: 'night-card__tip' });
  private open = false;
  private timer = 0;
  private hideTimer = 0;

  constructor() {
    this.el = h('div', { class: 'night-card', role: 'status', 'aria-live': 'polite' }, this.title, this.tip);
    this.el.hidden = true;
    // 누르면 바로 닫기 (그 누름이 판의 스틱·빛으로 가지 않게 막 위에서 받는다)
    this.el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.close();
    });
    window.addEventListener('keydown', () => this.close());
    bus.on('run:start', (e) => {
      const ctx = { stageId: e.stageId, night: e.night, test: e.test };
      const tip = nightTip(GameData.tips, ctx, lastTip(), new Rng(makeSeed()).next());
      rememberTip(tip.id);
      this.show(nightTitle(ctx), tip.text);
    });
    // 멈춤·화면 이동·판의 끝이면 바로 걷는다
    bus.on('run:pause', (e) => e.paused && this.close(true));
    bus.on('ui:navigate', () => this.close(true));
  }

  private show(title: string, tip: string): void {
    window.clearTimeout(this.timer);
    window.clearTimeout(this.hideTimer);
    this.title.textContent = title;
    this.tip.textContent = tip;
    this.open = true;
    this.el.hidden = false;
    void this.el.offsetWidth;
    this.el.classList.add('is-in');
    bus.emit('ui:night-card', { open: true });
    this.timer = window.setTimeout(() => this.close(), prefersReducedMotion() ? REDUCED_MS : SHOW_MS - FADE_MS);
  }

  /** 닫기 — 막이 옅어지기 시작할 때 판이 움직인다 */
  close(now = false): void {
    if (!this.open) return;
    this.open = false;
    window.clearTimeout(this.timer);
    this.el.classList.remove('is-in');
    bus.emit('ui:night-card', { open: false });
    this.hideTimer = window.setTimeout(() => (this.el.hidden = true), now ? 0 : FADE_MS);
  }
}
