import { consentSnapshot, readConsent, subscribeConsent } from './consent.ts';
import { deviceCategory, pageLabel, readAttribution, resolveEnvironment } from './context.ts';
import { collectSignals, hasSignals, preloadSignals } from './signals.ts';
import { getVisitorId } from './storage.ts';
import { findLeadLink, isApprovedDestination } from './targets.ts';
import { sendEvent } from './transport.ts';
import type { Placement, RedirectEvent, Signals, TrackingConfig } from './types.ts';

interface Tracker {
  track: (url: string, placement: string, page?: string) => void;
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

  const track: Tracker['track'] = (url, placement, page) => {
    if (!readConsent().analytics || !isApprovedDestination(url, config)) return;

    const event = createEvent(config, placement, page);
    if (!hasSignals(config) || !readConsent().signals) {
      sendEvent(config, event);
      return;
    }

    const signals: Signals = {};
    const close = () => {
      clearTimeout(timer);
      return pending.delete(job);
    };
    const flush = () => {
      if (!close()) return;
      // The visitor may have changed their mind while the checks were running
      const consent = readConsent();
      if (!consent.analytics) return;
      sendEvent(config, {
        ...event,
        properties: { ...event.properties, ...(consent.signals && signals) },
      });
    };
    const job = { flush, cancel: close };
    const timer = setTimeout(flush, config.signalBudgetMs ?? 350);
    pending.add(job);
    collect(config, (result) => Object.assign(signals, result)).then(flush);
  };

  const onClick = (event: MouseEvent) => {
    guard(() => {
      const link = findLeadLink(event);
      if (link) track(link.href, link.dataset.waPlacement ?? '', link.dataset.waPage);
    });
  };
  const flushAll = () => Array.from(pending).forEach((job) => job.flush());
  const onConsentChange = () => {
    const consent = readConsent();
    if (!consent.analytics) Array.from(pending).forEach((job) => job.cancel());
    if (consent.signals) preloadSignals(config);
  };

  document.addEventListener('click', onClick);
  document.addEventListener('freeze', flushAll);
  window.addEventListener('pagehide', flushAll);
  const unsubscribe = subscribeConsent(onConsentChange);
  if (consentSnapshot()) onConsentChange();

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
export function trackWhatsAppRedirect(url: string, placement: Placement): void {
  guard(() => (window as TrackingWindow).__waTracking?.track(url, placement));
}

function createEvent(config: TrackingConfig, placement: string, page?: string): RedirectEvent {
  const timestamp = new Date().toISOString();
  const redirect_id = crypto.randomUUID();
  const visitor_id = getVisitorId(config.browserIdLifetimeDays ?? 30);

  return {
    timestamp,
    properties: {
      schema_version: 1,
      environment: resolveEnvironment(config, window.location.hostname) ?? 'staging',
      website: config.website,
      redirect_id,
      ...(visitor_id && { visitor_id }),
      redirect_page: pageLabel(page ?? window.location.pathname, config),
      placement: /^[a-z_]{1,40}$/.test(placement) ? placement : 'unknown',
      device: deviceCategory(navigator.userAgent, navigator.maxTouchPoints),
      ...readAttribution(window.location.search, document.referrer, config.campaigns),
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
