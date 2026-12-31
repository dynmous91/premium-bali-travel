"use client";

import { SiteTrackingChoices } from "@/components/SiteTracking";
import { phoneDisplay, whatsapp } from "@/lib/business";
import { infoPageLabels, infoPages } from "@/lib/info-pages";
import { isLandingLocale, landingHeadings, landingLabels, landingPages } from "@/lib/landing-pages";
import type { Locale } from "@/lib/locales";
import { pageCopy } from "@/lib/page-copy";
import { whatsappLinkProps } from "@/lib/whatsapp-link";

const sectionIds = ["services", "fleet", "how-it-works", "policies", "faq"];

export function SiteFooter({ locale }: { locale: Locale }) {
  const copy = pageCopy[locale];
  const wa = whatsapp(copy.wa.main);

  return (
    <>
      <footer>
        <div className={isLandingLocale(locale) ? "wrap footer-grid has-landing" : "wrap footer-grid"}>
          <div>
            <a className="brand light logo-brand footer-logo" href={`/${locale}#home`} aria-label="Premium Bali Travel">
              <img src="/logo-mark.webp" alt="" aria-hidden="true" />
              <span><em>Premium</em> Bali Travel</span>
            </a>
            <p>{copy.footer.copy}</p>
          </div>
          <div>
            <h4>{copy.footer.explore}</h4>
            {copy.nav.slice(1).map((item, index) => (
              <a key={item} href={`/${locale}#${sectionIds[index]}`}>{item}</a>
            ))}
          </div>
          {isLandingLocale(locale) && (
            <div>
              <h4>{landingHeadings[locale].menu}</h4>
              {landingPages.map((page) => (
                <a key={page} href={`/${locale}/${page}`}>{landingLabels[locale][page]}</a>
              ))}
            </div>
          )}
          <div>
            <h4>{copy.footer.contact}</h4>
            <a {...whatsappLinkProps(wa, "footer")}>{phoneDisplay}</a>
            <span>{copy.footer.hours}</span>
            {infoPages.map((page) => (
              <a key={page} href={`/${locale}/${page}`}>{infoPageLabels[locale][page]}</a>
            ))}
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© 2027 Premium Bali Travel</span>
          <div>
            <a href={`/${locale}#policies`}>{copy.footer.privacy}</a>
            <a href={`/${locale}/terms`}>{copy.footer.bookingPolicy}</a>
            <SiteTrackingChoices locale={locale} />
          </div>
        </div>
      </footer>
      <a className="floating-wa" {...whatsappLinkProps(wa, "floating")} aria-label={copy.footer.floatingAria}>{copy.footer.floating}</a>
    </>
  );
}
