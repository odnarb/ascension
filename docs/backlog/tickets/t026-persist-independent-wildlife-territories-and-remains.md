# T026: Save each boar and its unharvested remains

- **Epic:** [E05: Wildlife and settlement actors](../epics/e05-wildlife-and-settlement-actors.md)
- **Status:** Queued — needs the save work first
- **Design notes:** [world-interactions.md](../../world-interactions.md#hunting-and-remains)
- **Needs first:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Waiting on:** No additional decision is needed for this work.

## What works today

The model saves one monster and supports one boar harvest. Boar pursuit already works.

## What to do

Give each territory a stable ID and its own saved animal state, without losing the existing boar or its loot. Use test habitats until the region's final animal locations are ready.

## Done when

- [ ] Each of the three boar territories saves its own HP, home, respawn deadline, and unharvested remains.
- [ ] Every boar works with combat, rest checks, health bars, and the minimap. Previously rewarded kills cannot give materials again.
- [ ] Killing and pressing E to harvest are separate actions. Harvesting gives 3 meat and 2 hide once. Keep the existing XP and safety rules until balance changes are agreed, and keep the documented 3-coin default for the expanded system.

## How to check it

Test the three saved territories separately, including reload before and after harvesting. Check combat, rest, and harvesting in the browser. Use the [shared completion checklist](../README.md#completion-contract), especially save preservation. These checks are still to be done.
