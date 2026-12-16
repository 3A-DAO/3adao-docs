---
title: "Tools: what an agent tool does with your keys"
nav: Tools
description: How the agent-tool cards on 3adao.org are built, what the four questions mean, and what 3A DAO's own MCP server can and cannot do.
section: Reading the data
order: 22
---

The Tools area answers one question: before you hand an agent tool your keys, what does its maker say it does? It has two parts: the [agent-tool cards](https://3adao.org/tools) (one page per tool at `https://3adao.org/tools/<slug>`), and 3A DAO's own read-only MCP server ([Connect your agent](/agents/connect)).

| Page | What it holds | Data file | MCP tool |
| --- | --- | --- | --- |
| [Agent tools](https://3adao.org/tools) | Tools for trading agents: who decides the trade, who holds the keys, what limits apply, where they are enforced | [/data/agent-tools.json](https://3adao.org/data/agent-tools.json) | `get_agent_tool` |

## The four questions

Every tool that trades or signs is asked the same four questions:

| Question | Field | How the answer is given |
| --- | --- | --- |
| Who decides the trade? | `who_decides` | One of: user, strategy code or rules, AI model; or "Not stated". |
| Who holds the keys? | `who_holds_keys` | The maker's own words on who can sign with the wallet; no fixed options. |
| What limits apply? | `limits` | The maker's own words on caps, allowed actions or approvals; no fixed options. |
| Where are they enforced? | `enforced_where` | One of: on-chain, vendor enclave, off-chain policy; or "Not stated". |

The fields and their options are listed in `fields` at the top of [/data/agent-tools.json](https://3adao.org/data/agent-tools.json).

## How to read a card

- **Every answer is a quote** from the product's own page or repository, with the source URL and the date it was last checked, and a status: FOUND when the quote was on the page at the last check, STALE when it no longer is.
- **"Not stated" is a finding.** It means we hold no quote from the maker that answers the question. The gaps are what the makers' own pages leave open, and they are shown, never filled in.
- **The short value** next to a question (for example "strategy code or rules") is our reading of the quote, used for placing and filtering. The quote is the fact.
- **Only tools that trade or sign are placed.** Data sources, token lists and conventions are listed apart, because the four questions do not apply to them.
- **We list, we do not rate.** 3A DAO does not run, rate or recommend any of these tools.

## 3A DAO's own tools

3A DAO provides data, alerts and tools, and never executes a transaction. Its MCP server at `https://3adao.org/mcp` is read-only: every tool is marked `readOnlyHint` and none can sign, send or relay a transaction, hold a key, or act on a wallet. It needs no key and no account. See [Connect your agent](/agents/connect) and the [MCP tools reference](/agents/tools).
