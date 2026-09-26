# Combat rules and encounter tuning

The [mechanics quality review](mechanics-quality.md) owns the dated request and
review evidence. These refinements were authored by the assistant on 2026-09-24
under U006, U007 and the [U008 balance continuation](combat-balance.md). Numerical changes are provisional tuning, not separately approved
user numbers. [Equipment](items-and-equipment.md) owns item statistics, quality,
condition, armor mitigation and wear. [Campaign](campaign-poc.md) owns victories,
rewards, retries and continuity.

## Player actions

| Action          | Cost and recovery                                                         | Behavior                                                                                                                                                                                                                              |
| --------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Physical attack | By weapon family; see the U007 table below                                | Existing item damage, race/combat mastery and campaign bonuses. Reach, aim and recovery depend on the weapon; selected perks modify cost and wear.                                                                                    |
| Ember           | 15 mana; 0.6 seconds                                                      | 20 base damage plus campaign bonuses; 3.6-tile range. A successful hostile hit grants 1 magic practice XP. General XP comes from the victory, not individual spell hits. Misses, protected villagers and defeated targets grant none. |
| Guard           | 5 stamina/second while held; each impact costs `max(8, raw damage × 0.5)` | A functional shield protects the facing hemisphere. Attack recovery prevents guarding. Insufficient impact reserve exhausts stamina and takes an unblocked hit; a funded block retains the existing 3/14 damage factor after armor.   |
| Jump / dodge    | 15 stamina; 0.65 seconds                                                  | The first 0.5 seconds evade enemy hits; the final 0.15 seconds are vulnerable recovery. Same rule for wildlife, regional and campaign encounters.                                                                                     |

Guard and attack recovery suspend both mana and stamina regeneration. Outside
those states, mana recovers at 6/second and stamina at 15/second. U008 increased
mana recovery from 3/second after controlled comparisons; stamina is unchanged. Menus pause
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
Home and arena targeting share the same screen-space facing calculation.
U007's weapon table defines each physical cone; Ember and Rime use a normalized
dot product greater than −0.1. Guard uses its separate front-hemisphere rule.

Hostile damage and magical practice resolve together. Ordinary boar defeat
rewards are granted on its living-to-defeated transition, so repeated corpse hits
cannot pay rewards again. Guard faces each actual impact origin, including the
locked blast center, and impact feedback reports blocked, broken or ordinary hits.
Challenging the woodland anchor while outside its clearing tells the player to
step inside; it does not claim the encounter has begun.

The hand controls show costs and expose damage/recovery in their descriptions.
Shared code in `src/player-combat.ts` prevents different scene-specific rules.
The reducer pays guard impacts atomically. [Mastery and build choices](mastery-and-builds.md)
owns the approved selectable-perk direction, provisional vital growth and refunds.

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

## U007 weapon roles and magical development

The user resumed implementation on 2026-09-24. The rules below are
assistant-authored provisional tuning, documented before implementation, under
that continuation. [Mastery](mastery-and-builds.md) owns approved selection/respec
direction and the new growth contract. These profiles supersede the shared
physical 12-stamina/0.35-second/1.5-tile baseline above once integrated; item
damage, quality, condition and racial/earned damage bonuses remain unchanged.

| Weapon family            | Stamina | Recovery seconds | Reach tiles | Aim half-angle |
| ------------------------ | ------: | ---------------: | ----------: | -------------: |
| Unarmed or broken weapon |       6 |             0.35 |         0.8 |            85° |
| Rough stone              |      10 |             0.50 |         1.0 |            85° |
| Club                     |      10 |             0.50 |         1.4 |            85° |
| Knife                    |       8 |             0.32 |         1.1 |            65° |
| Sword                    |      12 |             0.45 |         1.5 |            85° |
| Axe                      |      16 |             0.60 |         1.4 |            85° |
| Pickaxe                  |      16 |             0.70 |         1.2 |            75° |
| Spear                    |      16 |             0.65 |         2.2 |            25° |

Spears provide spacing but demand aim and commitment; knives offer inexpensive,
fast close combat. Tools retain their gathering role. All current weapons remain
one-handed; two-handed restrictions are still deferred. Recovery is shared
between hands and cannot be canceled by switching equipment or spells. Combat
animation follows the same committed duration instead of silently ending early.

| Spell | Unlock         | Base damage | Mana / recovery / reach | Tactical effect                                                                                                                                             |
| ----- | -------------- | ----------: | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ember | Starting spell |          20 | 15 / 0.6 s / 3.6 tiles  | Existing direct damage and character bonuses.                                                                                                               |
| Ward  | 20 magic XP    |           0 | 22 / 0.8 s / self       | The next positive hostile hit within 3 active seconds deals 60% of its otherwise mitigated damage; consume the ward. No stacking or recasting while active. |
| Rime  | 40 magic XP    |          10 | 18 / 0.8 s / 5.5 tiles  | A damaging hit slows that enemy's approach/return movement by 50% for 3 active seconds. Repeated successful hits refresh, never stack, the duration.        |

Selected mastery perks can adjust costs and durations as documented in the
mastery table. Rime leaves committed charges, strike geometry, warnings and
recovery timers unchanged. U008 increased its reach from 3.2 to 5.5 tiles so it
can slow an approaching guardian before that guardian commits to an attack.
The shared spell definition also governs campaign hit validation. Ward is damage prevention, not healing. It awards one
magic practice (without general XP) only when a hostile
hit actually consumes it and prevents damage. Ward casts/expiration give no XP;
Ember/Rime practice still requires actual damage to a living hostile target.
Failed, locked or duplicate-Ward casts spend nothing. A committed missed or
cover-blocked offensive spell spends its normal mana and grants no hit practice.

Each hand stores its selected spell independently of readied physical gear.
The journal can assign an unlocked spell to either hand; the existing hand
buttons toggle physical equipment and that selected spell. Assignment does not
reset shared recovery. Remaining effect durations advance only during active
simulation, including refuges; menus pause them. Save data validates and stores
remaining durations, but explicit save/checkpoint restoration clears transient
effects. Encounter transitions and descendant continuation also clear them.
No new character art or major animation/effects production is required for this
mechanical implementation.

Earned skill and general XP saturate at the existing save-format limit of one
billion. [CC005](critique-continuation.md#decisions-and-origin), recorded on
2026-09-26, separates hostile spell/Ward practice from general XP so splitting
the same hostile damage into more casts cannot increase maximum-vital growth.
Previously earned XP is retained. Victory and other productive-action rewards
retain their existing race rounding below that limit. Reaching the
limit cannot invalidate an otherwise valid save or prevent equipment trading;
other transaction limits continue to apply.
