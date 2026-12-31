/** The reference code at the end of a WhatsApp message. Safe in the browser: it cannot make or check codes. */
const CODE = /\b[0-9A-Z]{4}(?:-[0-9A-Z]{4}){3}\b/gi;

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

/** Adds the code to the message of a WhatsApp link. A link without a message stays as it is. */
export function withReference(href: string, code: string | undefined): string {
  const url = new URL(href);
  const text = url.searchParams.get('text');
  if (!code || !text) return href;

  url.searchParams.set('text', `${text}\n\nRef: ${code}`);
  // WhatsApp apps can show the "+" that URLSearchParams uses for a space
  url.search = Array.from(url.searchParams, (pair) => pair.map(encodeURIComponent).join('=')).join('&');
  return url.href;
}
