import type { MetadataRoute } from "next";
import { infoPages } from "@/lib/info-pages";
import { landingLocales, landingPages } from "@/lib/landing-pages";
import { locales, type Locale } from "@/lib/locales";
import { siteUrl } from "@/lib/site";

const entries = (path: string, available: readonly Locale[], priority: number) =>
  available.map((locale) => ({
    url: `${siteUrl}/${locale}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" && locale === "en" ? 1 : priority,
    alternates: {
      languages: {
        ...Object.fromEntries(available.map((item) => [item, `${siteUrl}/${item}${path}`])),
        "x-default": `${siteUrl}/en${path}`,
      },
    },
  }));

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...entries("", locales, 0.9),
    ...landingPages.flatMap((page) => entries(`/${page}`, landingLocales, 0.8)),
    ...infoPages.flatMap((page) => entries(`/${page}`, locales, 0.5)),
  ];
}
