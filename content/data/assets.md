---
title: "Assets: tokens, yield, real-world assets and strategies"
nav: Assets
description: What each list in the Assets area of 3adao.org shows, how a token gets on a list, how the 28-day yield is read on-chain, and how real-world-asset and strategy tokens are valued.
section: Reading the data
order: 21
---

The Assets area answers two questions: where does a token's value come from, and where is the yield? Every list is sorted by a criterion it names. A list is not a recommendation.

| Page | What it holds | Data file | MCP tool |
| --- | --- | --- | --- |
| [Assets overview](https://3adao.org/assets) | Every asset read, placed by its 28-day growth and its size | [/data/assets.json](https://3adao.org/data/assets.json) | `get_assets` |
| [Tokens](https://3adao.org/tokens) | Token cards: where each token's value comes from, in its issuer's own words | [/data/tokens.json](https://3adao.org/data/tokens.json) | `search_tokens`, `get_token` |
| [Yield](https://3adao.org/yield) | Lending markets and vaults: the 28-day on-chain yield, and audit cards on who controls each | [/data/vaults.json](https://3adao.org/data/vaults.json), [/data/yields.json](https://3adao.org/data/yields.json) | `get_vault_card`, `get_yields` |
| [Real-world assets](https://3adao.org/rwa) | Tokens that hold loans, funds, treasury bills or shares off-chain | [/data/rwa.json](https://3adao.org/data/rwa.json) | `get_rwa` |
| [Strategies](https://3adao.org/strategies) | Tokens whose value follows a managed trading strategy or a rule-based basket | [/data/strategies.json](https://3adao.org/data/strategies.json) | `get_strategies` |
| [Swap ↗](https://swap.3adao.org) | The OPS swap: strategy tokens from your own wallet | [swap.3adao.org/llms.txt](https://swap.3adao.org/llms.txt) | the swap's own MCP server, see [For agents](/swap/for-agents) |

## Assets overview: where the yield is

[Assets](https://3adao.org/assets) places every asset the site reads in one picture: lending markets, liquid staking, real-world credit and treasury tokens, and strategy tokens.

- **One dot is one asset.** Its place across is how much one unit of it grew over the last 28 days, per year, compounded: (end ÷ start) ^ (365 days ÷ the time between the two blocks) − 1.
- **Lending markets** use the 28-day yield from the [Yield](#yield) list. **Tokens** use their own value per token, read with the same call at both blocks.
- **Dot area** is the asset's size in US dollars, priced as its source page prices it.
- **Lanes:** Stablecoin lending, ETH lending, BTC lending, Liquid staking, Private credit, Treasury bills, Strategies.
- **Not placed:** an asset that cannot be placed is listed under the chart with its reason. Examples: the call reverts at the block 28 days back, the token's number is a share multiplier rather than a value per token, or no size in US dollars could be read.
- **Each record** in `/data/assets.json` carries its lane, name, chain, the growth (`x_pct`), the size (`usd`), how both were read, both blocks and times, and the page it comes from (`source_page`).
- Past values only, not a forecast.

## Tokens

### Which tokens are on the list

A token is listed when it has at least one value flow:

- yield paid to holders, in stablecoins, ETH or BTC, or the native token;
- a buyback or burn financed by protocol fees, live and visible on-chain;
- backing by real-world assets;
- a managed trading strategy or a rule-based basket.

Network and governance tokens with none of these, and stablecoins that pay holders nothing, are not listed. Their cards still answer at their own address, with `on_list` false and the reason.

### The questions on every card

Each card answers the same questions, each from the issuer's own pages:

| Field | Question |
| --- | --- |
| `value_source` | Where does the value come from? |
| `holder_claim` | What does the holder have? |
| `supply_rule` | What is the supply rule? |
| `who_changes_rules` | Who can change things? |
| `exit_route` | How does a holder get out? |
| `custody` | Who holds the assets? |
| `revenue` | What revenue does the issuer state? |

### How to read a card

- **Evidence cells.** Every answer is an evidence cell: our one-line statement, the issuer's words as a verbatim quote, the page the quote comes from, the date it was last checked, and a status. FOUND means the quote was on the page at the last check; STALE means the page no longer contains it.
- **"Not stated".** We hold no quote that answers the question. It is not a "no".
- **The value next to a field** (for example "fees/burn") is our reading of the quotes under it, used for the filters. The quotes are the facts.
- **Supply.** Each listed token carries its supply now, 28 days ago and 1 year ago, read on-chain with the block, time and call.
- **Order.** The list is sorted by name: no prices and no ranking by return. A second view ranks the tokens by one named criterion, the number of the issuer's answers found, with ties in alphabetical order.
- **Checking.** Every quote is re-checked at its source when the page's cache expires, at most daily. How a quote is checked is on [the About page](https://3adao.org/about#data).

## Yield

### What one row is

One row is one contract that pays the yield: an Aave reserve in a named Aave market, one Morpho Blue market, or one MetaMorpho vault. Never a protocol average.

### How the 28-day yield is read

- The rate is the growth of that contract's own supply value over 28 days, read on-chain at both blocks with the same call, and annualised over the real seconds between them (a compounded APY).
- For Morpho Blue markets, interest owed since the market's last update is added up to each block, the same way Morpho's own code counts it.
- Supply interest only: what borrowers on that market pay to suppliers. It does not include a token's own staking or restaking reward.
- Each rate is shown with its contract, its call, both blocks and both raw answers.
- Past growth over 28 days, not a forecast.

### Which markets are shown

- Ethereum and Arbitrum. A market or vault is shown when it had $10M or more supplied at the end block, priced on-chain (Aave: the market's own oracle; Morpho: a named Chainlink feed); the 15 largest by US dollars supplied, per protocol and chain.
- A market is left out, with its reason, if it pays under 0.005% a year, if no supplier could withdraw (fully borrowed), if its collateral has no allowed price, or if its rate is above 100% a year. A vault is left out if it holds such a market at 1% or more of its assets, or one above 100% a year at any weight.
- Not covered yet: Morpho Vault V2 vaults (read method not checked) and the Base chain.

### Audit cards

Each protocol or vault also has an audit card: where the yield comes from, what happens to a deposit, who controls upgrades and parameters, audits, incidents, and what we could not find. Control facts are read from the contracts (`contract_reads`: chain, contract, call, block, raw answer and decoded value). A **delay** is a waiting time read from a contract between a decision and a rule change taking effect. "No delay read" means none was read, not that changes take effect at once; each card says which roles can act and what could not be read.

## Real-world assets and strategies

[Real-world assets](https://3adao.org/rwa) lists tokens that hold loans, funds, treasury bills or shares off-chain. [Strategies](https://3adao.org/strategies) lists tokens whose value follows a managed trading strategy or a rule-based basket. Both are read the same way.

- **One row per token and chain**, for a token with $1M or more on that chain (real-world assets).
- **How the price is set.** The first column after the name says whether the contract computes the price from what it holds, or the issuer or operator posts it.
- **Value per token** is read on-chain at the block shown, with the contract, the call and the raw answer. A price that an operator posts off-chain is labelled as such and is never mixed into an on-chain series without that label.
- **Size** = the on-chain supply on that chain × the value per token, priced through a named Chainlink feed.
- Past values read on-chain, not a forecast.
