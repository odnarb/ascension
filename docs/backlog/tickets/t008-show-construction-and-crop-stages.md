# T008: Show construction and crop stages

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Blocked — decision/evidence
- **Requirement source:** [world-interactions.md](../../world-interactions.md#active-construction-and-crops)
- **Dependencies:** [T007](t007-persist-reserved-construction-sites-and-active-progress.md)
- **Decision/evidence gates:** Evidence: suitable stage artwork must be recovered or created. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

Current cottage uses a completed atlas image; recovered world-progress/landscape stage sheets are not the active renderer.

## Implementation scope

Render project and crop progress using stages tied to saved work/deadlines.

## Acceptance criteria

- [ ] Cottage shows foundation, frame, partial walls and thatching/scaffolding before completion.
- [ ] Fields show bare soil, sprouts, green wheat and ripe grain; first and subsequent harvests use the documented 25 simulation seconds.
- [ ] Stage rendering follows actual state after pause, sleep and reload; footprints, access and storage gating stay aligned.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
