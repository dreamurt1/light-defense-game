// 새 소식 한 줄 (2026-12-01 10:50 라이언 — 기획 order-showcase-flow-export-qr-26-1201 §E, 서버 없음).
//  - public/news.json = [{ id, date, text, url? }] (한국어 한 줄). 홈을 열 때 같은 사이트에서 읽고(실패하면 조용히), 아직 안 본 것 중 맨 앞을
//    제목 아래 작은 띠 '{date} {text}' + ✕로. ✕를 누르면 본 것으로(ld.newsSeen.v1). url이 있으면 글을 누르면 새 창으로.
//  - 쇼케이스 모드에서는 띄우지 않는다.
import { bus } from '../core/events';
import { firstUnseen, parseNews, type NewsItem } from '../systems/news';
import { h } from './dom';
import { isShowcase } from './showcase';

const SEEN_KEY = 'ld.newsSeen.v1';

function readSeen(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function markSeen(id: string): void {
  try {
    const seen = readSeen();
    if (!seen.includes(id)) localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, id].slice(-50)));
  } catch {
    // 저장이 막힌 브라우저: 이번 방문 동안만 숨김
  }
}

export class NewsBand {
  readonly el: HTMLElement;
  private readonly text = h('span', { class: 'news-band__text' });
  private items: NewsItem[] = [];
  private current: NewsItem | null = null;
  private loaded = false;
  private dismissed = new Set<string>();

  constructor() {
    const close = h('button', { class: 'news-band__close', type: 'button', 'aria-label': '닫기' }, '✕');
    close.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!this.current) return;
      markSeen(this.current.id);
      this.dismissed.add(this.current.id);
      this.render();
    });
    this.text.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.current?.url) window.open(this.current.url, '_blank', 'noopener');
    });
    this.el = h('div', { class: 'news-band', role: 'status' }, this.text, close);
    this.el.hidden = true;
    bus.on('ui:showcase', () => this.render());
  }

  /** 홈을 열 때마다 (처음 한 번만 읽음) */
  show(): void {
    if (!this.loaded) {
      this.loaded = true;
      void fetch('news.json', { cache: 'no-cache' })
        .then((r) => (r.ok ? r.json() : []))
        .then((data: unknown) => {
          this.items = parseNews(data);
          this.render();
        })
        .catch(() => undefined);
    }
    this.render();
  }

  private render(): void {
    this.current = isShowcase() ? null : firstUnseen(this.items, [...readSeen(), ...this.dismissed]);
    this.el.hidden = !this.current;
    if (!this.current) return;
    this.text.textContent = `${this.current.date} ${this.current.text}`;
    this.text.classList.toggle('has-link', !!this.current.url);
  }
}
