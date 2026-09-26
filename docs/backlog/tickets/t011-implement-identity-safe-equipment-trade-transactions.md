# T011: Buy and sell the right equipment piece

- **Epic:** [E03: Trading and consumables](../epics/e03-trading-and-consumables.md)
- **Status:** Complete — U007 trades one equipment piece at a time; T012 owns quantity dialogs
- **Design notes:** [items-and-equipment.md](../../items-and-equipment.md#trading)
- **Needs first:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Waiting on:** Nothing for this shop scope. The user resolved B02 on 2026-09-24; see the [approved market rules](../../items-and-equipment.md#u007-equipment-market--2026-09-24).

## What works today

Toren sells equipment and buys individual pieces from the player's carried inventory. Each trade transfers exactly one piece, identified by its unique item ID. Existing resource bundles were left unchanged in U007.

The approved shop list replenishes without saved stock counts. Limited merchant stock is separate future work, and [T012](t012-build-quantity-trade-dialogs-with-stable-focus.md) owns resource and potion quantity dialogs.

## What to do

Price each equipment piece using the approved value and quality rules. Check the player's distance and trust before buying or selling, and make sure a sale removes only the chosen piece.

## Done when

- [x] Prices follow the documented equipment values, quality multiplier and Toren's rounding rules: 60%/75% when the player sells and 125% when the player buys.
- [x] New purchases have Basic quality and 100% condition. Selling a piece clears its equipped slot, if any; stored or nonexistent pieces cannot be sold.
- [x] Insufficient coin, invalid quantity, missing proximity/trust and repeated sales are rejected without changing money or items. Each equipment trade is exactly one piece; carried plus stored equipment is capped at 10,000.

Limited stock and wider material quantities were outside the approved first equipment-shop pass. This ticket does not claim them.

## How to check it

U007 passed 18 dedicated trade unit tests, reducer integration checks, and large browser checks for prices, confirmation, resale and reload. A route using money earned in play also passed through the first two bosses. See the [test record](../../mechanics-quality.md#current-verification).

Keep checking item identity and save preservation when trading changes. Follow the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md).
