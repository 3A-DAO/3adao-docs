---
title: Dutch Auction
description: If there’s not enough EURO3 in the Stability Pool, the liquidated Vaults are offered on a Dutch auction where bidders can buy the collateral assets for EURO3.
section: 3A Protocol
order: 109
---

<!-- archive-notice -->
> **Archived.** 3A DAO phased out the 3A lending protocol and EURO3 on Linea and Polygon in 2024: no new loans from
> 1 October 2024 ([what was announced](https://3adao.org/blog/what-changed-at-3a-dao)). The vault contracts are still
> deployed, and some still hold collateral: to take yours back, follow
> [How to withdraw collateral from the old 3A lending vaults](https://3adao.org/blog/withdraw-from-old-3a-vaults).
> This page is kept for reference and describes the protocol as it was. Do not send funds to the contracts it lists.

If there’s not enough EURO3 in the Stability Pool, the liquidated Vaults are offered on a **Dutch auction** where bidders can buy the collateral assets for EURO3.

The initial price of the Vault is set to the value of the collateral. Then, the price gradually drops over the specified time period (voted by the 3A DAO governance), enabling the bidders to realize an immediate arbitrage gain as the value of the Vault debt is usually expected to be lower than the value of the collateral assets.

> **Warning:** **If there are no bidders during the Dutch Auction, the auction is canceled and the Vault is sent to Community Liquidations**
