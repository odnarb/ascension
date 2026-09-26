# Perk readiness feedback

## Decision and origin

| ID    | Date       | Origin                                  | Decision                                                                                                                                  | Explanation                                                                                                                          |
| ----- | ---------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| U009  | 2026-09-24 | Assistant recommendation; user approved | Show earned, unselected perk choices on the journal entry and skill rows, link to the matching skill, and explain selection restrictions. | The user approved this smallest improvement and requested an independent critique helper.                                            |
| PR001 | 2026-09-24 | Assistant implementation detail         | Count skill tiers, distinguish earned choices from choices selectable now, and derive the cue from current state.                         | Two alternatives are one choice. At 60 XP with no selections, two tiers are earned but the first must be selected before the second. |

The [mastery contract](mastery-and-builds.md) owns thresholds, prerequisites,
selection location, threats, refunds and persistence. This feedback makes those
existing rules discoverable. [CC002](critique-continuation.md#decisions-and-origin)
subsequently extends first-time selection to cleared refuges; the cue follows
that shared rule. The U009 evidence below remains historical.

## Player behavior

The J shortcut opens the skills journal both at home and during campaign
encounters, matching the documented binding and the HUD journal button. The
browser check exposed a prior campaign-only route to the campaign page; the
assistant correction restores the existing binding rather than adding a key.

The journal entry shows a compact cue when earned tiers remain unselected.
The journal identifies each affected skill and opens its matching mastery page.
The skill text distinguishes an earned tier from an immediately selectable
choice and explains location, nearby threats or a missing first-tier choice.
Skills without an earned choice still allow inspecting their perks.

The cue updates after practice, selection, respec and reload using current state.
It does not open a dialog, take keyboard focus or interrupt combat. Counts need
no saved notification flags. Existing XP, perk effects and save format apply.

## Verification

Use the documented [unit, medium and large sizes](testing.md): local unit checks
for tier counts and eligibility, and browser flows for discovery, selection,
respec and persistence. Check the existing desktop and minimum supported
900-pixel layouts together. No external service integration is involved.

On 2026-09-24, **268 unit tests across 21 files passed**, including fifteen new
readiness tests. The critique helper independently ran the readiness and
existing mastery files: **27 tests passed**. Typecheck, full ESLint and the
production build pass.

**33 distinct large browser cases passed** across two focused final batches:
22 existing menu/mastery/control regressions, then eleven new-readiness and
campaign cases. The first four-case readiness run passed three and exposed the
campaign J routing defect. After correcting it, all four passed in the eleven-case
batch, including paused encounter state and E-based withdrawal restoring the
ready cue. The original failing keyboard assertion was retained. This does not
claim another run of the entire campaign suite.

```sh
node node_modules/@playwright/test/cli.js test tests/e2e/fantasy-ui.spec.ts tests/e2e/mastery-market.spec.ts tests/e2e/controls.spec.ts --output=test-results/u009-regression
node node_modules/@playwright/test/cli.js test tests/e2e/perk-readiness.spec.ts tests/e2e/campaign.spec.ts tests/e2e/campaign-resume.spec.ts --output=test-results/u009-final
```

Both final batches took about 1.1 minutes each. Screenshots at 900×700 and
1440×900 show the maximum twelve-choice cue and journal rows without horizontal
clipping. Screenshot files are under ignored `test-results/perk-readiness-*`.
The interface retains the existing game materials and controls. The Impeccable
mechanical scan found only the pre-existing vital-meter width transition;
this slice adds no animation. Formal design-context capture with Impeccable
init is an optional documentation follow-up.

The [independent critique](reviews/perk-readiness-review.md) assesses this
bounded feature separately from the overall mechanics score. Human discovery
and late pursuit milestone pacing remain outside this verification.
