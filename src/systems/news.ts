// 새 소식 (2026-12-01 라이언 — 기획 order-showcase-flow-export-qr §E): public/news.json 읽기·안 본 것 고르기. 순수 로직 — tests/showcase.test.ts
export interface NewsItem {
  id: string;
  date: string;
  text: string;
  url?: string;
}

/** 모양이 맞는 줄만 (url은 http·https만) */
export function parseNews(data: unknown): NewsItem[] {
  if (!Array.isArray(data)) return [];
  const out: NewsItem[] = [];
  for (const raw of data) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    if (typeof r.id !== 'string' || !r.id || typeof r.text !== 'string' || !r.text.trim()) continue;
    const item: NewsItem = { id: r.id, date: typeof r.date === 'string' ? r.date : '', text: r.text.trim() };
    if (typeof r.url === 'string' && /^https?:\/\//.test(r.url)) item.url = r.url;
    out.push(item);
  }
  return out;
}

/** 아직 안 본 것 중 맨 앞 */
export function firstUnseen(items: readonly NewsItem[], seen: readonly string[]): NewsItem | null {
  return items.find((n) => !seen.includes(n.id)) ?? null;
}
