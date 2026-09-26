# T012: Choose trade quantities without losing your place

- **Epic:** [E03: Trading and consumables](../epics/e03-trading-and-consumables.md)
- **Status:** Complete — existing Toren offers, U012, 2026-09-26
- **Design notes:** [items-and-equipment.md](../../items-and-equipment.md#trading)
- **Needs first:** [T011](t011-implement-identity-safe-equipment-trade-transactions.md)
- **Waiting on:** Nothing for existing offers. B05 was resolved during UI work; see the [dated decision and origin](../../alpha-readiness.md). No new prices or specialist stock were added.

## What works today

Resource bundles and potion purchases show a quantity confirmation with exact totals. Buying starts at one bundle or potion; selling starts at the most the player holds, within the 10,000-item limit. For three-item bundles, that means at most 3,333 bundles.

Equipment is still traded one identified piece at a time. Sold-out goods and sold equipment stay in the list as disabled rows until the shop closes. The assistant chose that behavior while carrying out the alpha request; it was not a separate user approval.

## What to do

Add quantity controls to the existing menus and preserve the player's focus and scroll position during repeated trades.

## Done when

- [x] Buying defaults to one and cannot exceed what the player can afford. Selling defaults to the held maximum within the trade limit. Displayed totals exactly match the result.
- [x] Cancel, Escape and clicking the backdrop discard the draft without spending. Each trade pane keeps its own scroll and focus, and the window stays a fixed height.
- [x] Exhausted rows stay disabled. Repeated trades leave keyboard focus somewhere useful, and a completed confirmation cannot be submitted twice.

## How to check it

All 25 unit checks in `tests/unit/resource-trading.test.ts` pass. They cover Human XP rounding per bundle, race/perk prices, limits, exact balances, malicious built-in property names passed as offers, invalid or stale requests, number limits and Toren proximity. Rejected trades leave money and goods unchanged.

Three large checks in `tests/e2e/quantity-trading.spec.ts` pass at 1440×900 and 900×700. They cover defaults, totals, validation, repeated submission, disabled rows, focus, separate scroll, all cancellation paths, and funds or distance changing before confirmation. Existing earned-route tests explicitly confirm one bundle so their original economy checks still mean the same thing.

[U012](../../alpha-readiness.md) records the independent review and wider regression results. See [test sizes](../../testing.md) and the [shared completion checks](../README.md#completion-contract). Specialist stock, limited merchant inventory and future pricing rules remain separate.
