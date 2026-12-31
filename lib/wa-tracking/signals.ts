import type { Signals, TrackingConfig } from './types.ts';

type SignalConfig = Pick<TrackingConfig, 'botCheckEnabled' | 'fingerprintEnabled' | 'website'>;

export const hasSignals = (config: SignalConfig) => config.botCheckEnabled || config.fingerprintEnabled;

/** Downloads the libraries ahead of a click. This runs no check. */
export function preloadSignals(config: SignalConfig): void {
  if (config.botCheckEnabled) import('@fingerprintjs/botd').catch(() => {});
  if (config.fingerprintEnabled) import('@fingerprintjs/fingerprintjs').catch(() => {});
}

/** Runs the enabled checks at the same time. Each one reports its own result, and a failure reports nothing. */
export function collectSignals(config: SignalConfig, report: (result: Signals) => void): Promise<unknown> {
  const checks: Promise<Signals>[] = [];
  if (config.botCheckEnabled) checks.push(checkBot());
  if (config.fingerprintEnabled) checks.push(fingerprint(config.website));
  return Promise.all(checks.map((check) => check.then(report, () => {})));
}

async function checkBot(): Promise<Signals> {
  const { load } = await import('@fingerprintjs/botd');
  const detector = await load({ monitoring: false });
  const { bot } = detector.detect();
  return typeof bot === 'boolean' ? { bot_detected: bot } : {};
}

async function fingerprint(website: string): Promise<Signals> {
  const { load } = await import('@fingerprintjs/fingerprintjs');
  const agent = await load({ monitoring: false });
  const { visitorId } = await agent.get();
  return { fingerprint_key: await fingerprintKey(website, visitorId) };
}

/** Site-specific key that changes every UTC month, so it cannot link the websites or long periods. */
export async function fingerprintKey(website: string, visitorId: string, now = new Date()): Promise<string> {
  const text = `${website}|${now.toISOString().slice(0, 7)}|${visitorId}`;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
