import type { TrackingConfig } from './types.ts';

type Targets = Pick<TrackingConfig, 'phones' | 'shortLinkCodes'>;

/** True when the URL opens a chat with one of the approved WhatsApp destinations. */
export function isApprovedDestination(href: string, { phones, shortLinkCodes = [] }: Targets): boolean {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return false;
  }
  if (url.username || url.password || url.port) return false;

  const approvedPhone = () => {
    const values = url.searchParams.getAll('phone');
    return values.length === 1 && phones.includes(values[0].trim().replace(/^\+/, ''));
  };

  if (url.protocol === 'whatsapp:') {
    return url.hostname === 'send' && /^\/?$/.test(url.pathname) && approvedPhone();
  }
  if (url.protocol !== 'https:') return false;

  switch (url.hostname) {
    case 'wa.me': {
      const message = /^\/message\/([A-Za-z0-9]+)\/?$/.exec(url.pathname);
      if (message) return shortLinkCodes.includes(message[1]);
      const phone = /^\/\+?(\d+)\/?$/.exec(url.pathname);
      return phone !== null && phones.includes(phone[1]);
    }
    case 'api.whatsapp.com':
    case 'web.whatsapp.com':
      return /^\/send\/?$/.test(url.pathname) && approvedPhone();
    default:
      return false;
  }
}

/** The card around a link or button that was clicked, or null when the click was somewhere else. */
export function findCard(event: MouseEvent): HTMLElement | null {
  // A cancelled click still counts: Next.js cancels it to change the page itself
  if (event.button !== 0) return null;
  const target = event.target as Element | null;
  return target?.closest?.('a, button')?.closest<HTMLElement>('[data-track-card]') ?? null;
}

/** The marked link that a click will follow, or null when the click must not be counted. */
export function findLeadLink(event: MouseEvent): HTMLAnchorElement | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  const target = event.target as Element | null;
  const link = target?.closest?.<HTMLAnchorElement>('a[data-wa-lead]') ?? null;
  return link && !link.hasAttribute('download') ? link : null;
}
