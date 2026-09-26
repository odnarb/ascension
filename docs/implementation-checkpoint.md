# Critique continuation · 2026-09-26

U010 starts from committed/pushed `8c5a075`; implementation checkpoint
**`b652a70` is committed and pushed to `origin/main`**. The user requested fixes to the
current critique and an independent score loop, stopping at 9/10 or after five
rounds. [Decisions and results](critique-continuation.md) own the current work.
The map already has double the original area at 45×40 and retains world revision 2.

Earned perks can now be selected between refuge encounters; respec remains at
the home legacy stone. Spell hits and consumed Ward effects grant magic practice
without extra general XP; existing XP and victory rewards are preserved.
Matched equipment/Veyr comparisons support keeping their catalog/tuning values.
The fresh funded-recovery route passes actual death, retry, upkeep and reload.

**288 unit tests across 22 files and 33 distinct large browser cases** pass,
including both fresh whole-campaign builds, alongside typecheck, lint and the
production build. The independent loop completed after **two rounds, 8.8 → 9.1/10
overall** (final exact score 9.070); map arrangement remains **8.8/10**. The
[final critique](reviews/u010-review-round-2.md) meets the user's 9/10 stop rule.
The user confirmed human playtesting has not started; feedback will follow later.
Prior records below are historical and do not reopen completed work.

# Perk readiness · 2026-09-24

U009 builds on committed/pushed `faa0b5f`. The user approved the small journal
perk-readiness slice and requested a critique helper. Earned, unselected tiers
now appear on the journal entry and skill rows, with immediate eligibility and
restriction messages. J consistently opens the skills journal in campaign
encounters as documented. Existing mastery rules and save version 10 remain.

**268 unit tests and 33 distinct focused large browser cases pass**, along with
typecheck, lint and build. The [slice record](perk-readiness.md#verification)
retains the initial J navigation failure and corrected results. Its
[independent critique](reviews/perk-readiness-review.md) is a bounded feature
assessment, not a replacement for the overall 8.7 mechanics score below.

# Balance continuation · 2026-09-24

U008 starts from committed/pushed `e0e1d35`. The measured runtime and test
checkpoint **`ccfb36a` is committed and pushed to `origin/main`**. It adds
six-per-second mana recovery, 5.5-tile Rime reach with shared hit validation,
and consistent XP saturation at the existing save limit. The independent
[balance review](reviews/mechanics-balance-review.md) owns the final score;
[decisions and evidence](combat-balance.md) distinguish assistant tuning from
user-approved scope.

The completed continuation passes **253 unit tests** and **all 86 distinct
large browser cases** across a full run and affected rerun. The initial batch
passed 84 and exposed one older driver's outside-arena stall. Its movement
correction, a new exact-position regression and all four affected progression
cases then passed. Typecheck, lint and build pass. Both fresh earned Human
campaigns complete permanent return and save/reload; the
[verification ledger](mechanics-quality.md#current-verification) preserves the
run history and limitations.

The independent final score is **8.7/10**, with map **8.8/10**, below 9.5.
Human playtesting, late-perk access and broader equipment/economy comparisons
remain in the critique's concrete recommendation list. This is completed U008
implementation and validation, not a claim of finished AAA quality.
The subsequent records below remain historical; do not restart their work.

# Mechanics continuation · 2026-09-24

U007 resumes after commit `e1acb04`. The user approved selectable mastery perks
and free legacy-stone respec, plus Toren’s starter/leather/iron equipment market.
[Mastery and builds](mastery-and-builds.md), [combat](combat.md) and the
[market contract](items-and-equipment.md#u007-equipment-market--2026-09-24) own
the implemented rules and distinguish approved direction from provisional numbers.
Save version 10 retains world revision 2 and preserves existing map coordinates.
Current verification and the independent follow-up are recorded in
[mechanics quality](mechanics-quality.md#u007-implementation-continuation).

The candidate passes 235 unit tests and all 82 distinct large browser cases
across the full regression and a 22-case affected-suite rerun. Typecheck, lint
and the production build pass. The verification ledger records both initial
browser failures and their corrections. Whole-campaign build/economy balance
and unassisted human testing remain open; this is not a finished AAA-quality
claim.

The [final independent follow-up](reviews/mechanics-continuation-review.md#final-stable-rubric-score)
scores U007 **8.4/10**, with map arrangement **8.8/10**. C01–C05 are resolved;
C06's balance/playtesting work remains open. The five historical U006 scores
below remain unchanged.

The sections below are historical checkpoints; their former pending approvals
and version-9 boundary are superseded by U007, not erased.

# Mechanics review completed · 2026-09-24

U006's independent review finished all five rounds: **5.9 → 6.6 → 7.0 → 7.2 →
7.3/10**. Map arrangement scored **8.8/10**. The requested 9.5 target was not
reached, so the review stops at the user's five-round limit with a concrete
remaining-work list in the [final report](reviews/mechanics-quality-round-5.md).
This does not supersede or inflate the earlier bounded POC score below.

Shared resource costs, guard payment/direction, hit-based magical practice,
attack cover/facing, warning geometry, guardian profiles and moving-target
engagement fixes are implemented. The 45×40 map, catalog scale, story and
save version 9/world revision 2 are retained. **172 unit tests and all 70 large
browser tests pass**, including fresh earned-gear progression through the first
age transition and the prepared complete campaign. Typecheck, lint and production
build also pass. See [review evidence and decisions](mechanics-quality.md).

Skill-tree/mastery and equipment-market questions remain pending. Spell and
weapon roles, vital growth and broader human/build balance also remain open;
do not treat passing tests as completed AAA mechanical depth or silently approve
those proposals. The review implementation follows baseline commit `4222bac`.

# Recovery checkpoint · 2026-09-24

User requested this checkpoint commit after repeated Codex interruptions, then
continuation of the existing map and critique task. Recovery checkpoint
**`475b6f1` was committed and pushed to `origin/main`** before work resumed.

**Continuation completed September 24:** the expanded map and campaign passed
the independent review at **9.1/10 in Round 2**, up from 8.2/10. All 137 unit
and 63 distinct large tests passed, along with typecheck, lint and build. The
[map record](map-layout.md#final-validation--2026-09-24) owns the final evidence,
fixes and remaining scope. The original pending checklist below is historical;
do not restart it as unfinished work.

## Active request

Double the map and improve arrangement. Review the previous mechanical campaign
POC and the new map using an independent critic. Check edge cases, mechanics,
specification/story alignment and map flow. Score out of ten; below nine, fix the
critic's findings and repeat, up to five numbered rounds. Stop at nine or higher,
or report the final score and unresolved critiques after round five.

The [map record](map-layout.md) owns layout decisions and the critique ledger.
The implementation uses 45×40 tiles, exactly twice the former 30×30 area, as the
documented assistant interpretation. At checkpoint time, no numbered review
had completed; the continuation finished two rounds and met the stopping rule.

## Checkpoint contents and then-pending verification

- The complete mechanical campaign POC, its approved decisions and implementation
  backlog are included. Major art/animation/level production remains deferred.
- Expanded world data, scene integration and v9/world-revision-2 save migration
  are being integrated. Preserve old resource IDs, possessions and campaign wins;
  retain exact original saves before migration.
- Baseline critique fixes include an accessible life-summary Save retry, damaged
  save overwrite protection, established-ironworking story copy and owned-forge
  crafting support. They need final regression evidence.
- Finish map collision/frontage tests and old-coordinate regression updates.
  Add browser coverage for summary Save retry, owned forge, moved services,
  enlarged bounds and migration. Check boar respawn/property conflicts.
- Run unit tests, typecheck, lint, build and large browser tests, including the
  actual-input full campaign. Inspect map overview and village screenshots.
- Ask the independent critic to score the completed candidate; record each
  round, fixes and final evidence in the map record. Continue until the user's
  stopping rule is satisfied. Do not infer a score from the implementation plan.

The [test-size policy](testing.md) distinguishes unit, medium and large tests.
Earlier POC test results do not establish that this map checkpoint passes.
