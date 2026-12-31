/** Every place a WhatsApp control can sit. Shared by all websites, so reports compare like with like. */
export type Placement =
  | 'activity_card'
  | 'article'
  | 'banner'
  | 'booking_form'
  | 'contact'
  | 'cta'
  | 'faq'
  | 'floating'
  | 'footer'
  | 'gallery'
  | 'header'
  | 'hero'
  | 'mobile_menu'
  | 'promo_ticker'
  | 'service_card'
  | 'tour_card'
  | 'vehicle_card'
  | 'vehicle_detail'
  | 'vehicle_finder';

export type Environment = 'production' | 'staging';

export interface Consent {
  analytics: boolean;
  /** Separate permission for the bot check and the browser fingerprint. */
  signals: boolean;
}

export interface TrackingConfig {
  /** Canonical hostname, such as `premiumbalitravel.com`. */
  website: string;
  productionHosts: string[];
  stagingHosts: string[];
  trackingEnabled: boolean;
  botCheckEnabled: boolean;
  fingerprintEnabled: boolean;
  /** Public PostHog project token. It starts with `phc_`. */
  posthogToken: string;
  region: 'us' | 'eu';
  /** Approved WhatsApp numbers, digits only with country code. */
  phones: string[];
  /** Approved `wa.me/message/<code>` codes. */
  shortLinkCodes?: string[];
  /** Approved routes. `/fleet/*` covers one more path segment and is reported as `/fleet/*`. */
  pages: string[];
  /** Path prefixes that are left out of the route label, such as `en`. */
  localePrefixes?: string[];
  /** Approved `utm_campaign` values. */
  campaigns: string[];
  signalBudgetMs?: number;
  browserIdLifetimeDays?: number;
}

export interface Signals {
  bot_detected?: boolean;
  fingerprint_key?: string;
}

export interface RedirectProperties extends Signals {
  schema_version: 1;
  environment: Environment;
  website: string;
  redirect_id: string;
  visitor_id?: string;
  redirect_page: string;
  placement: string;
  device: 'Mobile' | 'Tablet' | 'Desktop' | 'Unknown';
  traffic_source: string;
  medium?: string;
  campaign?: string;
}

export interface RedirectEvent {
  timestamp: string;
  properties: RedirectProperties;
}
