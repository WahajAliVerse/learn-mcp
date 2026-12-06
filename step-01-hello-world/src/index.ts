import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { registerGetTime } from "./tools/get-time";
import { registerGreet } from "./tools/greet";

// Fixed facts about the server, not about any request, so they can live
// at module level.
const SERVER_INFO = { name: "learn-mcp-step-01", version: "0.1.0" } as const;

// Called by the handler for every request. Each request gets a brand-new
// McpServer, so nothing one caller does can leak into another caller's
// response.
function createServer(): McpServer {
  const server = new McpServer(SERVER_INFO);
  registerGreet(server);
  registerGetTime(server);
  return server;
}

// Created once, when the isolate starts. The handler holds only the factory
// and its options, never request data, so sharing it is safe.
// legacy "stateless" still answers older clients that send `initialize`,
// building a fresh server per POST and keeping no session.
const handler = createMcpHandler(createServer, {
  route: "/mcp",
  legacy: "stateless",
});

// Wrap the handler instead of exporting it directly: Wrangler treats a
// function default export as a WorkerEntrypoint class.
export default {
  fetch(request, env, ctx) {
    return handler(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
