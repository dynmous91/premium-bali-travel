import { withReference } from './reference.ts';
import { findLeadLink, isApprovedDestination } from './targets.ts';
import type { TrackingConfig } from './types.ts';

const ENDPOINT = '/api/wa-ref';
const MAX_AGE_MS = 5 * 60_000;

/**
 * Adds a reference code from the server to the message when a WhatsApp link is clicked. The code is fetched
 * before the click, so the link opens at once. Without a code the link works as before.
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
      const response = await fetch(ENDPOINT, { method: 'POST', credentials: 'omit' });
      if (response.status === 200) {
        code = (await response.json()).code;
        expires = Date.now() + MAX_AGE_MS;
      }
    } catch {
      // Offline or blocked: the next touch tries again
    } finally {
      loading = false;
    }
  };

  const onClick = (event: MouseEvent) => {
    const link = findLeadLink(event);
    if (!link || !code || !isApprovedDestination(link.href, config)) return;
    const original = link.href;
    link.href = withReference(original, code);
    // The browser has read the address by then. The next click needs the link without this code.
    setTimeout(() => {
      link.href = original;
    });
    expires = 0;
    void refill();
  };
  const onVisible = () => {
    if (document.visibilityState === 'visible') void refill();
  };

  // Capture runs before the click is tracked, so the event carries the same code
  document.addEventListener('click', onClick, { capture: true });
  document.addEventListener('pointerdown', refill);
  document.addEventListener('visibilitychange', onVisible);
  void refill();

  return () => {
    document.removeEventListener('click', onClick, { capture: true });
    document.removeEventListener('pointerdown', refill);
    document.removeEventListener('visibilitychange', onVisible);
  };
}
