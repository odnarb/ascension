# T029: Let villagers and stable horses wander safely

- **Epic:** [E05: Wildlife and settlement actors](../epics/e05-wildlife-and-settlement-actors.md)
- **Status:** Blocked — needs resident and horse artwork
- **Design notes:** [world-interactions.md](../../world-interactions.md#residents-visitors-and-horses)
- **Needs first:** [T015](t015-unify-height-picking-movement-and-collision.md), [T017](t017-rebuild-the-connected-ember-glen-and-stonepass-slice.md)
- **Waiting on:** Approved resident and horse animation assets. See [open decisions](../../open-decisions.md); use verified source artwork.

## What works today

Resident and wildlife animation code exists. The larger specialist cast, horse cast, and their source sheets are missing.

## What to do

Let the planned village residents wander near their work while keeping them protected. Add the three decorative horse coats to the stable.

## Done when

- [ ] Residents move at 0.55 tiles/second within roughly 1.3 tiles of their workplace, pause near players, and avoid collisions.
- [ ] Player and world damage cannot kill residents, but attacking them affects reputation. This does not include the campaign's amends system.
- [ ] Bay, grey, and chestnut horses stay protected and decorative. Riding, ownership, and horse equipment are excluded. Stopped residents and horses keep their facing.

## How to check it

Check movement speed, workplace range, collisions, damage protection, reputation changes, and facing in tests and browser play. Follow the [shared completion checklist](../README.md#completion-contract). These checks are still to be done.
