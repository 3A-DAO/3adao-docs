---
title: Liquidation
description: Automated Liquidation Mechanism
section: 3A Protocol
order: 107
---

<!-- archive-notice -->
> **Archived.** 3A DAO phased out the 3A lending protocol and EURO3 on Linea and Polygon in 2024: no new loans from
> 1 October 2024 ([what was announced](https://3adao.org/blog/what-changed-at-3a-dao)). The vault contracts are still
> deployed, and some still hold collateral: to take yours back, follow
> [How to withdraw collateral from the old 3A lending vaults](https://3adao.org/blog/withdraw-from-old-3a-vaults).
> This page is kept for reference and describes the protocol as it was. Do not send funds to the contracts it lists.

The 3A protocol regularly updates the collateral asset prices via a decentralized data feed. When a Vault falls below the [Health Factor](/3a-protocol/whitelisting-criteria/risk-sensitive-parameters) ratio of 1, it is considered under-collateralized and is **automatically liquidated**.

> **Tip:** The liquidation mechanism is automatic, initially requiring no buyer or bidder to buy the collateral which makes the liquidation process very efficient

When a Vault gets liquidated, users keep their EURO3 but lose their collateral tokens as the debt is paid off through liquidations. Users will no longer be able to retrieve their collateral tokens by repaying the debt.

> **Warning:** **Liquidations result in a net loss for the Vault owner**
