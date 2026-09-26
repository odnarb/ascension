# T002: Find real old saves before adding support

- **Epic:** [E01: Persistence and migration safety](../epics/e01-persistence-and-migration-safety.md)
- **Status:** Blocked — old save files or their original format code are missing
- **Design notes:** [save-compatibility.md](../../save-compatibility.md#recovered-later-build-formats-and-discovery)
- **Needs first:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Waiting on:** Genuine recovered v2/v3/v4 saves or original code that defines those formats. See [open decisions](../../open-decisions.md).

## What works today

The game leaves saves it does not recognize untouched. Two builds can both label their saves “v2” but store different information, so the version label alone is not enough to load them safely.

## What to do

Get a real save file or the original saving code from each older build. Use it to work out how to load the player's progress safely, then add support from oldest to newest. Do not fill missing information with guesses.

## Done when

- [ ] Identify saves from this project and the recovered builds by what they contain, even when they use the same version label.
- [ ] Saved equipment, construction projects, negative coordinates, NPC homes and loot survive conversion. Keep fixed before-and-after examples in the tests.
- [ ] The original save file is retained exactly. Any format that is still unknown is rejected without changing it.

## How to check it

Test each verified old format and its expected converted result, then reload it in the browser. Include unknown and damaged saves. Use the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md). These checks are planned; this support has not been delivered.
