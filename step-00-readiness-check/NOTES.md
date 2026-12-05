# Step 00 Readiness Check: My Notes

## Tool versions

| Tool | Version |
| --- | --- |
| Node.js | v26.14.0 |
| npm | 11.21.3 |
| git | 2.53.0 |
| Wrangler (`npx wrangler`) | 4.171.0 |

Checked on my laptop (Ubuntu, `~/learn-mcp/learn-mcp`) on 2026-12-05.

## Results of the seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Yes (this commit, tag `step-00-done` and push) | Nothing |
| 2. The terminal | Yes, on second try | Field guide F0, "Keys on your computer" |
| 3. Reading TypeScript | Yes, on second try | Nothing (reviewed my mistakes with Claude) |
| 4. HTTP, JSON and APIs | Yes | Nothing |
| 5. SQL basics | Yes, on second try | Nothing (reviewed my mistakes with Claude) |
| 6. Keeping secrets safe | Yes, on second try | 14.7 "Where does the key go?", Field guide F0, F1, 17.8 "Where do the secrets live?", F6 "Secrets" |
| 7. Working with Claude in a Claude project | Yes, on second try | Nothing |

### Notes on my setup

- GitHub Desktop has no official Linux version, so I do my own Git work (diff, commit, tag, push) by hand in the terminal. Claude never commits or pushes.
- Check 7: new Claude Code sessions start in **Auto** mode and ran commands without asking. I switch to **Manual** so I approve each command myself.
- `origin` is my fork (`WahajAliVerse/learn-mcp`); `upstream` is `panaversity/learn-mcp`.

## Reflection

- **What I learned:** Claude writes most of the code, so my job is to read, check and notice. An instruction is not a permission, so I check what Claude can really reach and read every diff before I commit.
- **What was hard and how I got past it:** Environment variables and secrets for Cloudflare Workers were hard for me, because I had never deployed a Worker on Cloudflare, so I had no idea how they worked. Working through it with Claude, I understood where secrets go: `.dev.vars` locally and `wrangler secret put` in production.
- **What I will learn next on my own:** how environment variables and secrets work end to end with Wrangler, before Step 01.
