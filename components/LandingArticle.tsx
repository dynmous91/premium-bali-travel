import { InfoSections } from "@/components/InfoSections";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import {
  getLandingContent,
  landingHeadings,
  landingLabels,
  landingPages,
  landingSummaryLabels,
  type LandingLocale,
  type LandingPage,
} from "@/lib/landing-pages";
import { pageCopy } from "@/lib/page-copy";

export function LandingArticle({ page, locale }: { page: LandingPage; locale: LandingLocale }) {
  const copy = pageCopy[locale];
  const { labels } = copy.fleetSection.items;
  const headings = landingHeadings[locale];
  const content = getLandingContent(page, locale);

  return (
    <>
      <h1>{content.title}</h1>
      <p className="info-intro">{content.intro}</p>
      <dl className="landing-summary">
        {content.summary.map((text, index) => (
          <div key={text}>
            <dt>{landingSummaryLabels[locale][index]}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <WhatsAppButton placement="hero" className="button button-gold" url={content.whatsappUrl}>{copy.faq.cta}</WhatsAppButton>

      <section>
        <h2>{content.vehiclesHeading}</h2>
        <p>{content.vehiclesNote}</p>
        <div className="landing-vehicles">
          {content.vehicles.map((vehicle, index) => (
            <article key={vehicle.name}>
              <img
                src={vehicle.image}
                alt={`${vehicle.name} - ${labels.displayReferenceAlt}`}
                width={1000}
                height={750}
                loading={index < 2 ? "eager" : "lazy"}
              />
              <h3>{vehicle.name}</h3>
              <p>{vehicle.use}</p>
              <p className="landing-facts">
                <span>{vehicle.seats}</span>
                {vehicle.price && <strong>{vehicle.price}</strong>}
              </p>
            </article>
          ))}
        </div>
        <p className="landing-disclaimer">{labels.disclaimer}</p>
      </section>

      <InfoSections sections={content.sections} />

      <section>
        <h2>{headings.faq}</h2>
        {content.faq.map(([question, answer]) => (
          <div className="landing-question" key={question}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </div>
        ))}
        <WhatsAppButton placement="faq" className="button button-dark" url={content.whatsappUrl}>{copy.faq.cta}</WhatsAppButton>
      </section>

      <section>
        <h2>{headings.related}</h2>
        <ul className="landing-related">
          {landingPages.filter((item) => item !== page).map((item) => (
            <li key={item}><a href={`/${locale}/${item}`}>{landingLabels[locale][item]}</a></li>
          ))}
        </ul>
      </section>
    </>
  );
}
