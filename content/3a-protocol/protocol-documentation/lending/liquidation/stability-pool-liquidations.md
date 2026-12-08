---
title: Stability Pool Liquidations
description: When a Vault is liquidated, the amount of EURO3 corresponding to the remaining Vault debt is burned from the Stability Pool’s balance to repay its debt.
section: 3A Protocol
order: 108
---

<!-- archive-notice -->
> **Archived.** 3A DAO phased out the 3A lending protocol and EURO3 on Linea and Polygon in 2024: no new loans from
> 1 October 2024 ([what was announced](https://3adao.org/blog/what-changed-at-3a-dao)). The vault contracts are still
> deployed, and some still hold collateral: to take yours back, follow
> [How to withdraw collateral from the old 3A lending vaults](https://3adao.org/blog/withdraw-from-old-3a-vaults).
> This page is kept for reference and describes the protocol as it was. Do not send funds to the contracts it lists.

When a Vault is liquidated, the amount of EURO3 corresponding to the remaining Vault debt is burned from the Stability Pool’s balance to repay its debt. In exchange, the **entire collateral** from the Vault is pro-rata distributed among Stability Providers.

Stability Providers can immediately withdraw the collateral received from liquidations and sell it to reduce their exposure to collateral tokens.
