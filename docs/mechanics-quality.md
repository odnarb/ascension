# Mechanics quality review

**Final outcome — 2026-09-24:** five rounds completed; **7.3/10 overall** and
**8.8/10 for map arrangement**. The 9.5 target was not reached. The
[final independent report](reviews/mechanics-quality-round-5.md) owns the weighted
rubric and remaining fix list. Stop this review loop at the requested five-round
limit; the deeper progression work remains open.

## Scope and attribution

| ID   | Date       | Origin                              | Decision or request                                                                                                                                                                                                                              | Status                                                                          |
| ---- | ---------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| U006 | 2026-09-24 | User request                        | Review mechanics and the expanded map against a 9.5/10 target, for at most five critique/fix rounds. Include XP, HP, stamina, magic, skill trees, fighting, crafting, edge cases, specifications and story; pursue AAA-title mechanical quality. | Five rounds complete; target not met. Separate from the earlier POC review.     |
| Q001 | 2026-09-24 | Assistant interpretation            | Retain the already-expanded 45×40 map; do not double it again. Preserve approved story, item scale and save continuity.                                                                                                                          | Retained; no further map doubling.                                              |
| Q002 | 2026-09-24 | Assistant recommendation            | Make guard stamina costs and attack resource rules consistent across home and campaign encounters, and award magic practice only for successful hostile hits.                                                                                    | Implemented; numerical tuning remains provisional.                              |
| Q003 | 2026-09-24 | Assistant recommendation            | Practice earns mastery with selectable milestone perks and free respec at the legacy stone.                                                                                                                                                      | Awaiting user choice; not approved or implemented by this row.                  |
| Q004 | 2026-09-24 | Assistant recommendation            | Toren stocks starter tools, leather and iron gear using catalog values/margins; resale quality uses the existing `1 + 0.2 × tier` factor.                                                                                                        | Awaiting user choice; pricing decision B02 and shop scope remain unresolved.    |
| Q005 | 2026-09-24 | Assistant implementation refinement | Ember requires an unobstructed line past solid scenery and structures; spent casts blocked by cover grant no practice. Guard faces the actual impact source, including a blast center.                                                           | Implemented provisional fairness rule under U006; [combat contract](combat.md). |
| Q006 | 2026-09-24 | Assistant implementation refinement | Extend cover to physical attacks, unify facing, and let Grid answer sustained circling with its existing warned line after two seconds of pursuit.                                                                                               | Implemented provisional tuning; [combat contract](combat.md).                   |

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

The rubric and exact weighted score live in the independent report. Pending
skill-tree and equipment-market choices remain explicit; their absence cannot
be hidden by counting correctness fixes as complete mechanical depth.

## Provisional combat refinements

[Combat rules and encounter tuning](combat.md) owns the shared resource,
defense, evasion, hit-based practice and encounter contracts. Those refinements
are assistant-authored implementation tuning under U006. They do not replace
catalog statistics or establish approval of the pending progression decisions.

## Current verification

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

## Remaining implementation direction

These are next-work recommendations, not delivered features or newly approved
rules. The final independent report owns the priority and assessment.

| Concern                   | Next work                                                                                                                                                                                                  | Decision / existing work                                                                                                                                                                           |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| XP, mastery and vitals    | Give each skill a useful advancement contract and meaningful specialization choices; define whether levels or perks change HP, mana and stamina. Retain the documented crafting thresholds.                | Q003 remains pending.                                                                                                                                                                              |
| Magic and weapon identity | Add tactical spell roles and weapon reach, cadence, recovery and stamina tradeoffs while retaining catalog damage/quality values. Teach the choices in the current menus.                                  | Assistant recommendation from MQ-03/MQ-07; detailed tuning remains open.                                                                                                                           |
| Equipment economy         | Implement identity-safe equipment purchases/sales and approved stock, then test craft and purchase preparation paths.                                                                                      | Q004/B02; existing [T011](backlog/tickets/t011-implement-identity-safe-equipment-trade-transactions.md) and [T014](backlog/tickets/t014-populate-specialist-shops-and-approved-opening-access.md). |
| Balance and recovery      | Measure several melee, magic and race builds, consumable policies, failure/retry costs and the complete fresh campaign. Record resource spend, survival and encounter duration; include human playtesting. | Existing POC preparation/consumption rules remain in effect until a change is chosen.                                                                                                              |

The map remains 45×40, exactly twice the original area. This review retained its
service districts, resource routes and story entrances; a further doubling is
not part of U006. Major art production remains deferred as requested.
