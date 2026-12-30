import { address, businessName, googleReviewsUrl, phone, whatsapp } from "./business";
import { fleet, getDisplayPrice, internationalPriceConfig } from "./fleet";
import { getInfoContent, type InfoPage } from "./info-pages";
import { getLandingContent, type LandingLocale, type LandingPage } from "./landing-pages";
import type { Locale } from "./locales";
import { pageCopy } from "./page-copy";
import { siteUrl } from "./site";

const businessId = `${siteUrl}/#business`;
const websiteId = `${siteUrl}/#website`;

function businessNodes(locale: Locale) {
  return [
    {
      "@type": "LocalBusiness",
      "@id": businessId,
      name: businessName,
      // Name of the same business on Google Maps
      alternateName: pageCopy.en.reviews.businessName,
      description: pageCopy[locale].seoDescription,
      url: `${siteUrl}/`,
      logo: `${siteUrl}/logo.png`,
      image: `${siteUrl}/logo.png`,
      telephone: phone,
      address: {
        "@type": "PostalAddress",
        streetAddress: address.street,
        addressLocality: `${address.locality}, ${address.regency}`,
        addressRegion: address.region,
        addressCountry: address.country,
      },
      areaServed: { "@type": "AdministrativeArea", name: "Bali, Indonesia" },
      priceRange: internationalPriceConfig[locale]?.priceRange ?? "IDR 700,000 - IDR 3,200,000",
      openingHours: "Mo-Su 00:00-23:59",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "reservations",
        telephone: phone,
        url: whatsapp(pageCopy[locale].wa.main),
      },
      sameAs: [googleReviewsUrl],
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: `${siteUrl}/`,
      name: businessName,
      publisher: { "@id": businessId },
    },
  ];
}

export function homeJsonLd(locale: Locale) {
  const copy = pageCopy[locale];
  const url = `${siteUrl}/${locale}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      ...businessNodes(locale),
      ...copy.servicesSection.items.map((service) => ({
        "@type": "Service",
        name: service.title,
        description: service.desc,
        areaServed: "Bali, Indonesia",
        provider: { "@id": businessId },
        url: `${url}#services`,
      })),
      {
        "@type": "OfferCatalog",
        "@id": `${url}#fleet`,
        name: copy.nav[2],
        itemListElement: fleet.map(([, , seats, price, image], index) => {
          const displayPrice = getDisplayPrice(price, locale);

          return {
            "@type": "Offer",
            businessFunction: "http://purl.org/goodrelations/v1#LeaseOut",
            seller: { "@id": businessId },
            ...(displayPrice && {
              priceSpecification: {
                "@type": "UnitPriceSpecification",
                // Published prices are "from" prices for up to 12 hours
                minPrice: displayPrice.amount,
                priceCurrency: displayPrice.currency,
                referenceQuantity: { "@type": "QuantitativeValue", value: 12, unitCode: "HUR" },
              },
            }),
            itemOffered: {
              "@type": "Car",
              name: copy.fleetSection.items.names[index],
              description: copy.fleetSection.items.uses[index],
              image: `${siteUrl}${image}`,
              ...(seats !== "confirm" && { vehicleSeatingCapacity: Number(seats) }),
            },
          };
        }),
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: copy.faq.items.map(([question, answer]) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };
}

const pageTypes: Record<InfoPage, string> = {
  about: "AboutPage",
  contact: "ContactPage",
  terms: "WebPage",
};

export function infoJsonLd(page: InfoPage, locale: Locale) {
  const { title, intro } = getInfoContent(page, locale);

  return {
    "@context": "https://schema.org",
    "@graph": [
      ...businessNodes(locale),
      {
        "@type": pageTypes[page],
        url: `${siteUrl}/${locale}/${page}`,
        name: title,
        description: intro,
        inLanguage: locale,
        isPartOf: { "@id": websiteId },
        about: { "@id": businessId },
      },
    ],
  };
}

export function landingJsonLd(page: LandingPage, locale: LandingLocale) {
  const { title, description, faq, label, vehicles } = getLandingContent(page, locale);
  const url = `${siteUrl}/${locale}/${page}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      ...businessNodes(locale),
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: title,
        description,
        url,
        image: `${siteUrl}${vehicles[0].image}`,
        areaServed: { "@type": "AdministrativeArea", name: "Bali, Indonesia" },
        provider: { "@id": businessId },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: businessName, item: `${siteUrl}/${locale}` },
          { "@type": "ListItem", position: 2, name: label, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: locale,
        mainEntity: faq.map(([question, answer]) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };
}
