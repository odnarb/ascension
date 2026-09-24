# T019: Verify terrain performance on a second physical device

- **Epic:** [E04: Connected terrain and regional world](../epics/e04-connected-terrain-and-regional-world.md)
- **Status:** Blocked — decision/evidence
- **Requirement source:** [known-issues.md](../../known-issues.md#performance-verification)
- **Dependencies:** [T016](t016-blend-and-cache-deterministic-terrain-chunks.md)
- **Decision/evidence gates:** Evidence: access to a second physical LAN device. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

The documentation explicitly records a second-device verification gap, not a confirmed performance defect.

## Implementation scope

Measure actual play, movement, chunk churn and memory on a second LAN client; record device/browser and observed results.

## Acceptance criteria

- [ ] Capture repeatable route and zoom/cache behavior on both local and second-device clients.
- [ ] Distinguish measured results from unsupported performance targets; record bottlenecks as concrete follow-up defects.
- [ ] Confirm localStorage remains per-origin/browser; do not imply account sync or a shared save server.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
