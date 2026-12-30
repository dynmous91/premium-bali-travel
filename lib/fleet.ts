import type { Locale } from "./locales";

export const internationalPriceConfig: Partial<Record<Locale, {
  currency: string;
  idrPerUnit: number;
  locale: string;
  priceRange: string;
  step: number;
}>> = {
  en: { currency: "USD", idrPerUnit: 17944, locale: "en-US", priceRange: "USD 44 - USD 200", step: 1 },
  ja: { currency: "JPY", idrPerUnit: 111.8727, locale: "ja-JP", priceRange: "JPY 7,100 - JPY 32,100", step: 100 },
  ko: { currency: "KRW", idrPerUnit: 12.27, locale: "ko-KR", priceRange: "KRW 64,000 - KRW 293,000", step: 1000 },
  zh: { currency: "CNY", idrPerUnit: 2679.32, locale: "zh-CN", priceRange: "CNY 300 - CNY 1,340", step: 10 },
};

/** Price and currency shown to visitors in a locale. Null when the price is on request. */
export const getDisplayPrice = (price: string, locale: Locale) => {
  if (price === "quote") return null;

  const basePrice = Number(price.replaceAll(",", ""));
  const config = internationalPriceConfig[locale];

  if (!config) return { amount: basePrice, currency: "IDR" };

  const converted = (basePrice * 1.12) / config.idrPerUnit;

  return {
    amount: Math.ceil(converted / config.step) * config.step,
    currency: config.currency,
  };
};

export const formatDisplayPrice = (price: string, locale: Locale) => {
  const display = getDisplayPrice(price, locale);
  const config = internationalPriceConfig[locale];

  if (!display) return "";
  if (!config) return `IDR ${new Intl.NumberFormat("en-US").format(display.amount)}`;

  return new Intl.NumberFormat(config.locale, {
    currency: display.currency,
    maximumFractionDigits: 0,
    style: "currency",
  }).format(display.amount);
};

export const fleet = [
  ["Toyota All New Alphard", "luxury", "5", "3,200,000", "/fleet/all-new-alphard.webp"],
  ["Toyota Alphard Transformer Facelift", "luxury", "5", "2,200,000", "/fleet/alphard-transformer-facelift.webp"],
  ["Toyota Hiace Premio Luxury", "van", "9", "2,500,000", "/fleet/hiace-premio-luxury.webp"],
  ["President Suite Hiace", "van", "confirm", "quote", "/fleet/president-suite-hiace.webp"],
  ["Toyota Hiace Commuter Luxury", "van", "confirm", "2,000,000", "/fleet/hiace-commuter-luxury.webp"],
  ["Toyota Hiace Premio Standard", "van", "10", "1,500,000", "/fleet/hiace-premio-standard.webp"],
  ["Toyota Hiace Commuter Standard", "van", "15", "1,100,000", "/fleet/hiace-commuter-standard.webp"],
  ["Isuzu ELF NLR Microbus Short", "bus", "12", "900,000", "/fleet/isuzu-elf-nlr-short.webp"],
  ["Toyota Kijang Innova Zenix G", "mpv", "7", "1,200,000", "/fleet/zenix-g.webp"],
  ["Toyota Kijang Innova Zenix Q HEV", "mpv", "7", "1,400,000", "/fleet/zenix-q-hev.webp"],
  ["Toyota Kijang Innova Reborn", "mpv", "7", "900,000", "/fleet/innova-reborn.webp"],
  ["Toyota Fortuner", "suv", "6", "1,500,000", "/fleet/fortuner.webp"],
  ["Mitsubishi Pajero Sport", "suv", "6", "1,500,000", "/fleet/pajero-sport.webp"],
  ["Toyota All New Avanza / Daihatsu All New Xenia", "mpv", "7", "700,000", "/fleet/avanza-xenia.webp"],
] as const;
