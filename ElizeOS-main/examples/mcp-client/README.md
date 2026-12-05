# Elize read-only MCP client

A small TypeScript example that calls the public MCP server at `https://elizebot.xyz/api/mcp`. It can list tools and call the six read-only tools. It cannot place, cancel, or sign an order — the server has no such tools.

Full guide: [../../docs/mcp.md](../../docs/mcp.md) and [https://elizebot.xyz/docs/mcp](https://elizebot.xyz/docs/mcp).

## Setup

1. In the desk, open **Settings → Connections** and create an MCP read-only key. It starts with `elz_ro_` and is shown once.
2. Copy `.env.example` to `.env` (or export the variable in your shell). Put the key in `ELIZE_MCP_KEY`.
3. Do not commit `.env` or a real key.

```bash
cd examples/mcp-client
export ELIZE_MCP_KEY=elz_ro_your_key_here   # paste your key, do not commit it
npx --yes tsx src/index.ts tools
npx --yes tsx src/index.ts get_tier
npx --yes tsx src/index.ts get_markets
npx --yes tsx src/index.ts get_positions
```

Node 18 or newer is enough. The script uses `fetch` and `npx tsx`. There are no other dependencies.

Optional: `ELIZE_MCP_URL` if you need to override the endpoint. The public URL is `https://elizebot.xyz/api/mcp`.

## Claude Desktop and Cursor

- [claude_desktop_config.example.json](claude_desktop_config.example.json) — add the `elize` block to `claude_desktop_config.json`.
- [cursor-mcp.example.json](cursor-mcp.example.json) — add the `elize` block to `~/.cursor/mcp.json` or `.cursor/mcp.json`.

Replace `elz_ro_your_key_here` with your key, and keep that file out of git.

## Tools

| Tool | What you get |
| ---- | ------------ |
| `get_tier` | Holder tier and perks. Optional Elysium `address`. |
| `get_positions` | Open positions, plus the desk's stop and take-profit plan. |
| `get_agent_reads` | Model reads used today (UTC), daily limit, agent slots. |
| `get_points` | Points total and trade count. Points have no cash value. |
| `get_markets` | Public Hyperliquid marks and Elysium listings. |
| `get_hl_badge` | Declared Hyperliquid badge, if you added one. |

Rate limit: 60 calls a minute per key. A missing, wrong, or revoked key returns `401`.
