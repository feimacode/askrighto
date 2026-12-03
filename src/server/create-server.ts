import { McpServer } from "@modelcontextprotocol/server";
import { registerTools, type AnyToolDefinition } from "../core/define-tool.js";
import { allTools } from "../tools/index.js";
import { VERSION } from "../version.js";
import { serverInstructions } from "./instructions.js";
import { registerWidgetResource } from "./widget-resource.js";

export interface RouteOptions {
  /** Route name for counters: "public" or "internal". */
  route?: string;
  /** Vertical guidance for the initialize instructions. Defaults to energy. */
  instructions?: readonly string[];
}

export function createServer(
  tools: readonly AnyToolDefinition[] = allTools,
  opts: RouteOptions = {},
): McpServer {
  const server = new McpServer(
    { name: "askrighto", version: VERSION },
    { instructions: serverInstructions(opts.instructions) },
  );
  registerWidgetResource(server);
  registerTools(server, tools, { route: opts.route ?? "public" });
  return server;
}
