import type { MetadataRoute } from "next";
import { infoPages } from "@/lib/info-pages";
import { locales } from "@/lib/locales";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...infoPages.map((page) => `/${page}`)].flatMap((path) => locales.map((locale) => ({
    url: `${siteUrl}/${locale}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path ? 0.5 : locale === "en" ? 1 : 0.9,
    alternates: {
      languages: {
        ...Object.fromEntries(
          locales.map((item) => [item, `${siteUrl}/${item}${path}`]),
        ),
        "x-default": `${siteUrl}/en${path}`,
      },
    },
  })));
}
