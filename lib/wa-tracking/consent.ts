import { clearVisitorId } from './storage.ts';

/** The key keeps its first name, so visitors who already said no stay opted out. */
const KEY = 'wa_tracking_consent';
const CHANGED = 'wa-tracking-consent';

/** Used when the browser blocks storage. The choice then lasts until the page is reloaded. */
let memory = '';

/** Tracking is on for everyone except visitors who turned it off. */
export function isTrackingAllowed(): boolean {
  let saved = memory;
  try {
    saved = localStorage.getItem(KEY) ?? memory;
  } catch {
    // Storage is blocked, so only the choice made on this page is known
  }
  try {
    return JSON.parse(saved)?.analytics !== false;
  } catch {
    return true;
  }
}

/** Saves the choice. Turning tracking off also deletes the browser ID. */
export function setTrackingAllowed(allowed: boolean): void {
  memory = JSON.stringify({ analytics: allowed });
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
  if (!allowed) clearVisitorId();
  window.dispatchEvent(new Event(CHANGED));
}

export function subscribeTrackingChoice(onChange: () => void): () => void {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener('storage', onChange);
  };
}
