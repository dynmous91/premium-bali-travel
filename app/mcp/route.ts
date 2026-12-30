import { mcpCapabilities, mcpProtocolVersions, mcpServerInfo } from "@/lib/agent/mcp";
import { agentTools, runAgentTool } from "@/lib/agent/tools";

// Stateless, read-only MCP server (Streamable HTTP). Next.js answers GET and DELETE
// with 405, which tells clients there is no event stream or session.

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id",
  "Cache-Control": "no-store",
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const reply = (id: unknown, result: object) =>
  Response.json({ jsonrpc: "2.0", id, result }, { headers });
const fail = (id: unknown, code: number, message: string, status = 200) =>
  Response.json({ jsonrpc: "2.0", id, error: { code, message } }, { status, headers });

export async function POST(request: Request) {
  let message: unknown;
  try {
    message = await request.json();
  } catch {
    return fail(null, -32700, "Parse error", 400);
  }
  if (!isObject(message) || message.jsonrpc !== "2.0") {
    return fail(null, -32600, "Invalid request", 400);
  }

  const { id, method } = message;
  const params = isObject(message.params) ? message.params : {};

  // Notifications and responses need no reply
  if (id === undefined || typeof method !== "string") {
    return new Response(null, { status: 202, headers });
  }

  switch (method) {
    case "initialize": {
      const requested = params.protocolVersion;
      return reply(id, {
        protocolVersion:
          mcpProtocolVersions.find((version) => version === requested) ?? mcpProtocolVersions[0],
        capabilities: mcpCapabilities,
        serverInfo: mcpServerInfo,
      });
    }
    case "ping":
      return reply(id, {});
    case "tools/list":
      return reply(id, {
        tools: agentTools.map((tool) => ({
          ...tool,
          annotations: { readOnlyHint: true, openWorldHint: false },
        })),
      });
    case "tools/call": {
      const tool = agentTools.find(({ name }) => name === params.name);
      if (!tool) return fail(id, -32602, "Unknown tool");
      return reply(id, runAgentTool(tool.name, params.arguments));
    }
    default:
      return fail(id, -32601, "Method not found");
  }
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers });
}
