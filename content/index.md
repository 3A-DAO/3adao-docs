---
title: 3A DAO Docs
nav: Overview
description: How to use the OPS swap at swap.3adao.org, and the archived docs of the 3A borrowing protocol.
section: Start here
order: 1
---

On the OPS swap at [swap.3adao.org](https://swap.3adao.org) you can buy OPS tokens straight from your own wallet. The tokens on sale are listed, with their Arbitrum addresses, in the swap's [token list](https://swap.3adao.org/tokenlist.json). 3A DAO also built the 3A borrowing protocol (EURO3, vaults, the Stability Pool and the A3A token), which was phased out in 2024. The [3a-borrowing-protocol](https://github.com/3A-DAO/3a-borrowing-protocol) README says the repository contains the core smart contracts of the 3A borrowing protocol. The 3a-borrowing-protocol README gives the Business Source License 1.1 as the project's license. These docs are written for ordinary users and for AI agents. They say what the software does, including what happens to your money when something goes wrong.

Nothing here is financial advice. Tokens can lose value, and on-chain transactions cannot be reversed.

## Start here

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

## The 3A protocol (archived)

On 30 September 2024 3A DAO announced the phase-out of the 3A lending protocol and EURO3 on Linea and Polygon
([announcement](https://medium.com/@3aDAO/phasing-out-euro3-lending-f5869a3498a8); its dates, quoted, in
[What changed at 3A DAO](https://3adao.org/blog/what-changed-at-3a-dao)). It set 30 November 2024 for closing the
remaining vaults. The vault contracts are still deployed, though, and some still hold collateral: see the
[VaultFactory on Lineascan](https://lineascan.build/address/0x65c6FD9B3a2A892096881e28f07c732ed128893E), DefiLlama's
[figures for 3A DAO](https://api.llama.fi/protocol/3a-dao), and
[how to withdraw your collateral](https://3adao.org/blog/withdraw-from-old-3a-vaults). The protocol's
documentation is kept for reference: EURO3, vaults, the Stability Pool, liquidations, the A3A token, contracts and
audits start at [Welcome to 3A](/3a-protocol/welcome-to-3a).

## Checked against its evidence

On 10 December 2026 a public claims audit (OneDroid Indie) checked the claims below against their evidence. Each link
is a signed record anyone can verify.

- The README says the repository contains the core smart contracts of the 3A borrowing protocol: [record](https://onedroid.ai/evidence/r/4f3e28555676caec946a9118ee11b4df4f89274b48f446f4c4b5ea52facb60de).
- The README gives the Business Source License 1.1 as the project's license: [record](https://onedroid.ai/evidence/r/28ec2fa26a46bf6027f28775d420bd400cae57ae51b458643ce42e8d230fb45d).
- Buying with USDC on Arbitrum goes through the token's Uniswap pool on Arbitrum: [record](https://onedroid.ai/evidence/r/b6130faa13b13bf647fed9bffd3748b35811fd46eb0b98251165e485044fe13d).
- Cross-chain buying is paused since 14 November 2026: [record](https://onedroid.ai/evidence/r/16eaa68c61b79b7adb23ec72ba322fac8f5adaee2225431f2f1a3fa3d7b3758a), and the same claim on the swap's own page: [record](https://onedroid.ai/evidence/r/eb4dc782b94e0c14ef464811da503a2158c97c655f103a7159c8b9071a829152).
- The token list gives the tokens on sale with their Arbitrum addresses: [quote check](https://onedroid.ai/evidence/r/a40364af70e23f380179161e3f737ea863d7e4039c29e905ea1144e9b73bfa9b). The token list changed while the audit ran, so no model judge read it.

## For AI agents

Every page here is available as markdown: add `.md` to its path. The full list of pages is at [llms.txt](/llms.txt).
