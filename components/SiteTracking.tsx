"use client";

import { phone } from "@/lib/business";
import { infoPages } from "@/lib/info-pages";
import { landingPages } from "@/lib/landing-pages";
import { locales, type Locale } from "@/lib/locales";
import { withEnvironment } from "@/lib/wa-tracking/config";
import { TrackingChoicesButton, WhatsAppTracking } from "@/lib/wa-tracking/WhatsAppTracking";

const config = withEnvironment({
  website: "premiumbalitravel.com",
  productionHosts: ["premiumbalitravel.com", "www.premiumbalitravel.com"],
  phones: [phone.slice(1)],
  pages: ["/", ...[...infoPages, ...landingPages].map((page) => `/${page}`)],
  localePrefixes: [...locales],
});

export const SiteTracking = ({ locale }: { locale: Locale }) => <WhatsAppTracking config={config} locale={locale} />;

export const SiteTrackingChoices = ({ locale }: { locale: Locale }) => (
  <TrackingChoicesButton config={config} locale={locale} />
);
