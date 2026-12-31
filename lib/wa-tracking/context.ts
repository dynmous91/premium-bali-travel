import type { Environment, RedirectProperties, TrackingConfig } from './types.ts';

export const UNKNOWN = 'unknown';

const SOURCES = [
  'google', 'bing', 'yahoo', 'duckduckgo', 'baidu', 'naver', 'yandex',
  'facebook', 'instagram', 'tiktok', 'youtube', 'x', 'twitter', 'threads', 'pinterest', 'linkedin', 'snapchat',
  'whatsapp', 'telegram', 'line', 'tripadvisor', 'chatgpt', 'perplexity', 'newsletter', 'email',
];
const MEDIUMS = [
  'cpc', 'ppc', 'paid', 'paid_search', 'paid_social', 'display', 'video', 'organic', 'social', 'referral',
  'email', 'affiliate', 'qr', 'message',
];

/** Referrer hostnames, matched exactly or as a parent domain. */
const REFERRERS: [RegExp, string][] = [
  [/(^|\.)google\.(com|[a-z]{2}|com?\.[a-z]{2})$/, 'google'],
  [/(^|\.)bing\.com$/, 'bing'],
  [/(^|\.)yahoo\.(com|co\.jp)$/, 'yahoo'],
  [/(^|\.)duckduckgo\.com$/, 'duckduckgo'],
  [/(^|\.)baidu\.com$/, 'baidu'],
  [/(^|\.)naver\.com$/, 'naver'],
  [/(^|\.)yandex\.(com|ru)$/, 'yandex'],
  [/(^|\.)facebook\.com$/, 'facebook'],
  [/(^|\.)instagram\.com$/, 'instagram'],
  [/(^|\.)tiktok\.com$/, 'tiktok'],
  [/(^|\.)youtube\.com$/, 'youtube'],
  [/(^|\.)(x|twitter)\.com$|^t\.co$/, 'x'],
  [/(^|\.)threads\.(net|com)$/, 'threads'],
  [/(^|\.)pinterest\.com$/, 'pinterest'],
  [/(^|\.)linkedin\.com$|^lnkd\.in$/, 'linkedin'],
  [/(^|\.)tripadvisor\.(com|co\.[a-z]{2}|com\.[a-z]{2}|[a-z]{2})$/, 'tripadvisor'],
  [/(^|\.)(chatgpt|openai)\.com$/, 'chatgpt'],
  [/(^|\.)perplexity\.ai$/, 'perplexity'],
];

/** Null means the module must stay off on this hostname. */
export function resolveEnvironment(
  { productionHosts, stagingHosts }: Pick<TrackingConfig, 'productionHosts' | 'stagingHosts'>,
  hostname: string,
): Environment | null {
  if (productionHosts.includes(hostname)) return 'production';
  return stagingHosts.includes(hostname) ? 'staging' : null;
}

/** Approved route label for a path. Anything else is reported as `unknown`. */
export function pageLabel(
  path: string,
  { pages, localePrefixes = [] }: Pick<TrackingConfig, 'pages' | 'localePrefixes'>,
): string {
  const segments = path.split('/').filter(Boolean);
  if (localePrefixes.includes(segments[0])) segments.shift();

  const label = `/${segments.join('/')}`;
  if (pages.includes(label)) return label;

  const group = `/${segments.slice(0, -1).concat('*').join('/')}`;
  return segments.length > 1 && pages.includes(group) ? group : UNKNOWN;
}

function approved(value: string | null, allowed: string[]): string | undefined {
  if (!value) return undefined;
  const label = value.trim().toLowerCase();
  return allowed.includes(label) ? label : UNKNOWN;
}

/** Approved UTM labels on the current URL, then a recognized external referrer. */
export function readAttribution(
  search: string,
  referrer: string,
  campaigns: string[],
): Pick<RedirectProperties, 'traffic_source' | 'medium' | 'campaign'> {
  const params = new URLSearchParams(search);
  const source = approved(params.get('utm_source'), SOURCES);
  const medium = approved(params.get('utm_medium'), MEDIUMS);
  const campaign = approved(params.get('utm_campaign'), campaigns);

  return {
    traffic_source: source && source !== UNKNOWN ? source : referrerSource(referrer),
    ...(medium && { medium }),
    ...(campaign && { campaign }),
  };
}

function referrerSource(referrer: string): string {
  try {
    const { hostname } = new URL(referrer);
    return REFERRERS.find(([pattern]) => pattern.test(hostname))?.[1] ?? UNKNOWN;
  } catch {
    return UNKNOWN;
  }
}

/** Approximate device category. The user agent is read here and never sent. */
export function deviceCategory(userAgent: string, touchPoints: number): RedirectProperties['device'] {
  if (!userAgent) return 'Unknown';
  // iPadOS reports itself as a Mac
  if (/iPad|Tablet|PlayBook|Silk/i.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)) return 'Tablet';
  if (/Android/i.test(userAgent)) return /Mobile/i.test(userAgent) ? 'Mobile' : 'Tablet';
  if (/iPhone|iPod|Mobile/i.test(userAgent)) return 'Mobile';
  return /Windows|Macintosh|Linux|CrOS/i.test(userAgent) ? 'Desktop' : 'Unknown';
}
