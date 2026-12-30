import { businessName, phone, whatsapp } from "../business";
import { fleet, formatDisplayPrice } from "../fleet";
import { getInfoContent, infoPageLabels, infoPages, isInfoPage } from "../info-pages";
import { localeLabels, locales, seoByLocale, type Locale } from "../locales";
import { pageCopy } from "../page-copy";
import { siteUrl } from "../site";

const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

const pageLinks = (locale: Locale) =>
  list(infoPages.map((page) => `[${infoPageLabels[locale][page]}](${siteUrl}/${locale}/${page})`));

function homeMarkdown(locale: Locale) {
  const copy = pageCopy[locale];
  const { items } = copy.fleetSection;

  const vehicles = fleet.map(([, category, seats, price], index) => {
    const seatLabel = seats === "confirm" ? items.labels.confirmSeats : `${seats} ${items.labels.seats}`;
    const priceLabel =
      price === "quote"
        ? items.labels.requestQuotation
        : `${items.labels.from} ${formatDisplayPrice(price, locale)} (${items.labels.upTo12Hours})`;
    return `**${items.names[index]}** (${items.categories[category]}): ${seatLabel}. ${priceLabel}. ${items.uses[index]}`;
  });

  return [
    `# ${businessName}`,
    `> ${seoByLocale[locale].description}`,
    copy.hero.copy,
    `## ${copy.nav[1]}`,
    ...copy.servicesSection.items.map((item) => `### ${item.title}\n\n${item.desc}\n\n${list(item.points)}`),
    `## ${copy.nav[2]}`,
    list(vehicles),
    `${items.labels.disclaimerTitle} ${items.labels.disclaimer}`,
    `## ${copy.nav[3]}`,
    copy.process.items.map(([title, text], index) => `${index + 1}. **${title}**: ${text}`).join("\n"),
    `## ${copy.nav[4]}`,
    ...copy.policy.items.map(([title, text]) => `### ${title}\n\n${text}`),
    `## ${copy.nav[5]}`,
    ...copy.faq.items.map(([question, answer]) => `### ${question}\n\n${answer}`),
    `## ${copy.footer.contact}`,
    list([`WhatsApp: [${phone}](${whatsapp(copy.wa.main)})`, copy.footer.hours]),
    pageLinks(locale),
  ].join("\n\n") + "\n";
}

/** Markdown version of a page, or null if there is no such page. */
export function renderPageMarkdown(page: string, locale: Locale): string | null {
  if (page === "home") return homeMarkdown(locale);
  if (!isInfoPage(page)) return null;

  const { title, intro, sections } = getInfoContent(page, locale);

  return [
    `# ${title} | ${businessName}`,
    intro,
    ...sections.flatMap((section) => [
      `## ${section.heading}`,
      ...(section.items ? [list(section.items)] : []),
      ...(section.paragraphs ?? []),
      ...(section.link ? [`[${section.link.label}](${section.link.url})`] : []),
    ]),
  ].join("\n\n") + "\n";
}

export function renderLlmsTxt() {
  const copy = pageCopy.en;

  return `# ${businessName}

> ${seoByLocale.en.description}

Pages return Markdown when requested with "Accept: text/markdown".

## Pages

- [Home](${siteUrl}/en): services, fleet with prices, booking steps, policies and FAQs
- [About](${siteUrl}/en/about): who we are and what we arrange
- [Contact](${siteUrl}/en/contact): WhatsApp, hours and address
- [Terms](${siteUrl}/en/terms): deposit, cancellation, inclusions and extra charges

## Contact

- WhatsApp: [${phone}](${whatsapp(copy.wa.main)})
- Hours: ${copy.footer.hours}

## Tools

- [MCP server card](${siteUrl}/.well-known/mcp/server-card.json): read-only MCP server at ${siteUrl}/mcp for vehicles, services, business details and booking links

## Optional

${list(locales.filter((locale) => locale !== "en").map((locale) => `[${localeLabels[locale]}](${siteUrl}/${locale}): homepage in this language`))}
- [Sitemap](${siteUrl}/sitemap.xml): all pages
`;
}
