/** The reference code at the end of a WhatsApp message. Safe in the browser: it cannot make or check codes. */
const CODE = /\b[0-9A-Z]{4}(?:-[0-9A-Z]{4}){3}\b/gi;
const ENDING = /\s*Ref: [0-9A-Z]{4}(?:-[0-9A-Z]{4}){3}$/;

export const REFERENCE_ENDPOINT = '/api/wa-ref';

/** Last code in a text, because the website always adds it at the end. */
export function findReference(text: string): string | undefined {
  return text.match(CODE)?.pop()?.toUpperCase();
}

/** Code in the message of a WhatsApp link. */
export function referenceInUrl(href: string): string | undefined {
  try {
    return findReference(new URL(href).searchParams.get('text') ?? '');
  } catch {
    return undefined;
  }
}

/** Adds the code to the message of a WhatsApp link, or replaces the one it has. Short links cannot hold a message. */
export function withReference(href: string, code: string | undefined): string {
  const url = new URL(href);
  if (!code || url.pathname.startsWith('/message/')) return href;
  const text = (url.searchParams.get('text') ?? '').replace(ENDING, '');

  url.searchParams.set('text', `${text}\n\nRef: ${code}`.trim());
  // WhatsApp apps can show the "+" that URLSearchParams uses for a space
  url.search = Array.from(url.searchParams, (pair) => pair.map(encodeURIComponent).join('=')).join('&');
  return url.href;
}
