"use client";

import { useEffect } from "react";
import { agentTools, runAgentTool } from "@/lib/agent/tools";

type ModelContext = {
  registerTool: (tool: object, options?: { signal: AbortSignal }) => unknown;
};

/** Registers the read-only site tools with in-browser agents (WebMCP). */
export function WebMcpTools() {
  useEffect(() => {
    const { modelContext } = navigator as Navigator & { modelContext?: ModelContext };
    if (!modelContext) return;

    const controller = new AbortController();

    for (const { name, title, description, inputSchema } of agentTools) {
      const register = async () => {
        await modelContext.registerTool(
          {
            name,
            title,
            description,
            inputSchema,
            annotations: { readOnlyHint: true },
            execute: async (args: unknown) => runAgentTool(name, args),
          },
          { signal: controller.signal },
        );
      };
      register().catch((error) => {
        if (!controller.signal.aborted) console.warn(`WebMCP: could not register ${name}`, error);
      });
    }

    return () => controller.abort();
  }, []);

  return null;
}
