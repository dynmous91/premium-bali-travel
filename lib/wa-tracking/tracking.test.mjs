// Run with Node 22.18 or later: npm run test:tracking
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { setTrackingAllowed } from './consent.ts';
import { deviceCategory, pageLabel, readAttribution } from './context.ts';
import { initWhatsAppTracking, trackWhatsAppRedirect } from './index.ts';
import { itemLabel, trackCard } from './markers.ts';
import { findReference, referenceInUrl, withReference } from './reference.ts';
import { initReferenceCodes } from './reference-client.ts';
import { checkReference, createReference, referenceRedirect } from './reference-server.ts';
import { fingerprintKey } from './signals.ts';
import { getVisitorId } from './storage.ts';
import { isApprovedDestination } from './targets.ts';

const PHONE = '628123456789';
const HREF = `https://wa.me/${PHONE}?text=${encodeURIComponent('Hi, my name is Synthetic')}`;
const config = {
  website: 'premiumbalitravel.com',
  productionHosts: ['premiumbalitravel.com'],
  stagingHosts: ['localhost'],
  trackingEnabled: true,
  botCheckEnabled: false,
  fingerprintEnabled: false,
  posthogToken: 'phc_test',
  region: 'us',
  phones: [PHONE],
  shortLinkCodes: ['ABC123'],
  pages: ['/', '/airport-transfer', '/fleet/*'],
  localePrefixes: ['en'],
  campaigns: ['airport_transfer'],
  signalBudgetMs: 30,
  visitBudgetMs: 60,
};
const signalConfig = { ...config, botCheckEnabled: true, fingerprintEnabled: true };
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let sent;
let visits;
let cards;
let stop = () => {};

function memoryStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

/** Starts tracking and waits until the checks that finish at once are done. */
async function start(options = config, collect) {
  stop = initWhatsAppTracking(options, collect);
  await wait(1);
}

function click({ href = HREF, marked = true, card, control = true, download = false, button = 0, cancel = false } = {}) {
  const link = {
    href,
    dataset: { waPlacement: 'hero' },
    hasAttribute: (name) => name === 'download' && download,
  };
  link.closest = () => (card ? { dataset: card } : null);
  document.closest = (selector) => (selector === 'a, button' ? (control ? link : null) : marked ? link : null);
  const event = Object.assign(new Event('click', { cancelable: true }), { button });
  if (cancel) event.preventDefault();
  document.dispatchEvent(event);
  return event;
}

beforeEach(() => {
  stop();
  stop = () => {};
  sent = [];
  visits = [];
  cards = [];
  globalThis.window = Object.assign(new EventTarget(), {
    location: { hostname: 'premiumbalitravel.com', pathname: '/en/airport-transfer', search: '' },
  });
  globalThis.document = Object.assign(new EventTarget(), { referrer: '' });
  globalThis.localStorage = memoryStorage();
  globalThis.sessionStorage = memoryStorage();
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { userAgent: 'Mozilla/5.0 (iPhone) Mobile', maxTouchPoints: 5 },
  });
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    ({ website_visit: visits, card_click: cards }[body.event] ?? sent).push({ url, init, body });
  };
  setTrackingAllowed(true);
  localStorage.removeItem('wa_tracking_consent');
});

test('approves only the configured WhatsApp destinations', () => {
  for (const url of [
    HREF,
    `https://wa.me/+${PHONE}`,
    'https://wa.me/message/ABC123',
    `https://api.whatsapp.com/send?phone=${PHONE}&text=hi`,
    `https://web.whatsapp.com/send?phone=${PHONE}`,
    `whatsapp://send?phone=${PHONE}`,
  ]) assert.equal(isApprovedDestination(url, config), true, url);

  for (const url of [
    'https://wa.me/620000000000',
    'https://wa.me/message/OTHER1',
    'https://wa.me/?text=share',
    `http://wa.me/${PHONE}`,
    `https://wa.me:8443/${PHONE}`,
    `https://user:pass@wa.me/${PHONE}`,
    `https://wa.me.example.com/${PHONE}`,
    `https://evil-wa.me/${PHONE}`,
    `https://api.whatsapp.com/share?phone=${PHONE}`,
    `https://api.whatsapp.com/send?phone=${PHONE}&phone=620000000000`,
    `whatsapp://share?phone=${PHONE}`,
    'mailto:a@example.com',
    '/contact',
  ]) assert.equal(isApprovedDestination(url, config), false, url);
});

test('sends the agreed fields and nothing personal', async () => {
  window.location.search = '?utm_source=Google&utm_medium=cpc&utm_campaign=airport_transfer&gclid=secret&email=a@b.c';
  await start();
  const event = click();

  assert.equal(event.defaultPrevented, false);
  assert.equal(sent.length, 1);
  const { url, init, body } = sent[0];
  assert.equal(url, 'https://us.i.posthog.com/i/v0/e/');
  assert.equal(init.keepalive, true);
  assert.equal(init.credentials, 'omit');
  assert.equal(init.referrerPolicy, 'no-referrer');
  assert.equal(body.event, 'whatsapp_redirect');
  assert.equal(body.distinct_id, `premiumbalitravel.com:${body.properties.visitor_id}`);
  assert.match(body.timestamp, /^\d{4}-\d\d-\d\dT.*Z$/);
  const { redirect_id, visitor_id, ...rest } = body.properties;
  assert.notEqual(redirect_id, visitor_id);
  assert.deepEqual(rest, {
    schema_version: 2,
    environment: 'production',
    website: 'premiumbalitravel.com',
    redirect_page: '/airport-transfer',
    placement: 'hero',
    device: 'Mobile',
    traffic_source: 'google',
    medium: 'cpc',
    campaign: 'airport_transfer',
    $process_person_profile: false,
  });
  assert.doesNotMatch(init.body, /628123456789|Synthetic|secret|a@b\.c|Mozilla|wa\.me/);
});

test('counts every deliberate click once with one browser ID', async () => {
  await start();
  await start();
  click();
  click();
  assert.equal(sent.length, 2);
  assert.notEqual(sent[0].body.properties.redirect_id, sent[1].body.properties.redirect_id);
  assert.equal(sent[0].body.properties.visitor_id, sent[1].body.properties.visitor_id);
});

test('ignores clicks that are out of scope', async () => {
  await start();
  click({ marked: false });
  click({ href: 'https://wa.me/620000000000' });
  click({ download: true });
  click({ button: 1 });
  click({ cancel: true });
  assert.equal(sent.length, 0);
});

test('stays off without the switch, a public token or an approved hostname', async () => {
  for (const change of [{ trackingEnabled: false }, { posthogToken: 'phx_secret' }, { productionHosts: [] }]) {
    await start({ ...config, ...change });
    click();
  }
  assert.equal(sent.length, 0);
});

test('marks test hosts as staging', async () => {
  window.location.hostname = 'localhost';
  await start();
  click();
  assert.equal(sent[0].body.properties.environment, 'staging');
});

test('reports the visit on arrival, once per browser session, with the check results', async () => {
  await start(signalConfig, async (_, report) => report({ bot_detected: true, fingerprint_key: 'key' }));
  assert.equal(visits.length, 1);
  const { event, distinct_id, properties } = visits[0].body;
  const { visit_id, visitor_id, ...rest } = properties;
  assert.equal(event, 'website_visit');
  assert.equal(distinct_id, `premiumbalitravel.com:${visitor_id}`);
  assert.match(visit_id, /^[0-9a-f-]{36}$/);
  assert.deepEqual(rest, {
    schema_version: 2,
    environment: 'production',
    website: 'premiumbalitravel.com',
    landing_page: '/airport-transfer',
    device: 'Mobile',
    traffic_source: 'unknown',
    bot_detected: true,
    fingerprint_key: 'key',
    $process_person_profile: false,
  });

  click();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].body.properties.bot_detected, true);
  assert.equal(sent[0].body.properties.visitor_id, visitor_id);
  await start();
  assert.equal(visits.length, 1);
});

test('reports the visit without slow checks, or when the page closes', async () => {
  await start(signalConfig, () => wait(120));
  assert.equal(visits.length, 0);
  await wait(80);
  assert.equal(visits.length, 1);

  sessionStorage.removeItem('wa_tracking_visit');
  await start(signalConfig, () => wait(120));
  window.dispatchEvent(new Event('pagehide'));
  assert.equal(visits.length, 2);
});

test('collects nothing from visitors who turned tracking off', async () => {
  localStorage.setItem('wa_tracking_consent', '{"analytics":false,"signals":false}');
  await start(signalConfig, () => assert.fail('no check may run'));
  click();
  assert.equal(sent.length + visits.length, 0);
  assert.equal(localStorage.getItem('wa_tracking_visitor'), null);
});

test('stops and deletes the browser ID when the visitor turns tracking off', async () => {
  await start();
  assert.notEqual(localStorage.getItem('wa_tracking_visitor'), null);
  setTrackingAllowed(false);
  assert.equal(localStorage.getItem('wa_tracking_visitor'), null);
  click();
  assert.equal(sent.length, 0);
  setTrackingAllowed(true);
  click();
  assert.equal(sent.length, 1);
});

test('still counts a click when storage is blocked', async () => {
  const blocked = () => {
    throw new Error('blocked');
  };
  globalThis.localStorage = { getItem: blocked, setItem: blocked, removeItem: blocked };
  globalThis.sessionStorage = globalThis.localStorage;
  await start();
  click();
  const { distinct_id, properties } = sent[0].body;
  assert.equal('visitor_id' in properties, false);
  assert.equal(distinct_id, `premiumbalitravel.com:${properties.redirect_id}`);
});

test('replaces the browser ID after it expires', () => {
  const first = getVisitorId(30, 0);
  assert.equal(getVisitorId(30, 29 * 86400000), first);
  assert.notEqual(getVisitorId(30, 30 * 86400000), first);
});

test('sends the finished check when the other one is too slow, and only once', async () => {
  await start(signalConfig, (_, report) => {
    report({ bot_detected: false });
    return wait(60).then(() => report({ fingerprint_key: 'late' }));
  });
  click();
  assert.equal(sent.length, 0);
  await wait(90);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].body.properties.bot_detected, false);
  assert.equal('fingerprint_key' in sent[0].body.properties, false);
});

test('sends once when the page closes before the checks finish', async () => {
  await start(signalConfig, () => wait(10));
  click();
  window.dispatchEvent(new Event('pagehide'));
  assert.equal(sent.length, 1);
  await wait(50);
  assert.equal(sent.length, 1);
});

test('drops a click when tracking is turned off while checks are running', async () => {
  await start(signalConfig, () => wait(10));
  click();
  setTrackingAllowed(false);
  await wait(50);
  assert.equal(sent.length + visits.length, 0);
});

test('hides every tracking failure from the visitor', async () => {
  await start();
  globalThis.fetch = () => {
    throw new Error('blocked');
  };
  assert.doesNotThrow(() => click());
  globalThis.fetch = async () => {
    throw new Error('offline');
  };
  click();
  await wait(1);
});

test('names the item on a card and counts its other buttons separately', async () => {
  const marks = trackCard('vehicle_card', 'Toyota Alphard (2024)');
  const card = { trackCard: marks['data-track-card'], trackItem: marks['data-track-item'] };
  await start();
  click({ card });
  assert.equal(sent[0].body.properties.item, 'toyota-alphard-2024');
  assert.equal(cards.length, 0);

  click({ card, marked: false, cancel: true });
  click({ card, href: 'https://example.com/promo' });
  assert.equal(sent.length, 1);
  assert.equal(cards.length, 2);
  const { card_click_id, visitor_id, ...rest } = cards[0].body.properties;
  assert.deepEqual(rest, {
    schema_version: 2,
    environment: 'production',
    website: 'premiumbalitravel.com',
    page: '/airport-transfer',
    card: 'vehicle_card',
    item: 'toyota-alphard-2024',
    device: 'Mobile',
    traffic_source: 'unknown',
    $process_person_profile: false,
  });

  click({ card, marked: false, control: false });
  click({ card, marked: false, button: 1 });
  setTrackingAllowed(false);
  click({ card, marked: false });
  assert.equal(cards.length, 2);
  assert.equal(itemLabel('جولة'), '');
});

test('counts a JavaScript redirect only while tracking runs', async () => {
  trackWhatsAppRedirect(HREF, 'booking_form');
  assert.equal(sent.length, 0);
  await start();
  trackWhatsAppRedirect(HREF, 'booking_form', 'Hiace Premio');
  assert.equal(sent[0].body.properties.placement, 'booking_form');
  assert.equal(sent[0].body.properties.item, 'hiace-premio');
  stop();
  click();
  assert.equal(sent.length, 1);
});

test('reports only approved labels', () => {
  assert.equal(pageLabel('/', config), '/');
  assert.equal(pageLabel('/en', config), '/');
  assert.equal(pageLabel('/fleet/toyota-alphard', config), '/fleet/*');
  assert.equal(pageLabel('/someone@example.com', config), 'unknown');
  assert.deepEqual(readAttribution('?utm_source=evil&utm_campaign=x', 'https://www.google.co.id/', []), {
    traffic_source: 'google',
    campaign: 'unknown',
  });
  assert.deepEqual(readAttribution('', 'https://premiumbalitravel.com/en', []), { traffic_source: 'unknown' });
  assert.equal(readAttribution('', 'https://google.com.evil.example/', []).traffic_source, 'unknown');
  assert.equal(deviceCategory('Mozilla/5.0 (Macintosh)', 5), 'Tablet');
  assert.equal(deviceCategory('Mozilla/5.0 (Macintosh)', 0), 'Desktop');
  assert.equal(deviceCategory('Mozilla/5.0 (Linux; Android 15) Mobile', 5), 'Mobile');
  assert.equal(deviceCategory('', 0), 'Unknown');
});

test('makes the fingerprint key specific to the website and month', async () => {
  const may = new Date('2027-05-31T23:59:59Z');
  const june = new Date('2027-06-01T00:00:00Z');
  const key = await fingerprintKey('a.com', 'x', may);
  assert.match(key, /^[0-9a-f]{64}$/);
  assert.notEqual(key, await fingerprintKey('b.com', 'x', may));
  assert.notEqual(key, await fingerprintKey('a.com', 'x', june));
});

const SITES = ['iconicbalicars.com', 'premiumbalitravel.com'];
const SECRET = 'test-only-secret-that-is-long-enough';

test('makes codes that only the server secret can produce', async () => {
  process.env.WA_REF_SECRET = SECRET;
  const now = Date.UTC(2026, 11, 31, 7, 9, 42);
  const code = await createReference(SITES[1], now);
  assert.match(code, /^[0-9A-Z]{4}(-[0-9A-Z]{4}){3}$/);
  assert.notEqual(code, await createReference(SITES[1], now));
  const valid = { status: 'valid', code, website: SITES[1], createdAt: '2026-12-31T07:09:00.000Z' };
  assert.deepEqual(await checkReference(`Hi!\n\nRef: ${code}`, SITES), valid);
  assert.deepEqual(await checkReference(code.toLowerCase(), SITES), valid);
  assert.equal((await checkReference(code, [SITES[0]])).status, 'invalid');
  assert.equal((await checkReference('Hi, +62 812-3456-7890', SITES)).status, 'missing');

  for (let index = 0; index < code.length; index++) {
    if (code[index] === '-') continue;
    const changed = code.slice(0, index) + (code[index] === '7' ? '8' : '7') + code.slice(index + 1);
    assert.equal((await checkReference(changed, SITES)).status, 'invalid', changed);
  }
  process.env.WA_REF_SECRET = `${SECRET}-other`;
  assert.equal((await checkReference(code, SITES)).status, 'invalid');
  process.env.WA_REF_SECRET = 'short';
  assert.equal(await createReference(SITES[1]), undefined);
});

test('adds the code to the message and keeps the rest of the link', () => {
  const code = 'K7M2-9QXA-4DTP-8WZE';
  const url = withReference(`https://wa.me/${PHONE}?text=${encodeURIComponent('Halo & \u0645\u0631\u062d\u0628\u0627 1+1')}`, code);
  assert.equal(new URL(url).searchParams.get('text'), `Halo & \u0645\u0631\u062d\u0628\u0627 1+1\n\nRef: ${code}`);
  assert.doesNotMatch(url, /\+/);
  assert.equal(referenceInUrl(url), code);
  assert.equal(isApprovedDestination(url, config), true);
  assert.equal(withReference(HREF, undefined), HREF);
  assert.equal(new URL(withReference(`https://wa.me/${PHONE}`, code)).searchParams.get('text'), `Ref: ${code}`);
  assert.equal(withReference(url, code), url);
  assert.equal(findReference('no code'), undefined);
});

/** A WhatsApp link that receives every event, with the two listeners' targets in browser order. */
function pressable(href = HREF) {
  const link = { href, dataset: { waPlacement: 'hero' }, hasAttribute: () => false, closest: () => null };
  document.closest = () => link;
  const press = (type, button = 0) => {
    const event = Object.assign(new Event(type, { cancelable: true }), { button });
    document.dispatchEvent(event);
    const bubbled = Object.assign(new Event(type), { button });
    Object.defineProperty(bubbled, 'target', { value: document });
    window.dispatchEvent(bubbled);
    return link.href;
  };
  return { link, press };
}

/** Answers the code requests with a new code each time and leaves tracking requests alone. */
function serveCodes(codes) {
  const track = globalThis.fetch;
  globalThis.fetch = async (url, init) =>
    url === '/api/wa-ref' ? { status: 200, json: async () => ({ code: codes.shift() }) } : track(url, init);
}
const CODES = ['AAAA-AAAA-AAAA-AAA1', 'AAAA-AAAA-AAAA-AAA2', 'AAAA-AAAA-AAAA-AAA3', 'AAAA-AAAA-AAAA-AAA4'];

test('puts a new code in the link and its event at every click', async () => {
  serveCodes([...CODES]);
  const stopCodes = initReferenceCodes(config);
  await start();
  const { press } = pressable();
  press('pointerdown');
  assert.equal(referenceInUrl(press('click')), CODES[0]);
  assert.equal(sent[0].body.properties.reference_code, CODES[0]);
  await wait(5);
  const second = press('click');
  assert.equal(referenceInUrl(second), CODES[1]);
  assert.equal(second.match(/Ref/g).length, 1);
  await wait(5);

  setTrackingAllowed(false);
  assert.equal(referenceInUrl(press('click')), CODES[2]);
  assert.equal(sent.length, 2);
  stopCodes();
});

test('puts the code in links that are opened in a new tab or copied', async () => {
  for (const [type, button] of [['auxclick', 1], ['contextmenu', 2], ['pointerdown', 0]]) {
    serveCodes([...CODES]);
    const stopCodes = initReferenceCodes(config);
    await wait(1);
    assert.equal(referenceInUrl(pressable().press(type, button)), CODES[0], type);
    stopCodes();
  }
});

test('goes through the server when no code is there yet, and still counts the click', async () => {
  const track = globalThis.fetch;
  globalThis.fetch = async (url, init) => (url === '/api/wa-ref' ? new Promise(() => {}) : track(url, init));
  const stopCodes = initReferenceCodes(config);
  await start();
  const { link, press } = pressable();
  assert.equal(press('click'), `/api/wa-ref?to=${encodeURIComponent(HREF)}`);
  assert.equal(sent.length, 1);
  await wait(5);
  assert.equal(link.href, HREF);
  stopCodes();
});

test('never changes links to other places', async () => {
  serveCodes([...CODES]);
  const stopCodes = initReferenceCodes(config);
  await wait(1);
  for (const href of ['https://wa.me/620000000000?text=Hi', 'https://example.com/?text=Hi', 'https://wa.me/message/ABC123']) {
    assert.equal(pressable(href).press('click'), href);
  }
  stopCodes();
});

test('the server adds the code and redirects only to our own number', async () => {
  process.env.WA_REF_SECRET = SECRET;
  const open = (to) => referenceRedirect(new Request(`https://a.test/api/wa-ref?to=${encodeURIComponent(to)}`), SITES[0], [PHONE]);
  const ok = await open(HREF);
  assert.equal(ok.status, 302);
  const location = ok.headers.get('location');
  assert.equal(isApprovedDestination(location, config), true);
  assert.equal((await checkReference(new URL(location).searchParams.get('text'), SITES)).status, 'valid');
  for (const to of ['https://evil.example/', 'https://wa.me/620000000000?text=x', 'javascript:alert(1)', '']) {
    assert.equal((await open(to)).status, 400, to);
  }
  process.env.WA_REF_SECRET = '';
  const plain = await open(HREF);
  assert.equal(plain.headers.get('location'), HREF);
});
