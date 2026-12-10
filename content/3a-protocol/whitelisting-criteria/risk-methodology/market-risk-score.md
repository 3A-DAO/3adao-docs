---
title: Market Risk Score
description: Scoring table for the market risk category: market cap, trading volume and volatility.
section: Protocol: Whitelisting
order: 139
---

<!-- archive-notice -->
> **Archived.** 3A DAO phased out the 3A lending protocol and EURO3 on Linea and Polygon in 2024: no new loans from
> 1 October 2024 ([what was announced](https://3adao.org/blog/what-changed-at-3a-dao)). The vault contracts are still
> deployed, and some still hold collateral: to take yours back, follow
> [How to withdraw collateral from the old 3A lending vaults](https://3adao.org/blog/withdraw-from-old-3a-vaults).
> This page is kept for reference and describes the protocol as it was. Do not send funds to the contracts it lists.

| Category | Description | Max Points |
| --- | --- | --- |
| MarketCap (30%) | Higher than 1 billion | 30 |
|  | Less than 1 billion | Linear distribution maxed at 30 |
| Daily Trading Volume (40%) | Higher than 100 millions | 40 |
|  | Less than 100 millions | Linear distribution maxed at 40 |
| Annualized 30d Volatility (30%) | Less than 60% | 30 |
|  | Higher than 60% | Linear distribution maxed at 30 |
