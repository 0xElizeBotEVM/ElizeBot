<p align="center">
  <img src="assets/logo.png" width="128" height="128" alt="Elize Bot">
</p>

<h1 align="center">Elize Bot</h1>

<p align="center">
  <strong>An AI agent trading desk for Hyperliquid perps.</strong><br>
  Agents propose. Guardrails check. Nothing fires without your confirm.
</p>

<p align="center">
  <a href="https://elizebot.xyz">elizebot.xyz</a> ·
  <a href="https://github.com/0xElizeBot/ElizeOS">GitHub</a> ·
  <a href="https://x.com/0xElizeBot">@0xElizeBot</a> ·
  <a href="https://t.me/ElizeChat">Telegram</a> ·
  <a href="https://elizebot.xyz/docs">Docs</a>
</p>

---

## What it is

Elize is a web desk where you talk to your own AI agents about Hyperliquid perpetual markets. An agent can turn a plain-language idea into an order card. The risk engine runs a fixed set of checks on every card. You confirm, or you let the card expire and nothing is sent.

You can type the same ticket yourself. Agent cards and manual tickets share the same checks and the same confirm step.

Paper mode is the default: the desk calculates margin, fees, funding, stops and liquidation against a guarded mark, and nothing is sent to an exchange. Live orders, when you enable them, go to your own Hyperliquid account through an agent key you approve. That key can place and cancel orders. It cannot withdraw.

## Live now

These features are on the desk today at [elizebot.xyz](https://elizebot.xyz):

- **AI agents with human confirm** — a model proposes at most one order card. It cannot set the price. The card is valid for 45 seconds. Confirm runs the checks again against a fresh mark.
- **Hard guardrails** — fourteen server-side checks on every card and ticket. Caps, a daily loss stop, an emergency stop and a trading halt. The model and the browser cannot switch them off. See [docs/guardrails.md](docs/guardrails.md).
- **Split take profit** — up to three reduce-only exits on a position, instead of a single target.
- **Stop to entry after TP1** — after the first split leg fills, the stop can move to the entry price.
- **Paper mode** — full desk behavior, no exchange order.
- **Hyperliquid PnL badge** — a badge built from the public fills of a Hyperliquid address you declare.
- **Read-only MCP** — Claude, Cursor, or any MCP client can read your desk at `https://elizebot.xyz/api/mcp` with a key you create. It cannot trade. Docs: [elizebot.xyz/docs/mcp](https://elizebot.xyz/docs/mcp) and [docs/mcp.md](docs/mcp.md).

Holding $ELIZE never changes a trading cap. Tiers add agent slots, daily model reads, and a points multiplier only. Points have no cash value.

## Architecture

High level, and only this. Production source is not in this repository.

```mermaid
flowchart LR
  subgraph Clients
    Desk[Web desk]
    MCP[Read-only MCP]
  end

  Desk --> Agents[Agent layer / LLM router]
  Agents --> Risk[Guardrails / risk engine]
  Desk --> Risk
  Risk --> HL[Hyperliquid API]
  Desk --> Gate["$ELIZE gating on Elysium"]
  MCP -.->|tier, positions, reads, points, markets, badge| Desk
```

- The **web desk** is where you chat, read the ticket, and confirm.
- The **agent layer** turns a message and a minimized market snapshot into a fixed-shape reply, then into at most one order card. Invented fields, including any price the model writes, are dropped.
- The **guardrails / risk engine** decide whether a card may exist. A failed card still shows, with the failed checks named, and it cannot be accepted.
- **Hyperliquid** is the venue for prices and for live orders. Live orders are a market IOC through the approved agent key, after your confirm.
- **Elysium** is where $ELIZE lives. The server reads on-chain balances to set your tier. Elysium listings can be shown with prices; the desk does not send orders there.
- The **read-only MCP** exposes account data to tools you connect. There is no MCP tool that places, cancels, closes, or signs anything.

## $ELIZE tiers

The desk is free to use. Your tier comes from the $ELIZE you hold on Elysium, summed across wallets you have proven on the account.

Token: `$ELIZE` on Montra / Elysium (chain id `99901`)  
Contract: `0x0564d29215ad098ee782f0be12617412d4d20a33`

| Tier   | Hold              | Agent reads / UTC day | Agents | Points      |
| ------ | ----------------- | --------------------: | -----: | ----------- |
| Free   | 0                 |                    30 |      5 | ×1          |
| Holder | 100,000+          |                   100 |      8 | ×1.25       |
| Pro    | 1,000,000+        |                   300 |     15 | ×1.50       |
| Whale  | 10,000,000+       |                 1,000 |     30 | ×2          |

When the day's model reads are used, the desk planner still answers, so the desk does not lock. If the chain cannot be read, the last verified tier is kept for up to a day, then Free. Full notes: [docs/tiers.md](docs/tiers.md).

## Security model

- **Your funds stay on your Hyperliquid account.** You approve a separate agent key from your wallet. It can place and cancel orders. It cannot withdraw. You can revoke the approval.
- **Confirm before any order.** A card expires in 45 seconds. Expiry sends nothing. On confirm, the mark is read again and the fourteen checks run a second time.
- **A stop is required** on every new position.
- **The read-only MCP cannot trade.** A key reads the account that created it, and nothing else. The desk stores only a hash of the key. Lost keys are revoked, not recovered.
- **The desk never asks for a seed phrase or a private key.** Sign-in is a message signature, not a transaction and not a spending approval.
- **No keys, no `.env`, and no production source** are stored in this repository.

See [SECURITY.md](SECURITY.md) to report a vulnerability privately.

A stop is a trigger, not a promised fill price. In a fast market the result can be worse than the stop you set, and a leveraged position can lose its entire margin.

## Next

Not live yet. These are the next things we are building:

- **Agent Launch on Elysium** — launch a token for your agent, from the desk, with access gated by $ELIZE tier.
- **Trading contest with a public leaderboard.**
- **Community chat inside the desk.**

Nothing on that list has a date, and none of it changes how an order is confirmed today.

## This repository

This repo is public documentation and a small example client. It is here so traders and builders can see how the desk is put together, how the guardrails work, and how to hook a read-only MCP client — without being asked to trust a screenshot.

| Path | What it is |
| ---- | ---------- |
| [docs/mcp.md](docs/mcp.md) | Read-only MCP guide, tools, and client config |
| [docs/guardrails.md](docs/guardrails.md) | Caps, the fourteen checks, emergency stop |
| [docs/tiers.md](docs/tiers.md) | $ELIZE holder tiers |
| [examples/mcp-client](examples/mcp-client) | TypeScript client that calls `/api/mcp` with `ELIZE_MCP_KEY` |

## Links

- Desk: [elizebot.xyz](https://elizebot.xyz)
- Docs: [elizebot.xyz/docs](https://elizebot.xyz/docs) · MCP: [elizebot.xyz/docs/mcp](https://elizebot.xyz/docs/mcp)
- GitHub: [github.com/0xElizeBot/ElizeOS](https://github.com/0xElizeBot/ElizeOS)
- X: [@0xElizeBot](https://x.com/0xElizeBot)
- Community: [t.me/ElizeChat](https://t.me/ElizeChat)

## Contributing

Ideas, bugs, and typo fixes are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). For a vulnerability, use GitHub Security Advisories — see [SECURITY.md](SECURITY.md).

## License

The contents of this repository are released under the [MIT License](LICENSE). That license covers this documentation and the example client, not the production desk, and not Hyperliquid, Elysium, or Montra.

Elize Bot is not affiliated with Hyperliquid, Elysium, or Montra. Those names are used only to describe venues and a token. Leveraged perps can be liquidated. Nothing in this repository is an offer, a forecast, or a promise about the price of any token.
