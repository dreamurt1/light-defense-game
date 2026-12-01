// QR 그림 (2026-12-01 라이언 — 기획 order-showcase-flow-export-qr §D): 앱에 묶은 qrcode-generator(MIT)로 인터넷 없이 그린다.
// 남색 칸 + 종이색 바탕 + 둘레 여백 4칸(읽기 표준). 쇼케이스 모드의 결과·지난 밤들에만 보인다.
import qrcode from 'qrcode-generator';
import { h } from './dom';

/** 칸 행렬 (true = 검은 칸) */
export function qrModules(text: string): boolean[][] {
  const qr = qrcode(0, 'M');
  qr.addData(text, 'Byte');
  qr.make();
  const n = qr.getModuleCount();
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => qr.isDark(r, c)));
}

/** SVG 글: 한 칸 = 1, 둘레 4칸 */
export function qrSvgMarkup(text: string, dark = '#14152E', light = '#F6F1E7'): string {
  const m = qrModules(text);
  const n = m.length;
  const size = n + 8;
  let d = '';
  m.forEach((row, r) => row.forEach((on, c) => (d += on ? `M${c + 4} ${r + 4}h1v1h-1z` : '')));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
}

/** QR + 아래 글 '집에서도 해 보세요' */
export function qrBlock(cls: string): { el: HTMLElement; set: (text: string) => void } {
  const art = h('span', { class: 'qr__art', role: 'img', 'aria-label': 'QR' });
  const el = h('figure', { class: `qr ${cls}` }, art, h('figcaption', { class: 'qr__caption' }, '집에서도 해 보세요'));
  let last = '';
  return {
    el,
    set: (text: string) => {
      if (text === last) return;
      last = text;
      art.innerHTML = qrSvgMarkup(text);
    },
  };
}
