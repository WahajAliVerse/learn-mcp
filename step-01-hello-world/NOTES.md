https://learn-mcp-step-01.wahajali.workers.dev/mcp

# Step 01 Hello World: My Notes

## What I checked by hand

- **Load tests in the MCP Inspector** (concurrency 1,000, zero errors in both). These show the server holds up under load, but not that each reply has the right name; the Vitest test (prompt 5) checks that.

  | Tool | Requests | OK | Errors | Target rate | Achieved rate | Dropped slots | Latency p50 / p95 / max |
  | --- | --- | --- | --- | --- | --- | --- | --- |
  | `greet` | 148 | 148 | 0 | 1,000/s | 14.8/s | 9,852 | 69.5 / 180.4 / 379.8 ms |
  | `get_time` | 1,000 | 1,000 | 0 | 10,000/s | 43.0/s | 231,586 | 419.6 / 1,198.3 / 1,375.6 ms |

  The achieved rate was far below the target, and many slots were dropped, so these runs show what my load test could send, not the server's limit.
- **Bug I found: empty time zone.** The MCP Inspector sends `""` when the time zone box is left blank. The old schema had `.min(1)`, so `""` was rejected as an error instead of meaning UTC. A default parameter (`{ timezone = "UTC" }`) only covers a missing value, not an empty string. Fix: removed `.min(1)` and used `args.timezone || "UTC"`, so missing and empty both give UTC.

## How to run, test and deploy

Run every command from inside `step-01-hello-world/`.

- **Install:** `npm install`
- **Run locally:** `npm run dev` serves the MCP endpoint at `http://localhost:8787/mcp` (any other path returns 404).
- **Inspect locally:** in a second terminal, `npx @modelcontextprotocol/inspector`, open the link it prints, add a server with transport **Streamable HTTP** and URL `http://localhost:8787/mcp`, connect, then **Tools → List Tools** and run `greet` and `get_time`.
- **Test:** `npm test` runs the Vitest suite inside the Workers runtime. It sends 20 concurrent `greet` calls with different names and checks each reply has its own name.
- **Type-check:** `npm run typecheck` regenerates `worker-configuration.d.ts` with `wrangler types`, then runs `tsc` (no output files; Wrangler bundles the code).
- **Deploy:** `npx wrangler login` once, then `npm run deploy`. The Worker `learn-mcp-step-01` goes live at `https://learn-mcp-step-01.wahajali.workers.dev`, and clients use that URL plus `/mcp`.
- **Connect:** add the `/mcp` URL as a custom connector in Claude (**Customize → Connectors**, No sign-in) and as a custom MCP server in ChatGPT (**chatgpt.com/plugins**, No authentication).

## Reflection

- **What I learned:** Why and how the factory creates a new MCP server for every request. From Step 4, tools will carry the caller's user, company and role, so a shared server could leak one user's data to another. My Vitest test sends 20 concurrent `greet` calls with different names and checks that each reply has its own name, and my MCP Inspector load tests at concurrency 1,000 returned zero errors.
- **What was hard and how I got past it:** The empty time zone bug. The MCP Inspector sends `""` when the time zone box is blank. The schema trimmed it and then required at least 1 character (`.min(1)`), so it raised a validation error, and the default parameter (`timezone = "UTC"`) never applied, because a default only covers a missing value, not an empty string. I removed `.min(1)` and used `args.timezone || "UTC"`, so missing and empty both mean UTC.
- **What I will learn next on my own:** Going deeper into building custom MCP Apps.
