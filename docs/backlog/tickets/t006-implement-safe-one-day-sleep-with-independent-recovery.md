# T006: Implement safe one-day sleep with independent recovery

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Staged — safe sleep delivered 2026-09-24
- **Requirement source:** [time-and-calendar.md](../../time-and-calendar.md#sleep-and-deliberate-skips)
- **Dependencies:** [T005](t005-separate-the-20-1-calendar-from-simulation-seconds.md)
- **Decision/evidence gates:** None for this bounded scope.

## Current boundary

Safe one-day sleep advances the separate calendar and simulation clocks,
preserves time of day, restores vitals and rejects nearby threats. Version 11
construction gains zero work during sleep while crop deadlines can expire.
Expanded wildlife habitat/off-camera respawn rules remain their own future system.

## Implementation scope

Implement the settled one-day sleep behavior through the clock APIs and threat checks.

## Acceptance criteria

- [x] Sleep advances one calendar day and 4320 simulation seconds, preserves time of day and restores HP/mana/stamina to their maxima.
- [x] Resource/crop recovery may expire, but active construction gains zero work (v11 alpha unit coverage).
- [ ] Unsafe rest is rejected; expired wildlife timers cannot bypass off-camera, distance, habitat or protected-area checks.

## Validation and completion

[Campaign](../../../tests/unit/campaign.test.ts) and
[journey](../../../tests/unit/journey.test.ts) unit coverage verifies safe sleep,
calendar boundaries, lifespan failure and persistence. Large tests verify the
hearth, paused menus, death/retry and internal-only age. See
[actual POC validation](../../campaign-poc.md#delivery-and-validation).
