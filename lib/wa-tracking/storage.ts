const KEY = 'wa_tracking_visitor';
const VISIT_KEY = 'wa_tracking_visit';
const DAY_MS = 24 * 60 * 60 * 1000;
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Random ID of this browser on this website, or undefined when storage does not work. */
export function getVisitorId(lifetimeDays: number, now = Date.now()): string | undefined {
  try {
    const saved = readSaved();
    if (saved && saved.expires > now && saved.expires <= now + lifetimeDays * DAY_MS) return saved.id;

    const created = JSON.stringify({ id: crypto.randomUUID(), expires: now + lifetimeDays * DAY_MS });
    localStorage.setItem(KEY, created);
    return localStorage.getItem(KEY) === created ? readSaved()?.id : undefined;
  } catch {
    return undefined;
  }
}

export function clearVisitorId(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage is blocked, so there is no ID to delete
  }
}

/** True when this browser session was already counted. Without storage, every page load counts. */
export function isVisitReported(): boolean {
  try {
    return sessionStorage.getItem(VISIT_KEY) !== null;
  } catch {
    return false;
  }
}

export function markVisitReported(): void {
  try {
    sessionStorage.setItem(VISIT_KEY, '1');
  } catch {
    // Storage is blocked
  }
}

function readSaved(): { id: string; expires: number } | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return UUID.test(saved?.id) && typeof saved.expires === 'number' ? saved : null;
  } catch {
    return null;
  }
}
