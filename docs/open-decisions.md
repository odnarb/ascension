# Open Decisions and Implementation Questions

**Status:** unresolved items, not approved defaults. The [master](story-and-progression.md) settles the campaign's governing rules. This register collects remaining details and explicitly identifies ambiguities in the supplied subsystem descriptions.

## Already settled — do not reopen by accident

The opening civilization already knows iron. Mini-bosses free regions and reward the player without ending the age. A non-final age-ending boss immediately initiates the transition. One playable incarnation per age is the planned structure; death before age completion means reloading a save, not advancing history. Applicable mastery and family possessions/wealth carry forward, subject to the defined preservation principles.

Auren appears after the AI breakthrough and before first portal entry. Meaningful amends precede ascension and direct combat with Veyr. The finite rift network is not editable completed history. Restoration does not reverse ordinary deaths or reset civilization. The freed world remains free. Familiar reunion guests are genuine individuals from other dimensions, not arbitrary resurrected townspeople.

**Equipment clarification — September 13, 2026:** B01 is resolved: improvement requires `20 × target quality index` crafting XP, so Basic → Fine requires 20 XP. Its material cost remains `current quality index + 1`. Early armor repair consumes one leather sheet. These rules are now implemented; [items and equipment](items-and-equipment.md) owns the rules and current delivery scope.

## Campaign and continuity

| ID  | What remains open                                                                                                              | Constraint already settled                                                                                                                                                                                                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C01 | Full age list, number/order of ages, breakthroughs, first age-ending boss, and detailed opening access.                        | Begin in the modest established civilization; end the technological sequence with AI-enabled access to ascension.                                                                                                            |
| C02 | Regional mini-boss roster, significant rewards, required number/order, and age-ending encounter prerequisites.                 | Keep regional rewards/liberation distinct from the technology breakthrough.                                                                                                                                                  |
| C03 | Elapsed years, descendant selection, family-formation mechanics, playable descendant age, and transition presentation.         | Non-final victory immediately initiates a summary of the current life and intervening generations.                                                                                                                           |
| C04 | Starting age, availability/consequences of year/decade skips, and lifespan integration.                                        | Documented lifespan is 100; pre-completion death reloads and cannot create another playable incarnation.                                                                                                                     |
| C05 | Per-skill mapping to retained mastery or related learning advantages; exact bonuses and race-advantage inheritance.            | Preserve directly applicable mastery; technology changes do not erase the value of prior learning.                                                                                                                           |
| C06 | Upkeep costs, elapsed-time calculation, spending-share limit, deterioration rates, and condition outcomes.                     | Calculate once per transition; cap spending, deduct only actual cost, prioritize property/businesses then heirlooms then gear, and separate condition from obsolescence. Wealth does not raise identical-asset upkeep needs. |
| C07 | Unfinished projects at transition, property/business operation, storage loss/destruction, and reputation carryover.            | Preserve meaningful family progress; save migration cannot silently discard existing records.                                                                                                                                |
| C08 | Significant harm, sufficient restitution, consequence presentation, and how prototype-protected NPCs relate to campaign harms. | Meaningful responsibility before ascension, not perfection, every optional request, or an unexplained score.                                                                                                                 |
| C09 | Final-age encounter structure, how the player secures AI access, and the material breakthrough's implementation.               | Technology is not ascension by itself; no extra age-transition succession after the final technological age.                                                                                                                 |
| C10 | Authored refuge/route network, encounter count, route discovery, Veyr's injury sequence, and selected temporal motifs.         | Finite destinations, persistent wounds, destroyed routes stay gone, and a discoverable way forward remains.                                                                                                                  |
| C11 | Failure/checkpoint behavior during the ascended pursuit and resumable transition presentation.                                 | The master specifies pre-age-completion reload behavior but does not fully define these implementation cases; do not infer a new succession route.                                                                           |
| C12 | Specific meaningful helper relationships and reunion guests.                                                                   | Exact guest list need not be predetermined; guests are ascended beings who defeated Veyr in their native dimensions.                                                                                                         |

Veyr's possible influence on institutions is a candidate extension, not a required institution-control simulation. Returning to selected meaningful refuges rather than every age is a scope recommendation, not a fixed encounter list.

## World and travel

| ID  | What remains open                                                                             | Existing direction                                                                                                                  |
| --- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| W01 | 10× land area versus 10× both dimensions; exact playable-area target.                         | Approximately 60,000 reachable tiles and a 260×260 envelope are proposals, not approved bounds.                                     |
| W02 | Cultural territory definitions, named regional hierarchy, capital/supporting-village rollout. | One city plus two villages per region is user direction; treating each racial territory as one region is a recommendation.          |
| W03 | Actual route distances and habitat/protected-corridor widths.                                 | Travel targets and a 12-tile wildlife buffer are tuning proposals; connected access and protected settlement areas remain required. |
| W04 | Fog of war versus revealed map, and fast travel between discovered settlements.               | No system is approved by the supplied sources.                                                                                      |
| W05 | Whether future routes need overlapping walkable levels and how underground interiors connect. | Current representation has one walkable surface per coordinate and a closed gate exterior.                                          |

## Equipment, balance, and interface ambiguities

Opening access partially settled September 13: replace the current map's copper deposits with iron and enable the catalog's iron smelting and forge recipes as the next armor material after leather. This does not settle broader shop stock, bronze/tin access, or additional iron-tool speed bonuses.

| ID  | Question                                                                                                                          | Treatment in this pack                                                                                                                                              |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B02 | What exact quality multiplier does equipment pricing use?                                                                         | Preserve the supplied value formula symbolically; verify its implementation before defining or changing a price-specific factor.                                    |
| B03 | What is available at the opening, and what governs shop stock, recipes, deposits, and stations?                                   | Preserve numeric item/recipe data without chronological gate metadata. Do not assume every item is freely available.                                                |
| B04 | How do iron and later tools affect gathering efficiency?                                                                          | Retain the supplied formula's explicit bronze bonus without inventing later-metal bonuses; tune alongside the new access model.                                     |
| B05 | Should exhausted player-sale rows disappear immediately or remain disabled until the dialog closes?                               | Supplied descriptions conflict. Preserve model quantities, stable focus/scroll, and no duplicate transactions; resolve exact row behavior in the UI implementation. |
| B06 | Do broken items stay equipped or automatically unequip?                                                                           | Staying equipped is the documented provisional default. Automatic removal is an unaccepted alternative.                                                             |
| B07 | Exact additional active-guard mitigation, species/pelt conversions beyond documented yields, and full specialist price schedules. | Not fully specified; do not manufacture missing balance values.                                                                                                     |

The supplied creation recipes have no crafting-XP threshold; improvement does. Do not make the campaign's merchant or spell-focused builds depend on mastering every craft merely to simplify access.

## Deferred subsystem scope

Personal crafting stations, standalone chests, two-handed constraints, spear reach, visible equipped-gear changes, enchanting, alchemy crafting, horse ownership/riding/equipment, processing fuel/times/batches, accounts, server saves, and cross-device synchronization are not established as delivered by the supplied sources. Their existence as future work does not make all of them prerequisites for the next task.

The documentation does not supply a full distant-world simulation or complete business/wealth economy. Do not turn local actor-update culling or asset-preservation rules into claims that those systems exist.

## Deliberate mysteries, not blocked requirements

Auren's origin, the mechanism of the continuing soul, the meaning of Veyr's title, the complete structure of dimensions, and the city's ultimate nature may remain unexplained. Do not expand the backlog merely to answer them. Players still need clear carryover, eligibility, traversal, and victory rules.

## Recording a resolution

When an open item is settled, update the owning subsystem document and this register. If it changes a master rule, update the master explicitly rather than contradicting it in another file. A proposed number or mechanic remains a proposal until accepted; this pack does not select values simply to make every table complete.
