# Ascension — Game Concept v0.5

Last updated: 2026-09-04

This records the current design conversation. It is a concept baseline, not an
implementation plan or a fixed scope for the first playable version. Recorded
decisions, long-term ambitions, and proposals are distinguished below.

## Premise

Ascension blends Skyrim-inspired character progression and NPC interactions
with SimCity-inspired building and civilization development.

The player begins in a primitive age with rocks for tools. They control one
character, developing skills and relationships while building, farming,
crafting, trading, and fighting. Their actions shape the surrounding society.

The family tree connects generations. Progress includes both the current
character's development and the family's lasting effect on civilization.

## Recorded V1 decisions

- **Platform:** Desktop browser game; mobile is outside V1.
- **Language:** TypeScript.
- **Game framework:** Phaser.
- **Mode:** Single-player.
- **Presentation:** 2D isometric, creating a faux-3D feel, using stylized painted
  sprites and tiles.
- **Player control:** One character.
- **Character creation:** Choose one of seven fantasy races with starting traits.
- **First playable target:** One settlement and one complete transition from
  Stone & Settlement to Bronze & Cities.
- **Succession:** Death passes play to a surviving child; no surviving children
  ends that family's run. A young heir is brought forward to a playable age.
- **Desktop packaging:** Electron is a possible later option, not part of V1.

### V1 controls

| Input      | Action                             |
| ---------- | ---------------------------------- |
| Arrow keys | Move the character                 |
| Space      | Jump                               |
| D          | Left-hand attack, block, or spell  |
| F          | Right-hand attack, block, or spell |

The D/left and F/right bindings are intentional as specified. Each hand's equipped
weapon, shield, or spell determines its action. Equipment assignment UI, aiming,
input timing, interaction, inventory, and building-placement controls remain to
be designed.

### Saves and mortality

- Loading a previous saved game state can undo death.
- Old age can kill the character; maximum lifespan is 100 years for V1.
- Game over ends the current family run but does not prevent loading an earlier
  save.

Local/cloud storage, save slots, autosaving, exact aging rates, and detailed
first-playable content limits remain open.

## Long-term direction

- Add an MMORPG side where players work together to advance the age and
  ultimately become gods.
- Support a broad span of ages, from primitive tools and old-world fantasy
  toward a cyberpunk dystopian future.
- Eventually let players adjust the scale of time to suit how they want to
  play, described as being able to "zoom out" with time.
- Potentially allow rapid progression through ages as far as a fictional
  post-AGI version of 2026, beginning again at the bottom in that later society.

The post-AGI setting is fictional worldbuilding. Exact chronology, the meaning
of godhood, and how much players retain when arriving in a later era remain open.
These ambitions do not make multiplayer or the modern era V1 requirements.

## Core loop and everyday actions

Start small → acquire resources and develop skills → build prosperity and
relationships → influence civilization → achieve greatness → advance to a new
age → begin again with a limited inheritance.

Players choose activities according to their needs rather than following one
mandatory occupation.

- Resources are typically required for trading, building, crafting, and repairs.
- Farming contributes to the player's livelihood and development.
- Fighting monsters grants experience.
- Trading affects the player's coin.
- Fighting villagers affects reputation, fear, willingness to help, and other
  social relationships.
- Actions have consequences beyond the immediate reward or loss.
- Sufficient widespread harm can prevent civilization from advancing.

The exact resource economy, experience rules, and consequences still need design.

## Character races

The accepted roster is human, elf, dwarf, orc, halfling, gnome, and beastkin.
The starting strengths below establish direction; exact numerical bonuses remain
open.

| Race     | Starting strengths                           |
| -------- | -------------------------------------------- |
| Human    | Adaptability and learning across disciplines |
| Elf      | Magical sensitivity and precision            |
| Dwarf    | Endurance and craftsmanship                  |
| Orc      | Strength and physical stamina                |
| Halfling | Agility and rapport                          |
| Gnome    | Curiosity and technical precision            |
| Beastkin | Perception and tracking                      |

Race provides a modest starting advantage; it does not
restrict which skills a character can eventually master. How racial traits
interact with the family tree remains open.

## Skills, stats, and mastery

Skill trees, magical ability, core stats, and inherited traits are part of the
concept. Each generation develops its own build.

Current skill areas include crafting, farming, building, repairing, trading,
lockpicking, combat, and magic. The final tree structure remains open.

Working core-stat examples are strength, endurance, agility, intellect, and
charisma. Names, effects, and numerical values are provisional.

### Combat and magic

- Combat begins with basic actions such as single slashes.
- Mastery enables more complex moves, with Street Fighter-like complexity as
  an inspiration rather than a finalized input scheme.
- Magical mastery enables more sophisticated casting, potentially including
  longer casts and larger areas of effect.
- Mastery also enables smaller, more precise areas of effect so the player can
  avoid burning people nearby.
- Progression expresses increasing skill and refinement, unlocking techniques
  alongside stronger numbers: counters, combinations, and controlled spell shapes.
- Longer casting can be an optional investment for greater power.

Movement, jumping, and the two hand-action keys are recorded above. Aiming,
attack/block timing, casting rules, friendly-fire behavior, and which advanced
abilities appear in V1 remain open.

### Skills across technological ages

The desired direction is for early skills to help with related later-era skills,
such as lockpicking helping a character learn hacking as technology advances.

Accepted model:

- Persistent aptitudes include precision, patience, and understanding systems.
- Era-specific skills still require practice with that era's tools and knowledge.
- Lockpicking can provide an advantage in learning later technical skills
  without automatically granting hacking proficiency.
- Curiosity supports discovery and experimentation as a broader trait.
- Aptitude passed between generations should still follow the limited-inheritance
  principle.

The exact links between skill trees are not yet decided.

## NPCs and social consequences

The user wants complex social structures with a range of personalities and
behaviors: cold, indifferent, insincere, or short-tempered through to warm,
caring, and genuine.

People who know and like the player become more willing to help as the player
helps them. Harm changes how others respond, including their fear, reputation
judgments, and willingness to cooperate.

Relationships track affection, trust, respect, and fear separately. An NPC can
respect the player's competence while distrusting their intentions. Temperament
and sincerity describe the NPC separately from their relationship with the player.

Destructive actions damage the functioning society: food supply, safety,
population, infrastructure, trade, and cooperation. Players have ways to rebuild
and repair relationships. Exact formulas, information spread, factions, and
recovery rules remain open.

## Ages, greatness, and inheritance

Each age offers its own technology and opportunities. Achieving sufficient
greatness enables advancement, linked to the family tree and its effect on
civilization. The next age introduces a partial reset and a new progression
climb.

Greatness unlocks the option to advance an age; succession can also continue
within the current age. Multiple generations may live in the same technological
age for now.

Current greatness paths include:

- Rulership: become king of a large, functioning civilization, supported by food
  security, infrastructure, and stability rather than a title alone.
- Trade: build a network that makes multiple settlements prosper.
- Discovery: create a technological or magical breakthrough that changes society.
- Leadership: unite settlements or restore a civilization after collapse.
- Agriculture: transform food production enough to support civilization growth.

These are paths to refine, not finalized scoring rules or content commitments.
Advancement requires both personal achievement and a functioning civilization.
Destroying farms, killing craftspeople, or breaking trade routes damages actual
requirements for advancement. Rebuilding can restore progress.

**Inheritance principle: inherit a head start, not a completed game.**

Inheritance begins small, if there is any at all, depending on the previous age
and how it ended. It can include:

- Small trait boosts.
- Land and buildings, where appropriate.
- Weapons and armor handed down as family heirlooms.

Supporting proposals include boosts shaped by the previous generation's actions,
buildings that age or require restoration, and a family reputation that carries
trust, obligations, or rivals.

At succession, having an heir allows the family to continue in the current age.
If age advancement has been earned, the player can instead jump to a later
descendant in a new age with minimal benefits and a fresh climb. Death alone
does not unlock a technological age.

Exact reset and inheritance rules, equipment obsolescence, and thresholds for
personal greatness and civilization readiness remain open. The accepted age
sequence and its technology direction are recorded in
[Age progression](age-progression.md).

## Time and succession

V1 uses normal-speed active play, pause, and optional rest/work skips during safe
activities. Large time jumps happen through explicit transitions. Old age is
fatal and lifespan is capped at 100 years for V1. Exact day length, aging rate,
old-age death timing within that cap, and age duration remain open for playtesting.

### Family formation and blessing

The simplified V1 family progression is:

1. Reach an early level of personal greatness that leads to marriage and a wife.
2. Reach a later family milestone that leads to a child.
3. Give the blessing to the eldest surviving son. If there is no surviving son,
   the eldest surviving child receives it.

**Confirmed blessing priority: eldest surviving son first, otherwise eldest
surviving child.**

Marriage and child milestones occur well before age-advancement greatness so a
family can be established during the first climb. Personal family milestones
are distinct from the larger greatness and civilization-readiness requirements
for advancing an age.

The milestone thresholds, delay before a child, family size, and exact meaning
of the blessing remain open. Whether the player can choose a playable successor
other than the blessing recipient also remains open.

### Succession

The accepted single-player succession rules are:

- Death triggers succession to a surviving child.
- If the character has no surviving children when they die, that family's run
  ends in game over.
- If the heir is still a child, time advances until they are old enough to play.
- The new character receives the limited inheritance allowed by the family's
  circumstances and the established inheritance rules.

Death triggers the succession choice. The player can continue through an heir
in the same age, or use earned greatness and civilization readiness to advance
to a later age with minimal inherited benefits.

Reloading an earlier saved game state can undo death, succession, or game over.
This is permitted in V1.

Open details include whether playable-heir choice can differ from the blessing
priority, playable age, household survival during a young heir's time jump, and
whether a new family can continue in the same world after game over.

Long-term time scaling should let players choose how closely they engage with
daily life versus broader development. A shared MMO world will require separate
rules for individual time skipping, succession, and collective age advancement.
Independent world fast-forward is not an agreed multiplayer feature.

## World development across time jumps

The game computes the civilization's possible development from its prior state.
A healthy civilization should tend toward maintained or improved buildings.
Poverty can cause deterioration, while organization can stabilize or improve
conditions. The exact simulation and uncertainty model remain open.

Track wealth/prosperity and organization separately. A poor but organized
community can maintain modest buildings; a wealthy but unstable or disorganized
one can deteriorate. Time jumps affect buildings, activity, and opportunities.

A proposed detailed model would also track food and safety, applying development,
maintenance, or decay to buildings and inherited property during a time jump.
Exact factors and formulas remain open.

Visual condition communicates those outcomes through upkeep, damage, repairs,
construction quality, and growth. The detailed effects on NPC families, property
ownership, and settlement survival remain open.

## World and presentation

The view is isometric. Keep a consistent art style across ages while architecture,
materials, clothing, and lighting evolve from a Skyrim-like old-world atmosphere
toward a cyberpunk dystopian setting.

The post-AGI version of 2026 belongs to the game's alternate history. A descendant
can start near the bottom of that new society while retaining limited ancestral
advantages.

Accepted art direction: stylized painted isometric sprites and tiles, readable
character silhouettes, textured stone and timber, earthy old-world materials,
and atmospheric lighting. Keep the same visual language as later eras add
machinery, dense cities, and neon. Building condition variants make civilization
health visible.

Exact palette, sprite dimensions, animation specifications, visual references,
and map generation remain open. The broad age sequence is accepted; individual
technology unlocks and age-transition details still need design.

## Accepted first playable target

One small settlement and one complete transition from Stone & Settlement to
Bronze & Cities, including a playable introduction to the Bronze age, will test
the defining loop: contribute to society, achieve greatness, transition, and
experience inheritance.

Limited examples of resources, trade, combat, magic, and NPC consequences are a
proposed way to exercise that loop. Exact activity lists, race implementation
scope, content quantities, and pacing still need agreement.

## Next decisions to refine

1. **Family details:** Set marriage/child milestones, define the blessing, and
   decide whether playable-heir choice can differ from blessing priority.
2. **First-age objectives:** Define activities and greatness/readiness objectives
   for the accepted Stone & Settlement to Bronze & Cities transition.
3. **Pacing:** Choose starting character age, playable heir age, initial day/year
   rates, and old-age decline or death timing within the 100-year cap.
4. **Remaining inputs and saves:** Choose aiming, hand-equipment assignment and
   input timing, interactions, construction placement, save location, and slots.
5. **Initial content and balance:** Pick weapons, spells, monsters, social
   interactions, skill branches, racial bonuses, and inheritance limits.
6. **World continuity:** Define how prosperity and organization update buildings
   and NPC families, and what remains after a family game over.
7. **Visual specifications:** Establish visual references, palette, sprite
   dimensions, and animation standards for the accepted painted isometric style.
