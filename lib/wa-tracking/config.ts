import type { TrackingConfig } from './types.ts';

const list = (value: string | undefined) =>
  (value ?? '').split(',').map((item) => item.trim().toLowerCase()).filter(Boolean);

type SiteConfig = Omit<
  TrackingConfig,
  'trackingEnabled' | 'botCheckEnabled' | 'fingerprintEnabled' | 'posthogToken' | 'region' | 'campaigns' | 'stagingHosts'
>;

/** Adds the build-time switches to a website's own settings. Tracking is off until it is set; the two checks are on. */
export const withEnvironment = (site: SiteConfig): TrackingConfig => ({
  ...site,
  trackingEnabled: process.env.NEXT_PUBLIC_WA_TRACKING_ENABLED === 'true',
  botCheckEnabled: process.env.NEXT_PUBLIC_WA_BOT_CHECK_ENABLED !== 'false',
  fingerprintEnabled: process.env.NEXT_PUBLIC_WA_FINGERPRINT_ENABLED !== 'false',
  posthogToken: process.env.NEXT_PUBLIC_POSTHOG_TOKEN ?? '',
  region: process.env.NEXT_PUBLIC_POSTHOG_REGION === 'eu' ? 'eu' : 'us',
  campaigns: list(process.env.NEXT_PUBLIC_WA_CAMPAIGNS),
  stagingHosts: ['localhost', '127.0.0.1', ...list(process.env.NEXT_PUBLIC_WA_STAGING_HOSTS)],
});
