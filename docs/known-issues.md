# Known Issues and Verification Gaps

**Status:** open work from the supplied project documents. This is not a change log, and no issue is marked resolved merely because the documentation has been consolidated. Unsettled design belongs in [open decisions](open-decisions.md).

## Current checkout: missing implementation and assets

**September 26 U012 alpha:** [current implementation and validation](alpha-readiness.md)
supersede the historical missing-construction and quantity-trading notes below.
Local v5–v10 compatibility is covered by frozen fixtures; unknown recovered
formats remain T002. Fields/cottages now require active work, paused across
interruptions and reload. Broader regions, specialists, transformed skills,
production city/character/animation work and physical-device performance remain
open under their own tickets. U011 closed the bounded automated F01–F03 evidence
items; human play feedback is still pending and must not be inferred from tests.

**September 26 U010 continuation:** [current fixes and critique](critique-continuation.md)
supersede home-only perk selection and per-hit magic/general XP coupling.
[Equipment and controller measurements](build-balance-evidence.md) establish
specific armor, quality and defensive-response tradeoffs without changing the
catalog. [Earned recovery](earned-recovery-evidence.md) covers actual death,
retry and positive upkeep. Human pacing, later-tier timing across varied routes,
representative race balance and full production presentation remain open.

**September 24 U008 balance continuation:** controlled production-controller
comparisons establish Rime repositioning benefit and Ward prevention under
pressure. Mana recovery and Rime reach were refined; earned XP now stays within
the supported save range. [Current evidence](combat-balance.md) and the
[independent balance critique](reviews/mechanics-balance-review.md) supersede
the U007 first-guardian-only evidence boundary below. Human difficulty,
broader equipment-tier incentives and representative racial balance still need
evaluation; the [human playtest plan](mechanics-playtest.md) records no completed
sessions.

**September 24 U007 continuation:** mastery choices, vital growth, weapon
families, Ward/Rime, Toren equipment purchases/resale and version-10 preservation
are now implemented. The [follow-up critique](reviews/mechanics-continuation-review.md)
owns remaining quality findings. Whole-campaign build/economy comparisons and
unassisted human difficulty testing remain incomplete; first-guardian victories
do not establish balanced pacing or every spell's tactical value. The historical
missing-equipment-trade notes below are superseded for Toren's approved scope.

**September 24 mechanics review:** the stricter AAA-quality review is tracked
separately in [mechanics quality](mechanics-quality.md), including numbered
scores and remaining progression, build-choice and economy gaps. The earlier
POC score does not establish production mechanical depth.

**September 24 map continuation:** the bounded 45×40 overworld and save version
9/world revision 2 are described in [map scope and critique](map-layout.md).
That review owns the remaining actionable findings and its final score; the
older v8 and 30×30 evidence below must not be treated as current validation.

**September 24 complete POC:** the full mechanical campaign path, continuity,
restitution, ascension, pursuit and restoration are implemented, together with
v8 persistence and the 20:1 active calendar. See [scope and evidence](campaign-poc.md).
Remaining work includes balance/playtesting, distinct guardian/Veyr appearances,
major animation/effects, expanded region/age level design, a real ascended-city
level and named reunion guests. Transformed skills and businesses remain future
systems; active construction was subsequently added in U012. The POC reuses existing sprites,
landmarks and compact arenas; it does not claim production presentation.

**September 14 correction:** iron supply/crafting, cottage storage, food use,
timed gathering and the single-boar aggression loop are now present. Use the
[source-checked backlog baseline](backlog/README.md#verified-baseline) and
linked epics/tickets for remaining work; the historical reconstruction notes
below do not reopen those delivered features. This documentation pass ran no
gameplay tests and does not close the broader animation or performance gaps.

The September 13 equipment reconstruction now provides unique equipment,
condition/quality, crafting and maintenance, combat/gathering integration,
carrying penalties, and local save migration. Equipment trading, storage,
metal supply/access, and campaign progression are still missing. See
[the current subsystem status](items-and-equipment.md#current-implementation--september-13-2026).
The historical checkout description below predates that work.

The newer WSL implementation was lost. The surviving checkout at `a640e33`
does not contain the later map builder, full equipment/crafting system,
20:1 calendar, expanded terrain, articulated rigs or appearance set described
below. The imported folder contained documentation only.

Use the [checkout status](implementation-guide.md#current-checkout-status) and
[asset availability](art-and-animation.md#current-checkout-asset-availability)
to distinguish missing work from defects in code that still exists. The
remaining sections preserve reported issues from the recovered specifications;
they are not verification that the described renderers are installed.

## Movement: complete gait and appearance review

**Priority: high.** Complete convincing locomotion remains unapproved across the cast. Distinct frames, correct atlas boundaries, and passing pixel tests are insufficient if the legs retain the same leading arrangement throughout the loop.

The male-human renderer uses combat-source articulated movement with alternating contacts and lifted passing poses. Visual correction is still recorded as in progress. Review its costume and proportions against combat/work actions and refine cadence, foot locking to terrain, and independent arm/cloak motion. Do not label the whole-cast issue fixed because one renderer has alternating steps.

| Appearance group           | Open work                                                                                                      |
| -------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Original male human        | Complete appearance/gait review across every action; refine cadence, foot locking, and arm/cloak independence. |
| Other playable appearances | Review/correct human female and male/female elf, dwarf, orc, halfling, gnome, and beastkin.                    |
| Residents                  | Review the human resident and Toren/Mira skins independently.                                                  |
| Wildlife                   | Trace all four legs for boar, doe, buck, and fox; review rabbit hop, takeoff, and landing.                     |
| Horses                     | Review every leg through contact/swing for bay, grey, and chestnut coats.                                      |

Use [art and animation](art-and-animation.md) for the appearance contract, reference frames, extraction details, per-appearance audit, and approval criteria. Retain individual replayable clips and tests. Never accept a mismatched outfit or undersized limbs just because geometric checks pass.

## Performance verification

Performance on another physical LAN device remains unverified in the supplied record. Local test or build success is not evidence of that device's performance. This is a verification gap, not a confirmed networking or rendering defect.

## Evidence boundary

The pack was prepared from documentation, without source code, game assets, or a running build. No tests, visual approvals, or runtime feature completions are newly claimed. Verify the repository state before closing an issue or reporting implementation status.

## Fantasy interface review

The rebuilt fantasy interface reached an independent 9.0/10 score after four review passes on September 13, 2026. Its reviewed UI findings are resolved. The [review ledger](fantasy-ui-review.md) retains scores, corrections, and evidence. This does not close the broader missing-feature or animation issues above.

The subsequent reference-driven materials refinement reached 9.0/10 after three independent passes (8.0, 8.8, 9.0). Frame occlusion, construction-action fit, inventory/empty-state density, material hierarchy, small-screen start help, and illustration mounts are resolved. No actionable findings remain from this UI round. The review ledger preserves every score, correction, and evidence path.
