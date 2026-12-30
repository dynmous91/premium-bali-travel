import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  async headers() {
    const discovery =
      '</llms.txt>; rel="describedby"; type="text/plain", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"';

    return [
      "/",
      "/:locale(en|id|ja|ko|zh)",
      "/:locale(en|id|ja|ko|zh)/:page(about|contact|terms)",
      "/:locale(en|id)/:page(airport-transfer|car-rental-with-driver|alphard-rental-bali|hiace-rental-bali|ubud-day-tour)",
    ].map(
      (source) => ({ source, headers: [{ key: "Link", value: discovery }] }),
    );
  },
  async rewrites() {
    // vinext ignores folders that start with a dot, so the route lives under /mcp
    return [{ source: "/.well-known/mcp/server-card.json", destination: "/mcp/server-card" }];
  },
  async redirects() {
    return [
      { source: "/", destination: "/en", permanent: false },
      {
        source: "/:page(about|contact|terms|airport-transfer|car-rental-with-driver|alphard-rental-bali|hiace-rental-bali|ubud-day-tour)",
        destination: "/en/:page",
        permanent: false,
      },
    ];
  },
  turbopack: {
    root: path.resolve(process.cwd()),
  },
};

export default nextConfig;
