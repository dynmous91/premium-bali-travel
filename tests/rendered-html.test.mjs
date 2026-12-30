import assert from "node:assert/strict";
import test from "node:test";

const developmentPreviewMeta =
  /<meta(?=[^>]*\bname=["']codex-preview["'])(?=[^>]*\bcontent=["']development["'])[^>]*>/i;

const landingPages = [
  "airport-transfer",
  "car-rental-with-driver",
  "alphard-rental-bali",
  "hiace-rental-bali",
  "ubud-day-tour",
];

async function get(path) {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${path}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("renders development preview metadata", async () => {
  const response = await get("/en");

  assert.equal(response.status, 200);
  assert.match(
    response.headers.get("content-type") ?? "",
    /^text\/html\b/i,
  );
  assert.match(await response.text(), developmentPreviewMeta);
});

test("sends the root URL to the English homepage", async () => {
  const response = await get("/");

  assert.equal(response.status, 307);
  assert.match(response.headers.get("location") ?? "", /\/en$/);
});

test("renders service and vehicle pages in the languages they are written in", async () => {
  for (const locale of ["en", "id"]) {
    for (const page of landingPages) {
      const response = await get(`/${locale}/${page}`);
      const html = await response.text();

      assert.equal(response.status, 200, `/${locale}/${page}`);
      assert.match(html, new RegExp(`<html lang="${locale}"`));
      assert.match(html, new RegExp(`rel="canonical" href="[^"]*/${locale}/${page}"`));
      assert.equal(html.match(/<h1/g)?.length, 1);
      assert.equal(html.match(/<dt/g)?.length, 4);
    }
  }

  assert.equal((await get("/ja/airport-transfer")).status, 404);
});
