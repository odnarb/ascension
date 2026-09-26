# T008: Show construction and crop stages

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Staged — functional geometry delivered; authored stage artwork deferred
- **Requirement source:** [world-interactions.md](../../world-interactions.md#active-construction-and-crops)
- **Dependencies:** [T007](t007-persist-reserved-construction-sites-and-active-progress.md)
- **Decision/evidence gates:** Evidence: suitable stage artwork must be recovered or created. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

The alpha renderer shows foundation, timber frame, partial walls and roof/
scaffolding using existing Phaser geometry, then the completed cottage atlas.
Crop geometry shows soil, sprouts, green and ripe stages from saved deadlines.
Recovered stage sheets remain unverified; these indicators do not close the
authored artwork evidence gate.

## Implementation scope

Render project and crop progress using stages tied to saved work/deadlines.

## Acceptance criteria

- [x] Cottage shows functional foundation, frame, partial walls and roof/scaffolding before completion; final stage art remains deferred.
- [x] Fields show bare soil, sprouts, green wheat and ripe grain; first and subsequent harvests use the documented 25 simulation seconds with existing earned crop perks.
- [x] Stage rendering follows actual state after pause, sleep and reload; footprints, access and storage gating stay aligned.

## Validation and completion

Unit checks in [construction.test.ts](../../../tests/unit/construction.test.ts)
verify every cottage and crop stage boundary, reload projection and sleep-driven
crop readiness without construction work. Large construction/storage checks
exercise live completion and access. See [alpha validation](../../alpha-readiness.md)
for the final browser result. This verifies functional indicators; it does not
approve or recover missing production stage artwork.
