import type { TrackingConfig, TrackingEvent } from './types.ts';

/**
 * Sends one event through PostHog's single-event endpoint. Only this file knows the PostHog format.
 * The body is JSON, but it is declared as text/plain: that avoids a CORS preflight, which may not
 * finish before the browser hands over to WhatsApp. PostHog parses both the same way.
 */
export function sendEvent(
  { posthogToken, region }: Pick<TrackingConfig, 'posthogToken' | 'region'>,
  { name, id, timestamp, properties }: TrackingEvent,
): void {
  try {
    fetch(`https://${region}.i.posthog.com/i/v0/e/`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        api_key: posthogToken,
        event: name,
        timestamp,
        distinct_id: `${properties.website}:${properties.visitor_id ?? id}`,
        properties: { ...properties, $process_person_profile: false },
      }),
      keepalive: true,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    }).catch(() => {});
  } catch {
    // Tracking must never affect the WhatsApp link
  }
}
