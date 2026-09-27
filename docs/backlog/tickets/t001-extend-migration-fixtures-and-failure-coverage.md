# T001: Check older saves and recovery failures

- **Epic:** [E01: Persistence and migration safety](../epics/e01-persistence-and-migration-safety.md)
- **Status:** Complete — compatibility checks for known local save formats
- **Design notes:** [save-compatibility.md](../../save-compatibility.md#current-checkout-boundary)
- **Needs first:** None
- **Waiting on:** Nothing for the local formats covered here.

## What works today

The September 26 alpha work adds fixed examples of local v5 and v10 saves and checks every recognized older local format—v1, v2 and v5–v10—against v11. Existing v6–v9 examples and preservation checks remain. The working loader was kept; [T007](t007-persist-reserved-construction-sites-and-active-progress.md) owns the v11 construction change.

The [T026 continuation](../../independent-wildlife.md) adds a frozen v11 example
and a 63-case matrix covering those older formats plus v11 against v12. A
separate 31-case wildlife-save suite checks independent records, original-boar
preservation, checkpoints and failed writes. The earlier results below remain
the historical alpha record.

Recovered formats and worlds with negative coordinates still need verified
examples. This ticket does not claim support for them.

## What to do

Keep representative v5 and v6 saves in the tests and extend preservation checks when supported formats change. Leave the existing v6 example unchanged and retain the working loader.

## Done when

- [x] Each carried or stored piece of equipment keeps its own unique ID and equipped slot. Materials, timers, family and buildings also survive supported upgrades.
- [x] Tests cover conflicting backups, failed writes and rollback, an invalid newest save, future-version rejection and unchanged reloads of current saves.
- [x] Repeated loads never duplicate equipment, loot or rewards, including after browser reloads.

## How to check it

On 2026-09-26, **162 unit checks across seven save-related files passed**. The new [56-case compatibility matrix](../../../tests/unit/save-compatibility.test.ts) checks preservation, unchanged current-format reloads, repeated harvests/rewards, failed backup and save writes, conflicting backups, and invalid or future newest saves. Existing world and checkpoint tests cover relocation and saved milestones.

If writing the converted save fails, its new backup may remain. That backup must exactly match the original, while the original save, current save and running game stay unchanged. Retrying can then finish the conversion safely.

Both [large browser checks](../../../tests/e2e/save-compatibility.spec.ts) passed on 2026-09-26 in 12.3 seconds: v5 conversion followed by crafting, equipping and three reloads; and rejection of an unsupported newest save through **Continue saved game**. These use isolated test saves, not an earned campaign or human playtest. TypeScript and the relevant ESLint checks passed.

Unit checks run locally without external network access; large checks use the real browser on localhost. No new medium test is needed for browser-owned localStorage. See [test sizes](../../testing.md) and the [shared completion checks](../README.md#completion-contract).

### Where the save examples came from

| Date       | Origin                                                     | What was done                                                                                    | More detail                                                                                                                                                                                         |
| ---------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                                               | Work through available tickets toward a workable alpha, using workers and an independent critic. | T001 checks save safety for that work.                                                                                                                                                              |
| 2026-09-26 | Assistant implementation choice within the approved ticket | Keep a fixed, reconstructed v5 example instead of building one from today's new-game state.      | Commit `ee49bc8` recognizes this local v5 equipment format. No standalone v5 release or genuine player save was recovered. See [where the test saves came from](../../../tests/fixtures/README.md). |
| 2026-09-26 | Assistant implementation work                              | Create the v10 example before changing the model to v11.                                         | The unchanged, committed v10 loader converted the v9 example. The generator checked version 10 and retained expanded-world coordinates.                                                             |

The v5 example includes damaged Fine and Epic equipment, the unique ID of each individual piece of equipment and its equipped slot, family, completed buildings, materials and resource/crop timers. V5 did not have house storage, so its converted storage starts empty. V6–v8 examples check preservation of items that were actually stored.
