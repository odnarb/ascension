# Implementation Guide

**Status:** documentation handoff and validation guidance. This is not a new feature roadmap, engine decision, or claim that code has been changed. Read [README](README.md), the [master](story-and-progression.md), and the relevant subsystem specification before implementation.

## Work from one governing design

Treat this pack as the replacement active reference set. Do not reintroduce competing progression documents, prompt histories, or pass reports as design authorities. Preserve the master's explicit distinction between settled rules, recommendations, and open details.

Read the repository before claiming a documented feature is present. Documentation and code may differ: the story's authority determines the intended behavior, while repository inspection determines what currently runs. Record the gap rather than describing an unimplemented target as complete.

Do not revise the master as a side effect of equipment, terrain, animation, or save work. Numeric balance remains provisional. Resolve open rules explicitly rather than inventing defaults for upkeep, progression gates, moral responsibility, or successor selection.

## Current checkout status

**September 26 U012 alpha:** [current scope and validation](alpha-readiness.md)
deliver active field/cottage construction, Toren quantity confirmation and frozen
local-save compatibility coverage. Current state is v11/world revision 2. Older
v10/instant-building notes below describe previous delivery boundaries; broader
regions, specialists and production assets remain deferred in the owning tickets.

**September 24 U008 balance continuation:** [measured refinements](combat-balance.md)
update mana recovery and Rime reach while retaining the spell costs, save
version and story gates. XP rewards saturate at the existing save boundary.
Use the linked current evidence and independent critique for validation; older
review counts and unresolved first-pass findings below are historical.

**September 24 U007 continuation:** [mastery](mastery-and-builds.md), tactical
spell/weapon profiles and the approved Toren equipment market extend the playable
POC. That release used save version 10/world revision 2. Approved directions,
provisional numbers and validation evidence are linked from
[mechanics quality](mechanics-quality.md#u007-implementation-continuation).
The older version-9 boundary below describes the map's original delivery.

**September 24 map continuation:** the home map is 45×40 tiles with connected
village, gathering and campaign routes. Save version 9/world revision 2 migrates
supported older local layouts while preserving holdings and progress. See
[map scope and critique](map-layout.md) and [current save rules](save-compatibility.md).
Recovered Stonepass, height/chunk terrain and broader regional production remain
deferred. The historical 30×30 and v8 references below predate this continuation.

**September 24 complete POC:** the [campaign implementation](campaign-poc.md)
now covers regional liberation, three age guardians, resumable descendant
handoffs/upkeep, AI, authored restitution, ascension, finite pursuit and final
restoration. v8 migration retains supported saves and checkpoints. Active play
uses the 20:1 calendar. Major presentation and world expansion are deferred.
The [decision register](decisions/README.md) separates approvals from provisional
implementation choices. Historical checkout notes below are superseded for
these delivered mechanics.

**September 14 planning baseline:** use the source-checked
[backlog baseline](backlog/README.md#verified-baseline) and
[implementation tickets](backlog/README.md#epics) for current delivery planning.
The September 12/13 notes below are historical: iron crafting, cottage storage,
food consumption, timed gathering, boar aggression and current fixed controls
have since been implemented. The backlog is not a replacement design authority.

**September 13 equipment update:** the Items and Saves rows of the historical
table below are superseded. The current game has `src/items.ts` and
`src/equipment.ts`, unique equipment/slots, quality/condition stats, crafting,
repair/improvement, carry/gathering penalties, and version-5 save migration.
The current recipe subset uses obtainable materials; metal access, equipment
trading, storage, and the campaign are unfinished. See the current sections in
[items and equipment](items-and-equipment.md) and
[save compatibility](save-compatibility.md) for the precise boundary.

Inspected September 12, 2026 at commit `a640e33`. The recovered specifications
describe a more advanced build than the surviving code. Use this table to
choose bounded reconstruction work; it does not replace the subsystem rules.

| Area             | Present in this checkout                                                                          | Gap relative to the current specifications                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Runtime          | Phaser/Vite, TypeScript, 30×30 isometric world, seven race choices sharing one adventurer sprite. | Expanded regions, terrain chunks, elevation and the map builder are absent.                                             |
| Interactions     | Immediate gathering/building, basic trading/farming, boar combat, ambient wildlife.               | Timed work/projects, animal harvesting, expanded stations and protected roaming need rebuilding.                        |
| Items            | Resource counts, a simple axe craft and hand toggles in `src/model.ts`/`src/ui.ts`.               | `src/items.ts`, `src/equipment.ts` and `src/inventory-ui.ts` are absent.                                                |
| Time/progression | Accelerated aging, greatness/family milestones and early Stone-to-Bronze advancement.             | The 20:1 calendar and current boss/lineage campaign rules are targets.                                                  |
| Animation        | Walking and combat controllers, five source PNG files.                                            | Expanded race/sex skins, articulated rigs, work actions and advanced audits are absent.                                 |
| Saves            | `ascension.save.v1` and a version-1 parser in `src/model.ts`.                                     | Preserve v1 when implementing the later-format compatibility requirements. No v2+ migration is delivered by these docs. |
| Validation       | Unit and browser test scripts listed in `package.json`.                                           | `test:animations`, the referenced advanced test files and their evidence are absent.                                    |

The local game was started from this checkout. This documentation cleanup
does not claim a fresh gameplay test run, visual approval or feature restoration.

## Documented code locations

The supplied documents identify the following paths. They are references to inspect, not source files included or verified in this pack.

| Path                       | Responsibility to inspect                                                                          |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| `src/items.ts`             | Item definitions, statistics, quality, recipes, slots.                                             |
| `src/equipment.ts`         | Inventory, crafting, equip/storage, trading, repair/improvement.                                   |
| `src/model.ts`             | Calendar, construction, loot, lineage/progression, save validation.                                |
| `src/inventory-ui.ts`      | Inventory/paper doll, station menus, trade UI.                                                     |
| `src/navigation.ts`        | Obstacle-aware pathfinding.                                                                        |
| `src/scene.ts`             | Timers, movement, animation, input arbitration, station sprites, health bars, camera, NPC roaming. |
| `src/world.ts`             | Stations, resource deposits, wildlife habitats, world layout.                                      |
| `src/adventurer-rig.ts`    | Combat-source articulated male-human movement.                                                     |
| `scripts/item-catalog.mjs` | Item catalog generation; access-column output needs to agree with the governing design.            |

## Evidence-based feature status

The supplied documentation describes inventory/equipment/crafting/trading, local gathering/construction/hunting, a 20:1 calendar, Ember Glen/Stonepass terrain, chunked rendering, and local save migration. It also records animation defects. These claims need repository verification before code work.

The supplied documentation does **not establish implementation** of the multi-age boss campaign, new opening-access model, final preservation formula, cross-age skill mapping, restitution gate, AI threshold, ascension, finite rift pursuit, restoration, or ascended-city reunion. That was the recovered documentation boundary. The September 24 POC above
now implements these mechanics; production art, transformed skills, businesses
and a fully authored ascended city remain outside this delivery.

## Suggested task discipline

Choose a bounded behavior to change and identify its owning document. Inspect the corresponding code, active tests, assets, and stored data. Distinguish actual defects from missing design decisions using [known issues](known-issues.md) and [open decisions](open-decisions.md).

For a saved-state change, define the mapping and preservation checks before changing the runtime. Keep the change within the requested subsystem. A terrain task does not justify an engine rewrite; a gait task does not justify a new costume; a story update does not justify a save wipe.

For a progression task, implement the relevant master rule without inventing the entire remaining campaign. For example, regional mini-boss effects and the non-final age-ending transition are different acceptance cases. A mock or fixture may prove a transition rule without claiming the campaign is playable end to end.

## Validation responsibilities

| Area                            | Required coverage                                                                                                                                                                                              |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Equipment and trade             | Item identity, weights, stacking/grouping, condition, damage/armor, repair/improvement, transaction failures, affordability, exact totals, and storage.                                                        |
| Local interactions              | Gathering cancellation, tool wear, construction reservation/resumption, crop recovery, protected NPCs, safe sleep, and distinct kill/harvest rewards.                                                          |
| Time                            | Calendar/action-unit separation, pause, boundaries, skips, lifespan behavior, and no skip/death-triggered playable succession before age completion.                                                           |
| World                           | Connected roads/doors/gates, height-aware picking, stairs, cliff/diagonal blocking, habitat containment, safe spawning, and deterministic cache reuse.                                                         |
| Animation                       | Every affected appearance and action, exact source layout, consistent costume/body scale, anatomically complete cycles, ground contact, and deliberate visual-baseline approval.                               |
| Saves                           | Supported v2/v3/current fixtures, ordered upgrades, exact backups, no-op reload, idempotence, rollback, unknown versions, parcel/loot continuity, and browser reload.                                          |
| Campaign rules when implemented | No age advance on a mini-boss; immediate non-final transition; preserved mastery/wealth/assets; no duplicate upkeep; correct final-age path; moral gate; persistent finite pursuit; non-rewinding restoration. |

Use the documented test entry points where present:

```sh
npm run test:animations
npm run test:animations -- --grep 'rabbit|fox|horse'
npm run test:e2e -- tests/e2e/boar-harvest.spec.ts
```

Inspect package scripts for the repository's unit, type, lint, formatting, browser, and production-build checks instead of guessing command names. The animation suite's snapshots may be refreshed only after visual/anatomical approval, as described in [art and animation](art-and-animation.md).

State which tests actually ran and what was not verified. Passing fixtures or screenshots does not establish a full unassisted playthrough, art approval, or performance on another physical device. Do not copy test counts from documentation as evidence for a new change.

## Completion record

Update only the owning current specification, relevant open decision or issue, and migration requirements affected by the work. Keep concise implementation facts with the code; do not rebuild a second archive inside this active pack. Preserve actual source assets and saves unless a separate, explicit task authorizes their replacement with the required compatibility checks.
