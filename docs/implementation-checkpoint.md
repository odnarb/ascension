# Recovery checkpoint · 2026-09-24

User requested this checkpoint commit after repeated Codex interruptions, then
continuation of the existing map and critique task. This is work in progress.

## Active request

Double the map and improve arrangement. Review the previous mechanical campaign
POC and the new map using an independent critic. Check edge cases, mechanics,
specification/story alignment and map flow. Score out of ten; below nine, fix the
critic's findings and repeat, up to five numbered rounds. Stop at nine or higher,
or report the final score and unresolved critiques after round five.

The [map record](map-layout.md) owns layout decisions and the critique ledger.
The implementation uses 45×40 tiles, exactly twice the former 30×30 area, as the
documented assistant interpretation. No numbered review has completed yet.

## Saved work and remaining verification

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
