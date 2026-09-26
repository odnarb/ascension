# T014: Stock the approved shops

- **Epic:** [E03: Trading and consumables](../epics/e03-trading-and-consumables.md)
- **Status:** Partial — Toren's U007 shop is approved and delivered; specialist shops still need decisions
- **Design notes:** [items-and-equipment.md](../../items-and-equipment.md#shop-roles-and-consumables)
- **Needs first:** [T011](t011-implement-identity-safe-equipment-trade-transactions.md), [T012](t012-build-quantity-trade-dialogs-with-stable-focus.md), [T013](t013-enable-catalog-potion-consumption.md)
- **Waiting on:** B03, B07 and C01 in [open decisions](../../open-decisions.md): the remaining specialist stock and access rules.

## What works today

Public iron smelting and forge recipes, leatherwork, storage and equipment maintenance work. Specialist shop stock is unfinished.

On 2026-09-24, the user approved Toren selling starter tools, leather gear and iron gear as the first purchase route. The [approved market rules](../../items-and-equipment.md#u007-equipment-market--2026-09-24) apply to Toren only. They do not approve Eira, Sigrid or Borin's stock schedules, or additional metal access. U012 adds quantity dialogs for Toren's existing offers without expanding specialist stock.

## What to do

Once each shop's rules are approved, add stock for Toren, Eira, Sigrid and Borin using the existing item catalog and shared trust/distance checks.

## Done when

- [x] Iron is known at the start, and approved iron crafting remains available when materials are obtained. Old copper possessions are preserved.
- [x] Players can prepare by buying from Toren without mastering every crafting skill. Metal names do not determine campaign ages.
- [ ] Potions use documented prices and specialists follow approved stock schedules. Any locked stock uses its actual agreed unlock rule, while already-owned gear remains usable even when a recipe is hidden.

## How to check it

For the remaining specialists, test prices, unlock conditions, trust and distance, then buy and sell through the browser and reload. Keep Toren's delivered purchase route working. Use the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md). The unchecked specialist work is still planned.
