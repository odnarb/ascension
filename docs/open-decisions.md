# Open Decisions and Implementation Questions

**Status:** remaining unresolved items, updated September 26, 2026. The [master](story-and-progression.md) settles the campaign's governing rules. [Dated decisions and origins](decisions/README.md) record subsequent approvals. Resolved portions are identified below so that a remaining detail does not reopen an approved direction.

## Already settled — do not reopen by accident

The opening civilization already knows iron. Mini-bosses free regions and reward the player without ending the age. A non-final age-ending boss immediately initiates the transition. One playable incarnation per age is the planned structure; death before age completion means reloading a save, not advancing history. Applicable mastery and family possessions/wealth carry forward, subject to the defined preservation principles.

Auren appears after the AI breakthrough and before first portal entry. Meaningful amends precede ascension and direct combat with Veyr. The finite rift network is not editable completed history. Restoration does not reverse ordinary deaths or reset civilization. The freed world remains free. Familiar reunion guests are genuine individuals from other dimensions, not arbitrary resurrected townspeople.

**Equipment clarification — September 13, 2026:** B01 is resolved: improvement requires `20 × target quality index` crafting XP, so Basic → Fine requires 20 XP. Its material cost remains `current quality index + 1`. Early armor repair consumes one leather sheet. These rules are now implemented; [items and equipment](items-and-equipment.md) owns the rules and current delivery scope.

## POC resolution boundary — September 24, 2026

Under the user’s complete-POC scope, [P001–P005](campaign-poc.md#first-pass-decisions)
provide explicit, adjustable implementation choices for C01/C03/C04/C06/C08–C11:
three guardians, deterministic adult descendants and upkeep, actual assault
remedies, three AI installations, four refuges and encounter checkpoints. These
are assistant choices under the authorized scope, not individually approved
canonical numbers. C05 retains every currently applicable skill and race;
transformed skills remain future work. C07 preserves current assets/storage and
separates community reputation. U012 adds retained unfinished construction under
the existing investment rule; business systems remain future work. C02’s later
regional roster and C12’s named guests/city design remain deferred. The table
below describes broader production decisions, not blockers on the delivered POC.

## Campaign and continuity

| ID  | What remains open                                                                                     | Constraint already settled                                                                                                                                                                                                                                                                                                                                     |
| --- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C01 | Later age breakthroughs/bosses, detailed opening access and the first guardian's exact combat/layout. | [D001/D003](decisions/campaign-progression.md#d001-four-technological-ages): four ages are Foundations → Mechanization → Electrification → Intelligence; first age boss blocks the water intake/workshops required for mechanization.                                                                                                                          |
| C02 | Later regional roster/order/rewards and encounter tuning.                                             | [D002/D003](decisions/campaign-progression.md#d002-first-regional-liberation): first required boss is a Veyr-bound boar; charge/sweep/recovery; permanently liberates the woodland approach; stamina increase plus supplies; prerequisite to first age boss. Exact initial numbers are provisional implementation tuning, not a blocker on this bounded slice. |
| C03 | Exact elapsed interval, descendant selection and resumable transition presentation.                   | [D004](decisions/campaign-progression.md#d004-reliable-succession): pre-encounter warning, immediate life summary, established family retained or formation summarized, adult descendant with optional naming.                                                                                                                                                 |
| C04 | Exact starting/descendant ages and lifespan-limit handling.                                           | [D004](decisions/campaign-progression.md#d004-reliable-succession): keep age internal and safe sleep; defer year/decade skip controls. Documented lifespan is 100; death before victory reloads, never advances history.                                                                                                                                       |
| C05 | Per-skill mappings, exact successor-learning bonuses and race-advantage inheritance.                  | [D005](decisions/campaign-progression.md#d005-continuity-and-preservation): retain applicable mastery and accelerate learning for transformed skills.                                                                                                                                                                                                          |
| C06 | Asset upkeep rates, elapsed-time formula, rounding and deterioration outcomes.                        | [D005](decisions/campaign-progression.md#d005-continuity-and-preservation): approved provisional 10% family-coin spending cap; preview exact costs/deterioration; charge actual spending once; property/businesses then heirlooms then gear; insufficient funding causes repairable deterioration. Cap alone is not a full formula.                            |
| C07 | Business operations, detailed project resumption and community-reputation mapping.                    | [D005](decisions/campaign-progression.md#d005-continuity-and-preservation): retain ownership, stored possessions and unfinished-project investment; carry community reputation separately from personal relationships; no belongings disappear for insufficient upkeep.                                                                                        |
| C08 | Authored harmful actions and sufficient remedies; relationship to protected prototype NPCs.           | [D006](decisions/campaign-progression.md#d006-authored-responsibility): visible obligations identify affected people and meaningful remedies; only authored consequential harms; generic reputation loss is not automatic debt.                                                                                                                                |
| C09 | Exact AI access objective, computing installation and final-age encounters.                           | [D007](decisions/campaign-progression.md#d007-campaign-earned-ai-access): main campaign secures knowledge, power and computing; no separate research grind or universal craft mastery; Auren/amends/ascension follow AI; no further descendant transition.                                                                                                     |
| C10 | Specific refuge places, route graph/discovery, Veyr injury sequence and temporal motifs.              | [D008](decisions/campaign-progression.md#d008-finite-pursuit-and-checkpoints): four refuges/three fights: confrontation, route-removal exploration, confrontation, final refuge; persistent wounds and destroyed routes.                                                                                                                                       |
| C11 | Exact checkpoint placement, retry restoration and resumable transition presentation.                  | [D008](decisions/campaign-progression.md#d008-finite-pursuit-and-checkpoints): completed victories persist, death retries the current encounter, no duplicate rewards or whole-hunt reset. Pre-age-completion death still reloads.                                                                                                                             |
| C12 | Specific meaningful helper relationships and reunion guests.                                          | Exact guest list need not be predetermined; guests are ascended beings who defeated Veyr in their native dimensions.                                                                                                                                                                                                                                           |

Veyr's possible influence on institutions is a candidate extension, not a required institution-control simulation. The four-refuge/three-fight scope is approved; the exact authored places and route graph remain open. Full-map expansion and later campaign decisions do not block the [approved first regional slice](decisions/campaign-progression.md#d009-delivery-boundary).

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

| ID  | Question                                                                                                                          | Treatment in this pack                                                                                                                                                                                                                 |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B02 | Resolved 2026-09-24: equipment pricing uses `1 + 0.2 × quality tier`.                                                             | Assistant recommendation explicitly approved by the user with Toren's first-pass scope; [market contract](items-and-equipment.md#u007-equipment-market--2026-09-24). The condition factor remains separate.                            |
| B03 | What is available at the opening, and what governs shop stock, recipes, deposits, and stations?                                   | Preserve numeric item/recipe data without chronological gate metadata. Do not assume every item is freely available.                                                                                                                   |
| B04 | How do iron and later tools affect gathering efficiency?                                                                          | Retain the supplied formula's explicit bronze bonus without inventing later-metal bonuses; tune alongside the new access model.                                                                                                        |
| B05 | Resolved for U012, 2026-09-26: exhausted sale rows remain disabled until the shop session closes.                                 | Assistant implementation choice under the user's alpha request, as permitted by the original UI-time resolution gate; [dated origin](alpha-readiness.md). Exact counts, next usable focus and independent scroll remain authoritative. |
| B06 | Do broken items stay equipped or automatically unequip?                                                                           | Staying equipped is the documented provisional default. Automatic removal is an unaccepted alternative.                                                                                                                                |
| B07 | Exact additional active-guard mitigation, species/pelt conversions beyond documented yields, and full specialist price schedules. | Not fully specified; do not manufacture missing balance values.                                                                                                                                                                        |
| B08 | First-pass resolution, 2026-09-26: earned perks can be selected in cleared, encounter-free refuges.                               | [CC002](critique-continuation.md#decisions-and-origin), an assistant implementation choice under the user's U010 fix request. Threshold pacing still needs human feedback; respec remains at the home legacy stone.                    |

The supplied creation recipes have no crafting-XP threshold; improvement does. Do not make the campaign's merchant or spell-focused builds depend on mastering every craft merely to simplify access.

B08 comes from the [earned caster route](earned-campaign-evidence.md): a late
magic milestone arrived after departure, while the former home-only menu
prevented selecting that choice during the pursuit. Completion still worked.
CC002 now implements first-time selection in a cleared, encounter-free refuge
under the user's critique-fix request. Free respec remains at the home
legacy stone, and destroyed routes remain destroyed. Do not silently lower
the milestone, grant extra XP or add practice merely to hide this timing.

## Deferred subsystem scope

Personal crafting stations, standalone chests, two-handed constraints, spear reach, visible equipped-gear changes, enchanting, alchemy crafting, horse ownership/riding/equipment, processing fuel/times/batches, accounts, server saves, and cross-device synchronization are not established as delivered by the supplied sources. Their existence as future work does not make all of them prerequisites for the next task.

The documentation does not supply a full distant-world simulation or complete business/wealth economy. Do not turn local actor-update culling or asset-preservation rules into claims that those systems exist.

## Deliberate mysteries, not blocked requirements

Auren's origin, the mechanism of the continuing soul, the meaning of Veyr's title, the complete structure of dimensions, and the city's ultimate nature may remain unexplained. Do not expand the backlog merely to answer them. Players still need clear carryover, eligibility, traversal, and victory rules.

## Recording a resolution

When an open item is settled, update the owning subsystem document and this register. If it changes a master rule, update the master explicitly rather than contradicting it in another file. A proposed number or mechanic remains a proposal until accepted; this pack does not select values simply to make every table complete.
