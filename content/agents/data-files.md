---
title: Data files
nav: Data files
description: The JSON files, feeds, llms.txt and discovery files behind every page of 3adao.org, and the registry entry of its MCP server.
section: For agents
order: 32
---

Every page of 3adao.org with numbers on it has a JSON copy. All JSON has CORS open for GET, needs no key, and gives every date in UTC (ISO 8601). Nothing here signs, sends or relays a transaction.

## JSON files

| File | What it holds |
| --- | --- |
| [/data/indicators.json](https://3adao.org/data/indicators.json) | Every early-warning indicator: `header`, `counts`, `cards[]` (value, date, source, momentum, status, rule, record), `sources[]`, `notices[]` |
| `/data/history/{id}.json` | Ten years of one indicator: `points` with `date`, `x`, `status` ([A3](https://3adao.org/data/history/A3.json)) |
| [/data/macro.json](https://3adao.org/data/macro.json) | The macro charts, each with `rule`, `date`, `points`; `flows_12m[]` (the five 12-month flows, in $bn) |
| [/data/onchain.json](https://3adao.org/data/onchain.json) | `stablecoins_onchain` (supply by chain and coin, raw contract answers, blocks), `stablecoin_supply_chart`, `stablecoin_velocity`, `wallets` (sample counts) |
| [/data/attention.json](https://3adao.org/data/attention.json) | `cells[]`: `theme`, `signal`, `value`, `date`, `fetched_at`, `source`, `percentile` |
| [/data/assets.json](https://3adao.org/data/assets.json) | Every asset placed by its 28-day growth and size: `assets[]` (lane, name, chain, `x_pct`, `usd`, method, both blocks and times, `source_page`), `lanes[]`, `not_placed[]` with the reason |
| [/data/tokens.json](https://3adao.org/data/tokens.json) and `/data/tokens/{symbol}.json` | Token cards, with supply now, 28 days and 1 year before, read on-chain |
| [/data/vaults.json](https://3adao.org/data/vaults.json) and `/data/vaults/{slug}.json` | Protocol and vault audit cards, with `contract_reads[]` (chain, contract, method, function, block, raw, decoded) |
| [/data/yields.json](https://3adao.org/data/yields.json) | The /yield lending markets: `rows` with the 28-day on-chain yield per year, size in US dollars, contract, call, both blocks and raw values, and the markets left out with the reason |
| `/data/daily/{doc}.json` ([values](https://3adao.org/data/daily/values.json), [yields](https://3adao.org/data/daily/yields.json)) | The daily history of the /rwa, /strategies and /yield rows: raw, re-checkable points per row key or card id; a day with no point is a gap |
| [/data/rwa.json](https://3adao.org/data/rwa.json) | Real-world-asset tokens, one row per token and chain, with raw values, contract, call and block |
| [/data/strategies.json](https://3adao.org/data/strategies.json) | Strategy tokens, the same fields |
| [/data/agent-tools.json](https://3adao.org/data/agent-tools.json) and `/data/agent-tools/{slug}.json` | Agent-tool cards: who decides, who holds the keys, what limits apply, where enforced |
| [/data/wallets.json](https://3adao.org/data/wallets.json) and `/data/wallets/{address}.json` | Liquidity-provider wallets: `score_ppm`, `sample`, `rank`, `flags`, `base_rate`, `cannot_see` |
| [/data/facts.json](https://3adao.org/data/facts.json) | Every published quote, its source page and the re-check counts |

### Evidence cells

Card fields (tokens, vaults, agent tools) are evidence cells:

| Field | Meaning |
| --- | --- |
| `statement` | 3A DAO's one-line reading of the quote |
| `quote` | The source's own words, verbatim |
| `source_url` | The page the quote comes from |
| `checked_at` | When the quote was last checked at its source |
| `status` | FOUND, or STALE when the page no longer contains the quote |
| `fetch_error` | The page could not be fetched at the last attempt; `status` and its date are then from the last check that reached it |

A field with no cell has the value "Not stated". A field's `value` is 3A DAO's reading of its cells, used for filters; the quotes are the facts.

## Feeds

No sign-up, no email, no account: the feeds are public files your reader fetches.

| Feed | What it reports |
| --- | --- |
| [/feed.xml](https://3adao.org/feed.xml) (RSS), [/feed.json](https://3adao.org/feed.json) (JSON Feed) | Every change of status of every indicator |
| `/cycle/{id}/feed.xml`, `/cycle/{id}/feed.json` | The changes of one indicator |
| `/wallets/{address}/feed.xml`, `/data/wallets/{address}/feed.json` | One wallet's on-chain liquidity events |

An indicator feed item is dated by the reading that caused the change (`date_published` is that reading's observation date); its id is `3adao:{id}:{date}:{new status}`.

## Discovery

| File | What it is |
| --- | --- |
| [3adao.org/llms.txt](https://3adao.org/llms.txt) | The data site described for agents: every file and tool above |
| [docs.3adao.org/llms.txt](/llms.txt) | These docs, page by page |
| [swap.3adao.org/llms.txt](https://swap.3adao.org/llms.txt) | The OPS swap, described by the swap itself |
| [/sitemap.xml](https://3adao.org/sitemap.xml) | Every page and data document; pages with a JSON copy carry schema.org `Dataset` markup pointing at it |
| [/mcp/server-card](https://3adao.org/mcp/server-card) | The MCP server card, listed in [/.well-known/ai-catalog.json](https://3adao.org/.well-known/ai-catalog.json) |

## The MCP registry

The server is listed in the official MCP registry as **`org.3adao/data`**, with the remote `https://3adao.org/mcp`. Look it up:

```bash
curl -s "https://registry.modelcontextprotocol.io/v0/servers?search=org.3adao"
```

## Badge

[/badge.svg](https://3adao.org/badge.svg) and [/badge.png](https://3adao.org/badge.png) show the market check's counts (on WARNING, on WATCH), each in its own status colour. The embed code is on [the About page](https://3adao.org/about#embed).

## How fresh the data is

Indicator data is refreshed at most once an hour and at least once a day, around 22:10 UTC. Fact pages re-check their sources when their cache expires, at most daily. Every record carries its own dates: read them rather than assuming a file is current.
