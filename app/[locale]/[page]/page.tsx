import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InfoSections } from "@/components/InfoSections";
import { JsonLd } from "@/components/JsonLd";
import { LandingArticle } from "@/components/LandingArticle";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { businessName, whatsapp } from "@/lib/business";
import { getInfoContent, infoPageLabels, infoPages, isInfoPage } from "@/lib/info-pages";
import {
  getLandingContent,
  isLandingLocale,
  isLandingPage,
  landingLocales,
  landingPages,
} from "@/lib/landing-pages";
import { isLocale, languageAlternates, localeLabels, localeOg, locales } from "@/lib/locales";
import { pageCopy } from "@/lib/page-copy";
import { infoJsonLd, landingJsonLd } from "@/lib/structured-data";

type PageProps = {
  params: Promise<{ locale: string; page: string }>;
};

export function generateStaticParams() {
  return [
    ...locales.flatMap((locale) => infoPages.map((page) => ({ locale, page }))),
    ...landingLocales.flatMap((locale) => landingPages.map((page) => ({ locale, page }))),
  ];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, page } = await params;

  if (isLandingPage(page) && isLandingLocale(locale)) {
    const { metaTitle: title, description, vehicles } = getLandingContent(page, locale);

    return {
      title,
      description,
      alternates: {
        canonical: `/${locale}/${page}`,
        languages: { ...languageAlternates(`/${page}`, landingLocales), "x-default": `/en/${page}` },
      },
      openGraph: {
        title,
        description,
        type: "website",
        locale: localeOg[locale],
        siteName: businessName,
        images: [{ url: vehicles[0].image, alt: vehicles[0].name }],
      },
    };
  }

  if (!isLocale(locale) || !isInfoPage(page)) return {};

  const title = `${infoPageLabels[locale][page]} | ${businessName}`;
  const description = getInfoContent(page, locale).intro;

  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/${page}`,
      languages: { ...languageAlternates(`/${page}`), "x-default": `/en/${page}` },
    },
    openGraph: { title, description, type: "website", locale: localeOg[locale], siteName: businessName },
  };
}

export default async function Page({ params }: PageProps) {
  const { locale, page } = await params;
  if (!isLocale(locale)) notFound();

  const landing = isLandingPage(page) && isLandingLocale(locale) ? { page, locale } : null;
  const info = isInfoPage(page) ? { ...getInfoContent(page, locale), jsonLd: infoJsonLd(page, locale) } : null;
  if (!landing && !info) notFound();

  const copy = pageCopy[locale];
  const contactUrl = landing
    ? getLandingContent(landing.page, landing.locale).whatsappUrl
    : whatsapp(copy.wa.main);

  return (
    <main lang={locale}>
      {landing && <JsonLd data={landingJsonLd(landing.page, landing.locale)} />}
      {info && <JsonLd data={info.jsonLd} />}
      <header className="site-header info-header">
        <a className="brand logo-brand" href={`/${locale}`} aria-label={businessName}>
          <img src="/logo-mark.webp" alt="" aria-hidden="true" />
          <span><em>Premium</em> Bali Travel</span>
        </a>
        <WhatsAppButton placement="header" className="button button-dark header-cta" url={contactUrl}>{copy.cta}</WhatsAppButton>
      </header>
      <article className="info-page">
        {landing && <LandingArticle {...landing} />}
        {info && (
          <>
            <h1>{info.title}</h1>
            <p className="info-intro">{info.intro}</p>
            <InfoSections sections={info.sections} />
          </>
        )}
        <nav className="info-languages" aria-label="Select language">
          {(landing ? landingLocales : locales).map((item) => (
            <a key={item} href={`/${item}/${page}`} hrefLang={item} aria-current={item === locale ? "page" : undefined}>{localeLabels[item]}</a>
          ))}
        </nav>
      </article>
      <SiteFooter locale={locale} />
    </main>
  );
}
