import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const inputSchema = z.object({
  timezone: z
    .string()
    .trim()
    // No minimum length: some clients (the MCP Inspector, for one) send ""
    // for an empty optional field, and that should mean UTC, not an error.
    .max(64)
    .optional()
    .describe(
      "An IANA time zone name, for example \"Asia/Karachi\", \"Europe/London\" or \"America/New_York\". Leave it out or empty to get the time in UTC.",
    ),
});

const outputSchema = z.object({
  timezone: z.string().describe("The IANA time zone the time is shown in."),
  local: z.string().describe("The current date and time in that time zone, readable by people."),
  utcOffset: z.string().describe("The zone's offset from UTC right now, for example \"GMT+05:00\"."),
  utc: z.string().describe("The same moment in UTC, as an ISO 8601 timestamp."),
});

// Intl throws a RangeError for an unknown zone, which is the most reliable
// check: it uses the same time zone database the formatter will use.
function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

export function registerGetTime(server: McpServer): void {
  server.registerTool(
    "get_time",
    {
      title: "Get the current time",
      description:
        "Return the current date and time, in UTC or in a given IANA time zone. Use this when the user asks what time or date it is, anywhere in the world. Convert a city or country to its IANA zone first (Lahore is \"Asia/Karachi\").",
      inputSchema,
      outputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async (args) => {
      // Missing and empty both fall back to UTC.
      const timezone = args.timezone || "UTC";
      if (!isValidTimeZone(timezone)) {
        // A recoverable error: tell the model what was wrong and how to fix
        // it, instead of throwing an opaque exception.
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `"${timezone}" is not a valid IANA time zone. Use a name such as "Asia/Karachi" or "Europe/London", or leave timezone out for UTC.`,
            },
          ],
        };
      }

      const now = new Date();
      const local = new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        dateStyle: "full",
        timeStyle: "long",
      }).format(now);
      const utcOffset =
        new Intl.DateTimeFormat("en-US", { timeZone: timezone, timeZoneName: "longOffset" })
          .formatToParts(now)
          .find((part) => part.type === "timeZoneName")?.value ?? "GMT";

      const result = { timezone, local, utcOffset, utc: now.toISOString() };
      // For UTC the formatted time already ends in "UTC", so don't repeat it.
      const summary = timezone === "UTC" ? `It is ${local}.` : `It is ${local} (${timezone}).`;
      return {
        content: [{ type: "text", text: summary }],
        structuredContent: result,
      };
    },
  );
}
