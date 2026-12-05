# Guardrails

Risk controls are code, not suggestions. They run on the server for every order card and every ticket. The model and the browser cannot switch them off.

A failed card still shows, with each failed check named, but it cannot be accepted. On confirm, the mark is read again and the same checks run a second time.

Official page: [https://elizebot.xyz/docs/risk](https://elizebot.xyz/docs/risk)

## Caps and their defaults

You can lower a cap in settings. You cannot raise it above the server value. A tampered request cannot widen a limit.

| Cap | Default | Range | Who can change it |
| --- | ------- | ----- | ----------------- |
| Position size | 100 USD | 10 to 5,000 USD (server) | You can lower it. You cannot raise it above the server value. |
| Leverage | 3x | 1x to 10x, and never above the coin’s own maximum | You can lower it. 10x is a hard ceiling in code. |
| Daily loss stop | 50 USD | 1 to 5,000 USD (server) | You can lower it. |
| Slippage | 30 bps | 1 to 100 bps | You can lower it. |
| Minimum size | 10 USD | Fixed | Nobody. |

Holding $ELIZE does not change these caps. Tiers add agent slots, daily model reads, and a points multiplier only. See [tiers.md](tiers.md).

Live orders also have their own ceilings, written into code: 100 USD a position, 500 USD across the account, 5x leverage, and 100 USD of daily loss. An environment value on the server can only lower them. Cancel, pause, flatten, and reduce-only orders are not blocked by these live ceilings.

## The fourteen checks

Every order card and ticket is evaluated against all fourteen. A single failure blocks it.

| Check | Passes when |
| ----- | ----------- |
| Agent active | The emergency stop and the trading halt are off. |
| Allowed market | The market is on the allowed list and has a mark. |
| Book price | A usable venue mark exists. The price never comes from the model. |
| Leverage | A whole number between 1 and your cap. |
| Max size | At or under your position cap. |
| Min size | At least 10 USD. |
| Rounded size | The size, rounded to the venue’s lot, is still above the minimum and under the cap. |
| Slippage | Your slippage limit is between 1 and 100 bps. |
| Day loss | Today’s result, fees and funding included, has not reached your daily loss stop. |
| Exposure | Net exposure stays under the cap, or the order reduces it. |
| Take-profit | Unset, or between 0.1% and 25%. |
| Stop-loss | Present, between 0.1% and 15%. |
| Liquidation distance | The stop sits at least one point inside the estimated liquidation price. |
| Equity share | The size is at most 25% of equity. |

A stop-loss is required on every new position. Split take profit (up to three reduce-only exits) is available on the ticket instead of a single target. After the first split leg fills, the stop can move to the entry price.

## Emergency stop and trading halt

| Control | Scope | Effect |
| ------- | ----- | ------ |
| Emergency stop | Your account | Blocks new positions, cancels waiting cards and resting orders, and flattens positions at the mark. |
| Global stop | The whole desk | The operator can stop every account. |
| Trading halt | The whole desk, by server flag | Blocks new positions and resting fills. Closing stays available. |

Re-arming after an emergency stop needs a fresh wallet signature, so a stolen session cannot turn trading back on.

The emergency stop, the trading halt, and the daily loss stop block new risk. They never block a close.

## Daily loss stop

The day runs on UTC. Realized results, fees, funding, and open unrealized loss all count. Once the total reaches your cap, new positions are refused until the next UTC day. Closes are never refused.

## How a card is built

The model must answer in a fixed shape: a reply, a short reasoning, and at most one order (market, side, size in USD, leverage, stop-loss percent, and target percent). Anything outside that shape, including a price, is discarded. The card is built from the venue mark, never from a number the model wrote.

Then the fourteen checks run, and you decide. Accept within 45 seconds, or let the card expire. Expiry sends nothing.

## A stop is a trigger, not a promised price

A stop closes at the trigger, or at the mark if the price gapped past it. In a fast market the result can be worse than the stop you set, and a leveraged position can lose its entire margin.
