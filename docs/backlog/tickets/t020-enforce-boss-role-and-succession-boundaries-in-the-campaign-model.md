# T020: Give each boss the right campaign outcome

- **Epic:** [E06: Campaign encounters and lineage](../epics/e06-campaign-encounters-and-lineage.md)
- **Status:** Complete — 2026-09-24
- **Design notes:** [progression-and-continuity.md](../../progression-and-continuity.md#encounter-roles)
- **Needs first:** None
- **Waiting on:** Nothing for these campaign rules.

## What works today

The boss outcome rules live in `src/campaign.ts`. This ticket's first delivery connected regional victory to gameplay and v7 saves, and tested the later age-ending and final-technology outcomes with prepared examples.

Actual age-boss encounters and descendant handoff belong to T022/T023. This ticket establishes their rules; its original regional delivery alone was not a complete playable campaign.

## What to do

Apply [the approved four ages and first encounter](../../decisions/campaign-progression.md), with a different outcome for regional, age-ending and final-technology victories. Connect the first regional path to T004/T021.

Prepared tests can cover later outcomes before their encounters are built, but unfinished transitions must not be exposed to players. Old prototype death/readiness actions cannot bypass the required bosses.

## Done when

- [x] Regional victory grants its reward and liberation exactly once, weakens Veyr and leaves the current age running.
- [x] A non-final age-ending victory requests the next-age transition immediately and only once. A final-age victory cannot create a descendant.
- [x] Death before completion and time skips never trigger succession. Prepared test states are clearly labeled and do not invent canonical boss names or ages.

## How to check it

[Campaign unit tests](../../../tests/unit/campaign.test.ts) check each boss role, repeated victory, death/skip rejection and persistence. [Large campaign tests](../../../tests/e2e/campaign.spec.ts) cover real combat, liberation, death/retry and sleep. See the [regional test results](../../regional-boss.md#acceptance-evidence), [test sizes](../../testing.md) and [shared completion checks](../README.md#completion-contract).

T022/T023 own testing the authored age boss and actual descendant handoff.
