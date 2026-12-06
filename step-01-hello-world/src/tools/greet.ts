import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// One schema gives the TypeScript type, the runtime check and the JSON
// Schema the model sees, so the limits here are also hints to the model.
const inputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .describe("The name of the person to greet, for example \"Ayesha\"."),
});

const outputSchema = z.object({
  greeting: z.string().describe("The greeting sentence."),
});

export function registerGreet(server: McpServer): void {
  server.registerTool(
    "greet",
    {
      title: "Greet someone",
      description:
        "Return a short, friendly greeting for a person by name. Use this when the user asks you to greet, welcome or say hello to someone. Not for telling the time; use get_time for that.",
      inputSchema,
      outputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ name }) => {
      const result = { greeting: `Hello, ${name}! Welcome to Stockroom.` };
      // Structured content for clients that read it, plus the same answer
      // as text for clients that only show text.
      return {
        content: [{ type: "text", text: result.greeting }],
        structuredContent: result,
      };
    },
  );
}
