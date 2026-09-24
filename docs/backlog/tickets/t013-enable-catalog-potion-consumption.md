# T013: Enable catalog potion consumption

- **Epic:** [E03: Trading and consumables](../epics/e03-trading-and-consumables.md)
- **Status:** Complete — 2026-09-24
- **Requirement source:** [items-and-equipment.md](../../items-and-equipment.md#shop-roles-and-consumables)
- **Dependencies:** None
- **Decision/evidence gates:** The bounded POC uses [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Remaining production content is identified below.

## Current boundary

Inventory healing/mana potions restore up to 35 HP/mana, reject full-stat or unavailable use, and consume one carried item. Toren temporarily supplies them for the documented 15/18 coin.

The earlier regional-only priority is superseded by the complete POC. Specialist shop placement remains T014; alchemy is deferred.

## Implementation scope

The full POC now includes potion use as a combat resupply option.

Extend possession actions and inventory details for existing healing and mana potion identifiers.

## Acceptance criteria

- [x] One healing potion restores up to 35 HP; one mana potion restores up to 35 mana, capped at the corresponding maximum.
- [x] Full-stat use rejects without consuming; unavailable or stored-only potions cannot be consumed from the pack.
- [x] Consumption updates quantity and carried weight and survives reload; retain catalog values and food's 15-stamina behavior.

## Validation and completion

Delivered behavior is covered by [journey unit tests](../../../tests/unit/journey.test.ts)
and [large campaign flows](../../../tests/e2e/poc.spec.ts), alongside the existing
regional, equipment and save suites. [POC validation](../../campaign-poc.md#delivery-and-validation)
records actual commands and results. Checked criteria apply to the current POC
catalog and world; the deferred production content above is not claimed complete.
