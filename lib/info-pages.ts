import { address, businessName, googleReviewsUrl, phoneDisplay, whatsapp } from "./business";
import type { Locale } from "./locales";
import { pageCopy } from "./page-copy";

export const infoPages = ["about", "contact", "terms"] as const;
export type InfoPage = (typeof infoPages)[number];

export const isInfoPage = (value: string): value is InfoPage =>
  infoPages.includes(value as InfoPage);

export const infoPageLabels: Record<Locale, Record<InfoPage, string>> = {
  en: { about: "About Us", contact: "Contact", terms: "Terms & Conditions" },
  id: { about: "Tentang Kami", contact: "Kontak", terms: "Syarat & Ketentuan" },
  ja: { about: "私たちについて", contact: "お問い合わせ", terms: "利用規約" },
  ko: { about: "회사 소개", contact: "문의하기", terms: "이용약관" },
  zh: { about: "关于我们", contact: "联系我们", terms: "条款与条件" },
};

const labels: Record<Locale, { address: string; hours: string; message: string }> = {
  en: { address: "Address", hours: "Hours", message: "What to include in your message" },
  id: { address: "Alamat", hours: "Jam operasional", message: "Yang perlu disertakan dalam pesan" },
  ja: { address: "住所", hours: "営業時間", message: "メッセージに記載いただきたい内容" },
  ko: { address: "주소", hours: "운영 시간", message: "메시지에 포함할 내용" },
  zh: { address: "地址", hours: "营业时间", message: "消息中请包含的内容" },
};

export type InfoSection = {
  heading: string;
  paragraphs?: string[];
  items?: string[];
  link?: { label: string; url: string; whatsapp?: boolean };
};

export type InfoContent = { title: string; intro: string; sections: InfoSection[] };

/**
 * Content of the about, contact and terms pages, used for both HTML and Markdown.
 * Built from the homepage copy so prices and policies are only written once.
 */
export function getInfoContent(page: InfoPage, locale: Locale): InfoContent {
  const copy = pageCopy[locale];
  const label = labels[locale];
  const title = infoPageLabels[locale][page];
  const listing: InfoSection = {
    heading: label.address,
    paragraphs: [
      copy.reviews.businessName,
      `${address.street}, ${address.locality}, ${address.regency}, ${address.region}`,
    ],
    link: { label: "Google Maps", url: googleReviewsUrl },
  };

  switch (page) {
    case "about":
      return {
        title,
        intro: copy.footer.copy,
        sections: [
          { heading: copy.intro.eyebrow, paragraphs: [copy.intro.copy, copy.intro.note] },
          ...copy.intro.benefits.map(([, heading, text]) => ({ heading, paragraphs: [text] })),
          {
            heading: copy.servicesSection.eyebrow,
            items: copy.servicesSection.items.map((item) => `${item.title}: ${item.desc}`),
          },
          listing,
        ],
      };
    case "contact":
      return {
        title,
        intro: copy.faq.copy,
        sections: [
          {
            heading: "WhatsApp",
            paragraphs: [phoneDisplay],
            link: { label: copy.faq.cta, url: whatsapp(copy.wa.main), whatsapp: true },
          },
          { heading: label.hours, paragraphs: [copy.footer.hours] },
          listing,
          { heading: label.message, items: copy.guidance.checklist },
        ],
      };
    case "terms":
      return {
        title,
        intro: `${businessName} - ${copy.footer.bookingPolicy}`,
        sections: [
          ...copy.policy.items.map(([heading, text]) => ({ heading, paragraphs: [text] })),
          {
            heading: copy.details.includedTitle,
            items: copy.details.included,
            paragraphs: [copy.details.includedNote],
          },
          {
            heading: copy.details.costsTitle,
            items: [
              ...copy.details.costs,
              ...copy.details.charges.map(
                ([name, value, note]) => `${name}: ${value}${note ? ` (${note})` : ""}`,
              ),
            ],
            paragraphs: [copy.details.chargeNote],
          },
          {
            heading: copy.fleetSection.items.labels.disclaimerTitle.replace(/[:：]\s*$/, ""),
            paragraphs: [copy.fleetSection.items.labels.disclaimer],
          },
        ],
      };
  }
}
