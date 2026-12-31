import 'server-only';

const KOPIS_ENDPOINT = process.env.KOPIS_API_BASE_URL ?? 'https://www.kopis.or.kr/openApi/restful/pblprfr';

export type KopisEvent = {
  kopisId: string;
  title: string;
  eventKind: 'concert' | 'fan-event' | 'other';
  startDate: string;
  endDate: string | null;
  venue: string | null;
  city: string | null;
  posterUrl: string | null;
  sourceUrl: string;
  rawPayload: Record<string, string>;
};

export async function fetchKopisEvents(from: string, to: string) {
  const serviceKey = process.env.KOPIS_API_KEY;
  if (!serviceKey) throw new Error('KOPIS_API_KEY is not configured.');
  const url = new URL(KOPIS_ENDPOINT);
  url.search = new URLSearchParams({ service: serviceKey, stdate: from.replaceAll('-', ''), eddate: to.replaceAll('-', ''), cpage: '1', rows: '100' }).toString();
  const response = await fetch(url, { cache: 'no-store', headers: { Accept: 'application/xml, text/xml' } });
  const xml = await response.text();
  if (!response.ok) throw new Error(`KOPIS request failed with ${response.status}.`);
  if (/SERVICE KEY IS NOT REGISTERED|ERROR/i.test(xml)) throw new Error('KOPIS rejected the service key.');
  return extractBlocks(xml, 'db').map((block) => {
    const raw = Object.fromEntries(['mt20id', 'prfnm', 'prfpdfrom', 'prfpdto', 'fcltynm', 'poster', 'genrenm', 'area', 'prfstate'].map((key) => [key, readTag(block, key)]));
    const title = raw.prfnm || 'Untitled performance';
    const startDate = toIsoDate(raw.prfpdfrom);
    return { kopisId: raw.mt20id, title, eventKind: classifyEvent(title, raw.genrenm), startDate, endDate: toIsoDate(raw.prfpdto) || startDate, venue: raw.fcltynm || null, city: raw.area || null, posterUrl: raw.poster || null, sourceUrl: `https://www.kopis.or.kr/por/db/pblprfr/pblprfrView.do?mt20Id=${encodeURIComponent(raw.mt20id)}`, rawPayload: raw } satisfies KopisEvent;
  }).filter((event) => event.kopisId && event.startDate);
}

function extractBlocks(xml: string, tag: string) { return [...xml.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'gi'))].map((match) => match[1]); }
function readTag(block: string, tag: string) { return decodeXml(block.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'i'))?.[1]?.trim() ?? ''); }
function decodeXml(value: string) { return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'"); }
function toIsoDate(value: string) { const match = value.match(/(\d{4})[.-](\d{2})[.-](\d{2})/); return match ? `${match[1]}-${match[2]}-${match[3]}` : ''; }
function classifyEvent(title: string, genre: string): KopisEvent['eventKind'] { const value = `${title} ${genre}`.toLowerCase().replaceAll(' ', ''); if (/fanmeeting|fanconcert|fancon|팬미팅|팬콘서트|팬콘|팬클럽/.test(value)) return 'fan-event'; if (/concert|live|tour|콘서트|공연|투어/.test(value)) return 'concert'; return 'other'; }
export function dateAfter(value: string, days: number) { const date = new Date(`${value}T00:00:00Z`); date.setUTCDate(date.getUTCDate() + days); return date.toISOString().slice(0, 10); }
export function todayUtc() { return new Date().toISOString().slice(0, 10); }
