# T003: Version world layouts and preserve occupied parcels

- **Epic:** [E01: Persistence and migration safety](../epics/e01-persistence-and-migration-safety.md)
- **Status:** Complete — bounded local world-revision-2 delivery, 2026-09-24
- **Requirement source:** [save-compatibility.md](../../save-compatibility.md#world-and-loot-conversion)
- **Dependencies:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Decision/evidence gates:** None for this bounded scope.

## Current boundary

The September 24 [map continuation](../../map-layout.md) adds independent world
revision 2 in save version 9, shared placement rules, decorative-scenery yielding,
and deterministic legacy parcel/position conversion with exact original backups.
The current 45×40 layout retains resource IDs, damage/loot and campaign progress.
Its [critique ledger](../../map-layout.md#final-validation--2026-09-24) owns final
validation evidence. The independent review passed at 9.1/10 in Round 2.
The broader fixture inventory remains T001 scope; authentic recovered later-build
formats remain T002 scope. Those do not block this tested local-format subset.

The old requirement to leave every unobstructed roaming coordinate unchanged is
superseded specifically by the documented habitat mapping for this revision:
ordinary boar/remains and the regional boss follow their moved habitats while
preserving HP, loot and relative position where safe. The old ordinary-boar
habitat now overlaps the protected settlement. This does not authorize resets
or imply support for recovered layouts or additional wildlife populations.

## Implementation scope

Add explicit world-layout revision handling for future terrain/actor changes, preserving existing layout data until a revision needs conversion.

## Acceptance criteria

- [x] Clear saved buildings and valid player/home-return positions remain unchanged; the documented habitat mapping preserves existing enemy HP/loot state.
- [x] Obstructed parcels relocate deterministically to valid nearby ground with ID, condition, ownership, contents and implemented field progress intact; decorative scenery yields first.
- [x] Migration logs necessary obstruction relocation once; dead remains stay recoverable; repeated reload is a no-op.

## Validation and completion

Eleven focused world-migration unit tests cover preservation, clear-parcel
reservation, deterministic relocation, invalid legacy coordinates, exact backups,
failed writes, unknown revisions and checkpoint conversion. Large tests exercise
v8 conversion with an obstructed cottage, preserved field, scenery yielding,
visible notices and reload; expanded coordinates and recoverable remains also
pass. See the [final test record](../../map-layout.md#final-validation--2026-09-24)
and [shared completion contract](../README.md#completion-contract).

Unimplemented projects, additional wildlife populations and recovered world
formats remain outside this ticket's completed local-format scope.
