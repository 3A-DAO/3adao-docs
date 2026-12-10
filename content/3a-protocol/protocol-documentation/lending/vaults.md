---
title: Vaults
description: A Vault is a smart contract used to issue and manage EURO3 loans.
section: 3A Protocol
order: 104
---

<!-- archive-notice -->
> **Archived.** 3A DAO phased out the 3A lending protocol and EURO3 on Linea and Polygon in 2024: no new loans from
> 1 October 2024 ([what was announced](https://3adao.org/blog/what-changed-at-3a-dao)). The vault contracts are still
> deployed, and some still hold collateral: to take yours back, follow
> [How to withdraw collateral from the old 3A lending vaults](https://3adao.org/blog/withdraw-from-old-3a-vaults).
> This page is kept for reference and describes the protocol as it was. Do not send funds to the contracts it lists.

A **Vault is a smart contract** used to issue and manage EURO3 loans.

The 3A protocol supports **multi-collateral Vaults**, allowing users to utilize ***up to 5 distinct tokens*** without having to establish a separate Vault for each one.

Vaults maintain two balances: one is an asset (tokens) acting as collateral and the other is a debt denominated in EURO3. Modifying those balances by adding collateral or repaying debt changes the Vault’s health factor accordingly.

> **Note:** ***Vaults can be closed at any time by fully paying off the debt***

When a user opens a Vault, a Liquidation Reserve is applied to the debt to compensate for the gas costs in the event the Vault gets liquidated. The Liquidation Reserve is fully refundable if the Vault is not liquidated, and is given back to the user when repaying the debt. The Liquidation Reserve counts as debt and is taken into account for the calculation of a Vaults's Health Factor.

> **Warning:** **Liquidation Reserve is set at 1 EURO3**
