# T003: Keep saved property safe when the map changes

- **Epic:** [E01: Persistence and migration safety](../epics/e01-persistence-and-migration-safety.md)
- **Status:** Complete — local world revision 2, 2026-09-24
- **Design notes:** [save-compatibility.md](../../save-compatibility.md#world-and-loot-conversion)
- **Needs first:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Waiting on:** Nothing for the local formats covered here.

## What works today

The September 24 [map update](../../map-layout.md) added world revision 2 in save version 9. It keeps property where it fits, removes obstructing scenery first, and moves genuinely blocked old parcels or positions to predictable nearby locations. The original save is backed up exactly.

The 45×40 map retains resource IDs, enemy damage and loot, and campaign progress. The [review and test record](../../map-layout.md#final-validation--2026-09-24) reports a 9.1/10 independent review in Round 2. [T001](t001-extend-migration-fixtures-and-failure-coverage.md) owns the wider collection of save examples; [T002](t002-recover-later-build-save-contracts-before-adding-support.md) owns unknown recovered formats.

This revision also moves ordinary boars/remains and the regional boss with their habitats, preserving HP, loot and relative positions where safe. That documented exception replaces the earlier rule to keep every clear roaming coordinate unchanged: the old ordinary-boar habitat now overlaps the protected settlement. It does not permit enemy resets or add other wildlife populations.

## What to do

Give each map layout its own revision number. Convert old positions only when a new revision requires it, while preserving saved ownership and progress.

## Done when

- [x] Unobstructed buildings and valid player/home-return positions stay put. The documented habitat move keeps enemy HP and loot intact.
- [x] Blocked parcels move to predictable nearby valid ground with their IDs, condition, ownership, contents and field progress intact. Scenery gives way first.
- [x] Each necessary move is recorded once. Dead remains stay recoverable, and reloading does not move things again.

## How to check it

Eleven world-migration unit tests cover preservation, clear parcels, predictable relocation, invalid old coordinates, exact backups, failed writes, unknown revisions and checkpoint conversion.

Large browser tests cover a v8 save with an obstructed cottage, a preserved field, scenery removal, visible relocation notices and reload. Expanded coordinates and recoverable remains also pass. See the [test record](../../map-layout.md#final-validation--2026-09-24), [test sizes](../../testing.md) and [shared completion checks](../README.md#completion-contract).

Construction projects that were not implemented at that delivery, additional wildlife populations and recovered world formats are outside this ticket's completed work.
