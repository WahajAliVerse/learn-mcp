import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

// The 2026-07-28 spec has no handshake: every request carries its protocol
// version and client details in _meta, and names its method in headers too.
const PROTOCOL_VERSION = "2026-07-28";
const REQUEST_META = {
  "io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
  "io.modelcontextprotocol/clientCapabilities": {},
  "io.modelcontextprotocol/clientInfo": { name: "vitest", version: "0.0.0" },
};

interface ToolCallResponse {
  jsonrpc: "2.0";
  id: number;
  result?: {
    content: { type: string; text: string }[];
    structuredContent?: { greeting: string };
    isError?: boolean;
  };
  error?: { code: number; message: string };
}

// Send one tools/call for greet straight to the Worker's fetch handler.
async function callGreet(id: number, name: string): Promise<ToolCallResponse> {
  const response = await exports.default.fetch(
    new Request("http://localhost/mcp", {
      method: "POST",
      headers: {
        // The handler validates Host to block DNS rebinding; a Request built
        // in a test has none, so set it as a real client would.
        host: "localhost",
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        "mcp-protocol-version": PROTOCOL_VERSION,
        "mcp-method": "tools/call",
        "mcp-name": "greet",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id,
        method: "tools/call",
        params: { name: "greet", arguments: { name }, _meta: REQUEST_META },
      }),
    }),
  );
  expect(response.status).toBe(200);
  return parseBody(response);
}

// The handler may answer as plain JSON or as a short SSE stream, depending
// on its response mode, so accept both.
async function parseBody(response: Response): Promise<ToolCallResponse> {
  const text = await response.text();
  if (!(response.headers.get("content-type") ?? "").includes("text/event-stream")) {
    return JSON.parse(text) as ToolCallResponse;
  }
  const dataLine = text
    .split("\n")
    .find((line) => line.startsWith("data: ") && line.includes('"id"'));
  if (!dataLine) throw new Error(`No JSON-RPC response in SSE body: ${text}`);
  return JSON.parse(dataLine.slice("data: ".length)) as ToolCallResponse;
}

describe("greet under concurrency", () => {
  it("gives each of 20 concurrent callers their own name back", async () => {
    const names = Array.from({ length: 20 }, (_, i) => `Caller-${String(i + 1).padStart(2, "0")}`);

    // Fire all 20 at once, so they overlap inside the same isolate.
    const responses = await Promise.all(names.map((name, i) => callGreet(i + 1, name)));

    responses.forEach((response, i) => {
      const name = names[i];
      expect(response.error).toBeUndefined();
      expect(response.id).toBe(i + 1);
      expect(response.result?.isError).toBeFalsy();
      // The greeting must contain this caller's name, and no other caller's.
      const greeting = response.result?.structuredContent?.greeting ?? "";
      expect(greeting).toContain(name);
      for (const other of names) {
        if (other !== name) expect(greeting).not.toContain(other);
      }
      expect(response.result?.content[0]?.text).toBe(greeting);
    });
  });
});
