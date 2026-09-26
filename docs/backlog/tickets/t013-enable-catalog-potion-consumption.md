# T013: Let players drink healing and mana potions

- **Epic:** [E03: Trading and consumables](../epics/e03-trading-and-consumables.md)
- **Status:** Complete — 2026-09-24
- **Design notes:** [items-and-equipment.md](../../items-and-equipment.md#shop-roles-and-consumables)
- **Needs first:** None
- **Waiting on:** Nothing for the first playable campaign in [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Specialist shops and alchemy are separate.

## What works today

A carried healing or mana potion restores up to 35 HP or mana and consumes one item. Drinking is refused if that stat is already full or the potion is unavailable. Toren temporarily sells them at the documented prices of 15/18 coin.

The complete POC includes potions as combat supplies, replacing the earlier regional-only priority. [T014](t014-populate-specialist-shops-and-approved-opening-access.md) owns specialist shop placement; alchemy is deferred.

## What to do

Make the existing healing and mana potions usable from inventory, with clear quantities and effects.

## Done when

- [x] One healing potion restores up to 35 HP; one mana potion restores up to 35 mana. Neither can exceed the player's maximum.
- [x] Trying to drink at a full stat consumes nothing. Missing potions and potions held only in cottage storage cannot be used from the pack.
- [x] Drinking updates the quantity and carried weight, and the result survives reload. Keep existing item values and food's 15-stamina effect.

## How to check it

[Journey unit tests](../../../tests/unit/journey.test.ts), [large campaign flows](../../../tests/e2e/poc.spec.ts), and the regional, equipment and save tests cover this delivery. [POC results](../../campaign-poc.md#delivery-and-validation) list the commands and outcomes for the current world and item catalog.

Check full, partly depleted and empty inventories, including stored-only potions and reload. Follow the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md). Future production content is not included.
