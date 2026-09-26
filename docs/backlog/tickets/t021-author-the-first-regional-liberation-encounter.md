# T021: Free the woodland from Veyr's boar

- **Epic:** [E06: Campaign encounters and lineage](../epics/e06-campaign-encounters-and-lineage.md)
- **Status:** Complete — 2026-09-24
- **Design notes:** [world-and-regions.md](../../world-and-regions.md#dungeons-and-regional-stakes)
- **Needs first:** [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md), initial regional stage of [T004](t004-define-and-migrate-campaign-state-from-prototype-progress.md)
- **Waiting on:** Nothing for the first encounter approved in [D002](../../decisions/campaign-progression.md#d002-first-regional-liberation). Later C01/C02 decisions are separate.

## What works today

Veyr's boar guards the woodland approach on the existing map. It is separate from ordinary wildlife. Defeating it removes the ward, saves the woodland's freedom, and gives a modest permanent stamina increase and supplies once. The mountain-works guardian is a separate, later fight.

## What to do

Give the first regional boss a clear purpose: freeing the route toward the mountain works. Reuse existing art and combat systems. Its charge, close-range sweep, and recovery windows must support both melee and magic. Record exact combat and reward values as provisional tuning.

The September 24 approval removed T017 as a prerequisite. This ticket does not require a larger region, an age-ending boss, or a descendant transition.

## Done when

- [x] The fight sits in its approved location, outside protected approaches, with the required routes still usable.
- [x] Players can read the charge and sweep warnings, use recovery windows, and tell this boss apart from ordinary wildlife without new character art.
- [x] Victory visibly frees the woodland, records Veyr's loss, and gives the approved reward once.
- [x] Victory does not advance the technological age. Reload keeps the woodland free and cannot repeat the reward. T004 saves this state before release.

## How to check it

[Controller unit tests](../../../tests/unit/regional-boss.test.ts) cover warnings, attacks, pause, leash, and obstacle avoidance. [Combat](../../../tests/e2e/campaign.spec.ts) and [resume](../../../tests/e2e/campaign-resume.spec.ts) checks cover both hands, exact rewards, reload, checkpoint failure, menus, and existing cottages. See [tuning and test results](../../regional-boss.md); balance values remain provisional. Use the [shared completion checklist](../README.md#completion-contract) for follow-up changes.
