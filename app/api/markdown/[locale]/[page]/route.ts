import { renderPageMarkdown } from "@/lib/agent/markdown";
import { isLocale } from "@/lib/locales";

// Reached through proxy.ts when a page is requested with Accept: text/markdown.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string; page: string }> },
) {
  const { locale, page } = await params;
  const markdown = isLocale(locale) ? renderPageMarkdown(page, locale) : null;

  if (markdown === null) return new Response("Not found", { status: 404 });

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // Keeps caches from serving this to browsers at the same URL
      "Cache-Control": "no-store",
      Vary: "Accept",
    },
  });
}
