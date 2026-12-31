import { REFERENCE_ENDPOINT, withReference } from './reference.ts';
import { isApprovedDestination } from './targets.ts';
import type { TrackingConfig } from './types.ts';

const MAX_AGE_MS = 5 * 60_000;
/** Every way to open or copy a link. Capture runs before the click is tracked, so the event has the same code. */
const PRESSES = ['pointerdown', 'contextmenu', 'click', 'auxclick'] as const;

/**
 * Adds a reference code from the server to every link that opens our WhatsApp, marked or not. The code is
 * fetched before the click, so the link opens at once. If it is not there yet, the link goes through the
 * server, which adds the code and redirects to WhatsApp.
 * It runs for every visitor: the code itself holds only the website and the time.
 */
export function initReferenceCodes(config: Pick<TrackingConfig, 'phones' | 'shortLinkCodes'>): () => void {
  let code: string | undefined;
  let expires = 0;
  let loading = false;

  const refill = async () => {
    if (loading || Date.now() < expires) return;
    loading = true;
    try {
      const response = await fetch(REFERENCE_ENDPOINT, { method: 'POST', credentials: 'omit' });
      if (response.status === 200) {
        code = (await response.json()).code;
        expires = Date.now() + MAX_AGE_MS;
      }
    } catch {
      // Offline or blocked: the next press tries again
    } finally {
      loading = false;
    }
  };

  const findLink = (event: Event) => {
    const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]');
    return link && isApprovedDestination(link.href, config) ? link : null;
  };

  const onPress = (event: Event) => {
    const link = findLink(event);
    if (link && code) {
      // An older code in the link is replaced
      link.href = withReference(link.href, code);
      if (event.type !== 'pointerdown') expires = 0;
    }
    void refill();
  };

  /** Runs last, after the click was tracked with its real destination. */
  const onOpen = (event: Event) => {
    const link = code || event.defaultPrevented ? null : findLink(event);
    if (!link) return;
    const original = link.href;
    link.href = `${REFERENCE_ENDPOINT}?to=${encodeURIComponent(original)}`;
    // The browser has read the address by then
    setTimeout(() => {
      link.href = original;
    });
  };
  const onVisible = () => {
    if (document.visibilityState === 'visible') void refill();
  };

  PRESSES.forEach((type) => document.addEventListener(type, onPress, { capture: true }));
  window.addEventListener('click', onOpen);
  window.addEventListener('auxclick', onOpen);
  document.addEventListener('visibilitychange', onVisible);
  void refill();

  return () => {
    PRESSES.forEach((type) => document.removeEventListener(type, onPress, { capture: true }));
    window.removeEventListener('click', onOpen);
    window.removeEventListener('auxclick', onOpen);
    document.removeEventListener('visibilitychange', onVisible);
  };
}
