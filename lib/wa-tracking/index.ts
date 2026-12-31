import { isTrackingAllowed, subscribeTrackingChoice } from './consent.ts';
import { deviceCategory, pageLabel, readAttribution, resolveEnvironment } from './context.ts';
import { itemLabel } from './markers.ts';
import { referenceInUrl } from './reference.ts';
import { collectSignals } from './signals.ts';
import { getVisitorId, isVisitReported, markVisitReported } from './storage.ts';
import { findCard, findLeadLink, isApprovedDestination } from './targets.ts';
import { sendEvent } from './transport.ts';
import type { CommonProperties, Placement, Signals, TrackingConfig, TrackingEvent } from './types.ts';

interface Tracker {
  track: (url: string, placement: string, item?: string) => void;
  destroy: () => void;
}

/** Kept on the window so that loading the module twice still leaves one active tracker. */
type TrackingWindow = Window & { __waTracking?: Tracker };

/** False when the switch, the token or the hostname does not allow tracking here. */
export function isTrackingActive(config: TrackingConfig): boolean {
  return (
    config.trackingEnabled &&
    config.posthogToken.startsWith('phc_') &&
    resolveEnvironment(config, window.location.hostname) !== null
  );
}

/** Starts tracking on this document and returns the function that stops it. Tests replace `collect`. */
export function initWhatsAppTracking(config: TrackingConfig, collect = collectSignals): () => void {
  const host = window as TrackingWindow;
  host.__waTracking?.destroy();
  if (!isTrackingActive(config)) return () => {};

  const pending = new Set<{ flush: () => void; cancel: () => void }>();
  const signals: Signals = {};
  let checks: 'idle' | 'running' | 'done' = 'idle';

  /** Sends right away once the checks are done. Until then it waits for them, up to `budgetMs`. */
  const submit = (event: TrackingEvent, budgetMs: number, onSent = () => {}) => {
    const close = () => {
      clearTimeout(timer);
      return pending.delete(job);
    };
    const flush = () => {
      // The visitor may have turned tracking off while the checks were running
      if (!close() || !isTrackingAllowed()) return;
      Object.assign(event.properties, signals);
      sendEvent(config, event);
      onSent();
    };
    const job = { flush, cancel: close };
    const timer = setTimeout(flush, budgetMs);
    pending.add(job);
    if (checks === 'done') flush();
  };
  const flushAll = () => Array.from(pending).forEach((job) => job.flush());

  const clickBudgetMs = config.signalBudgetMs ?? 350;
  const track: Tracker['track'] = (url, placement, item) => {
    if (!isTrackingAllowed() || !isApprovedDestination(url, config)) return;
    submit(redirectEvent(config, url, placement, item), clickBudgetMs);
  };

  /** Checks the browser once per page load and reports one visit per browser session. */
  const onArrival = () => {
    if (!isTrackingAllowed() || checks !== 'idle') return;
    checks = 'running';
    collect(config, (result) => Object.assign(signals, result)).then(() => {
      checks = 'done';
      guard(flushAll);
    });
    if (!isVisitReported()) submit(visitEvent(config), config.visitBudgetMs ?? 3000, markVisitReported);
  };

  const onClick = (event: MouseEvent) => {
    guard(() => {
      const link = findLeadLink(event);
      const card = findCard(event);
      if (link && isApprovedDestination(link.href, config)) {
        track(link.href, link.dataset.waPlacement ?? '', card?.dataset.trackItem);
      } else if (card && isTrackingAllowed()) {
        submit(cardEvent(config, card.dataset.trackCard ?? '', card.dataset.trackItem), clickBudgetMs);
      }
    });
  };
  const onChoice = () => {
    if (isTrackingAllowed()) guard(onArrival);
    else Array.from(pending).forEach((job) => job.cancel());
  };

  document.addEventListener('click', onClick);
  document.addEventListener('freeze', flushAll);
  window.addEventListener('pagehide', flushAll);
  const unsubscribe = subscribeTrackingChoice(onChoice);
  guard(onArrival);

  const tracker: Tracker = {
    track,
    destroy: () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('freeze', flushAll);
      window.removeEventListener('pagehide', flushAll);
      unsubscribe();
      Array.from(pending).forEach((job) => job.cancel());
      if (host.__waTracking === tracker) delete host.__waTracking;
    },
  };
  host.__waTracking = tracker;
  return tracker.destroy;
}

/**
 * For buttons that open WhatsApp from JavaScript. Call it once, right before the navigation.
 * Never use it for a link that is marked with `waLead`, because that click is already counted.
 */
export function trackWhatsAppRedirect(url: string, placement: Placement, itemName = ''): void {
  guard(() => (window as TrackingWindow).__waTracking?.track(url, placement, itemLabel(itemName)));
}

function commonProperties(config: TrackingConfig): CommonProperties {
  const visitor_id = getVisitorId(config.browserIdLifetimeDays ?? 30);

  return {
    schema_version: 2,
    environment: resolveEnvironment(config, window.location.hostname) ?? 'staging',
    website: config.website,
    ...(visitor_id && { visitor_id }),
    device: deviceCategory(navigator.userAgent, navigator.maxTouchPoints),
    ...readAttribution(window.location.search, document.referrer, config.campaigns),
  };
}

const label = (value: string) => (/^[a-z_]{1,40}$/.test(value) ? value : 'unknown');
const itemProperty = (item = '') => (/^[a-z0-9-]{1,60}$/.test(item) ? { item } : {});

function redirectEvent(config: TrackingConfig, url: string, placement: string, item?: string): TrackingEvent {
  const redirect_id = crypto.randomUUID();
  const reference_code = referenceInUrl(url);
  return {
    name: 'whatsapp_redirect',
    id: redirect_id,
    timestamp: new Date().toISOString(),
    properties: {
      ...commonProperties(config),
      redirect_id,
      ...(reference_code && { reference_code }),
      redirect_page: pageLabel(window.location.pathname, config),
      placement: label(placement),
      ...itemProperty(item),
    },
  };
}

function cardEvent(config: TrackingConfig, card: string, item?: string): TrackingEvent {
  const card_click_id = crypto.randomUUID();
  return {
    name: 'card_click',
    id: card_click_id,
    timestamp: new Date().toISOString(),
    properties: {
      ...commonProperties(config),
      card_click_id,
      page: pageLabel(window.location.pathname, config),
      card: label(card),
      ...itemProperty(item),
    },
  };
}

function visitEvent(config: TrackingConfig): TrackingEvent {
  const visit_id = crypto.randomUUID();
  return {
    name: 'website_visit',
    id: visit_id,
    timestamp: new Date().toISOString(),
    properties: {
      ...commonProperties(config),
      visit_id,
      landing_page: pageLabel(window.location.pathname, config),
    },
  };
}

/** An error in tracking must never reach the visitor or stop the WhatsApp link. */
function guard(run: () => void): void {
  try {
    run();
  } catch {
    // Nothing to recover: this click is not counted
  }
}
