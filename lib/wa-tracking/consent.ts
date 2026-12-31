import type { Consent } from './types.ts';
import { clearVisitorId } from './storage.ts';

const KEY = 'wa_tracking_consent';
const CHANGED = 'wa-tracking-consent';

/** Used when the browser blocks storage. The choice then lasts until the page is reloaded. */
let memory = '';

/** The saved choice as text, or an empty string when the visitor has not chosen. */
export function consentSnapshot(): string {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

export function readConsent(): Consent {
  try {
    const saved = JSON.parse(consentSnapshot()) as Partial<Consent> | null;
    const analytics = saved?.analytics === true;
    return { analytics, signals: analytics && saved?.signals === true };
  } catch {
    return { analytics: false, signals: false };
  }
}

/** Saves the choice. Withdrawing analytics permission also deletes the browser ID. */
export function writeConsent({ analytics, signals }: Consent): void {
  memory = JSON.stringify({ analytics, signals: analytics && signals });
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    // Storage is full or blocked. Drop an older saved choice so it cannot win over this one.
    try {
      localStorage.removeItem(KEY);
    } catch {
      // Storage is blocked, so nothing was saved
    }
  }
  if (!analytics) clearVisitorId();
  window.dispatchEvent(new Event(CHANGED));
}

export function subscribeConsent(onChange: () => void): () => void {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener('storage', onChange);
  };
}
