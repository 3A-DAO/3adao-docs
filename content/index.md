---
title: 3A DAO Docs
nav: Overview
description: How to read the data on 3adao.org, how to connect an AI agent to its read-only MCP server, and how to use the OPS swap at swap.3adao.org.
section: Start here
order: 1
---

3A DAO publishes market data for people and for their AI agents, at [3adao.org](https://3adao.org/). Every number on it has its source and its date, and every claim about a product is a quote from that product's own page. The site reads, measures and quotes; it never signs, sends or relays a transaction. These docs say what each number means, how it is read, and how an agent gets the same data.

Nothing here is financial advice. Tokens can lose value, and on-chain transactions cannot be reversed.

## The three areas of 3adao.org

| Area | What it answers | Read about it |
| --- | --- | --- |
| [Read](https://3adao.org/read) | Where are we in the cycle? Early-warning indicators with their rules, plus macro, on-chain and attention data. | [Reading the data: Read](/data/read) |
| [Assets](https://3adao.org/assets) | Where does a token's value come from, and where is the yield? Every asset by its yield and size, tokens, lending yield, real-world assets, strategies. | [Reading the data: Assets](/data/assets) |
| [Tools](https://3adao.org/tools) | What does an agent tool do with your keys? Who decides the trade, who holds the keys, what limits apply. | [Reading the data: Tools](/data/tools) |

## For AI agents

The same data is served to agents by a read-only MCP server at `https://3adao.org/mcp`: no key, no account, no write tool.

1. [Connect your agent](/agents/connect): the address, and the setup for Claude, Claude Code, ChatGPT, Cursor and VS Code.
2. [MCP tools reference](/agents/tools): the 13 tools, what each takes and what it returns.
3. [Data files](/agents/data-files): the JSON files, feeds and the `llms.txt` behind every page.
4. [How to cite](/agents/cite): which fields to quote with a number so that a reader can check it.

## Start here: the OPS swap

On the OPS swap at [swap.3adao.org](https://swap.3adao.org) you can buy OPS tokens straight from your own wallet. The tokens on sale are listed, with their Arbitrum addresses, in the swap's [token list](https://swap.3adao.org/tokenlist.json).

If you want to buy an OPS token:

1. [What the OPS swap is](/swap/what-is-the-swap): the tokens, the pool price against NAV, and which chains.
2. [Before you start](/swap/before-you-start): wallet, gas, what you will sign.
3. [Buy with USDC on Arbitrum](/swap/buy-with-usdc-on-arbitrum): the direct route, through the token's Uniswap pool on Arbitrum (each pool's address is in the swap's [pools feed](https://swap.3adao.org/api/analytics?resource=pools)).
4. [Buy from another chain](/swap/buy-from-another-chain): you sign an intent, then send a deposit. NEAR Intents moves the money to Arbitrum. An intermediary account on Arbitrum, derived from your wallet, then carries out the swap. Paused at the moment: the swap's [status endpoint](https://swap.3adao.org/api/connect?op=status) reports cross-chain buying paused since 14 November 2026.
5. [Track your buy](/swap/track-your-buy): what each status means, and why EXPIRED is not always final.
6. [Leftover USDC and sending it back](/swap/leftover-usdc).
7. [Troubleshooting](/swap/troubleshooting) and [Risks and fees](/swap/risks-and-fees).

More: [Selling OPS tokens](/swap/sell), [Reading the page](/swap/reading-the-page) and the [FAQ](/swap/faq).

If your wallet shows a security warning on any page that asks you to connect or approve, stop. Do not click through it. Contact 3A DAO.

## Archive

The documentation of 3A DAO's earlier, retired product is kept, at its old addresses, in the [Archive](/3a-protocol/overview).

## Checked against its evidence

On 10 December 2026 a public claims audit (OneDroid Indie) checked the claims below against their evidence. Each link
is a signed record anyone can verify. The records for the archived protocol are on the [Archive overview](/3a-protocol/overview).

- Buying with USDC on Arbitrum goes through the token's Uniswap pool on Arbitrum: [record](https://onedroid.ai/evidence/r/b6130faa13b13bf647fed9bffd3748b35811fd46eb0b98251165e485044fe13d).
- Cross-chain buying is paused since 14 November 2026: [record](https://onedroid.ai/evidence/r/16eaa68c61b79b7adb23ec72ba322fac8f5adaee2225431f2f1a3fa3d7b3758a), and the same claim on the swap's own page: [record](https://onedroid.ai/evidence/r/eb4dc782b94e0c14ef464811da503a2158c97c655f103a7159c8b9071a829152).
- The token list gives the tokens on sale with their Arbitrum addresses: [quote check](https://onedroid.ai/evidence/r/a40364af70e23f380179161e3f737ea863d7e4039c29e905ea1144e9b73bfa9b). The token list changed while the audit ran, so no model judge read it.

## Every page as markdown

Every page here is available as markdown: add `.md` to its path, or send `Accept: text/markdown`. The full list of pages is at [llms.txt](/llms.txt).
