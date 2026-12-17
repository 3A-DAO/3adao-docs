---
title: MCP tools reference
nav: MCP tools reference
description: The 15 read-only tools of the 3A DAO MCP server at https://3adao.org/mcp, what each takes and what each returns.
section: For agents
order: 31
---

The server at `https://3adao.org/mcp` has 15 tools. All are read-only (`readOnlyHint: true`, `destructiveHint: false`) and none takes a key. This page follows the server's own `tools/list` answer of 17 December 2026, read after `get_yields` was added; that answer is the authority, and an agent should read it at connect time.

```bash
curl -s -X POST https://3adao.org/mcp \
  -H "content-type: application/json" \
  -H "accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## Summary

| Tool | Inputs | Returns | Same data as |
| --- | --- | --- | --- |
| `get_cycle_signals` | none | Every early-warning indicator: value, momentum, status, rule, record, source and dates | [/data/indicators.json](https://3adao.org/data/indicators.json) |
| `get_indicator_history` | `id` (required) | Ten years of one indicator | `/data/history/{id}.json` |
| `get_macro` | none | The macro view: each chart with its reading rule, source, dates and points | [/data/macro.json](https://3adao.org/data/macro.json) |
| `get_attention` | `theme` (optional) | Attention by theme, each signal with its reading and percentile | [/data/attention.json](https://3adao.org/data/attention.json) |
| `get_assets` | `lane` (optional) | Every asset placed by its 28-day growth and size, and the ones not placed with the reason | [/data/assets.json](https://3adao.org/data/assets.json) |
| `get_yields` | none | The 28-day on-chain yield of every lending market on Ethereum and Arbitrum, with its size, and the markets left out with the reason | [/data/yields.json](https://3adao.org/data/yields.json) |
| `get_daily_history` | `key` (required) | The daily history of one /rwa or /strategies row, or one /yield market, every point raw and re-checkable | `/data/daily/values.json` and `/data/daily/yields.json` |
| `search_tokens` | `query` and field filters (all optional) | The token cards on the list, sorted by name | [/data/tokens.json](https://3adao.org/data/tokens.json) |
| `get_token` | `symbol` (required) | One token card with every quote | `/data/tokens/{symbol}.json` |
| `get_vault_card` | `slug` (optional) | One protocol or vault audit card, or the list of slugs | `/data/vaults/{slug}.json` |
| `get_rwa` | none | The real-world-asset tokens | [/data/rwa.json](https://3adao.org/data/rwa.json) |
| `get_strategies` | none | The strategy tokens | [/data/strategies.json](https://3adao.org/data/strategies.json) |
| `get_agent_tool` | `slug` (optional) | One agent-tool card, or the list of slugs | `/data/agent-tools/{slug}.json` |
| `get_wallet` | `address` (optional) | One liquidity-provider wallet's scores, or the list of wallets | `/data/wallets/{address}.json` |
| `get_fact_checks` | `entity` (optional) | Every published quote with its source, check date and status | [/data/facts.json](https://3adao.org/data/facts.json) |

## Read

### `get_cycle_signals`

The early-warning indicators of 3adao.org: value, momentum, status (CALM, WATCH, WARNING or STALE), rule, out-of-sample record, source and dates for each. No inputs. How to read the answer: [Read](/data/read#the-market-check).

### `get_indicator_history`

Ten years of one cycle indicator: each point with its date, value `x` and status under the card's rule (CALM, WATCH, WARNING, or null).

| Input | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | string | yes | Indicator id, A1 to F2 as in `get_cycle_signals`, for example `A3` |

### `get_macro`

The /macro data: cycle groups A to B (government net spending, which is the private sector surplus, and the Treasury cash account) plus the Fed balance sheet, reverse repo, M2, the broad dollar and BIS private credit. Each chart with its one-sentence reading rule, source, dates and points. No inputs. Stablecoin supply and velocity have moved to [/data/onchain.json](https://3adao.org/data/onchain.json); this answer keeps them until the date in `moved.until`.

### `get_attention`

Attention by theme (Bitcoin, crypto, DeFi, stablecoins, AI, private credit, real-world assets): each signal with its latest reading and its percentile within its own 1-year range. No blended score.

| Input | Type | Required | Meaning |
| --- | --- | --- | --- |
| `theme` | string | no | One theme id, for example `defi` |

## Assets

### `get_assets`

The [/assets](https://3adao.org/assets) data: every asset the site reads (lending markets, liquid staking, real-world credit and treasury tokens, strategy tokens), each placed by how much one unit grew over the last 28 days, per year, compounded, with its size in US dollars. Each record: lane, name, chain, the growth, the size and how it was read, both blocks and times, and for tokens both raw answers. Assets not placed are listed with the reason. Past values only, not a forecast. How to read it: [Assets overview](/data/assets#assets-overview-where-the-yield-is).

| Input | Type | Required | Meaning |
| --- | --- | --- | --- |
| `lane` | string | no | One lane, for example `Treasury bills` |

### `get_yields`

The [/yield](https://3adao.org/yield) data, the same document as [/data/yields.json](https://3adao.org/data/yields.json): one row per lending market on Ethereum and Arbitrum (an Aave reserve, a Morpho Blue market or a MetaMorpho vault), each with its 28-day on-chain yield per year, compounded, its size in US dollars, the contract and call, both blocks and the raw values, plus the markets left out and why. The day-by-day history of one market is `get_daily_history` with its card id. Past values only, not a forecast. No inputs.

### `search_tokens`

The token cards on the [/tokens](https://3adao.org/tokens) list, optionally filtered. Sorted by name; no prices and no ranking by return. Each field value is 3A DAO's reading of the issuer's quotes; call `get_token` for the quotes.

| Input | Type | Values |
| --- | --- | --- |
| `query` | string | Part of a name or symbol |
| `category` | string | A category, as on the card |
| `value_source` | string | `fees/burn`, `governance only`, `collateral claim`, `staking`, `real-world asset`, `none stated`, `Not stated` |
| `holder_claim` | string | `vote`, `redemption`, `revenue share as stated by issuer`, `none`, `Not stated` |
| `supply_rule` | string | `cap`, `rate`, `mint by vote`, `unknown`, `Not stated` |
| `who_changes_rules` | string | `DAO vote`, `council`, `multisig`, `issuer`, `immutable`, `Not stated` |
| `exit_route` | string | `redeem with issuer`, `withdrawal queue`, `unstake`, `market sale`, `Not stated` |
| `custody` | string | `custodian`, `smart contract`, `issuer`, `Not stated` |
| `revenue` | string | `issuer-stated`, `Not stated` |

All inputs are optional.

### `get_token`

One token card: each field with its evidence cells (statement, verbatim quote, source URL, check date, FOUND or STALE) or "Not stated". A token that is not on the list still answers, with `on_list` false and the reason.

| Input | Type | Required | Meaning |
| --- | --- | --- | --- |
| `symbol` | string | yes | Symbol or slug, for example `UNI` |

### `get_vault_card`

A protocol or vault audit card: where the yield comes from, what happens to a deposit, who controls upgrades and parameters (contract reads with chain, contract, call, block and raw answer, plus the issuer's quotes), audits, incidents, and what could not be found. `yield_28d` is the 28-day on-chain yield: the growth of the vault's own exchange rate, read with the same call at two blocks (both raw answers given), compounded APY, share-price growth only, no price or size. Answers with the committed contract reads; the web page re-reads them live.

| Input | Type | Required | Meaning |
| --- | --- | --- | --- |
| `slug` | string | no | For example `lido-steth`. Without it, the tool lists the slugs. |

### `get_rwa`

The [/rwa](https://3adao.org/rwa) data: tokens that hold loans, funds, treasury bills or shares off-chain, one row per token and chain with $1M or more on that chain. Each row: how the price is set, value per token, size with the price used, supply and owner, contract and call, and the block it was read at, with the raw values. No inputs.

### `get_strategies`

The [/strategies](https://3adao.org/strategies) data: tokens whose value follows a managed trading strategy or a rule-based basket, one row per token and chain, with the same fields as `get_rwa`; size is given where the token can be priced. No inputs.

### `get_daily_history`

Daily history of one [/rwa](https://3adao.org/rwa) or [/strategies](https://3adao.org/strategies) row (key `<SYMBOL>|<chain>`, for example `USDY|ethereum`) or one [/yield](https://3adao.org/yield) market (its card id, for example `m-ethereum-aave-v3-core-usdc`). Each point is raw and re-checkable: `[date, block, raw]` (value = raw / 10^scale_pow10), `[date, block, num, den]` for a yield index, or `[date, value]` for a price posted off-chain by its operator; the node is named per chain. A day with no point is a gap, never filled. The same data as `/data/daily/values.json` and `/data/daily/yields.json`. Past values only, not a forecast.

| Input | Type | Required | Meaning |
| --- | --- | --- | --- |
| `key` | string | yes | Row key `<SYMBOL>\|<chain>` or /yield card id |

## Tools

### `get_agent_tool`

One AI-agent tool card: who decides the trade, who holds the keys, what limits apply and where they are enforced, each as evidence cells or "Not stated".

| Input | Type | Required | Meaning |
| --- | --- | --- | --- |
| `slug` | string | no | For example `almanak`. Without it, the tool lists the slugs. |

## On-chain and checks

### `get_wallet`

A Uniswap v3 liquidity-provider wallet from the wallet list, scored net of the gas it paid against holding the same tokens over 7, 30 and 90 days (fees, price effect and gas kept apart, in integer parts per million), with its sample size, its rank on the weakest active window or the reason it is not ranked, `inactive_since` for a wallet that stopped, flags, its liquidity events and the base rate. Answers from the committed snapshot (pinned block and raw reads included). Addresses only: a name appears only if the owner published the address. Nothing here can act on a wallet.

| Input | Type | Required | Meaning |
| --- | --- | --- | --- |
| `address` | string | no | A listed address, `0x` and 40 hex characters. Without it, the tool lists the wallets. |

### `get_fact_checks`

Every published claim on the site (token, agent-tool and vault cards): the statement, the verbatim quote, its source URL, the last check date and its status (FOUND, or STALE when the page no longer contains the quote), with the counts. Answers with the committed statuses; [/data/facts.json](https://3adao.org/data/facts.json) re-checks the sources when its cache expires.

| Input | Type | Required | Meaning |
| --- | --- | --- | --- |
| `entity` | string | no | One slug, for example `lido-steth` |
