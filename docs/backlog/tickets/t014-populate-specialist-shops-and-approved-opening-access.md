# T014: Populate specialist shops and approved opening access

- **Epic:** [E03: Trading and consumables](../epics/e03-trading-and-consumables.md)
- **Status:** Partial U007 scope — Toren approved; wider specialists remain blocked on their own decisions
- **Requirement source:** [items-and-equipment.md](../../items-and-equipment.md#shop-roles-and-consumables)
- **Dependencies:** [T011](t011-implement-identity-safe-equipment-trade-transactions.md), [T012](t012-build-quantity-trade-dialogs-with-stable-focus.md), [T013](t013-enable-catalog-potion-consumption.md)
- **Decision/evidence gates:** B03; B07; C01. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

Public iron smelting/forge recipes, leatherwork, storage and maintenance already work; specialist shop stock is unfinished.

On 2026-09-24 the user approved Toren's starter tools, leather and iron equipment
as the first-pass purchase route. [The market contract](../../items-and-equipment.md#u007-equipment-market--2026-09-24)
supersedes this ticket's scope only for Toren. It does not approve Eira, Sigrid
or Borin schedules or additional metal access. U012 subsequently delivers
quantity dialogs for existing Toren offers; it does not expand specialist stock.

## Implementation scope

Implement approved stock/access for Toren, Eira, Sigrid and Borin using the existing catalog and shared trust/proximity rules.

## Acceptance criteria

- [x] Iron remains known at the opening and currently approved iron crafting stays available through materials; preserve legacy copper possessions.
- [x] Support a purchase-based preparation route through Toren without requiring universal crafting mastery; do not infer ages from metal names.
- [ ] Use documented potion prices and approved specialist schedules; test locked stock against its real approved condition and keep owned gear usable regardless of recipe visibility.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
