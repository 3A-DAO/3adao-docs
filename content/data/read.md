---
title: "Read: the market check, macro, on-chain and attention"
nav: Read
description: What each number in the Read area of 3adao.org means and how it is read, from the early-warning indicators to stablecoin supply and attention by theme.
section: Reading the data
order: 20
---

The Read area answers one question: where are we in the cycle? It has four pages, and each number lives on one of them only; the others link to it.

| Page | What it holds | Data file | MCP tool |
| --- | --- | --- | --- |
| [Market check](https://3adao.org/read) | The early-warning indicators, each with its rule, record and status | [/data/indicators.json](https://3adao.org/data/indicators.json) | `get_cycle_signals` |
| [Macro](https://3adao.org/macro) | Government, Fed, money and credit flows | [/data/macro.json](https://3adao.org/data/macro.json) | `get_macro` |
| [On-chain](https://3adao.org/onchain) | Stablecoin supply and velocity read from the chains, and liquidity-provider wallets | [/data/onchain.json](https://3adao.org/data/onchain.json) | `get_wallet` (wallets) |
| [Attention](https://3adao.org/attention) | Attention by theme | [/data/attention.json](https://3adao.org/data/attention.json) | `get_attention` |

Each indicator also has its own page at `https://3adao.org/cycle/{id}` (for example [/cycle/A3](https://3adao.org/cycle/A3)), with its rule, its record and every change of status, and ten years of history at `/data/history/{id}.json`.

## The market check

### What it is and what it is not

The market check is a set of early-warning indicators for a market crash, built from Federal Reserve, U.S. Treasury and on-chain stablecoin data. It is the rational view of the cycle, and markets can be irrational. An event nobody can schedule, such as a war, new tariffs or a scare about quantum computers breaking encryption, can bring a sudden crash that no indicator saw coming. The indicators are not guarantees: the more of them are on, the more likely a crash is, but they say nothing about when it comes or how large it is.

### Statuses

Every indicator with a rule has one status at a time:

| Status | Meaning |
| --- | --- |
| CALM | The rule is not met. |
| WATCH | The rule's early condition is met (often: the indicator's momentum is rolling over). |
| WARNING | The rule's main condition is met. |
| STALE | The latest reading is older than the indicator's own age limit, so it is not judged. |

A card without a rule is a context card. It shows a reading and how to read it, never a status, and it is never counted.

### The header count

The header reads "N of M indicators on WARNING, K on WATCH". M counts the indicators that have a rule and are not STALE. There is no blended score: the counts are the summary, and each indicator stays visible on its own.

### Momentum and turns

- **Momentum** (`mom`) is (EMA12(x) − EMA26(x)) divided by the standard deviation of x over the last 26 observations, where x is the indicator's reading.
- **Turn** is −1, 0 or 1: the sign of the change in momentum over the last 2 observations, when both changes agree; otherwise 0.
- **Rolling over** means momentum is above zero and turning down. **Turning up** means momentum is below zero and turning up.

### Each rule's record

Every rule is scored on its own history since 1 January 2016: how many episodes there were, how many could be measured, how many the rule caught, and the average lead time in days. The record is shown in words on each indicator's page (`record_text`) and as numbers in `/data/indicators.json` (`record`). Past signals do not predict future results.

### The indicators and their rules

The rules as published on 16 December 2026. The live list, with every reading, is [/data/indicators.json](https://3adao.org/data/indicators.json) and the `get_cycle_signals` tool.

| Id | Indicator | Rule, or how to read a context card |
| --- | --- | --- |
| A1 | Government net spending into the economy | WARNING when real 12-month net government spending is lower than a year earlier. WATCH when its momentum rolls over. |
| A2 | Tax season drain | WATCH every April. WARNING when April-to-date individual non-withheld taxes are more than 1.25 times the same days of last April. |
| A3 | Bank lending growth | WATCH when loans and leases at commercial banks grow 9.0% or more in a year. WARNING at 9.5% or more. |
| A4 | Lending to non-bank financial firms | WARNING when bank lending to non-bank financial firms is lower than a year earlier. WATCH when its momentum rolls over. |
| B1 | Treasury cash balance (TGA) | WARNING when the balance rises more than $300bn within 30 days after being below $300bn. WATCH when its momentum rolls over. |
| B2 | Debt-limit calendar | Context: the next known debt-limit date, from a reviewed calendar. |
| C1 | Margin credit growth | WATCH when the momentum of margin credit growth rolls over while CPI inflation is above 3%. WARNING when, in addition, C2 is more than 1.5. |
| C2 | Margin credit versus all debt | Context: markets are more sensitive to margin credit the higher this reading is (standard deviations from its 20-year average). |
| D2 | Overnight funding stress | WATCH when SOFR is more than 5 bp above IORB on 2 of the last 10 days. WARNING when the 99th percentile SOFR rate is more than 25 bp above IORB. |
| D3 | Rate expectations | Context: two-year Treasury yield minus the fed funds rate. Above zero, markets expect hikes. Below zero, markets expect cuts. |
| D4 | Oil (WTI) | Context: above $80 a barrel adds inflation pressure. A fall of 30% or more within 60 days is a disinflation shock. |
| E4 | Jobs | Context: payroll growth versus a year earlier. Momentum turning up points to expansion. |
| E5 | Construction spending | Context: construction spending versus a year earlier. Momentum turning up points to expansion. |
| F1 | Stablecoin supply, 30-day change | Context: change in the total supply of stablecoins over 30 days. |
| F2 | Index events for crypto-holding companies | Context: index events that affect companies holding crypto, from a reviewed calendar. |

### When the data is refreshed

Indicator data is refreshed at most once an hour and at least once a day, around 22:10 UTC. Each card carries the observation date of its reading (`date`) and when its source was fetched (`fetched_at`). A status change is published in the feeds: [/feed.xml](https://3adao.org/feed.xml) and [/feed.json](https://3adao.org/feed.json) for every indicator, `/cycle/{id}/feed.xml` and `/cycle/{id}/feed.json` for one.

## Macro

[Macro](https://3adao.org/macro) holds the series behind indicator groups A to E as charts, plus five flows over the last 12 months. Each chart carries its source and the date of its latest observation. Status words appear only on the market check and each indicator's own page, which carry the tested rules.

### Money flows over the last 12 months

Five measured flows, each over the 12 months to its latest reading, drawn as lanes. A lane's width and its moving particles follow the amount: each particle stands for $100bn, so a flow under $50bn has a lane but no particle. The flows are shown side by side; the site does not claim that they add up or that one causes another.

| Flow | What it measures |
| --- | --- |
| Government → households and firms | Government spending minus receipts over the last 12 months: the deficit, which is the private sector's surplus (A1). |
| Households and firms → Treasury cash account | Change in the Treasury's cash at the Fed: a rise is money held back from the economy, a fall is money paid out (B1). |
| Federal Reserve → banks and markets | Change in the Fed's balance sheet: growth adds reserves to banks, shrinking takes them out. |
| Fed reverse repo → banks and markets | Change in cash parked at the Fed overnight: a fall releases it into markets, a rise takes it out. |
| Stablecoins on-chain → banks and markets | Change in stablecoin supply: growth is dollars moving on-chain, a fall is dollars leaving the chains. |

### Reading rules of the other charts

| Chart | Reading rule |
| --- | --- |
| Fed balance sheet (WALCL) | A growing balance sheet adds reserves to the banking system; a shrinking one takes them out. |
| Overnight reverse repo (RRPONTSYD) | Cash parked here is not lent in markets; a falling balance releases it into the system. |
| M2 money stock, change in a year (M2SL) | Above zero the money stock is growing, below zero it is shrinking. |
| Broad dollar index (DTWEXBGS) | A rising index is a stronger dollar against trading partners' currencies, which makes dollar debt heavier for borrowers abroad. |
| Credit to the private non-financial sector (BIS) | Higher means more private borrowing relative to income; a fall means households and firms are paying debt down faster than they borrow. |

## On-chain

Every number on [On-chain](https://3adao.org/onchain) is read from a chain, with the block or the hour it was read at.

### Stablecoin supply

- Read on Ethereum, Arbitrum, Base and Solana only. Other chains are not read, so no figure here is a world total.
- The supply of a coin on a chain is the `totalSupply` of its native issuer contract there. A contract counts when the issuer's own page lists it as issued by that issuer on that chain.
- Bridged and LayerZero copies are left out: the original they stand for is already counted where it is locked.
- An issuer's treasury balance is subtracted only where the issuer publishes the treasury address.
- The history chart and the 30-day change (indicator F1) use Ethereum and Base only, the chains whose old state can be read.
- Each row shows the coin, chain, contract, block and the raw contract answer.

### Stablecoin velocity

Dollars moved in one UTC day on Ethereum, Base and Arbitrum One, counted net per transaction, divided by the supply on the same chain: how many times the supply changed hands in a day. 1× means the whole supply moved once. Solana is not measured.

### Wallets: liquidity providers against simply holding

The wallet list scores Uniswap v3 liquidity-provider wallets on Ethereum against simply holding the same tokens. Read the base rate first: a 2026 preprint that rebuilt the profit and loss of liquidity providers in WETH/USD pools on Base found that only about one out of six avoids losses.

- **How wallets are chosen.** Three Uniswap v3 pools with USDC on one side, fixed in advance. For each pool, the largest deposits made through Uniswap's position manager in a fixed block range are taken, largest first, until 5 wallets per pool are found. No wallet is chosen or dropped because of how it performed, and no name is looked up.
- **How a wallet is scored.** All its positions in the three pools are scored together against holding the same token amounts, valued at the same prices. Net = fees + price effect (impermanent loss included) − gas, as a share of holding. The three parts are shown apart.
- **Windows.** 7, 30 and 90 days, all starting the same number of days before one pinned block. A wallet is ranked on the weakest of its active windows, so one good month cannot hide a bad one. A wallet needs 90 days and 3 closed positions to be scored; below that it is listed with its counts and not ranked.
- **Precision.** Every amount is integer math on raw token units; shares are whole parts per million (`score_ppm`).
- **What it cannot see.** Hedges outside the positions, who owns an address, incentive rewards, taxes, positions in other pools or chains, and gas paid by another address. Flags mark what a reader should weigh: a position far above a small holder's size, changes too fast to track by hand, a possible hedge.

Each wallet has a page and a feed of its on-chain liquidity events: `/wallets/{address}/feed.xml` and `/data/wallets/{address}/feed.json`. Addresses only: a name appears only if the owner published the address.

## Attention

[Attention](https://3adao.org/attention) shows how much attention each theme gets: Bitcoin, crypto, DeFi, stablecoins, AI, private credit and real-world assets. Each cell is one signal for one theme. The cells are never added into one score.

- **Percentile.** Where the latest reading sits in the signal's own last 12 months: the share of the last 365 days at or below it, so 100 is the year's high. A signal without a year of history has no percentile.
- **Wikipedia pageviews.** Daily views of one English article per theme by people, not bots, averaged over 7 days. Real-world assets uses the article "Security token".
- **Crypto Fear & Greed Index.** Alternative.me's daily crypto sentiment index, 0 to 100 (0 = extreme fear, 100 = extreme greed).
- **CFGI.io Fear & Greed.** CFGI.io's scores, on a 1 to 99 scale, for Bitcoin and for the S&P 500, with a social component. A different method from Alternative.me's index; the two are not comparable. These scores are licensed for display on the page only: they are not in the data files, feeds or MCP answers.
- **App Store.** How many crypto exchange and wallet apps are in Apple's US top-50 free chart. Apple keeps no history, so a snapshot is stored at each release.
