# T008: Show buildings and crops taking shape

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Staged — progress indicators work; final stage artwork is still needed
- **Design notes:** [world-interactions.md](../../world-interactions.md#active-construction-and-crops)
- **Needs first:** [T007](t007-persist-reserved-construction-sites-and-active-progress.md)
- **Waiting on:** Suitable construction and crop stage artwork, recovered or newly created. See [open decisions](../../open-decisions.md).

## What works today

Simple Phaser shapes show a cottage's foundation, timber frame, partial walls and roof/scaffolding, followed by the finished cottage sprite. Fields show soil, sprouts, green crops and ripe grain from saved growth timers.

These indicators work, but the recovered stage artwork has not been verified and final artwork is still needed.

## What to do

Show construction and crop progress from saved work and growth timers. Replace the temporary shapes when suitable artwork is ready.

## Done when

- [x] Cottages show a foundation, frame, partial walls and roof/scaffolding before completion. Final artwork remains separate work.
- [x] Fields show bare soil, sprouts, green wheat and ripe grain. First and later harvests use 25 action-timer seconds, with existing earned crop perks.
- [x] Stages match the saved state after pause, sleep and reload. Building footprints, access and storage rules still match what is shown.

## How to check it

[Construction unit tests](../../../tests/unit/construction.test.ts) check every stage change, reload and crops becoming ready during sleep without construction advancing. Large construction/storage tests check live completion and access. See [alpha results](../../alpha-readiness.md).

These checks verify the progress indicators, not final artwork. Use the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md) when that artwork is added.
