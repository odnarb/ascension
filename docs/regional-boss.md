# First regional boss implementation

The [approved encounter](decisions/campaign-progression.md#d002-first-regional-liberation)
and [delivery priority](decisions/campaign-progression.md#d009-delivery-boundary)
authorize a distinct Veyr-bound boar and persistent liberation on the existing map.
This document owns the bounded implementation and tuning, not later campaign content.

The regional-only v7 delivery below is historical. The [complete POC](campaign-poc.md)
now continues through age guardians, ascension and Veyr, using v8 saves and
checkpoints. Encounter mechanics and original evidence below remain valid.

## Delivery boundary

The first delivery adds the campaign role model, one regional encounter, a saved
liberated woodland approach, and its one-time stamina/supply reward. The mountain
works guardian and later ages are recorded objectives, not playable encounters yet.
Ordinary boars keep their existing identity, loot and respawn behavior.

The boss lives in a clearing south of the village. A ward marks a small approach
to the works; victory removes it and makes the approach accessible. Existing
player buildings take precedence over the ward. The future age-boss entrance is
identified with an honest availability message rather than a fake playable portal.

Existing artwork is reused with a distinct name, tint and encounter feedback.
The HUD/journal identifies the regional objective without requiring a cottage,
field, personal forge or universal crafting mastery.

## Provisional implementation tuning

These values were selected by the assistant on **2026-09-24** to implement D002.
The user approved the encounter design; these exact values were not individually
selected by the user and remain adjustable through playtesting.

| Parameter               | Initial value                                                                                | Purpose                                           |
| ----------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Encounter / region IDs  | `woodland-anchor` / `woodland-approach`                                                      | Stable saved identity.                            |
| Home / arena            | (9.5, 23.7); x 7.6–11.4, y 21–25                                                             | Isolated from the ordinary boar and village.      |
| Health                  | 180 HP                                                                                       | Longer encounter than ordinary wildlife.          |
| Permanent reward        | +10 maximum stamina                                                                          | Useful across equipment and spell choices.        |
| Supply reward           | 20 coin, 4 timber, 2 iron ore                                                                | One-time supply cache; no new item types.         |
| Charge                  | 0.8-second locked-direction warning; 4.5 tiles/second for at most 0.9 seconds; 22 raw damage | Dodgeable line attack, one hit per charge.        |
| Sweep                   | 0.65-second warning; 0.18-second active sweep; 1.3-tile hit radius; 16 raw damage            | Close-range pressure, one hit per sweep.          |
| Recovery                | 1.1 seconds after charge; 0.9 after sweep                                                    | Opportunity to attack with either melee or magic. |
| Approach / return speed | 1 / 1.2 tiles per second                                                                     | Bounded pursuit with a walking return.            |

Victory also grants the existing ordinary-boar combat practice amount: 12 combat
XP, with the existing racial character-XP modifier and no additional greatness.
This is provisional implementation tuning, not a separately approved number.

Armor and active shields use the existing combat formulas. Warning and recovery
phases cause no damage. Movement checks collisions along the path; leaving the
arena cancels the pending attack. Menus pause the encounter. Reload preserves
health and victory while resetting transient attack windup to a safe idle phase.
The boss never respawns after liberation.

Approach and return movement can steer around small resource fixtures and
grandfathered player cottages; a charge keeps its warned direction. If a cottage
occupies the default home, the boss uses a nearby clear home consistently across
reloads. New construction reserves the encounter area.

## Persistence and progression

The campaign uses the approved age names. Older `stone`/`bronze` values remain
legacy accomplishments; they do not become invented completions of new bosses.
An additive, backed-up save conversion introduces campaign state without losing
family, equipment, cottage storage, buildings, ordinary remains or resource timers.
Victory, reward and liberation commit together, and repeat hits/reloads do not
award them again. Maximum stamina is derived from the saved unique victory.

An encounter checkpoint is kept before the fight and after liberation. Death
can reload that living checkpoint. Victory also writes the regular save so
normal browser reload continues from the liberated region. A failed checkpoint
write is reported and does not erase an existing save. Retrying Save after victory
repairs the victory checkpoint before committing the regular save. A stale
checkpoint cannot erase victories known to the current journey. Failed encounter
entry consumes no attack resources. Explicitly loading a regular save restores
that snapshot; progress is never silently merged between snapshots.
This checkpoint placement is an
assistant implementation choice dated 2026-09-24 under D008/D009, not a new
user-authored campaign rule.

Pre-age-completion death offers reload, not succession. Year/decade rest controls
are deferred. Safe one-day sleep replaces those controls; full calendar conversion
remains its own ticket and must not be implied complete by this encounter slice.

## Acceptance evidence

Validated **2026-09-24** using the [test-size policy](testing.md). Tests used
local fixtures and an isolated browser origin at `127.0.0.1:5173`; they did not
change the user's browser saves or require external services. The temporary
test server was stopped afterward.

| Check                              | Result                            | Scope                                                                                                                                          |
| ---------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit                               | **100/100 passed** across 9 files | Campaign roles, unique rewards, checkpoint failures/recovery, legacy migration, attack phases, obstacle steering and existing game rules.      |
| Large: initial regression batch    | **26/29 passed initially**        | Campaign, game, equipment and possessions. Three failures were stale station/resource coordinates in older tests; the fixtures were corrected. |
| Large: final focused run           | **10/10 passed**                  | All 7 campaign scenarios plus the 3 corrected regressions, on final source. Both full-health melee and magic victories use actual input.       |
| Large: final controls/wildlife run | **7/7 passed**                    | Both hands, menus, build controls and ordinary-boar behavior after the shared scene changes.                                                   |
| Medium                             | Not required for this slice       | No separate service/network integration was introduced; network use is permitted by this size, not mandatory.                                  |
| Static/build                       | Passed                            | TypeScript, repository ESLint and Vite production build.                                                                                       |

Formatting passed for all changed/new files. The repository-wide Prettier check
still flags eight unchanged files: `.prettierrc.json`, `index.html`,
`src/combat-animation.ts`, `src/movement-animation.ts`, their two unit-test files,
`tsconfig.json` and `vite.config.ts`. Those existing formatting differences are
outside this slice. Documentation links and backlog structure also passed validation.

Across these runs, **37 distinct large scenarios passed**. This is targeted
regression coverage, not a claim that every E2E file or the entire campaign has
been tested. Age-ending/final-role unit cases are explicitly synthetic fixtures;
they do not establish playable later bosses or descendant transitions.

The commands below were invoked through the available bundled Node executable
(`node` stands for that executable). Package aliases are in [testing](testing.md).

```text
node node_modules/vitest/vitest.mjs run
node node_modules/typescript/bin/tsc --noEmit
node node_modules/eslint/bin/eslint.js .
node node_modules/vite/bin/vite.js build
```

Initial large batch:

```text
node node_modules/@playwright/test/cli.js test tests/e2e/campaign.spec.ts tests/e2e/campaign-resume.spec.ts tests/e2e/game.spec.ts tests/e2e/equipment.spec.ts tests/e2e/possessions.spec.ts
```

Final focused and controls/wildlife runs:

```text
node node_modules/@playwright/test/cli.js test tests/e2e/campaign.spec.ts tests/e2e/campaign-resume.spec.ts tests/e2e/equipment.spec.ts tests/e2e/game.spec.ts --grep "RMB melee|LMB magic|boss death|hearth offers|failed encounter checkpoint|grandfathered cottage|menus pause|crafts, equips|leather armor creation|gather, trade, craft"
node node_modules/@playwright/test/cli.js test tests/e2e/controls.spec.ts tests/e2e/boar.spec.ts
```

Visual checks reviewed the boss, approach ward, liberated result and journal.
Generated screenshots are `test-results/campaign-boss-world.png`,
`campaign-liberated-world.png`, `campaign-right-victory.png` and
`campaign-left-victory.png` (local ignored evidence, recreated by the large tests).
This does not approve broader artwork or animation work.
