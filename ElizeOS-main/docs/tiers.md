# $ELIZE holder tiers

The desk is free for everyone. Holding $ELIZE adds extras. It never changes a trading limit.

Official page: [https://elizebot.xyz/docs/access](https://elizebot.xyz/docs/access)

## Token

- Name: `$ELIZE`
- Chain: Montra / Elysium, chain id `99901`
- Contract: `0x0564d29215ad098ee782f0be12617412d4d20a33`

Your tier comes from the $ELIZE you hold on Elysium, summed across the wallets on your account. The server reads the balance on chain, so the browser cannot edit it.

## Tiers

| Tier | Hold | Agent reads per UTC day | Agents | Points multiplier |
| ---- | ---- | ----------------------: | -----: | ----------------- |
| Free | Nothing | 30 | 5 | ×1 |
| Holder | 100,000+ | 100 | 8 | ×1.25 |
| Pro | 1,000,000+ | 300 | 15 | ×1.50 |
| Whale | 10,000,000+ | 1,000 | 30 | ×2 |

Agent reads are model-backed replies. When the day’s reads are used, the desk planner still answers, so nothing locks. Points are counters and carry no cash value.

Existing agents are never removed if a tier later drops.

## What it does not change

| Holding $ELIZE changes | Does not change |
| ---------------------- | --------------- |
| Agent reads per day, agent slots, points multiplier, a tier badge | Leverage cap, size cap, daily loss stop, slippage cap, fees, funding, or any order the engine will accept |

Live order ceilings are the same for every account. See [guardrails.md](guardrails.md).

## How it is checked

1. You sign in. The wallet on your account is the one the server reads.
2. The server reads that address’s token balance on chain, using the token’s own decimals.
3. If you hold $ELIZE in another wallet, link it from the holder page by signing a message. It is not a transaction and moves no funds.
4. If the chain cannot be read, the desk keeps your last verified tier for up to a day, then Free. Nobody is locked out of the desk.

A balance in a wallet you did not prove does not count. The server only reads addresses your own signature proved.

## Next, and not a perk of any tier

Agent Launch on Elysium is on the public roadmap. It is not live. When it ships, launch slots are expected to be gated by tier. That design is not final.
