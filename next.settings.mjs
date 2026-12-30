// Shared by next.config.ts (Next.js) and vite.config.ts (vinext). Hostinger rewrites
// next.config.ts as CommonJS while building, which vinext cannot read.
import path from "node:path";

const nextConfig = {
  async headers() {
    const discovery =
      '</llms.txt>; rel="describedby"; type="text/plain", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"';

    return ["/", "/:locale(en|id|ja|ko|zh)", "/:locale(en|id|ja|ko|zh)/:page(about|contact|terms)"].map(
      (source) => ({ source, headers: [{ key: "Link", value: discovery }] }),
    );
  },
  async rewrites() {
    // vinext ignores folders that start with a dot, so the route lives under /mcp
    return [{ source: "/.well-known/mcp/server-card.json", destination: "/mcp/server-card" }];
  },
  async redirects() {
    return [
      { source: "/:page(about|contact|terms)", destination: "/en/:page", permanent: false },
    ];
  },
  turbopack: {
    root: path.resolve(process.cwd()),
  },
};

export default nextConfig;
