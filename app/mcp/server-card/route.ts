import { mcpCapabilities, mcpProtocolVersions, mcpServerInfo } from "@/lib/agent/mcp";
import { agentTools } from "@/lib/agent/tools";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const endpoint = `${siteUrl}/mcp`;

  return Response.json(
    {
      // SEP-1649 fields, plus name and remotes for clients that expect a flat card
      $schema: "https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json",
      name: mcpServerInfo.name,
      version: mcpServerInfo.version,
      protocolVersion: mcpProtocolVersions[0],
      serverInfo: mcpServerInfo,
      description: "Vehicles, services, business details and booking links for Premium Bali Travel. Read-only.",
      documentationUrl: `${siteUrl}/llms.txt`,
      transport: { type: "streamable-http", endpoint },
      remotes: [{ type: "streamable-http", url: endpoint }],
      capabilities: mcpCapabilities,
      authentication: { required: false, schemes: [] },
      tools: agentTools,
    },
    { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=3600" } },
  );
}
