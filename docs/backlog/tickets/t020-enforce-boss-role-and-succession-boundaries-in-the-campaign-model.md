# T020: Enforce boss role and succession boundaries in the campaign model

- **Epic:** [E06: Campaign encounters and lineage](../epics/e06-campaign-encounters-and-lineage.md)
- **Status:** Complete — 2026-09-24
- **Requirement source:** [progression-and-continuity.md](../../progression-and-continuity.md#encounter-roles)
- **Dependencies:** None
- **Decision/evidence gates:** None for this bounded scope.

## Current boundary

The campaign role contract now lives in `src/campaign.ts`. The regional path is integrated with gameplay and v7 persistence; age-ending and final-technology contracts have fixture coverage only. Those later encounters are not playable yet.

## Implementation scope

Build and test the settled encounter-role/state-transition contract, then integrate the first regional path with staged T004 and T021. Use [the approved four ages and first encounter](../../decisions/campaign-progression.md). Later age/final contracts may use explicit fixtures; do not expose unimplemented age transitions or claim a whole playable campaign. Prototype death/readiness succession must not remain a way to bypass the approved boss progression.

## Acceptance criteria

- [x] Regional victory grants its configured reward/liberation exactly once and weakens Veyr without ending the age.
- [x] A non-final age-ending victory requests transition immediately and exactly once; a final-age victory cannot invoke descendant succession.
- [x] Pre-completion death and clock skips cannot emit succession. Tests use clearly labeled fixtures, not invented canonical boss names or ages.

## Validation and completion

[Campaign unit tests](../../../tests/unit/campaign.test.ts) cover role dispatch, repeated victory, death/skip rejection and persistence. [Large campaign tests](../../../tests/e2e/campaign.spec.ts) cover real combat, liberation, death/retry and sleep. Actual run results are recorded in [regional encounter evidence](../../regional-boss.md#acceptance-evidence). T022/T023 still own the authored age boss and actual descendant handoff.
