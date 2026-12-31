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

/** Kinds of cards whose links and buttons are counted. */
export type CardType =
  | 'activity_card'
  | 'banner'
  | 'gallery'
  | 'guide_card'
  | 'page_card'
  | 'service_card'
  | 'tour_card'
  | 'vehicle_card'
  | 'vehicle_detail';

export type Environment = 'production' | 'staging';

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
  /** How long a WhatsApp click may wait for the browser checks. */
  signalBudgetMs?: number;
  /** How long the visit event may wait for the browser checks. */
  visitBudgetMs?: number;
  browserIdLifetimeDays?: number;
}

export interface Signals {
  bot_detected?: boolean;
  fingerprint_key?: string;
}

export interface CommonProperties extends Signals {
  schema_version: 2;
  environment: Environment;
  website: string;
  visitor_id?: string;
  device: 'Mobile' | 'Tablet' | 'Desktop' | 'Unknown';
  traffic_source: string;
  medium?: string;
  campaign?: string;
}

export interface RedirectProperties extends CommonProperties {
  redirect_id: string;
  /** The code in the WhatsApp message. It links a chat to this click. */
  reference_code?: string;
  redirect_page: string;
  placement: string;
  /** The car, service, tour or activity on the card. */
  item?: string;
}

export interface VisitProperties extends CommonProperties {
  visit_id: string;
  landing_page: string;
}

export interface CardProperties extends CommonProperties {
  card_click_id: string;
  page: string;
  card: string;
  item?: string;
}

interface EventBase {
  /** Identifies this one event. Used when the browser has no visitor ID. */
  id: string;
  timestamp: string;
}

export type TrackingEvent =
  | (EventBase & { name: 'whatsapp_redirect'; properties: RedirectProperties })
  | (EventBase & { name: 'website_visit'; properties: VisitProperties })
  | (EventBase & { name: 'card_click'; properties: CardProperties });
