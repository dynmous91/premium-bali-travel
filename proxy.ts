import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale } from "@/lib/locales";

/** Preference (0 to 1) given to a media type that is named in the Accept header. */
function quality(accept: string, type: string) {
  for (const part of accept.split(",")) {
    const [name, ...params] = part.split(";").map((value) => value.trim().toLowerCase());
    if (name !== type) continue;
    const q = params.find((param) => param.startsWith("q="));
    return q ? Number(q.slice(2)) || 0 : 1;
  }
  return 0;
}

/** Serves Markdown to agents that ask for it. Browsers never name text/markdown. */
export function proxy(request: NextRequest) {
  const accept = request.headers.get("accept") ?? "";
  const markdown = quality(accept, "text/markdown");

  if (markdown === 0 || markdown < quality(accept, "text/html")) return NextResponse.next();

  const [locale = defaultLocale, page = "home"] = request.nextUrl.pathname.split("/").filter(Boolean);
  return NextResponse.rewrite(new URL(`/api/markdown/${locale}/${page}`, request.url));
}

export const config = {
  matcher: [
    "/",
    "/(en|id|ja|ko|zh)",
    "/(en|id|ja|ko|zh)/(about|contact|terms)",
    "/(en|id)/(airport-transfer|car-rental-with-driver|alphard-rental-bali|hiace-rental-bali|ubud-day-tour)",
  ],
};
