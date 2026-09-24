# T010: Integrate lifespan and long skips with campaign failure

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Complete — POC 2026-09-24
- **Requirement source:** [time-and-calendar.md](../../time-and-calendar.md#aging-and-campaign-continuity)
- **Dependencies:** [T005](t005-separate-the-20-1-calendar-from-simulation-seconds.md), [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md)
- **Decision/evidence gates:** POC choices P002/P005 in the [campaign specification](../../campaign-poc.md). Longer skip controls remain deferred.

## Current boundary

Active birthdays use the 365-day calendar. The internal lifespan limit is 100; pre-breakthrough death requires reloading and never creates a descendant. Year/decade controls remain deferred under D004. New characters start at the existing internal 18 and descendants at provisional 20; the UI does not broadcast these ages.

## Implementation scope

Implement approved starting-age/lifespan/skip decisions while enforcing the already-settled succession boundary.

## Acceptance criteria

- [x] Year/decade skips, if retained, use 365-day years and corresponding simulation seconds without unlocking an age.
- [x] Death before age completion leads to an earlier-save reload, never a new playable descendant.
- [x] Age stays internal rather than returning to HUD or annual broadcasts; pause, birthdays and limit-crossing skips have explicit tests.

## Validation and completion

[Campaign](../../../tests/unit/campaign.test.ts) and
[journey](../../../tests/unit/journey.test.ts) unit coverage verifies safe sleep,
calendar boundaries, lifespan failure and persistence. Large tests verify the
hearth, paused menus, death/retry and internal-only age. See
[actual POC validation](../../campaign-poc.md#delivery-and-validation).
