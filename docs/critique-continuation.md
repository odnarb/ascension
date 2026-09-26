# Mechanics critique continuation

**Completed after two rounds: 8.8 → 9.1/10 overall**, with an exact final weighted
score of **9.070** and map arrangement **8.8/10**. The
[independent final report](reviews/u010-review-round-2.md) meets this loop's
9/10 stop rule. This is a code/design assessment, not completed human playtesting
or a claim of finished AAA production.

## Decisions and origin

| ID    | Date       | Origin                                             | Decision                                                                                                                                                              | Explanation                                                                                                                                                                                                                           |
| ----- | ---------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| U010  | 2026-09-26 | User request                                       | Fix the current critique; use an independent critic to assess mechanics, edge cases, specifications, story and the doubled map. Stop at 9/10 or after five rounds.    | Starts at `8c5a075`. This is a new loop; prior U006, U008 and U009 scores remain historical.                                                                                                                                          |
| CC001 | 2026-09-26 | Assistant scope interpretation                     | Review and improve the existing 45×40 map as needed; do not double it again.                                                                                          | It already contains twice the original 30×30 tile area. Preserve world revision 2 and existing property unless an evidenced map defect requires a change.                                                                             |
| CC002 | 2026-09-26 | Assistant implementation recommendation under U010 | Permit first-time selection of earned perks in a cleared refuge between encounters; keep free respec at the home legacy stone.                                        | Addresses the location restriction identified in open decision B08. Retain existing thresholds, prerequisites, exclusive choices and no-refill behavior. This alone does not prove a 60-XP tier arrives before the final encounter.   |
| CC003 | 2026-09-26 | Assistant verification plan                        | Add an earned route with real defeat/checkpoint retry and funded preservation; compare equipment and defensive builds under matched production rules.                 | Observe normal inputs and real resource/condition outcomes. Label prepared comparisons separately from earned routes.                                                                                                                 |
| CC004 | 2026-09-26 | Assistant evidence constraint                      | Investigate XP asymmetry and final-boss pressure before selecting further tuning.                                                                                     | Keep catalog values authoritative. Automated exact-state play is not human playtesting; actual user feedback is recorded separately if supplied.                                                                                      |
| CC005 | 2026-09-26 | Assistant implementation recommendation under U010 | Successful hostile spell hits and consumed Ward prevention award magic practice only; general XP remains attached to existing victories and other productive actions. | Removes extra vital growth from splitting identical hostile damage across more casts. Keep all previously earned XP, skill thresholds, victory rewards, race rounding on general rewards and save caps. No migration or free healing. |

CC002 permits choices after Veyr is defeated in refuges 1, 3 and 4, and in
the encounter-free second refuge after the first victory. Active encounters,
death and pending life summaries remain blocked. Home threat checks apply only
in the home world; respec still requires the actual home legacy stone.

On 2026-09-26 the user confirmed they have not played yet and will provide
feedback later. Human difficulty, comprehension and wayfinding remain pending.

The [story](story-and-progression.md), [campaign decisions](decisions/README.md),
[catalog](item-catalog.md) and approved mastery/free-respec direction govern
the work. Thresholds and encounter tuning are provisional implementation
choices, not permission to invent a new story, item scale or extra map expansion.

## Acceptance and review loop

Use the same seven dimensions and weights as the
[U008 review](reviews/mechanics-balance-review.md#final-stable-rubric-assessment).
Each numbered U010 report belongs to the independent critic. A score below nine
must include concrete findings and fixes; the main runner implements and verifies
them before requesting the next round. Stop on the first score of at least nine
or after round five, retaining the final score and unresolved work.

Human sessions cannot be manufactured. The [playtest protocol](mechanics-playtest.md)
remains a plan until a person supplies observations. The implementation can close
measured correctness and mechanics gaps while retaining that confidence limit.

## Verification

Follow the [test-size policy](testing.md): local unit tests for pure rules,
medium tests for relevant network integrations if any, and large browser tests
for player input, progression and persistence. Freeze runtime files during
browser batches. Keep prepared, earned and human evidence distinct.

The candidate implements CC002 and CC005. No catalog, world coordinates, save
format or boss numeric tuning changed. Source and deterministic comparisons
support retaining equipment and Veyr values pending human feedback.

- [Round 1](reviews/u010-review-round-1.md): **8.8/10** (8.810 exact), map **8.8**.
- [Round 2](reviews/u010-review-round-2.md): **9.1/10** (9.070 exact), map **8.8**;
  threshold met with the same weights, so no further rounds are required.
- [Matched equipment and Veyr comparisons](build-balance-evidence.md) include
  eighteen local unit cases and explicitly retain the stationary-caster win.
- [Earned funded recovery](earned-recovery-evidence.md) starts fresh and tests
  genuine failure, exact checkpoint restoration, paid upkeep and succession.

The full local unit suite passes **288 tests across 22 files**. Typecheck,
ESLint and the production build pass. **30/30 focused large tests** pass in
3.2 minutes, covering combat/resources, iron crafting, mastery/market menus,
the doubled map, journal readiness and the new refuge selection/save/retry
boundary. The separate earned recovery case passes in 3.3 minutes. Tests run
against isolated browser storage on localhost; no medium integration was added.

Implementation checkpoint **`b652a70` is committed and pushed to `origin/main`**.
Both full fresh Human campaigns also pass (**2/2 in 8.3 minutes**) through
permanent return and save/reload, bringing this continuation to **33 distinct
passing large cases**. The [U010 campaign measurements](earned-campaign-evidence.md)
retain the older U008 evidence separately. Melee ends at 208 general XP and
caster at 197; both have 152 maximum HP. The remaining 11 XP reflect the melee
route's extra productive crafting/purchase actions, rather than per-spell rewards.

The recorded full-route stages place magic at 42 before pursuit, 49 after the
first Veyr fight and 65 after the combined second/final stage. They do not record
a separate pre-final threshold snapshot. Winter grip is selected and persists
on return; that alone does not prove it helped in the final fight. The prepared
boundary test establishes that an eligible choice can be used before that fight.

The recorded acceptance runs above passed. The recovery runner initially
could not launch because `npm` was absent from its PATH; starting Vite with the
bundled Node runtime resolved that setup problem before tests executed.

The independent critic verified 100 local unit cases, read the retained earned
recovery/campaign JSON and inspected fresh map captures. No blocking defect
remains within this candidate's checked acceptance scope. Remaining work is
human feedback, natural second-tier magic timing and broader optional equipment/
wealth comparisons, as detailed in the final report. No new numeric tuning is
approved by that remaining-work list.

### Reproduction

Use the [test-size commands](testing.md) from the repository root. The local
environment used the bundled Node executable to invoke the following scripts:

```text
node node_modules/vitest/vitest.mjs run
node node_modules/@playwright/test/cli.js test tests/e2e/earned-recovery.spec.ts
node node_modules/@playwright/test/cli.js test tests/e2e/refuge-mastery.spec.ts tests/e2e/perk-readiness.spec.ts tests/e2e/build-combat.spec.ts tests/e2e/combat-resources.spec.ts tests/e2e/map-layout.spec.ts tests/e2e/mastery-market.spec.ts tests/e2e/iron.spec.ts
node node_modules/@playwright/test/cli.js test tests/e2e/earned-campaign.spec.ts
node node_modules/typescript/bin/tsc --noEmit
node node_modules/eslint/bin/eslint.js .
node node_modules/vite/bin/vite.js build
```

Large batches ran serially against the unchanged local runtime with their own
browser storage. Retained ignored outputs are under `test-results/u010-focused`,
`test-results/u010-earned-recovery` and `test-results/u010-earned`. No external
network is required by the unit suite. No relevant medium service integration
exists in this slice, so no artificial medium test was introduced.

## Finding disposition

| Round-1 finding | Current treatment                                                                                                       | Evidence / remaining boundary                                                                                                                                                                                                                                                    |
| --------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| U010-01         | Implemented first-time choices in cleared refuges, with unchanged thresholds, prerequisites and home-only respec.       | New large test earns magic 59→60 from an actual hit, chooses before the final fight, saves/reloads and retains the choice after a genuine final-fight death/retry. Its initial state is prepared; it does not prove that a direct fresh route reaches 60 before the final fight. |
| U010-02         | Added a fresh earned estate, actual defeat/retry and positive partial preservation.                                     | [Recovery evidence](earned-recovery-evidence.md) verifies exact restored holdings and a two-coin payment once. Richer estate boundaries remain deterministic tests.                                                                                                              |
| U010-03         | Added matched armor, quality, weapon, Ward, wear and repair comparisons.                                                | [Build evidence](build-balance-evidence.md) records useful investments and counterexamples. Real-input iron craft/equip and merchant/UID flows pass.                                                                                                                             |
| U010-04         | Compared stationary attacks with responsive play using actual controller/resource rules; retained existing boss tuning. | Response improves survival; one stationary caster sample still narrowly wins. Human pacing remains unmeasured, and no arbitrary health inflation or compulsory gear was added.                                                                                                   |
| U010-05         | Implemented practice-only magic hits and Ward prevention.                                                               | Equal hostile damage/victory tests, split-hit tests, save-cap tests and actual browser hits preserve practice without extra general XP or healing. Previously earned XP remains intact.                                                                                          |
| U010-06         | Open until user feedback.                                                                                               | User confirmed they have not played yet. Automated observation is not human difficulty or usability evidence.                                                                                                                                                                    |
