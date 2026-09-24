# Combat rules and encounter tuning

The [mechanics quality review](mechanics-quality.md) owns the dated request and
review evidence. These refinements were authored by the assistant on 2026-09-24
under U006. Numerical changes are provisional tuning, not separately approved
user numbers. [Equipment](items-and-equipment.md) owns item statistics, quality,
condition, armor mitigation and wear. [Campaign](campaign-poc.md) owns victories,
rewards, retries and continuity.

## Player actions

| Action          | Cost and recovery                                                         | Behavior                                                                                                                                                                                                                            |
| --------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Physical attack | 12 stamina; 0.35 seconds                                                  | Existing item damage, race/combat mastery and campaign bonuses; 1.5-tile range. Weapon wear applies to a committed swing.                                                                                                           |
| Ember           | 15 mana; 0.6 seconds                                                      | 20 base damage plus campaign bonuses; 3.6-tile range. A successful hostile hit grants 1 magic XP and 1 general XP (2 for humans under existing rounding). Misses, protected villagers and defeated targets grant none.              |
| Guard           | 5 stamina/second while held; each impact costs `max(8, raw damage × 0.5)` | A functional shield protects the facing hemisphere. Attack recovery prevents guarding. Insufficient impact reserve exhausts stamina and takes an unblocked hit; a funded block retains the existing 3/14 damage factor after armor. |
| Jump / dodge    | 15 stamina; 0.65 seconds                                                  | The first 0.5 seconds evade enemy hits; the final 0.15 seconds are vulnerable recovery. Same rule for wildlife, regional and campaign encounters.                                                                                   |

Guard and attack recovery suspend both mana and stamina regeneration. Outside
those states, mana recovers at 3/second and stamina at 15/second. Menus pause
simulation. Consumables retain the current paused-inventory use policy; this
review does not silently introduce cooldowns or an active drinking animation.
Insufficient-resource actions spend nothing and show a throttled reason.

Player attacks require a clear line through solid scenery and buildings. Trees, rocks,
ore, stations, houses and owned structures block it; ground plants and water do
not. Scenery displaced by a valid saved structure does not leave a hidden blocker.
A blocked committed cast or swing still spends its normal resource and wear,
explains the obstruction, and grants no damage or practice. Ordinary boar strikes
also require clear cover; an obstructed close target makes the boar continue
navigating. A rejected incoming strike spends no guard stamina or equipment wear.
Home and arena targeting share the same screen-space facing cone: normalized
dot product greater than −0.2 for melee and −0.1 for Ember. Guard uses its separate
front-hemisphere rule.

Hostile damage and magical practice resolve together. Ordinary boar defeat
rewards are granted on its living-to-defeated transition, so repeated corpse hits
cannot pay rewards again. Guard faces each actual impact origin, including the
locked blast center, and impact feedback reports blocked, broken or ordinary hits.
Challenging the woodland anchor while outside its clearing tells the player to
step inside; it does not claim the encounter has begun.

The hand controls show costs and expose damage/recovery in their descriptions.
Shared code in `src/player-combat.ts` prevents different scene-specific rules.
The reducer pays guard impacts atomically. Total level and most mastery benefits
remain a separate pending progression decision; these combat fixes do not
establish a delivered skill tree or a complete spell roster.

## Warnings and collision

Warnings use the same circle/capsule geometry as hit detection, including charge
width, end caps, arena boundaries and regional obstacles. An aim is locked when
its warning begins. The damaging phase cannot start before the displayed warning
expires. A strike hits at most once; bounded substeps avoid skipping collisions
or overshooting a phase under uneven frames.

## Campaign encounter profiles

All values below are assistant-authored provisional tuning. L = line strike,
B = area blast. Distances are world tiles and times are active seconds. All
warnings at half health use `max(0.85, base warning × 0.85)`. Blasts remain active
for 0.2 seconds; line duration is range divided by speed.

| Encounter              | Sequence   | Line range / speed / radius | Blast radius and target                     | Line / blast warning | Recovery | Engage range / approach speed |
| ---------------------- | ---------- | --------------------------- | ------------------------------------------- | -------------------- | -------- | ----------------------------- |
| Intake guardian        | L, B       | 4.2 / 3.8 / 0.6             | 1.4, player's locked position               | 1.15 / 1.15          | 1.4      | 3.2 / 1.2                     |
| Grid sentinel          | B, L, B    | 3.6 / 4.2 / 0.6             | 1.7, guardian's position                    | 1.05 / 1.25          | 1.25     | 4 / 1.25                      |
| Relay warden           | L, L, B    | 4.6 / 5 / 0.55              | 1.45, predicted position 0.65 seconds ahead | 1 / 1.15             | 0.95     | 4 / 1.6                       |
| Veyr, first refuge     | L, B       | 4.5 / 4.6 / 0.65            | 1.7, player's locked position               | 1.05 / 1.2           | 1        | 4.2 / 1.45                    |
| Veyr, narrowing refuge | B, L, L    | 5 / 4.8 / 0.65              | 1.8, player's locked position               | 1 / 1.25             | 1.2      | 4.5 / 1.55                    |
| Veyr, last refuge      | L, B, B, L | 5.2 / 5.2 / 0.7             | 1.9, player's locked position               | 1 / 1.3              | 1.45     | 4.8 / 1.65                    |

The intake teaches deliberate charge avoidance. The grid's discharge asks a
close attacker to retreat and arms within 1.5 tiles. If it cannot close for two
seconds, it can substitute its existing warned line attack within four tiles.
Reaching attack range starts the warning in that same simulation step; continued
movement cannot trap the controller between approaching and warning forever.
The relay punishes continuing along its predicted
path and rewards changing direction. Veyr reaches farther as options disappear,
but permanent wounds leave successively longer recovery openings. These are
mechanical distinctions within the existing encounter spaces, not new bosses,
story gates or evidence of final balance across every build.
