// 설정의 '운영자' 칸 (2026-12-01 10:50 라이언 — 기획 order-showcase-flow-export-qr-26-1201 §A·C).
//  - 보통 사용자에게는 없다: 쇼케이스 모드가 켜져 있거나, 설정의 버전 글자를 2초 누른 동안(설정창을 닫으면 다시 숨음)만.
//  - 쇼케이스 모드 스위치 · (켜져 있을 때) 오늘 기록 지우기 · 모든 기록 지우기(두 번 눌러 확인) · 기록 내보내기(JSON) · 기록 불러오기(recordId로 합침).
//  - 내보낸 파일에는 이름(무작위 닉네임)·점수만 — 내 사진은 루미 그림 자리로(systems/records.ts exportRow).
//  - 오늘 순위 (한 줄씩 지우기) (2026-12-01 — 쇼케이스 중 보기 나쁜 이름이 올라가면 그 줄만): 순위·사진·이름·점수·[지우기](두 번 눌러 확인).
import { bus } from '../core/events';
import { exportFileName, exportPayload, parseImport } from '../systems/records';
import { h } from './dom';
import { isShowcase, recordStore as records, setShowcase } from './showcase';
import { recordAvatarSrc } from './screens/RankingScreen';
import { formatScore } from './dom';

const CONFIRM_MS = 3000;

export class OperatorPanel {
  readonly el: HTMLElement;
  private revealed = false;
  private readonly sw: HTMLButtonElement;
  private readonly tools: HTMLElement;
  private readonly status = h('p', { class: 'operator__status', role: 'status', 'aria-live': 'polite' });
  /** 오늘 순위 (한 줄씩 지우기) */
  private readonly todayList = h('ol', { class: 'operator__list' });
  private readonly todayBox: HTMLElement;

  constructor() {
    this.sw = h('button', { class: 'switch', type: 'button', role: 'switch', 'aria-label': '쇼케이스 모드' }, h('span', { class: 'switch__knob' })) as HTMLButtonElement;
    this.sw.addEventListener('click', () => setShowcase(!isShowcase()));
    const clearToday = this.confirmButton('오늘 기록 지우기', () => records().clear('day'));
    const clearAll = this.confirmButton('모든 기록 지우기', () => records().clear('all'));
    const exportBtn = h('button', { class: 'pill pill--secondary', type: 'button' }, '기록 내보내기');
    exportBtn.addEventListener('click', () => this.exportRecords());
    const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true }) as HTMLInputElement;
    file.addEventListener('change', () => void this.importRecords(file));
    const importBtn = h('button', { class: 'pill pill--secondary', type: 'button' }, '기록 불러오기');
    importBtn.addEventListener('click', () => file.click());
    this.tools = h('div', { class: 'operator__tools' }, clearToday, clearAll, exportBtn, importBtn, file);
    this.todayBox = h('div', { class: 'operator__today' }, h('p', { class: 'operator__list-title' }, '오늘 순위 (한 줄씩 지우기)'), this.todayList);
    this.el = h(
      'section',
      { class: 'operator', 'aria-label': '운영자' },
      h('h3', { class: 'operator__title' }, '운영자'),
      h('div', { class: 'settings__row' }, h('span', {}, '쇼케이스 모드'), this.sw),
      this.tools,
      this.todayBox,
      this.status,
    );
    bus.on('ui:showcase', () => this.render());
    bus.on('records:change', () => this.refresh());
    this.render();
  }

  /** 버전 글자를 2초 누름 */
  reveal(): void {
    this.revealed = true;
    this.render();
  }

  /** 설정창을 열 때·기록이 바뀔 때: 오늘 순위 목록을 새로 */
  refresh(): void {
    if (!isShowcase()) return;
    void records()
      .top('day')
      .then((rows) => {
        this.todayList.replaceChildren(
          ...(rows.length
            ? rows.map((r) =>
                h(
                  'li',
                  { class: 'operator__row' },
                  h('span', { class: 'operator__rank' }, String(r.rank)),
                  h('img', { class: 'operator__face', src: recordAvatarSrc(r), alt: '', width: 28, height: 28, loading: 'lazy', decoding: 'async' }),
                  h('span', { class: 'operator__name' }, r.name),
                  h('span', { class: 'operator__score' }, formatScore(r.score)),
                  this.confirmButton('지우기', () => records().remove(r.recordId), 'operator__del'),
                ),
              )
            : [h('li', { class: 'operator__empty' }, '아직 남긴 밤이 없어요')]),
        );
      });
  }

  /** 설정창을 닫을 때 (쇼케이스가 꺼져 있으면 다시 숨김) */
  onClose(): void {
    this.revealed = false;
    this.status.textContent = '';
    this.render();
  }

  private render(): void {
    const on = isShowcase();
    this.el.hidden = !on && !this.revealed;
    this.tools.hidden = !on;
    this.todayBox.hidden = !on;
    if (on) this.refresh();
    this.sw.setAttribute('aria-checked', String(on));
  }

  /** 실수로 지우지 않게: 한 번 = '정말 지울까요? 되돌릴 수 없어요', 3초 안에 한 번 더 = 지움 → '지웠어요' */
  private confirmButton(label: string, run: () => void, cls = ''): HTMLButtonElement {
    const b = h('button', { class: `pill pill--secondary ${cls}`.trim(), type: 'button' }, label) as HTMLButtonElement;
    let timer: number | null = null;
    const disarm = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
      b.textContent = label;
      b.classList.remove('is-confirm');
    };
    b.addEventListener('click', () => {
      if (timer === null) {
        b.textContent = '정말 지울까요? 되돌릴 수 없어요';
        b.classList.add('is-confirm');
        timer = window.setTimeout(disarm, CONFIRM_MS);
        return;
      }
      disarm();
      run();
      bus.emit('records:change');
      this.status.textContent = '지웠어요';
    });
    return b;
  }

  private exportRecords(): void {
    const now = new Date();
    const blob = new Blob([JSON.stringify(exportPayload(records().all(), now), null, 1)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: exportFileName(now) }) as HTMLAnchorElement;
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private async importRecords(input: HTMLInputElement): Promise<void> {
    const f = input.files?.[0];
    input.value = '';
    if (!f) return;
    const rows = parseImport(await f.text());
    const n = rows ? records().importRows(rows) : 0;
    if (n > 0) bus.emit('records:change');
    this.status.textContent = `${n}줄을 불러왔어요`;
  }
}
