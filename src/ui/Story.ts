// 이야기 소개 (2026-11-13 컨셉 시연판, 1·2절 세계관): 카드 4장 → 2026-11-23 밤 나들이 v3: 6장 — 2026-11-24 13:26 순서 교정: 1 마을 · 2 두 목소리 · 3 광원이 꺼진 밤 · 4 친구를 잃음 · 5 파편 · 6 아침(그림 파일 이름 story-02-source·story-04-voices는 자리 번호일 뿐), 한 장에 1~2문장, '다음'·'건너뛰기'.
// 2026-11-13 라이언: 튜토리얼은 언제 시작하든(처음·다시) 이 간추린 이야기부터. '건너뛰기'는 남은 카드를 모두 건너뛰고 바로 튜토리얼 판으로.
// 처음 '게임하기'를 누르면 이야기 → 튜토리얼 판으로 이어지고(HomeScreen), 설정의 '이야기 다시 보기'로 다시 볼 수 있다.
// 그림은 기존 에셋: 홈 배경, 중앙 광원 토템(3칸 시트의 첫 칸 = 밝음), 루미 초상, 빛을 잃은 토리 초상.
// 길게 설명하지 않는다(1절 4축): 짧게, 언제든 건너뛸 수 있게.
import { bus } from '../core/events';
import { Progress } from '../core/Progress';
import { RunState } from '../core/RunState';
import { h } from './dom';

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
  { art: 'lost', lines: ['빛의 마을이 넓어지자, 터전을 잃을까 겁난 어둠의 주민들이 외곽 등불을 꺼뜨렸어요.', '빛을 잃은 친구들은 제 모습을 잃었어요. 루미의 단짝 토리도요.'] },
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
  private index = 0;
  private opts: StoryOptions = {};

  constructor() {
    this.stage = h('div', { class: 'story__stage', 'aria-live': 'polite' });
    this.dots = CARDS.map(() => h('span', { class: 'story__dot' }));
    this.skip = h('button', { class: 'pill pill--secondary story__skip', type: 'button' }, '건너뛰기');
    this.next = h('button', { class: 'pill pill--primary story__next', type: 'button' }, '다음');
    this.skip.addEventListener('click', () => this.close());
    this.next.addEventListener('click', () => this.advance());
    this.el = h(
      'section',
      { class: 'story', role: 'dialog', 'aria-modal': 'true', 'aria-label': '이야기', tabindex: -1 },
      h('div', { class: 'story__bg', 'aria-hidden': 'true' }),
      this.stage,
      h('div', { class: 'story__foot' }, h('div', { class: 'story__dots', 'aria-hidden': 'true' }, ...this.dots), h('div', { class: 'story__actions' }, this.skip, this.next)),
    );
    this.el.hidden = true;
    // 카드 아무 곳이나 눌러도 다음으로 (버튼 밖)
    this.stage.addEventListener('click', () => this.advance());
    window.addEventListener('keydown', (e) => {
      if (this.el.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.close();
      } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        // 버튼에 초점이 있으면 버튼 기본 동작에 맡긴다
        if (document.activeElement instanceof HTMLButtonElement && this.el.contains(document.activeElement)) return;
        e.preventDefault();
        this.advance();
      }
    }, true);
  }

  open(opts: StoryOptions): void {
    this.opts = opts;
    this.index = 0;
    this.el.hidden = false;
    this.render();
    this.next.focus({ preventScroll: true });
  }

  private advance(): void {
    if (this.index >= CARDS.length - 1) {
      this.close();
      return;
    }
    this.index++;
    this.render();
  }

  get isOpen(): boolean {
    return !this.el.hidden;
  }

  /** 뒤로가기: 이어지는 일(튜토리얼 시작 등) 없이 닫기 */
  cancel(): void {
    this.el.hidden = true;
    this.opts = {};
  }

  private close(): void {
    if (this.el.hidden) return;
    this.el.hidden = true;
    // 끝까지 보거나 건너뜀 = 이야기를 봄 (밤의 기억 앨범의 이야기 카드가 열림, 2026-11-27 — 뒤로가기로 닫으면 아님)
    Progress.markStorySeen();
    const done = this.opts.onDone;
    this.opts = {};
    done?.();
  }

  private render(): void {
    const card = CARDS[this.index];
    this.el.dataset.card = card.art;
    const text = h('div', { class: 'story__text' }, ...card.lines.map((l) => h('p', {}, l)));
    const wrap = h('div', { class: 'story__card' }, artFor(card.art), text);
    this.stage.replaceChildren(wrap);
    this.dots.forEach((d, i) => d.classList.toggle('is-on', i === this.index));
    const last = this.index === CARDS.length - 1;
    this.next.textContent = last ? (this.opts.finalLabel ?? '알겠어요') : '다음';
    // 마지막 장에서는 건너뛸 것이 없다
    this.skip.hidden = last;
  }
}

let view: StoryView | null = null;

/** 열려 있으면 이어지는 일 없이 닫고 true (뒤로가기, 2026-11-13) */
export function closeStory(): boolean {
  if (!view?.isOpen) return false;
  view.cancel();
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
