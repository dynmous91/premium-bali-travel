import { findReference, withReference } from './reference.ts';
import { isApprovedDestination } from './targets.ts';

/**
 * Makes and checks reference codes. Use it on the server only: whoever has WA_REF_SECRET can make codes.
 *
 * A code is 10 bytes: a 5-byte signature, then the minute it was made (3 bytes) and 2 random bytes, both
 * encrypted. The signature also covers the website, so a code from one website is not valid for another.
 */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const EPOCH_MINUTE = Date.UTC(2026, 0, 1) / 60_000;
const SIGNATURE_BYTES = 5;

export type ReferenceCheck =
  | { status: 'missing' }
  | { status: 'invalid'; code: string }
  | { status: 'valid'; code: string; website: string; createdAt: string };

/** Undefined when the secret is missing or too short. Codes are then left out. */
function readSecret(): string | undefined {
  const secret = process.env.WA_REF_SECRET?.trim();
  return secret && secret.length >= 32 ? secret : undefined;
}

export const isReferenceReady = () => readSecret() !== undefined;

export async function createReference(website: string, now = Date.now()): Promise<string | undefined> {
  const secret = readSecret();
  if (!secret) return undefined;

  const minute = Math.floor(now / 60_000) - EPOCH_MINUTE;
  const random = Array.from(crypto.getRandomValues(new Uint8Array(2)));
  const payload = [(minute >> 16) & 255, (minute >> 8) & 255, minute & 255, ...random];
  const signature = await sign(secret, website, payload);
  return encode([...signature, ...(await crypt(secret, website, signature, payload))]);
}

const HEADERS = { 'Cache-Control': 'no-store' };

/** Gives the browser one code for its next message. Empty while WA_REF_SECRET is not set. */
export async function referenceResponse(website: string): Promise<Response> {
  const code = await createReference(website);
  return code ? Response.json({ code }, { headers: HEADERS }) : new Response(null, { status: 204, headers: HEADERS });
}

/** Opens the WhatsApp link in `?to=` with a code. Only our own numbers are allowed, so it cannot lead elsewhere. */
export async function referenceRedirect(request: Request, website: string, phones: string[]): Promise<Response> {
  const to = new URL(request.url).searchParams.get('to') ?? '';
  if (!isApprovedDestination(to, { phones })) return new Response('Unknown destination', { status: 400, headers: HEADERS });
  const location = withReference(to, await createReference(website));
  return new Response(null, { status: 302, headers: { ...HEADERS, Location: location } });
}

/** Looks for a code in a message and tries each website. */
export async function checkReference(message: string, websites: string[]): Promise<ReferenceCheck> {
  const secret = readSecret();
  if (!secret) throw new Error('WA_REF_SECRET is not set');
  const code = findReference(message);
  if (!code) return { status: 'missing' };

  const bytes = decode(code);
  if (!bytes) return { status: 'invalid', code };
  const signature = bytes.slice(0, SIGNATURE_BYTES);
  for (const website of websites) {
    const payload = await crypt(secret, website, signature, bytes.slice(SIGNATURE_BYTES));
    const expected = await sign(secret, website, payload);
    if (expected.every((byte, index) => byte === signature[index])) {
      const minute = (payload[0] << 16) | (payload[1] << 8) | payload[2];
      return { status: 'valid', code, website, createdAt: new Date((EPOCH_MINUTE + minute) * 60_000).toISOString() };
    }
  }
  return { status: 'invalid', code };
}

const sign = (secret: string, website: string, payload: number[]) => hmac(secret, `sign|${website}|`, payload);

/** Encrypts and decrypts: applying it twice gives the input back. */
async function crypt(secret: string, website: string, signature: number[], input: number[]): Promise<number[]> {
  const mask = await hmac(secret, `mask|${website}|`, signature);
  return input.map((byte, index) => byte ^ mask[index]);
}

/** First 5 bytes of an HMAC-SHA-256. Web Crypto also runs outside Node.js. */
async function hmac(secret: string, label: string, data: number[]): Promise<number[]> {
  const text = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', text.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const result = await crypto.subtle.sign('HMAC', key, Uint8Array.from([...Array.from(text.encode(label)), ...data]));
  return Array.from(new Uint8Array(result).slice(0, SIGNATURE_BYTES));
}

/** 10 bytes as 16 characters in groups of 4. */
function encode(bytes: number[]): string {
  const bits = bytes.map((byte) => byte.toString(2).padStart(8, '0')).join('');
  const characters = bits.match(/.{5}/g)!.map((group) => ALPHABET[parseInt(group, 2)]).join('');
  return characters.match(/.{4}/g)!.join('-');
}

/** Null when a character is not in the alphabet. O, I and L are read as 0, 1 and 1. */
function decode(code: string): number[] | null {
  const values = Array.from(code.replace(/-/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'), (c) => ALPHABET.indexOf(c));
  if (values.includes(-1)) return null;
  const bits = values.map((value) => value.toString(2).padStart(5, '0')).join('');
  return Array.from(bits.match(/.{8}/g)!, (byte) => parseInt(byte, 2));
}
