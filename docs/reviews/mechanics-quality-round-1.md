# Mechanics quality review — round 1

## Request, origin and scope

| Date       | Origin / role                | Record                                                                                                                                                                                                                                            |
| ---------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-24 | User request                 | Review the implemented campaign and doubled map against a 9.5/10 target, with at most five critique/fix rounds. Explicitly assess XP, HP, stamina, magic, a skill tree, fighting and crafting at the quality expected of a major commercial game. |
| 2026-09-24 | Independent assistant critic | Establish the rubric below and report evidence and remaining decisions. These ratings and proposed remedies are the critic's recommendations, not user-authored design decisions.                                                                 |

The candidate is the implementation following commit `4222bac`, before fixes
from this new review loop. The map is already 45×40: twice the former tile area.
This review does not request another doubling. Major asset, animation, effects
and level-art production remain excluded; combat rules, actionable feedback,
build choices and progression quality are included.

The earlier [9.1 map/POC review](../map-layout.md#independent-critique) measured
completion of a bounded POC. It is not evidence that the new, broader mechanics
target has been reached. The [story master](../story-and-progression.md),
[campaign decisions](../decisions/campaign-progression.md),
[equipment rules](../items-and-equipment.md) and [open decisions](../open-decisions.md)
remain authoritative. Existing catalog numbers and confirmed improvement rules
must not be replaced merely to increase a score.

## Stable rubric

Use these weights throughout all five possible rounds. A passing functional test
earns reliability evidence; it does not establish depth, balance or player
comprehension. A score of 9.5 requires persuasive evidence across the requested
mechanics, not a narrowed definition of completion.

| Dimension                                   |   Weight | Round 1 / 10 | What high quality requires                                                                                                              |
| ------------------------------------------- | -------: | -----------: | --------------------------------------------------------------------------------------------------------------------------------------- |
| Fighting and encounter design               |      25% |          5.2 | Consistent defense rules, clear risk/reward, reliable attack geometry, distinct encounters and viable combat approaches.                |
| XP, skills and meaningful build choices     |      20% |          3.0 | Understandable rewards, useful mastery, coherent HP/mana/stamina growth, and meaningful choices with explicit persistence/respec rules. |
| Crafting, resources and preparation economy |      15% |          5.6 | Useful equipment decisions, accessible craft and purchase routes, understandable maintenance, and measured fresh-character pacing.      |
| Reliability and edge cases                  |      15% |          8.8 | Atomic state changes, continuity, recovery, consistent scene behavior and regression evidence for adversarial boundaries.               |
| Mechanical feedback and accessibility       |      10% |          6.0 | Visible attack danger, action failure reasons, readable resource costs and accurate explanation of what progression changes.            |
| Specifications and story                    |       8% |          8.2 | Implemented rules accurately documented; family continuity, technological barriers, responsibility and finite victory remain coherent.  |
| Doubled-map flow                            |       7% |          8.8 | Connected services, safe preparation routes, legible campaign destinations, viable parcels and preserved saved property.                |
| **Weighted overall**                        | **100%** |      **5.9** | **Exact weighted sum 5.932. Below 9.5; fixes and further review required.**                                                             |

This is a code/design review with a small deterministic reducer probe, not a
claim of an unassisted full fresh-character playtest. That missing evidence is
part of the preparation/balance finding below.

## Findings and recommended fixes

### MQ-01 — Progression promises substantially more than it delivers

**Priority: high.** [model.ts](../../src/model.ts):316–320 derives HP from race,
blessing and ascension, mana from race and ascension, and a displayed level from
`1 + floor(xp / 30)`. Level itself has no gameplay consumer. A player can go from
level 1 to level 101 without an associated level benefit. Four tracked skills
(gathering, magic, trading and building) do not have mastery-derived benefits.
Combat adds two damage per 30 XP and crafting gates improvement; neither is a
choice-based skill tree.

[ui.ts](../../src/ui.ts):1347–1373 emphasizes level and XP and correctly admits
that spendable perks and unlocks are unavailable. This is honest POC copy but
does not satisfy the newly requested system. A tree should not be invented and
reported as an already-approved mechanic.

**Fix:** define the progression contract before introducing new numbers. Decide
whether skill use earns selectable perks, automatic mastery, or both; identify
meaningful melee/guard/magic/economy decisions and their opportunity costs. Make
HP, mana and stamina growth explicit. Preserve earned XP through migration and
descendants; define spending, refunds and respec. Until that exists, explain
which counters actually affect play and avoid implying a level-up power gain.

**Verify:** deterministic threshold, spending, cap, refund and save/load tests;
UI selection and downstream behavior tests; at least two genuinely different
builds that can progress without converging on an identical route.

### MQ-02 — Defense has no sustained resource pressure and differs by scene

**Priority: high.** [scene.ts](../../src/scene.ts):1499 and 1544 restore 15 stamina
per second and subtract 5 while guarding: a net gain of 10. Campaign guarding
also restores 10 per second ([campaign-scene.ts](../../src/campaign-scene.ts):380–387).
Blocking an impact spends no stamina ([model.ts](../../src/model.ts):725–749).
No attack direction is checked. The off hand can keep attacking while this
omnidirectional defense remains active. Home encounters require more than 8
stamina to block; campaign encounters require only more than zero.

A local reducer probe using Basic iron body armor and an iron shield produced
104 armor and **2.226345 HP loss from a 32-damage blocked strike**, with zero
stamina spent. The reducer also accepted the blocked flag at zero stamina;
scene-specific callers currently own incompatible eligibility checks. This
probe is not a claim that the ordinary UI deliberately supplies that flag at
zero stamina.

**Fix:** centralize block eligibility and resource treatment so every encounter
agrees. For the production design, specify a deliberate guard tradeoff (impact
cost, recovery restriction, direction or guard break) rather than silently
choosing new balance coefficients. Preserve the documented armor formula and
the provisional shield factor until a replacement is explicitly recorded.

**Verify:** identical results in both scenes at stamina 0, just below the chosen
threshold, exactly at it and just above it; broken shields; both hands; long
guard holds; consecutive impacts; attack-plus-guard behavior.

### MQ-03 — Magic practice is farmable, disconnected and mechanically shallow

**Priority: high.** [scene.ts](../../src/scene.ts):1231–1232 and
[campaign-scene.ts](../../src/campaign-scene.ts):298–300 award magic XP as soon as
a cast occurs, before confirming a hit. Holding a mouse button toward empty
ground creates unlimited practice over time through passive mana recovery.
Those points do not increase total XP, damage, efficiency or an unlock. Ember
damage is a constant 20 plus shared age/ascension bonuses. The same item armor
is useful to every caster; no additional spell or specialization exists.

**Fix:** define what valid magical practice means and route it through a shared
award function. Tie the resulting mastery to the agreed progression contract;
do not reward a miss as meaningful combat training by accident. Provide a
bounded spell/build direction with different tactical purposes before claiming
a complete magic system. Damage, mana cost and existing item tiers remain the
current source of truth until decisions change them.

**Verify:** casts into empty space, obstructed targets, defeated targets,
protected villagers, successful hits, kills, both scenes and reload; ensure
rewards occur only once and affect the intended progression display.

### MQ-04 — Six campaign bosses are one encounter with different numbers

**Priority: high.** [encounters.ts](../../src/encounters.ts):39–106 changes names,
HP, damage and story text. Every fight uses the same
[stepEncounter](../../src/encounter-combat.ts):59–122: approach, alternating
aimed line and targeted blast, then recovery. Every fight receives the same
sub-50%-HP shortened warning. Different HP totals are not distinct tactical
identities. This specifically limits the requested regional/age/final-boss
quality even with all art excluded.

**Fix:** give guardians and Veyr authored mechanical identities reflecting their
barriers and persistent wounds, with distinct response requirements and fair
escalation. Reuse the tested simulation primitives where useful. Do not make a
particular weapon or crafting profession compulsory. A smaller deliberate
mechanic per encounter is preferable to arbitrary extra health.

**Verify:** encounter-specific behavior tests, readable warnings and recovery,
all supported build routes, later-phase death/retry, and retained wound/route
state. Include player-driven completion rather than reducer-only victories.

### MQ-05 — Charge warnings understate their damaging footprint

**Priority: high; implementable without changing balance.** Campaign line
damage uses a swept segment within 0.6 world tiles
([encounter-combat.ts](../../src/encounter-combat.ts):96–99), while its warning
is a four-pixel line ([campaign-scene.ts](../../src/campaign-scene.ts):493–496).
The regional charge uses a 0.55-tile capsule
([regional-boss.ts](../../src/regional-boss.ts):157) but a three-pixel line
([scene.ts](../../src/scene.ts):1421–1431). A player visibly outside the line can
still be inside the attack. The regional drawn length is also 4 tiles while its
unobstructed charge travels 4.5 × 0.9 = 4.05 tiles before its collision radius.

**Fix:** expose shared attack geometry and draw its projected swept footprint,
including end caps and terrain/boundary clipping. Warnings must describe the
actual danger throughout the attack, not a decorative centerline. Preserve
existing attack dimensions unless explicitly tuning them.

**Verify:** near-edge points inside/outside the footprint, all attack directions,
camera scale, arena boundaries, collision termination and screenshots showing
the actual telegraph area. Numerical geometry tests should compare the same
source used by collision and presentation.

### MQ-06 — Action failure feedback and evasion rules diverge

**Priority: medium.** At low mana/stamina, the world scene explains why the hand
action failed ([scene.ts](../../src/scene.ts):1194–1201); the campaign scene
silently returns ([campaign-scene.ts](../../src/campaign-scene.ts):276). The
campaign grants damage immunity throughout its jump while the regional boss
can hit during the final 0.15 seconds ([scene.ts](../../src/scene.ts):1366;
[campaign-scene.ts](../../src/campaign-scene.ts):432). The same Space input is
called Jump in controls and Dodge in the arena.

**Fix:** use shared resource failure messages with repeat suppression; document
and centralize one evasion contract or explicitly teach distinct actions. Expose
costs, recovery and protection accurately without requiring repeated trial and
error.

**Verify:** insufficient-resource feedback without toast flooding; focus loss,
pause/resume, held mouse input; damage at the start, middle and end of evasion in
regional and campaign fights.

### MQ-07 — Preparation breadth and fresh-character balance are unproved

**Priority: high.** The full campaign test's
[prepared fixture](../../tests/e2e/poc.spec.ts):63–88 supplies Fine iron armor and
sword, 1,000 coin and six potions. It proves the campaign route, not the fresh
economy. [model.ts](../../src/model.ts):500–538 trades fixed material bundles and
buys grain/potions; there is no equipment purchase path. A merchant buying
readiness is a direction in the [story](../story-and-progression.md#character-development-and-preparation),
but is not implemented. Weapons currently share melee range/cost/cadence; their
main differences are damage, burden and crafting cost. Advanced processing,
enchanting and alchemy remain explicitly deferred.

**Fix:** measure a fresh-character route to first weapon/armor, regional boss,
first guardian and recovery after defeat. Record active time, gathering/hunts,
currency and consumables. Support an intentional purchase route before claiming
merchant build parity. Choose weapon/spell roles and preparation tradeoffs with
the progression design. Do not arbitrarily increase required grind or add
creation-skill gates: the catalog expressly excludes those gates.

**Verify:** fresh melee and magic routes with earned supplies; merchant route
once implemented; no free-money or XP conversion loops; damaged/broken gear and
encumbrance; spending, maintenance and inheritance across three transitions.

### MQ-08 — Owning interaction documentation mixes future and delivered rules

**Priority: medium; implementable now.** [world-interactions.md](../world-interactions.md):49–51
describes active 15-second field/90-second cottage work, although the current
build reducer immediately creates a finished building
([model.ts](../../src/model.ts):586–611). Line 63 names the old boar home (22,18),
while [world.ts](../../src/world.ts) uses (35,27). The same document describes
multiple independent huntable populations and says significant-harm restitution
remains undesigned; the POC has one huntable boar plus decorative wildlife and
already implements authored injury obligations.

**Fix:** separate retained specification/future tickets from current behavior;
correct location and restitution cross-links. Do not erase the outstanding
construction/wildlife requirements or claim them delivered through copy changes.

**Verify:** document-to-runtime audit with the affected backlog tickets linked.

## What is already strong

- The campaign has an actual beginning-to-end state machine, preserved family
  possessions and mastery, explicit age-ending transitions, responsibility
  before ascension, irreversible pursuit routes and a definitive restored world.
- Equipment retains identity, quality and condition; broken gear, material
  maintenance, alternate hands and storage have concrete model rules.
- Expanded-world coordinates and versioning are centralized. Quarter-tile
  connectivity tests cover service frontages and roads, and migration reserves
  valid saved parcels before relocating conflicts. These are valuable foundations.
- Existing local tests cover substantial recovery and continuity behavior. Their
  previously recorded pass counts are historical evidence, not a new test run by
  this critic.

## Decisions to resolve without inventing approval

| Decision               | Recommended direction from this critic                                                                                              | Why it matters                                                                                                               |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Skill progression      | Use-based mastery plus a small set of meaningful specialization choices, with transparent thresholds and a forgiving respec policy. | The user now explicitly asks for skill-tree quality, but no tree/spending rules are approved in existing docs.               |
| Defense economy        | Shared eligibility, a guard impact cost and recovery behavior; define whether facing matters before adding it.                      | Existing mitigation is provisional and B07 remains unresolved.                                                               |
| Magic breadth          | Several tactical purposes, not merely damage colors; shared learning rules and equipment tradeoffs.                                 | One fixed Ember cast plus inert XP cannot meet the requested depth.                                                          |
| Weapon identity        | Distinct reach/cadence/stamina/recovery tradeoffs while retaining catalog damage/material/quality values.                           | Current weapons mainly compete on numeric damage and weight.                                                                 |
| Consumable pacing      | Explicitly choose the intended pause-menu consumption policy versus an active-use commitment.                                       | Current menus pause combat and permit multiple consumptions; this is documented behavior, not an accidental correctness bug. |
| Fresh-character target | Set a first-hour preparation/difficulty target and demonstrate viable craft, spell and purchase approaches.                         | A prepared fixture cannot establish accessibility or balance.                                                                |

These recommendations should be recorded with date and origin in the owning
decision documents before implementation. Existing explicit user constraints
(target-tier improvement XP, one leather sheet for early armor repair, original
catalog scale, no land purchase) remain intact.

## Round outcome

**5.9/10.** Continue with the actionable fixes and resolve the production-design
choices. Reliability improvements alone cannot honestly raise this candidate to
9.5 under the fixed rubric. If the fifth round still lacks the required mechanics
or supporting evidence, report that last score and the remaining list rather
than certifying major-commercial-game quality.
