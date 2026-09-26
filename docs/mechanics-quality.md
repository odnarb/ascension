# Mechanics quality review

The latest [U010 critique continuation](critique-continuation.md) follows the
2026-09-26 request to fix the current critique with a new 9/10 or five-round
stop rule. This file retains the earlier U006–U008 decisions and evidence;
their historical scores are not replaced by the newer assessment.

**U006 final outcome — 2026-09-24:** five rounds completed; **7.3/10 overall** and
**8.8/10 for map arrangement**. The 9.5 target was not reached. The
[final independent report](reviews/mechanics-quality-round-5.md) owns the weighted
rubric and remaining fix list. Stop this review loop at the requested five-round
limit. The U007 implementation below follows the user’s subsequent request to continue.

## Scope and attribution

| ID   | Date       | Origin                              | Decision or request                                                                                                                                                                                                                              | Status                                                                                                                                       |
| ---- | ---------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| U006 | 2026-09-24 | User request                        | Review mechanics and the expanded map against a 9.5/10 target, for at most five critique/fix rounds. Include XP, HP, stamina, magic, skill trees, fighting, crafting, edge cases, specifications and story; pursue AAA-title mechanical quality. | Five rounds complete; target not met. Separate from the earlier POC review.                                                                  |
| Q001 | 2026-09-24 | Assistant interpretation            | Retain the already-expanded 45×40 map; do not double it again. Preserve approved story, item scale and save continuity.                                                                                                                          | Retained; no further map doubling.                                                                                                           |
| Q002 | 2026-09-24 | Assistant recommendation            | Make guard stamina costs and attack resource rules consistent across home and campaign encounters, and award magic practice only for successful hostile hits.                                                                                    | Implemented; numerical tuning remains provisional.                                                                                           |
| Q003 | 2026-09-24 | Assistant recommendation            | Practice earns mastery with selectable milestone perks and free respec at the legacy stone.                                                                                                                                                      | User approved 2026-09-24; implementation owned by [mastery and builds](mastery-and-builds.md).                                               |
| Q004 | 2026-09-24 | Assistant recommendation            | Toren stocks starter tools, leather and iron gear using catalog values/margins; resale quality uses the existing `1 + 0.2 × tier` factor.                                                                                                        | User approved 2026-09-24; [market contract](items-and-equipment.md#u007-equipment-market--2026-09-24) resolves B02 and the first-pass stock. |
| Q005 | 2026-09-24 | Assistant implementation refinement | Ember requires an unobstructed line past solid scenery and structures; spent casts blocked by cover grant no practice. Guard faces the actual impact source, including a blast center.                                                           | Implemented provisional fairness rule under U006; [combat contract](combat.md).                                                              |
| Q006 | 2026-09-24 | Assistant implementation refinement | Extend cover to physical attacks, unify facing, and let Grid answer sustained circling with its existing warned line after two seconds of pursuit.                                                                                               | Implemented provisional tuning; [combat contract](combat.md).                                                                                |

The [story master](story-and-progression.md), [equipment rules](items-and-equipment.md)
and [decision register](decisions/README.md) remain authoritative. This review
does not retroactively turn the earlier [9.1/10 POC assessment](map-layout.md)
into evidence of AAA quality. Major asset, character, animation and level-art
production remains outside the requested mechanics pass.

## Review method

An independent critic owns a stable weighted rubric and numbered review records
in `reviews/`. Implementation fixes and evidence are linked here as they land.
Stop when the critic scores at least 9.5/10, or after five scored rounds; report
the last score and unresolved findings honestly. Passing tests establishes the
tested behavior, not the quality of untested builds or long-term balance.

Use the existing [test sizes](testing.md): unit tests for local function behavior,
medium tests for relevant integrations, and large tests for actual player flows.
Keep browser saves isolated from the player's existing game.

## Review ledger

| Round | Score / 10 | Review                                                           | Outcome                                                                                                                                   |
| ----- | ---------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | 5.9        | [Independent report](reviews/mechanics-quality-round-1.md)       | Fix combat economics and fairness; deepen progression/encounter decisions; validate fresh preparation.                                    |
| 2     | 6.6        | [Independent report](reviews/mechanics-quality-round-2.md)       | Shared costs, hit-based practice and encounter profiles improved; fix the Relay boundary stall, cover handling and impact feedback.       |
| 3     | 7.0        | [Independent report](reviews/mechanics-quality-round-3.md)       | Relay, atomic hit rewards, Ember cover and arena guidance improved; Grid moving-target pressure and progression depth remain open.        |
| 4     | 7.2        | [Independent report](reviews/mechanics-quality-round-4.md)       | Grid pressure, physical cover and warning readability verified; final full regression and deeper progression remain.                      |
| 5     | 7.3        | [Final independent report](reviews/mechanics-quality-round-5.md) | All 172 unit and 70 large tests pass. Stop at five rounds; progression, build variety, equipment economy and broader balance remain open. |

The rubric and exact weighted score live in the independent report. Its scores
assess the implementation at that time; later approval and delivery do not
retroactively alter those results.

## Provisional combat refinements

[Combat rules and encounter tuning](combat.md) owns the shared resource,
defense, evasion, hit-based practice and encounter contracts. Those refinements
are assistant-authored implementation tuning under U006. They do not replace
catalog statistics. Q003/Q004 were approved for the subsequent U007 work.

## U006 verification (historical)

- **Unit:** 172 tests pass across 14 files; no external network use.
- **Large:** all 70 local browser tests pass in 10.4 minutes. The fresh route
  passes from character creation through gathering, crafting, the documented
  20-XP Fine upgrade, regional and first-guardian victories, and the next
  playable descendant with gear and mastery retained. No supplies, positions,
  XP or wins are seeded in this route.
- All six focused resource/cover/warning browser tests pass. The independently
  inspected warning screenshot is readable at 1024×768.
- Typecheck, full lint and production build pass. The existing test-size policy
  applies; no new service integration warrants a medium suite.

The fresh route's observation-guided test player can read warning geometry and
state. Its 1.6-minute automated execution is feasibility evidence, not a human
learning-time target, a full fresh campaign, or proof of alternative-build
balance. The complete campaign also passes using a separate prepared-equipment
fixture, including the final pursuit and permanent return. Earlier failures
and their resolutions remain in the numbered reports rather than being erased.

Reproduce the checks with the repository commands:

```powershell
npm run test:unit
npm run test:large
npm run typecheck
npm run lint
npm run build
```

This run invoked the same local CLIs through the bundled Node executable because
Node was not on the shell's PATH. Playwright used the existing local Vite server
at `127.0.0.1:5173`, one worker and isolated browser storage. Generated screenshots
and traces stay in ignored `test-results/`; the test cases and review records are
versioned.

## U007 implementation continuation

The user asked to continue and approved Q003/Q004 on 2026-09-24. The new
[mastery specification](mastery-and-builds.md) separates these approvals from
assistant-authored numerical tuning. The [follow-up critique](reviews/mechanics-continuation-review.md)
uses the earlier rubric without reopening or renumbering the closed five-round loop.

The independent follow-up finishes at **8.4/10** (weighted 8.447), with the map
remaining **8.8/10**. Its initial 8.1 assessment improved after C01–C05 were
resolved. C06 retains whole-campaign build/economy comparisons, caster pacing,
measured spell utility and unassisted human playtesting. The broader 9.5 target
remains unmet; this validated continuation does not close that quality work.

| Concern                | Implemented behavior                                                                                                                         | Remaining scope                                                                          |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| XP, mastery and vitals | 24 selectable perks across six skills; capped vital growth; free respec without healing.                                                     | Whole-campaign progression pacing and transformed-skill content.                         |
| Magic and weapons      | Ward, Rime and distinct family costs/reach/recovery/aim; shared menu previews and live effect status.                                        | Comparative spell value, sustained caster pacing and later-boss build balance.           |
| Equipment economy      | Toren's approved stock, exact quotes, UID resale and preserved menu context. Earned-craft and earned-purchase routes are covered separately. | Wider specialists, finite stock and broad quantity dialogs remain outside this approval. |
| Continuity             | v10 conversion preserves v9 world coordinates, perks and assignments persist through descendants, restoration clears transient effects.      | Unknown recovered formats remain unsupported rather than silently discarded.             |
| Validation             | Local units, focused prepared-build checks and fresh opening routes.                                                                         | Full-campaign multi-build/race comparisons and unassisted human playtesting.             |

The map remains 45×40, exactly twice the original area. This review retained its
service districts, resource routes and story entrances; a further doubling is
not part of U006. Major art production remains deferred as requested.

## U007 verification (historical)

Completed on the U007 candidate: **235 unit tests across 18 files**, full
TypeScript checking, full ESLint and the production build pass. **All 82 distinct
large browser cases are verified across the full run and an affected-suite
rerun.** The full batch passed 80 cases in 14.5 minutes and exposed two failures:

- The older broken-weapon fixture stood one tile from its target, outside the
  new documented 0.8-tile unarmed reach. Its starting position now respects that
  reach; actual input verifies the unchanged four damage and six-stamina cost.
- At 900×700, the added equipment-navigation row crowded the supplies pane.
  Moving that button alongside the existing heading restores the grain button's
  visibility. The original viewport regression assertion remains unchanged.

After those corrections, all **22 affected equipment, menu and mastery-market
tests passed in 1.0 minute**. This is not reported as an uninterrupted 82/82 run.
The 12 focused new browser tests also passed separately in 4.0 minutes. The
complete prepared campaign passed through all three Veyr fights and permanent
return; the fresh crafting and purchasing routes passed separately.

The new fresh-purchase route takes approximately 2.5 minutes under the
observation-guided test player: gather timber, sell two bundles, buy a club,
hunt, defeat the regional and first age guardian with Ember, reach 20 magic
XP, choose perks and ready Ward in the next playable descendant, then save and
reload. No coin, items, XP, positions or victories are seeded in that route.
Prepared saves remain separately labeled for boundary/UI checks and the two
controlled first-guardian builds. No external service or dedicated medium
suite was added.

Prepared first-guardian comparisons use equal armor, 120 general XP and 60
combat/magic XP with different selected perks. An observed sword/shield run
took 7.85 active seconds with minimum HP 106.55/108; Ember/Rime took 39.06 seconds
with minimum HP 108 and nearly exhausted mana. These are observation-guided
test inputs, not human playtesting or evidence that these builds are balanced.
Whole-campaign economy, race/build comparisons and Rime's practical repositioning
benefit remain explicit tuning work in the follow-up critique.

## U008 balance continuation

The user asked to verify the commit and keep going with a critique helper.
[U008 and BT001–BT004](combat-balance.md#decisions-and-provenance) record that
request and separate it from assistant-authored tuning. The checkpoint
`ccfb36a` is committed and pushed. The [independent balance critique](reviews/mechanics-balance-review.md)
uses the same rubric; earlier scores remain historical.

Controlled comparisons support six-per-second mana recovery and 5.5-tile Rime
reach without changing enemy attack commitments, spell costs or damage.
Shared spell definitions now govern both attack profiles and campaign hits.
Experience saturates at the existing save limit so legitimate capped rewards
remain loadable. Detailed methods and limits live in
[controlled measurements](combat-balance-measurements.md).
The [earned campaign comparison](earned-campaign-evidence.md) records both
fresh builds through permanent return, including preparation and upkeep.

## Current verification

U008's frozen candidate passes **253 unit tests across 20 files**, typecheck,
lint and the production build. The independent critic separately ran 101 of
those unit tests. The focused large test verifies an actual campaign Rime hit
beyond Ember's reach. The complete browser batch passed **84 cases and failed
one in 24.5 minutes**. Both fresh whole-campaign melee/caster routes and the
prepared complete campaign passed in that batch.

The failed older fresh-purchase driver had stopped at `(14.12146, 30.00978)`,
outside the woodland arena's `maxX = 13.9`, but within its preferred casting
distance. It repeatedly attempted hits that the runtime correctly rejected.
Both combat drivers now require an inside-arena position before stopping or
attacking and use ordinary, collision-checked movement to return. Arena rules,
damage, rewards and victory assertions remain intact. A new prepared browser
regression reproduces that exact position and passed in 3.5 seconds, verifying
reentry, two actual hits, survival and a single regional reward.

The concluding five-case affected run includes that regression, fresh crafting,
fresh purchasing and both earned whole campaigns. **All five passed in 12.4
minutes. All 86 distinct large cases across 19 files are therefore verified
across the full batch and affected rerun**, not an uninterrupted 86/86 run.
No remote service integration or dedicated medium suite was introduced.

The large-test commands, from the repository root, retain their reports in
separate ignored output directories:

```sh
node node_modules/@playwright/test/cli.js test --output=test-results/u008-full
node node_modules/@playwright/test/cli.js test tests/e2e/combat-boundary-recovery.spec.ts tests/e2e/fresh-progression.spec.ts tests/e2e/fresh-purchase.spec.ts tests/e2e/earned-campaign.spec.ts --output=test-results/u008-boundary-final
```

Exact-state observation guides the browser player. Prepared controller budgets
are not earned progression, and automated completion is not unassisted human
difficulty or usability evidence. New-character creation remains Human-only;
other existing racial rules are covered separately, not presented as earned
non-Human campaigns. The final critique owns the outstanding work and score.

The [final independent assessment](reviews/mechanics-balance-review.md) is
**8.7/10 overall**, with map arrangement **8.8/10**, below the requested 9.5
target. Remaining work includes human difficulty/clarity, late magic-tier
access, advanced-equipment incentives, funded preservation and earned defeat
recovery. [Open decision B08](open-decisions.md#equipment-balance-and-interface-ambiguities)
records the late-tier question without changing the current selection rule.
