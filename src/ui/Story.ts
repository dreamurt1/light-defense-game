// 이야기 소개 (2026-11-13 컨셉 시연판, 1·2절 세계관): 카드 4장 → 2026-11-23 밤 나들이 v3: 6장 — 2026-11-24 13:26 순서 교정: 1 마을 · 2 두 목소리 · 3 광원이 꺼진 밤 · 4 친구를 잃음 · 5 파편 · 6 아침(그림 파일 이름 story-02-source·story-04-voices는 자리 번호일 뿐), 한 장에 1~2문장, '다음'·'건너뛰기'.
// 2026-11-13 라이언: 튜토리얼은 언제 시작하든(처음·다시) 이 간추린 이야기부터. '건너뛰기'는 남은 카드를 모두 건너뛰고 바로 튜토리얼 판으로.
// 처음 '게임하기'를 누르면 이야기 → 튜토리얼 판으로 이어지고(HomeScreen), 설정의 '이야기 다시 보기'로 다시 볼 수 있다.
// 그림은 기존 에셋: 홈 배경, 중앙 광원 토템(3칸 시트의 첫 칸 = 밝음), 루미 초상, 빛을 잃은 토리 초상.
// 길게 설명하지 않는다(1절 4축): 짧게, 언제든 건너뛸 수 있게.
// 2026-11-30 라이언(다시 정리한 판): 카드를 좌우로 미끄러뜨려 넘김 — 모든 기기(휴대폰·태블릿 손가락, PC 마우스 끌기·키보드)
//   손가락을 오른쪽 → 왼쪽으로 밀기 · D · → · 스페이스 · 엔터 = 다음(마지막이면 안내 없이 튜토리얼 판), 왼쪽 → 오른쪽으로 밀기 · A · ← · Backspace = 이전(첫 카드면 안내 없이 홈)
//   (23:3x 라이언 정정 — 손 방향과 가는 카드 방향이 맞게: 다음 카드는 오른쪽에서, 이전 카드는 왼쪽에서 들어옴),
//   ESC · 화면 맨 가장자리 당기기 · 뒤로가기 = '홈 화면으로 돌아갈까요?' 확인 창(한 번 더 = 홈), 버튼(건너뛰기·다음)은 그대로. 규칙 = systems/storyNav.ts
import { bus } from '../core/events';
import { Progress } from '../core/Progress';
import { RunState } from '../core/RunState';
import { keyIntent, slideSign, storyMove, swipeIntent, type StoryInput } from '../systems/storyNav';
import { h } from './dom';
import { EDGE } from './EdgeSwipe';

interface Card {
  /** 그림 구성 */
  art: 'villages' | 'source' | 'lost' | 'voices' | 'shard' | 'dawn';
  lines: string[];
}

const CARDS: Card[] = [
  // 2026-11-24 13:26 순서 교정(기획 세션·라이언): '두 목소리'는 광원이 꺼지기 전 마을이 아직 밝을 때 두 친구가 다투던 장면(카드 2) → 광원이 꺼진 밤(카드 3) → 친구를 잃음(카드 4)
  // 2026-11-30 13:42 라이언(기획 1130-1343): 카드 1→2 사이가 끊겨 글만 손질 — 다툼의 까닭(밝은 땅이 넓어짐)과 세 친구 소개, '그들' 대신 누구인지
  { art: 'villages', lines: ['숲 너머에 빛의 마을과 어둠의 마을이 있었어요.', '빛의 마을이 자라며, 밝은 땅이 조금씩 넓어졌지요.'] },
  { art: 'voices', lines: ['빛을 더 멀리 심자는 다람쥐 도토, 어둠에도 집이 있다는 토끼 토리.', '고양이 루미는 아직 정하지 않았어요.'] },
  { art: 'source', lines: ['광원이 꺼진 밤, 마을은 제 모습을 잃어요.', '빛의 주민은 빛 속에서만 제 모습을 지켜요.'] },
  { art: 'lost', lines: ['빛의 마을이 넓어지자, 터전을 잃을까 겁난 어둠의 주민들이 외곽 등불을 꺼뜨렸어요.', '빛을 잃은 친구들은 제 모습을 잃었어요. 루미의 단짝 토리도, 도토도요.'] },
  { art: 'shard', lines: ['루미는 마을의 수호 토템, 중앙 광원의 파편에서 빛을 보내는 힘을 얻었어요.'] },
  { art: 'dawn', lines: ['아침이 올 때까지 중앙 광원을 지키고, 꺼진 등불을 다시 켜요.', '루미의 빛은 되찾아 주는 빛이에요. 비추면 길 잃은 주민은 제 모습을 되찾고, 어둠은 조용히 물러나요.'] },
];

export interface StoryOptions {
  /** 끝까지 보거나 건너뛰면 불린다 */
  onDone?: () => void;
  /** 마지막 카드의 버튼 이름 (기본 '알겠어요') */
  finalLabel?: string;
}

/** 이야기 카드 그림 (2026-11-24 ChatGPT 2-B, 1280×720) — '광원이 꺼진 밤'(카드 3)·'두 목소리'(카드 2, 13:26 순서 교정 — 파일 이름의 번호는 옛 자리) */
const STORY_ART: Partial<Record<Card['art'], string>> = {
  villages: 'assets/backgrounds/story-01-village.webp',
  source: 'assets/backgrounds/story-02-source.webp',
  lost: 'assets/backgrounds/story-03-lost-friends.webp',
  voices: 'assets/backgrounds/story-04-voices.webp',
  shard: 'assets/backgrounds/story-05-shard.webp',
  dawn: 'assets/backgrounds/story-06-morning.webp',
};

/** 밤의 기억 앨범(2026-11-27): 이야기 카드 종류의 글·그림 (그림이 아직 없으면 src = null) */
export function storyCard(kind: string): { lines: string[]; src: string | null } {
  const c = CARDS.find((x) => x.art === kind);
  return { lines: c?.lines ?? [], src: STORY_ART[kind as Card['art']] ?? null };
}

function artFor(kind: Card['art']): HTMLElement {
  const src = STORY_ART[kind];
  if (src) {
    const art = h('div', { class: `story__art story__art--image story__art--${kind}`, 'aria-hidden': 'true' });
    const img = h('img', { class: 'story__image', src, alt: '', width: 1280, height: 720 });
    // 그림을 못 불러오면 예전 초상·도형 구성으로 (임시 코드 그림은 지우지 않음)
    img.addEventListener('error', () => art.replaceWith(composedArt(kind)), { once: true });
    art.append(img);
    return art;
  }
  return composedArt(kind);
}

function composedArt(kind: Card['art']): HTMLElement {
  const art = h('div', { class: `story__art story__art--${kind}`, 'aria-hidden': 'true' });
  if (kind === 'villages') {
    art.append(h('span', { class: 'story__orb story__orb--light' }), h('span', { class: 'story__orb story__orb--dark' }));
  } else if (kind === 'lost') {
    art.append(h('img', { class: 'story__portrait story__portrait--lost', src: 'assets/characters/portrait-tori-lost.png', alt: '', width: 192, height: 192 }));
  } else if (kind === 'source') {
    // 꺼진 광원 곁에서 빛을 잃어 가는 주민 (2026-11-23)
    art.append(
      h('span', { class: 'story__totem story__totem--out' }),
      h('img', { class: 'story__portrait story__portrait--lost story__portrait--left', src: 'assets/characters/portrait-doto-lost.png', alt: '', width: 192, height: 192 }),
      h('img', { class: 'story__portrait story__portrait--lost story__portrait--right', src: 'assets/characters/portrait-tori-lost.png', alt: '', width: 192, height: 192 }),
    );
  } else if (kind === 'voices') {
    // 두 목소리: 도토(씨앗)와 토리(달) 사이의 루미(별) (2026-11-23)
    art.append(
      h('img', { class: 'story__portrait story__portrait--side story__portrait--left', src: 'assets/characters/portrait-doto.webp', alt: '', width: 192, height: 192 }),
      h('img', { class: 'story__portrait story__portrait--side story__portrait--right', src: 'assets/characters/portrait-tori.webp', alt: '', width: 192, height: 192 }),
      h('img', { class: 'story__portrait story__portrait--center', src: 'assets/characters/portrait-lumi.webp', alt: '', width: 192, height: 192 }),
    );
  } else if (kind === 'shard') {
    art.append(h('span', { class: 'story__totem' }), h('img', { class: 'story__portrait story__portrait--small', src: 'assets/characters/portrait-lumi.webp', alt: '', width: 192, height: 192 }));
  } else {
    art.append(h('img', { class: 'story__portrait', src: 'assets/characters/portrait-lumi.webp', alt: '', width: 192, height: 192 }));
  }
  return art;
}

class StoryView {
  readonly el: HTMLElement;
  private readonly stage: HTMLElement;
  private readonly dots: HTMLElement[];
  private readonly next: HTMLButtonElement;
  private readonly skip: HTMLButtonElement;
  /** '홈 화면으로 돌아갈까요?' 확인 창 (2026-11-30 라이언: ESC·가장자리 당기기·뒤로가기 실수 막기) */
  private readonly confirm: HTMLElement;
  private readonly stay: HTMLButtonElement;
  private index = 0;
  private opts: StoryOptions = {};
  /** 지금 보이는 카드 · 미끄러지는 중인 애니메이션(새 입력이 오면 곧바로 끝냄) */
  private card: HTMLElement | null = null;
  private readonly running: Animation[] = [];
  /** 손가락·마우스 끌기 (2026-11-30 라이언: 카드를 좌우로 자유롭게 넘김) */
  private drag: { id: number; x0: number; y0: number; dx: number; t: number; vx: number; horizontal: boolean | null } | null = null;
  /** 방금 끌었음 — 그 뒤 따라오는 click(카드 누르면 다음)을 무시 */
  private dragged = false;

  constructor() {
    this.stage = h('div', { class: 'story__stage', 'aria-live': 'polite' });
    this.dots = CARDS.map(() => h('span', { class: 'story__dot' }));
    this.skip = h('button', { class: 'pill pill--secondary story__skip', type: 'button' }, '건너뛰기');
    this.next = h('button', { class: 'pill pill--primary story__next', type: 'button' }, '다음');
    this.skip.addEventListener('click', () => this.close());
    this.next.addEventListener('click', () => this.apply('next'));
    this.stay = h('button', { class: 'pill pill--secondary', type: 'button' }, '계속 볼래요');
    const leave = h('button', { class: 'pill pill--primary', type: 'button' }, '홈으로');
    this.stay.addEventListener('click', () => this.hideConfirm());
    leave.addEventListener('click', () => this.leaveHome());
    this.confirm = h(
      'div',
      { class: 'story__confirm', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'story-confirm-title' },
      h('div', { class: 'story__confirm-panel' }, h('p', { class: 'story__confirm-title', id: 'story-confirm-title' }, '홈 화면으로 돌아갈까요?'), h('div', { class: 'story__confirm-actions' }, this.stay, leave)),
    );
    this.confirm.hidden = true;
    // 창 밖(어두운 바탕)을 누르면 닫고 계속
    this.confirm.addEventListener('click', (e) => {
      if (e.target === this.confirm) this.hideConfirm();
    });
    this.el = h(
      'section',
      { class: 'story', role: 'dialog', 'aria-modal': 'true', 'aria-label': '이야기', tabindex: -1 },
      h('div', { class: 'story__bg', 'aria-hidden': 'true' }),
      this.stage,
      h('div', { class: 'story__foot' }, h('div', { class: 'story__dots', 'aria-hidden': 'true' }, ...this.dots), h('div', { class: 'story__actions' }, this.skip, this.next)),
      this.confirm,
    );
    this.el.hidden = true;
    // 카드 아무 곳이나 눌러도 다음으로 (버튼 밖, 끌었으면 아님)
    this.stage.addEventListener('click', () => {
      if (this.dragged) {
        this.dragged = false;
        return;
      }
      this.apply('next');
    });
    this.installSwipe();
    // 키보드 (2026-11-30 라이언): ← A Backspace = 이전(첫 카드면 홈) · → D 스페이스 엔터 = 다음(마지막이면 튜토리얼 판) · ESC = 확인 창(한 번 더 = 홈)
    window.addEventListener(
      'keydown',
      (e) => {
        if (this.el.hidden) return;
        const input = keyIntent(e);
        if (!input) return;
        // 확인 창이 떠 있으면: ESC 한 번 더 = 홈, 엔터·스페이스는 초점 버튼(기본 '계속 볼래요'), 나머지 키는 막음
        if (!this.confirm.hidden) {
          if (e.key === 'Enter' || e.key === ' ') return;
          e.preventDefault();
          e.stopImmediatePropagation();
          if (input === 'home' && !e.repeat) this.leaveHome();
          return;
        }
        // 엔터·스페이스: 버튼에 초점이 있으면 그 버튼(건너뛰기·다음)에 맡긴다
        if ((e.key === 'Enter' || e.key === ' ') && document.activeElement instanceof HTMLButtonElement && this.el.contains(document.activeElement)) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) this.apply(input);
      },
      true,
    );
  }

  open(opts: StoryOptions): void {
    this.opts = opts;
    this.index = 0;
    this.el.hidden = false;
    this.confirm.hidden = true;
    this.card = null;
    this.stage.replaceChildren();
    this.show(0, 0);
    this.next.focus({ preventScroll: true });
  }

  get isOpen(): boolean {
    return !this.el.hidden;
  }

  /** 뒤로가기: 이어지는 일(튜토리얼 시작 등) 없이 닫기 */
  cancel(): void {
    this.finishSlides();
    this.drag = null;
    this.confirm.hidden = true;
    this.el.hidden = true;
    this.opts = {};
  }

  /** 이야기에서 홈 화면으로 바로 (첫 카드에서 이전 · 확인 창의 '홈으로') */
  leaveHome(): void {
    this.cancel();
    bus.emit('ui:navigate', { to: 'home' });
  }

  /** ESC · 가장자리 당기기 · 뒤로가기: 확인 창을 띄운다, 이미 떠 있으면 홈으로 (2026-11-30 라이언 — 판 중 '한 번 더 = 홈'과 같은 결) */
  askHome(): void {
    if (!this.confirm.hidden) {
      this.leaveHome();
      return;
    }
    this.finishSlides();
    this.settle();
    this.confirm.hidden = false;
    // 실수 막기: 기본 초점은 '계속 볼래요'
    this.stay.focus({ preventScroll: true });
  }

  private hideConfirm(): void {
    this.confirm.hidden = true;
    this.next.focus({ preventScroll: true });
  }

  private close(): void {
    if (this.el.hidden) return;
    this.finishSlides();
    this.confirm.hidden = true;
    this.el.hidden = true;
    // 끝까지 보거나 건너뜀 = 이야기를 봄 (밤의 기억 앨범의 이야기 카드가 열림, 2026-11-27 — 뒤로가기로 닫으면 아님)
    Progress.markStorySeen();
    const done = this.opts.onDone;
    this.opts = {};
    done?.();
  }

  private apply(input: StoryInput): void {
    if (!this.confirm.hidden) return;
    const m = storyMove(input, this.index, CARDS.length);
    if (m.kind === 'home') this.leaveHome();
    else if (m.kind === 'ask-home') this.askHome();
    else if (m.kind === 'done') this.close();
    else this.show(m.to, m.dir);
  }

  /** 카드 index를 보인다 — dir = 1(다음) · -1(이전) · 0(처음, 미끄러짐 없이). 다음이면 지금 카드가 왼쪽으로 나가고 새 카드가 오른쪽에서(손가락이 민 쪽과 같게) */
  private show(index: number, dir: 0 | 1 | -1): void {
    this.finishSlides();
    this.index = index;
    const card = CARDS[index];
    this.el.dataset.card = card.art;
    const text = h('div', { class: 'story__text' }, ...card.lines.map((l) => h('p', {}, l)));
    const next = h('div', { class: 'story__card' }, artFor(card.art), text);
    const old = this.card;
    this.card = next;
    if (!dir || !old || reducedMotion()) {
      this.stage.replaceChildren(next);
    } else {
      // 좌우로 미끄러지듯 (2026-11-30 라이언 "다른 창으로 이동되기보다"): 나가는 카드는 그 자리에서 밀린 쪽으로, 새 카드는 반대쪽에서 가운데로
      const sign = slideSign(dir);
      const w = this.stage.clientWidth || innerWidth;
      const s = this.stage.getBoundingClientRect();
      const r = old.getBoundingClientRect();
      const from = currentX(old);
      Object.assign(old.style, { position: 'absolute', left: `${r.left - s.left - from}px`, top: `${r.top - s.top}px`, width: `${r.width}px`, margin: '0', pointerEvents: 'none' });
      next.classList.add('is-sliding');
      this.stage.append(next);
      const out = old.animate([{ transform: `translateX(${from}px)`, opacity: 1 }, { transform: `translateX(${sign * w}px)`, opacity: 0 }], { duration: SLIDE_MS, easing: SLIDE_EASE, fill: 'forwards' });
      const inn = next.animate([{ transform: `translateX(${-sign * w * 0.6}px)`, opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: SLIDE_MS, easing: SLIDE_EASE });
      out.onfinish = () => old.remove();
      this.running.push(out, inn);
    }
    this.dots.forEach((d, i) => d.classList.toggle('is-on', i === index));
    const last = index === CARDS.length - 1;
    this.next.textContent = last ? (this.opts.finalLabel ?? '알겠어요') : '다음';
    // 마지막 장에서는 건너뛸 것이 없다
    this.skip.hidden = last;
  }

  /** 끌던 카드를 가운데로 되돌린다 (넘기지 않음) */
  private settle(): void {
    const card = this.card;
    if (!card) return;
    const from = currentX(card);
    card.style.transform = '';
    if (from && !reducedMotion()) this.running.push(card.animate([{ transform: `translateX(${from}px)` }, { transform: 'translateX(0)' }], { duration: 260, easing: SLIDE_EASE }));
  }

  private finishSlides(): void {
    for (const a of this.running.splice(0)) a.finish();
    this.stage.querySelectorAll<HTMLElement>('.story__card').forEach((c) => {
      if (c !== this.card) c.remove();
    });
  }

  /** 손가락·마우스로 끌기(휴대폰·태블릿·PC 모두): 카드가 따라오고, 놓으면 넘기거나 제자리로.
   *  화면 맨 가장자리(EDGE)에서 시작한 터치는 뒤로가기 자리(확인 창)라 건드리지 않는다 — 마우스는 가장자리도 끌기 */
  private installSwipe(): void {
    this.el.addEventListener('pointerdown', (e) => {
      if (this.drag || this.el.hidden || !this.confirm.hidden) return;
      if ((e.target as Element).closest('button')) return;
      if (e.pointerType !== 'mouse' && (e.clientX <= EDGE || e.clientX >= innerWidth - EDGE)) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      this.finishSlides();
      this.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, t: e.timeStamp, vx: 0, horizontal: null };
    });
    this.el.addEventListener('pointermove', (e) => {
      const d = this.drag;
      if (!d || e.pointerId !== d.id || !this.card) return;
      const dx = e.clientX - d.x0;
      const dy = e.clientY - d.y0;
      if (d.horizontal === null && Math.hypot(dx, dy) > 8) d.horizontal = Math.abs(dx) > Math.abs(dy);
      if (!d.horizontal) return;
      const dt = Math.max(1, e.timeStamp - d.t);
      d.vx = (dx - d.dx) / dt;
      d.t = e.timeStamp;
      d.dx = dx;
      this.card.style.transform = `translateX(${dx}px)`;
    });
    const end = (e: PointerEvent): void => {
      const d = this.drag;
      if (!d || e.pointerId !== d.id) return;
      this.drag = null;
      if (!d.horizontal || e.type === 'pointercancel') {
        if (d.horizontal) this.settle();
        return;
      }
      this.dragged = true;
      const intent = swipeIntent(d.dx, d.vx, this.stage.clientWidth || innerWidth);
      if (intent) this.apply(intent);
      else this.settle();
      // 끌기 뒤 click이 오지 않는 기기도 있어 잠깐 뒤 풀어 둔다
      window.setTimeout(() => (this.dragged = false), 400);
    };
    this.el.addEventListener('pointerup', end);
    this.el.addEventListener('pointercancel', end);
  }
}

/** 카드 넘김 애니메이션 (제안: 둥근 버튼이 제자리로 돌아오는 곡선과 같게) */
const SLIDE_MS = 340;
const SLIDE_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

function reducedMotion(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** 카드가 지금 끌려 가 있는 가로 위치(px) */
function currentX(el: HTMLElement): number {
  const m = /translateX\((-?[\d.]+)px\)/.exec(el.style.transform);
  return m ? Number(m[1]) : 0;
}

let view: StoryView | null = null;

/** 열려 있으면 이어지는 일 없이 닫고 true (뒤로가기, 2026-11-13) */
export function closeStory(): boolean {
  if (!view?.isOpen) return false;
  view.cancel();
  return true;
}

/** 이야기가 열려 있나 (판 중 ESC·Backspace를 이야기가 받게, 2026-11-30) */
export function storyIsOpen(): boolean {
  return !!view?.isOpen;
}

/** 이야기 중 뒤로가기(가장자리 당기기·브라우저/휴대폰 뒤로·전체 화면 풀림): '홈 화면으로 돌아갈까요?' 확인 창, 떠 있으면 홈 — 열려 있지 않으면 false (2026-11-30 라이언) */
export function requestStoryHome(): boolean {
  if (!view?.isOpen) return false;
  view.askHome();
  return true;
}

/** 튜토리얼 판 시작: 언제나 간추린 이야기 카드부터(건너뛰기·끝까지 보기 → 바로 판), 뒤로가기로 닫으면 시작하지 않음 */
export function startTutorial(): void {
  openStory({
    finalLabel: '시작해요',
    onDone: () => {
      RunState.stageId = 'tutorial';
      bus.emit('ui:start-run');
    },
  });
}

/** 이야기를 연다. #ui 레이어 맨 위에 붙는다 */
export function openStory(opts: StoryOptions = {}): void {
  if (!view) {
    view = new StoryView();
    (document.getElementById('ui') ?? document.body).append(view.el);
  }
  view.open(opts);
}
