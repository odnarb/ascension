# First playable pass

A local desktop-browser prototype using Phaser 3, TypeScript, and Vite.
The accepted game concept remains the design baseline. Implementation values
below are provisional and can be tuned through playtesting.

## Delivered slice

A small isometric settlement named Ember Glen, with:

- Seven race choices and distinct starter bonuses.
- Arrow-key movement with eight-frame front/back walk cycles, jumping,
  collision, depth sorting, and a following camera.
- D for the left hand; F for the right. Hold the shield hand to guard.
- Directional melee and an ember spell. A boar telegraphs attacks, pursues within
  a bounded area, and respawns. Guarding reduces damage; a well-timed jump avoids it.
- E interactions for renewable timber/stone, the trader, fields, and the hearth.
- A stone axe recipe, grain field, family cottage, and copper hearth.
- Timber/stone sales, grain purchases, shared food, and restitution.
- Distinct merchant and grower NPC skins: Toren trades; Mira offers farming
  guidance near the cottage. Both use the existing shared village reputation,
  and construction sites stay clear of both villagers.
- Affection, trust, respect, and fear state; trust and organization react to
  violence, and restitution permits recovery.
- Marriage and child milestones, old-age death, heir selection, and a young-heir
  time jump.
- A complete transition from Stone & Settlement into a playable Bronze version
  of the village.
- Manual, versioned local saves, defensive save parsing, load-to-undo-death, and
  an explicit new-lineage flow.

The prototype is local and has not been deployed to production.

## Architecture

- src/model.ts: typed state, pure actions, progression and inheritance rules,
  save validation, and an observable store.
- src/world.ts: map fixtures, coordinates, and terrain helpers.
- src/scene.ts: Phaser rendering, input, movement, collisions, monsters, effects,
  and construction placement.
- src/ui.ts: semantic DOM HUD, character creation, dialogs, journal, and saves.
- src/main.ts: composition.
- src/style.css: visual language and desktop layout.

Rules are separate from rendering. This is a solo game foundation, not
multiplayer infrastructure. A future MMO needs server authority and shared-time
rules designed for its own requirements.

## Provisional tuning

| Mechanic                         | Initial value                                        |
| -------------------------------- | ---------------------------------------------------- |
| Starting age / playable heir age | 18                                                   |
| Aging                            | One year per 90 seconds of active play               |
| Hearth time skips                | 1 or 10 years; healing, aging, and child growth      |
| Maximum age                      | 100                                                  |
| Marriage / child milestone       | 12 / 24 greatness                                    |
| Age-level greatness              | 40, plus all civilization objectives                 |
| Resource recovery                | 20 seconds                                           |
| Field harvest recovery           | 25 seconds                                           |
| Boar respawn                     | 35 seconds                                           |
| Spell                            | 15 mana, 20 damage; mana regenerates                 |
| Construction                     | One field, cottage, and copper hearth per settlement |
| Saves                            | One manual localStorage slot under ascension.save.v1 |

Age readiness requires a cottage, field, copper hearth, 5 stored food,
50 organization, positive trader trust, a living heir, and 40 greatness.
Death alone never grants advancement.

An heir receives a small health blessing, a limited amount of coin, and surviving
equipment/property. New-age transition resets personal experience and greatness
and changes building condition using prosperity and organization. Its map change
is intentionally modest: developed roads, altered property condition, and an
era change. Broader urban transformation remains future work.

## Artwork and limitations

The six-cell painted atlas provides the tree, rock, cottage, market stall,
adventurer, and boar. All races share the adventurer sprite in this pass.
A separate sixteen-frame sheet gives the player eight front-view and eight
back-view walking poses, mirrored left/right. Gait advances with actual ground
travel, rests against obstacles, and holds a pose while jumping. A second sixteen-frame sheet provides four melee and four casting poses per
front/back view. Successful actions temporarily override the walk pose, using
the existing attack cooldown (0.35 seconds melee, 0.6 seconds magic). Pausing
freezes poses, and loading clears them. Combat resolution and resource costs
remain unchanged. Dedicated idle and jump cycles remain future work. Terrain, field, forge, effects, and interface geometry are
drawn in code. See artwork.md for asset provenance and the exact generation prompt.

Full skill trees, advanced combat combinations, alternate weapons, deeper
relationship stories, multiple families, later ages, and multiplayer are not
implemented. The existing skill totals, relationships, and family state provide
a place to grow those systems.

## Validation approach

Sixteen unit scenarios cover combat poses, gait timing, and movement states alongside races, transactional costs, resource recovery,
a full economy-to-next-age sequence, social recovery, heir priority, age gating,
death/reload, mortality, complete state round trips, and corrupted saves.

Eleven browser scenarios cover distinct NPC skins and interactions alongside melee/casting poses and directional animation alongside creation, keyboard movement and jumping, local
save/load, gathering, crafting, placement, trade and food, old-age succession,
Bronze advancement, guard/magic/melee, villager consequences, restarting after
game over, and invalid-save feedback. Some later-game cases deliberately start
from fixture saves; they are not described as full from-scratch playthroughs.

Character creation and gameplay screenshots were visually inspected. The build,
type checker, linter, formatter, tests, and dependency audit are run before handoff.
