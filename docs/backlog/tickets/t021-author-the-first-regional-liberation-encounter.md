# T021: Author the first regional liberation encounter

- **Epic:** [E06: Campaign encounters and lineage](../epics/e06-campaign-encounters-and-lineage.md)
- **Status:** Complete — 2026-09-24
- **Requirement source:** [world-and-regions.md](../../world-and-regions.md#dungeons-and-regional-stakes)
- **Dependencies:** [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md), initial regional stage of [T004](t004-define-and-migrate-campaign-state-from-prototype-progress.md)
- **Decision/evidence gates:** None for the bounded first encounter approved in [D002](../../decisions/campaign-progression.md#d002-first-regional-liberation). Later C01/C02 questions remain separate.

## Current boundary

The distinct Veyr-bound boar now guards the woodland approach on the existing map. Ordinary wildlife remains separate. Victory removes the ward, persists liberation and grants the one-time stamina/supply reward; the mountain works guardian is subsequent work.

## Implementation scope

Implement the Veyr-bound boar controlling the woodland approach to the mountain works on the existing map. Reuse artwork and combat foundations; keep it distinct from ordinary wildlife. Its charge, close-range sweep and recovery support melee/magic. Victory permanently liberates the approach and awards a modest permanent stamina increase plus supplies. Record exact numbers as provisional implementation tuning.

The September 24 approval supersedes T017 as a prerequisite. Full regional expansion, an authored age boss and descendant transition are subsequent work, not requirements for this liberation slice.

## Acceptance criteria

- [x] Place the encounter in its approved local context, outside protected approaches; validate required access routes.
- [x] Telegraph charge and sweep, provide recovery windows, and distinguish the boss from ordinary wildlife without requiring new character artwork.
- [x] Victory visibly frees the region, records Veyr's loss and grants the approved reward once.
- [x] No technological age advance occurs; reload preserves the liberated region and prevents reward replay. Integrate persistent state through T004 before production release.

## Validation and completion

[Controller unit tests](../../../tests/unit/regional-boss.test.ts) cover warnings, attacks, pause, leash and obstacle steering. Large [combat](../../../tests/e2e/campaign.spec.ts) and [resume](../../../tests/e2e/campaign-resume.spec.ts) tests cover both hands, exact rewards, reload, checkpoint failure, menus and existing cottages. See [tuning and actual test evidence](../../regional-boss.md); numerical balance remains provisional.
