# T028: Make rabbits, foxes, and deer huntable

- **Epic:** [E05: Wildlife and settlement actors](../epics/e05-wildlife-and-settlement-actors.md)
- **Status:** Queued — needs saved wildlife and safe respawns
- **Design notes:** [world-interactions.md](../../world-interactions.md#hunting-and-remains)
- **Needs first:** [T026](t026-persist-independent-wildlife-territories-and-remains.md), [T027](t027-enforce-habitat-paths-and-safe-respawns.md)
- **Waiting on:** No additional decision is needed for this work.

## What works today

Rabbits, foxes, and deer have ambient images and behavior. They do not yet have the full saved hunting behavior described here.

## What to do

Let these animals flee, take damage, show HP and level, die, leave harvestable remains, and return safely after the cooldown.

## Done when

- [ ] A rabbit gives 1 meat/1 hide, a fox 2/2, and a deer 3/2. Do not add unapproved pelt conversions.
- [ ] Each animal stays within connected habitat. Respawn delays and population limits still apply after hunting.
- [ ] Saving before or after a kill or harvest cannot duplicate rewards or lose unharvested remains. Each species works with combat and rest checks.

## How to check it

Test each species' rewards, saved remains, and respawn limits. In the browser, hunt and harvest each animal and check whether nearby danger prevents rest. Follow the [shared completion checklist](../README.md#completion-contract). These checks are still to be done.
