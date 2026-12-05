# MCP server

A read-only MCP server lets Claude, Cursor, or any MCP client read your own desk: tier, positions, agent reads, points, markets, and your Hyperliquid badge. It cannot trade.

Official page: [https://elizebot.xyz/docs/mcp](https://elizebot.xyz/docs/mcp)  
Endpoint: `https://elizebot.xyz/api/mcp`

A TypeScript example lives in [examples/mcp-client](../examples/mcp-client).

## What it can and cannot do

**Read only.** There is no tool that places, cancels, closes, or signs anything, and none that changes a setting. A key reads the data of the account that made it, and nothing else. Orders still go through the desk and your confirm.

| Tool | Returns |
| ---- | ------- |
| `get_tier` | Your holder tier and perks. With an `address` argument, the tier that Elysium address would get (public on-chain balance). |
| `get_positions` | Open Hyperliquid positions of your desk wallet, with the stop and take-profit plan the desk keeps. |
| `get_agent_reads` | Agent reads used today (UTC), the daily limit, and agent slots. |
| `get_points` | Points total and trade count. Points have no cash value. |
| `get_markets` | The public market board: Hyperliquid marks and Elysium listings. |
| `get_hl_badge` | Your declared Hyperliquid address badge and its public numbers, if you added one. The address is declared, not verified. |

`get_tier` is the only tool that takes an argument: an optional Elysium address (`0x…`). Omit it to read your own tier. The other tools take no arguments.

## Create a key

1. On the desk, open **Settings**, then **Connections**.
2. Under **MCP read-only keys**, name the key and press **New key**.
3. Copy it once. The key starts with `elz_ro_` and is shown one time. The desk stores only a hash, so a lost key cannot be shown again: revoke it and make a new one.
4. Revoke stops the key at the next call. You can hold up to five active keys.

Keep the key out of shared repos and out of chat. Anyone holding it can read your positions. It still cannot trade.

## Claude Desktop

Add this to `claude_desktop_config.json`. It uses the `mcp-remote` bridge to reach the remote server. Put the real key in an environment variable, not in a file you commit.

```json
{
  "mcpServers": {
    "elize": {
      "command": "npx",
      "args": [
        "-y", "mcp-remote", "https://elizebot.xyz/api/mcp",
        "--header", "Authorization:Bearer ${ELIZE_MCP_KEY}"
      ],
      "env": {
        "ELIZE_MCP_KEY": "elz_ro_your_key_here"
      }
    }
  }
}
```

## Cursor

Add this to `~/.cursor/mcp.json` (all projects) or `.cursor/mcp.json` (one project).

```json
{
  "mcpServers": {
    "elize": {
      "url": "https://elizebot.xyz/api/mcp",
      "headers": {
        "Authorization": "Bearer elz_ro_your_key_here"
      }
    }
  }
}
```

Ready-to-copy snippets with a placeholder key are also in [examples/mcp-client](../examples/mcp-client).

## Limits and transport

- Transport: streamable HTTP, `POST /api/mcp`, stateless, JSON answers.
- Rate limit: 60 calls a minute per key.
- A missing, wrong, or revoked key returns `401`.
- Send `Content-Type: application/json` and `Accept: application/json, text/event-stream`.

List the tools:

```bash
curl -s https://elizebot.xyz/api/mcp \
  -H "Authorization: Bearer $ELIZE_MCP_KEY" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Call a tool (no arguments):

```bash
curl -s https://elizebot.xyz/api/mcp \
  -H "Authorization: Bearer $ELIZE_MCP_KEY" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"get_markets","arguments":{}}}'
```

Call `get_tier` for a public Elysium address:

```bash
curl -s https://elizebot.xyz/api/mcp \
  -H "Authorization: Bearer $ELIZE_MCP_KEY" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"get_tier","arguments":{"address":"0x0000000000000000000000000000000000000000"}}}'
```

Replace the zero address with the Elysium address you want to check. The server reads that address's public $ELIZE balance and returns the tier it would get.
