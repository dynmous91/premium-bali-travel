import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { businessName, whatsapp } from "@/lib/business";
import { getInfoContent, infoPageLabels, infoPages, isInfoPage } from "@/lib/info-pages";
import { isLocale, languageAlternates, localeLabels, localeOg, locales } from "@/lib/locales";
import { pageCopy } from "@/lib/page-copy";
import { infoJsonLd } from "@/lib/structured-data";

type InfoPageProps = {
  params: Promise<{ locale: string; page: string }>;
};

export function generateStaticParams() {
  return locales.flatMap((locale) => infoPages.map((page) => ({ locale, page })));
}

export async function generateMetadata({ params }: InfoPageProps): Promise<Metadata> {
  const { locale, page } = await params;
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

export default async function Page({ params }: InfoPageProps) {
  const { locale, page } = await params;
  if (!isLocale(locale) || !isInfoPage(page)) notFound();

  const copy = pageCopy[locale];
  const { title, intro, sections } = getInfoContent(page, locale);

  return (
    <main lang={locale}>
      <JsonLd data={infoJsonLd(page, locale)} />
      <header className="site-header info-header">
        <a className="brand logo-brand" href={`/${locale}`} aria-label={businessName}>
          <img src="/logo-mark.png" alt="" aria-hidden="true" />
          <span><em>Premium</em> Bali Travel</span>
        </a>
        <WhatsAppButton className="button button-dark header-cta" url={whatsapp(copy.wa.main)}>{copy.cta}</WhatsAppButton>
      </header>
      <article className="info-page">
        <h1>{title}</h1>
        <p className="info-intro">{intro}</p>
        {sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.items && <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>}
            {section.paragraphs?.map((text) => <p key={text}>{text}</p>)}
            {section.link &&
              (section.link.whatsapp ? (
                <WhatsAppButton className="button button-dark" url={section.link.url}>{section.link.label}</WhatsAppButton>
              ) : (
                <a className="text-link" href={section.link.url} target="_blank" rel="noreferrer">{section.link.label} ↗</a>
              ))}
          </section>
        ))}
        <nav className="info-languages" aria-label="Select language">
          {locales.map((item) => (
            <a key={item} href={`/${item}/${page}`} hrefLang={item} aria-current={item === locale ? "page" : undefined}>{localeLabels[item]}</a>
          ))}
        </nav>
      </article>
      <SiteFooter locale={locale} />
    </main>
  );
}
