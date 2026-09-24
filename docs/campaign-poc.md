# Complete campaign POC

**Scope authorized 2026-09-24:** finish a playable first pass of the campaign.
Major animation, character, asset, level and effects design remain deferred.
This supersedes D009's regional-only delivery boundary, not the story's rules.
The [decision register](decisions/README.md) distinguishes the user's scope from
the assistant's provisional implementation choices below.

The subsequent [map continuation](map-layout.md) expands the overworld and adds
save version 9/world revision 2. The v8 decisions and test results below describe
the original POC delivery; current save behavior is owned by
[save compatibility](save-compatibility.md). The continuation also adds a Save
retry inside the mandatory life summary and clarifies that building a personal
forge adds the player's own workshop capacity in a civilization where ironworking
already exists.

## First-pass decisions

| ID   | Date       | Origin                                     | Decision / explanation                                                                                                                                      |
| ---- | ---------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| U003 | 2026-09-24 | User request                               | Complete the campaign POC now; defer major presentation/content-production work.                                                                            |
| P001 | 2026-09-24 | Assistant implementation choice under U003 | Use existing sprites and compact encounter spaces for three age guardians and three Veyr fights. [Campaign path](#campaign-path).                           |
| P002 | 2026-09-24 | Assistant provisional rule under U003      | Deterministic descendant, elapsed-time and upkeep rules; preview before entry and persist the summary. [Continuity](#continuity).                           |
| P003 | 2026-09-24 | Assistant provisional content under U003   | Secure archives, power and computing; track actual assaults and specific healing/service obligations. [Responsibility](#responsibility-and-ai).             |
| P004 | 2026-09-24 | Assistant provisional content under U003   | Four refuges, irreversible route loss, three persistent wounds and restoration; optional celebration keeps home accessible. [Pursuit](#pursuit-and-ending). |
| P005 | 2026-09-24 | Assistant implementation choice under U003 | Add local v8 state, exact backups, resumable encounter checkpoints and the documented 20:1 active calendar. [Persistence](#persistence-and-time).           |

These are adjustable POC choices, not claims that the user individually chose
these numbers or authored these names. Original story authorship remains as
recorded in the decision register. Broader production rosters remain open.

## Campaign path

1. Existing Veyr-bound boar liberates the woodland approach.
2. **Intake guardian:** remove corruption from the water intake/workshops;
   immediately summarize this life and enter Mechanization.
3. **Grid sentinel:** remove the anchor disrupting electrical transmission;
   immediately enter Electrification through the next descendant.
4. **Relay warden:** clear the knowledge/computing relay;
   immediately enter Intelligence through the next descendant.
5. Secure campaign archives, restore the power feed and commission the computing
   installation. The player uses the AI breakthrough first; Auren then appears.
6. Address recorded significant harms, ascend, and follow the finite pursuit.
7. Defeat Veyr permanently, receive Auren's restoration and return home.

The campaign journal gives the current objective and directions. Entry uses the
mountain approach / legacy stone and existing village landmarks. Encounters use
the normal WASD, E, Space and two mouse hands. Temporary geometry and reused
sprites represent the required spaces; there is no claim of finished level art.
Guardians use aimed line strikes and marked area attacks with recovery windows.
Melee, magic, shields, equipment condition and potions remain usable.

Initial guardian HP: 220 / 260 / 300. Veyr HP: 260 / 300 / 360. Current abilities
gain +4 damage per technological age; ascension adds +12 damage, +40 HP and +30
mana, faster movement, flight and passage through ordinary matter. These are
provisional tuning, not new item quality tiers. Veyr's attacks still harm an
ascended player. Refuge boundaries and destroyed rifts remain enforced.

## Continuity

For this first pass, summarize the remaining life to an internal age of at least
80, then two intervening generations of 25 years and an adult descendant of 20:
`elapsedYears = max(0, 80 - currentAge) + 70`. Advance the playable generation by
three. Default names are deterministic and editable; race and existing racial
advantages carry forward. Archive the old household, including deceased people,
instead of erasing it. If no family exists, the summary records later family
formation. New descendants start without fabricated personal relationships.

All six currently implemented skills remain applicable and retain their XP.
No transformed skill exists in this POC, so no speculative learning-bonus system
is needed. Existing possessions, storage, building IDs and resource deadlines
remain. Preserve community reputation separately from the next person's social
relationships. Unimplemented businesses/projects are neither invented nor
silently claimed as supported migration inputs.

The provisional community-standing update is the clamped mean of its previous
value and the outgoing person's trading trust. A descendant's personal trust
starts at the greater of 15 or that standing; affection/respect/fear reset to
10/5/0. This simple mapping is not a production social simulation.

Upkeep uses `ceil(elapsedYears / 25)` maintenance periods. Each cottage/forge
needs 2 coin per period, a field 1, and each gear item 1. Pay property first,
then jewelry as heirlooms, then other gear, with stable ID ordering. Spending is
capped at `floor(familyCoins × 0.10)` and only actual spending is deducted. An
unfunded fraction loses up to 20 condition points per transition; nothing is
deleted. Existing repair handles gear; a nearby owned building can be restored
with one timber and one stone. No obsolescence penalty is invented for the
retained item catalog. Show the exact plan before entering an age-ending fight;
battle wear is separate. Apply the frozen plan once on victory and persist the
life summary before the player confirms the descendant's optional name.

## Responsibility and AI

The three Intelligence objectives are accessible main-path interactions, not
crafting mastery or a new research grind. Their completion is saved individually.
Technology does not bypass Auren. A player with no obligations can ascend after
the conversation without invented wrongdoing.

New physical attacks on named villagers create a visible injury obligation.
Provide two herbs and perform a short period of active recovery work for each
incident; apologies alone or generic trading donations do not clear it. Work
pauses with menus and remains saved. Repeated assaults add actual incidents;
completed amends remain recorded. Ascended characters cannot attack the
protected village residents. Older reputation values do not fabricate old
assault records. Across descendants, the obligation belongs to the harmed family
or community rather than pretending every original inhabitant remains alive.

Toren temporarily sells the catalog’s healing and mana potions for 15/18 coin.
Inventory use restores up to 35 HP/mana, rejects use at the full stat, and works
in encounters. This supply placement is a POC choice; specialist shops remain
future content.

## Pursuit and ending

The four small refuges represent severed places, not editable history. Refuge 1
contains the first Veyr confrontation. His retreat destroys the entry route.
Refuge 2 is exploration: sever his escape anchor, perceive a dormant forward
rift, then reopen it. Refuge 3 holds the second fight; Refuge 4 the final fight.
Destroyed routes cannot be selected or restored by the player. Current progress,
wounds and completed fights persist; retries restore the current encounter.

Auren restores direct destruction and consumed regions after the final victory.
Return to the home departure time, retaining earned skills, possessions,
liberation, restitution and pursuit gains. Ordinary dead relatives remain dead.
The ending offers an optional celebration and an immediate return home; a major
city level and final guest roster are presentation/content work for later.
The freed world cannot be reclaimed and no endless mandatory campaign follows.

## Persistence and time

Local v8 adds campaign journey/transition/obligation/pursuit state. Recognized
v7 and older local saves receive explicit additive conversion with exact
`backup.poc-v8` originals. Unknown/future schemas remain untouched. Legacy
clock/day/age values remain; the new seconds-within-day starts at zero because
the old accelerated clock does not define a reliable calendar time of day.

Active home/guardian play advances the documented 20:1 calendar independently
of simulation deadlines; menus pause it. Sleep adds one day and 4,320 simulation
seconds. Age remains internal; lifespan failure reloads instead of creating a
descendant. Pursuit takes place outside home time; restoration is not a rewind
of historical campaign events. Critical actions and victories save checkpoints;
failed persistence is reported and retry cannot erase known completed milestones.

## Delivery and validation

This plan supersedes the production-content gates for the bounded POC portions
of T022–T025 and T030–T036. T004 continues with the corresponding migration.
Full regional expansion, production assets, transformed skills, businesses,
full city design and advanced animation remain deferred. T013 potion use and
the active-calendar portion of T005 support a complete playable loop.

Use [unit, medium and large sizes](testing.md). Unit tests cover ordering,
preservation, repayment, immutable routes, restoration, combat and migrations.
Large tests must complete the player-facing campaign, exercise death/retry and
reload during transition/pursuit, and verify ordinary gameplay still works.
No remote integration is introduced.

### Evidence — 2026-09-24

| Check         | Actual result                                                                                                                                                                                                                                                               |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit          | **119 passed** across 11 files. Includes save/transition write failures, exact v7 backups, calendar/lifespan boundaries, potion limits, upkeep, restitution, route permanence, combat and restoration.                                                                      |
| Large         | **57 distinct tests passed across the complete-campaign run, regression batch and targeted reruns.** The regression batch initially passed 51/56; the five failures were investigated and all passed after fixes. This is not a claim of a single 57-test green invocation. |
| Medium        | None added or run. This local POC introduces no remote service; no artificial network dependency was added.                                                                                                                                                                 |
| Static/build  | Typecheck, ESLint and production build passed. Changed files pass Prettier and `git diff --check`.                                                                                                                                                                          |
| Documentation | 9 epics / 62 stable tickets retained; local links, anchors, required sections and dependency-cycle checks pass.                                                                                                                                                             |

The full campaign large test starts with a **prepared equipment/supply fixture,
without campaign victories**, then earns all seven boss victories through real
keyboard/mouse input. It continues three descendants, reloads a saved life
summary and pursuit, completes the AI/Auren path, destroys/reopens the finite
routes, defeats Veyr and returns home with holdings intact. Separate large tests
exercise actual healing/service and paused work, melee/shielding, wounded arena
reload, death in a later Veyr fight, and frozen v7 migration. Existing tests cover
gathering, iron crafting, cottage storage, equipment, food, trade and controls.
This proves the mechanical path; it is not an unassisted fresh-character economy
or difficulty playtest across every race/build.

The failures found an empty save-error note, stale test station coordinates and
trading label, imprecise test walking/range setup, and a short-window recipe icon
layout override. The save note and layout were fixed; test inputs were corrected
without bypassing player actions or weakening campaign gates. Menu checks pass
at 1440×900, 1280×720 and 900×700. No physical second-device claim is made.

Commands were invoked with the bundled Node executable (`node` below):

```text
node node_modules/vitest/vitest.mjs run
node node_modules/@playwright/test/cli.js test tests/e2e/poc.spec.ts --grep "complete POC"
node node_modules/@playwright/test/cli.js test --grep-invert "complete POC"
node node_modules/@playwright/test/cli.js test tests/e2e/fantasy-ui.spec.ts tests/e2e/game.spec.ts tests/e2e/poc.spec.ts --grep "tanning and smelting|failed second save|attacking a villager|Auren gate|guardian supports"
node node_modules/@playwright/test/cli.js test tests/e2e/fantasy-ui.spec.ts --grep "failed second save|menu fit and scroll access"
node node_modules/typescript/bin/tsc --noEmit
node node_modules/eslint/bin/eslint.js .
node node_modules/vite/bin/vite.js build
```

Reviewed screenshots include `test-results/poc-guardian.png`,
`poc-transition.png`, `poc-rift.png`, `poc-restored.png` and
`poc-crafting-small.png`. They are generated, ignored evidence. Existing whole-repo
formatting warnings in eight untouched configuration/animation files remain
outside this change; changed-file formatting passes. This delivery does not
approve final art, animation, level design or encounter balance.
