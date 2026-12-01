// 프로필 창의 '내 기록' + 최근 5줄 + 지난 밤들 보기 (2026-11-30 16:58 라이언 — 기획 order-showcase-ranking-profile-26-1130 §A.3·A.4).
//  - 내 기록: 최고 기록 · 나들이 · 지킨 밤 · 되찾은 친구(얼굴) · 노월(진정시킨 수) · 완전 승리 · 발견한 지역 · 별가루 — systems/myRecords.ts.
//  - 최근 기록: 이 기기에서 남긴 줄 최근 5개(날짜 · 밤 · 점수 · 길 점 · 배지). 쇼케이스 모드는 기기 전체 수가 손님과 상관없으니
//    '내 기록'은 숨기고 지금 손님 이름의 줄만(제안).
//  - 숫자는 화면 글꼴(Pretendard), 이름표는 글 글꼴.
import { bus } from '../core/events';
import { Progress } from '../core/Progress';
import { RunState } from '../core/RunState';
import { GameData } from '../data';
import { myStats, recentRows, shortDate } from '../systems/myRecords';
import type { RecordBadge, RecordRow } from '../systems/records';
import { avatarSrc } from './AvatarPicker';
import { formatScore, h, svg } from './dom';
import { podiumIcon, sunIcon } from './icons';
import { isShowcase, recordStore } from './showcase';
import { pathIconName, v3Icon } from './v3Icons';

const face = (id: string, label: string): HTMLElement => h('img', { class: 'my-records__face', src: avatarSrc(id), alt: label, width: 22, height: 22, loading: 'lazy', decoding: 'async' });

function badge(b: RecordBadge): HTMLElement {
  if (b === 'complete') return h('span', { class: 'my-records__sun', 'aria-label': '완전 승리', role: 'img' }, svg(sunIcon));
  return face(b === 'nowol' ? 'witch' : b, b === 'nowol' ? '노월을 진정시킴' : b === 'tori' ? '토리를 되찾음' : '도토를 되찾음');
}

export class ProfileRecords {
  readonly el: HTMLElement;
  private readonly statsHead = h('p', { class: 'avatar-sheet__group' }, '내 기록');
  private readonly stats = h('dl', { class: 'my-records__stats' });
  private readonly list = h('ol', { class: 'my-records__list' });

  constructor() {
    const more = h('button', { class: 'pill pill--secondary my-records__more', type: 'button' }, svg(podiumIcon), '지난 밤들 보기');
    more.addEventListener('click', () => bus.emit('ui:navigate', { to: 'ranking' }));
    this.el = h('section', { class: 'my-records', 'aria-label': '내 기록' }, this.statsHead, this.stats, h('p', { class: 'avatar-sheet__group' }, '최근 기록'), this.list, more);
  }

  render(): void {
    const showcase = isShowcase();
    const store = recordStore();
    const all = store.all();
    const mine = all.filter((r) => r.deviceId === store.deviceId);
    this.statsHead.hidden = showcase;
    this.stats.hidden = showcase;
    if (!showcase) this.renderStats(mine);
    const recent = recentRows(all, store.deviceId, 5, showcase ? RunState.nickname : undefined);
    this.list.replaceChildren(...(recent.length ? recent.map((r) => this.row(r)) : [h('li', { class: 'my-records__empty' }, '아직 남긴 밤이 없어요')]));
  }

  private renderStats(mine: RecordRow[]): void {
    const d = Progress.data;
    const s = myStats(d, mine);
    const maps = GameData.nights.bands.reduce((n, b) => n + b.maps.length, 0);
    const item = (label: string, ...value: (Node | string)[]) => h('div', { class: 'my-records__item' }, h('dt', {}, label), h('dd', {}, ...value));
    this.stats.replaceChildren(
      item('최고 기록', `밤 ${s.bestNight} · ${formatScore(s.bestScore)}점`),
      item('나들이', `${s.runs}번`),
      item('지킨 밤', String(s.nightsKept)),
      item('되찾은 친구', ...(s.friends.length ? s.friends.map((id) => face(id, id === 'tori' ? '토리' : '도토')) : ['–'])),
      item('노월', face('witch', '노월'), `${s.calms}번`),
      item('완전 승리', h('span', { class: 'my-records__sun', 'aria-hidden': 'true' }, svg(sunIcon)), `${s.completeWins}번`),
      item('발견한 지역', `${s.regions}/${Math.max(6, maps)}`),
      item('별가루', v3Icon('stardust'), String(s.dust)),
    );
  }

  private row(r: RecordRow): HTMLElement {
    const p = pathIconName(r.path);
    return h(
      'li',
      { class: 'my-records__row' },
      h('span', { class: 'my-records__date' }, shortDate(r.ts)),
      h('span', { class: 'my-records__night' }, r.night > 0 ? `밤 ${r.night}` : '–'),
      h('span', { class: 'my-records__score' }, `${formatScore(r.score)}점`),
      h('span', { class: 'rank-row__path my-records__path', 'data-path': r.path }, ...(p ? [v3Icon(p)] : [])),
      h('span', { class: 'my-records__badges' }, ...r.badges.map(badge)),
    );
  }
}
