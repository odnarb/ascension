# T026: Save each boar and its unharvested remains

- **Epic:** [E05: Wildlife and settlement actors](../epics/e05-wildlife-and-settlement-actors.md)
- **Status:** Complete — three independently saved boars
- **Design notes:** [world-interactions.md](../../world-interactions.md#hunting-and-remains)
- **Needs first:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Waiting on:** No additional decision is needed for this work.

## What works today

Each of three boars now keeps its own health, fixed home, position, recovery
timer, unharvested remains and Rime effect. Combat and E harvesting target one
animal. All three participate in rest/perk safety, nearby health displays and
the minimap. The original boar keeps its progress through a backed-up v12 save
conversion; new territories wait until appearing is safe.

The two added homes are provisional clearings in the current map. They reuse
the existing safety distances and do not settle W03. See the
[implementation and dated choices](../../independent-wildlife.md).

## What to do

This ticket is complete. Wider habitat rules and walking recovery around newly
placed property stay in T027. The [independent review](../../reviews/t026-independent-wildlife-review.md)
scores this bounded implementation **9.3/10**, with no required T026 fix remaining.

## Done when

- [x] Each of the three boar territories saves its own HP, home, respawn deadline, and unharvested remains.
- [x] Every boar works with combat, rest checks, health bars, and the minimap. Previously rewarded kills cannot give materials again.
- [x] Killing and pressing E to harvest are separate actions. Harvesting gives 3 meat and 2 hide once. Keep the existing XP and safety rules until balance changes are agreed, and keep the documented 3-coin default for the expanded system.

## How to check it

The [verification record](../../independent-wildlife.md#verification) separates
local unit checks, tracker integration and large browser flows. It includes
old-save conversion beside each new home, individual combat and effects, and
two remains harvested separately across reload. Prepared saves establish
boundary conditions; they do not claim earned balance or human playtesting.
Use the [shared completion checklist](../README.md#completion-contract),
especially save preservation.
