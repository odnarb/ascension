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
