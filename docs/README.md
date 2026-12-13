# Ascension documentation

The [local project tracker](project-tracker/README.md) provides category and ticket
drill-downs, review follow-ups, and decision controls backed by these Markdown files.

This is the active design and implementation reference set. Start with
[Story and progression](story-and-progression.md), then read the subsystem
document for the work at hand.

The story document governs intended campaign behavior. Recommendations,
candidate ideas and open questions remain provisional. Supporting documents
must not silently override its settled rules.

## Current checkout

**December 12 character rework:** frame-cycling animation was removed, and
characters now hold one still frame per facing. The
[hero character design brief](character-design.md) sets the requirements for a
new hero, to be animated as a 3D model rendered into sprite sheets. No
candidate has been picked yet.

**September 27 recurring loops:** [four first-age improvements](first-age-loops.md)
add walking recovery for displaced boars, consistent local gathering/harvest
checks, atomic output-limit checks for production and rewards, and safe building
placement around living boars with usable overlapping loot. Current saves
remain v12. Wider habitats, specialist shops and production assets retain their
own gates.

**September 26 T026 wildlife:** [independent boars and remains](independent-wildlife.md)
extend the existing hunt to three separately saved territories. Health, Rime,
loot, recovery and map markers belong to each animal. Version 12 preserves old
saves and gates the two new territories' first appearance. Final habitat rules
remain separate work; the September 27 continuation adds walking recovery.

**September 26 T006 sleep:** [safe rest and boar recovery](safe-sleep.md) keep
failed rests from resetting encounters and prevent respawns at camera edges or
isolated home sites. Unharvested remains survive a night's sleep and reload.
T026 extends these checks to three boars. T006 stays staged for later species
and T027's broader habitat work.

**September 26 T015 terrain:** [shared height and preservation](terrain-height.md)
add a raised iron shelf, stairs and blocked cliffs within the existing map.
Feet, shadows, picking and interaction reach now agree with the ground.
The ticket's evidence is separate from future terrain artwork, chunk caching,
Stonepass and human traversal feedback.

**September 26 U013 map:** [readability and wayfinding](map-wayfinding.md)
retain the 45×40 footprint while adding continuous route hierarchy, four junction
signs and an **M** map with named destinations and tracking. The
[independent map review](reviews/u013-map-review.md) scores **9.1/10** (exact 9.14),
meeting the 9/10 stop threshold. This is a map-specific assessment; human
wayfinding and the earlier alpha's wider scope remain separate.

**September 26 U012 alpha:** [scope, dated choices and delivery](alpha-readiness.md)
track save assurance, active/resumable construction and quantity trading in the
existing 45×40 campaign. Character design and animation production are deferred.
The [independent review](reviews/u012-alpha-review.md) scores this bounded alpha
**9.1/10** (map **8.8/10**), separate from U011's measurement score. Human feedback remains pending.

**September 26 earned follow-ups:** [U011 evidence work](nonhuman-followups.md)
extends the closed critique without changing game values. Its
[magic timing measurement](magic-milestone-evidence.md) records 56 magic XP
before final Veyr and the second perk becoming selectable only after victory
on the sampled direct route. Three [earned equipment campaigns](earned-equipment-evidence.md)
and the [fully funded estate route](earned-estate-evidence.md) also pass with
independently checked artifacts. These close F01–F03's bounded measurements;
human feedback remains distinct from automated feasibility.

**September 26 critique continuation:** [U010 decisions and results](critique-continuation.md)
address the current critique with an independent review loop completed after
two rounds at **9.1/10 overall**; map arrangement remains **8.8/10**. This meets
the new 9/10 stop threshold; historical scores remain unchanged. Human playtesting
is pending user feedback. The [final review](reviews/u010-review-round-2.md)
records its evidence and remaining scope.

**September 24 perk feedback:** [U009 journal readiness cues](perk-readiness.md)
make earned, unselected mastery choices visible and distinguish them from
choices currently blocked by prerequisites, location or threats.

**September 24 balance continuation:** [U008 decisions and measurement method](combat-balance.md)
record the measured mana-recovery and Rime-reach refinements, XP save-boundary
correction and earned whole-campaign comparison scope. The independent
[balance critique](reviews/mechanics-balance-review.md) owns its assessment.

The earlier [mechanics quality review](mechanics-quality.md) used the user's
9.5/10 threshold. [Combat rules](combat.md) document provisional resource,
defense, evasion and encounter refinements. Numbered files in `reviews/` are
evidence records; subsystem documents continue to own current rules.

**September 24 approved mechanics continuation:** [mastery and build choices](mastery-and-builds.md)
records user approval of selectable perks and free legacy-stone respec. The
[equipment market](items-and-equipment.md#u007-equipment-market--2026-09-24)
records the approved Toren stock and price-quality factor. Combat owns weapon
families, Ward and Rime; save version 10 adds these mechanics while retaining
world revision 2. The earlier review's scores remain historical.

**September 24 approved campaign direction:** the [decision register](decisions/README.md)
records dated approvals and proposal origins. Its [campaign explanations](decisions/campaign-progression.md)
settle four ages, the first regional/age bosses, continuity direction and finite
pursuit scope. The [complete campaign POC](campaign-poc.md) now implements
regional liberation, three age transitions, continuity/upkeep, AI objectives,
specific amends, ascension, four refuges and permanent victory/restoration. Its
provisional implementation choices are attributed separately from user ideas.
Major art, animation, character and level production remain deferred.

**September 24 map continuation:** [the expanded overworld](map-layout.md) uses
45×40 tiles, twice the former 30×30 area, with connected service and resource
districts. Save version 9 adds world revision 2 and explicit parcel/position
migration. The map document records the user's request, the assistant's dimension
interpretation, and the independent critique loop separately from POC evidence.

**September 14 implementation planning:** the [implementation backlog](backlog/README.md)
contains 9 epics and 62 individually scoped tickets, with source links,
dependencies, decision gates and acceptance criteria. Its
[verified baseline](backlog/README.md#verified-baseline) supersedes the older
checkout summary below for planning. Already-delivered equipment, iron,
cottage storage, gathering, controls and custom station artwork are retained.

Checked September 12, 2026 against the surviving prototype at commit
`a640e33`. The newer WSL implementation was lost. These recovered documents
preserve its requirements and descriptions; they do **not** restore its code,
artwork, tests or saves.

“Documented prototype behavior” in a subsystem file describes the supplied
documentation's later build, not necessarily this checkout. In particular,
the map builder, expanded regional terrain and appearance sets remain absent.
Equipment, the 20:1 active calendar and the campaign POC have since been rebuilt. Read the
[implementation guide](implementation-guide.md#current-checkout-status) before
choosing a slice.

## Where things belong

| Location                          | Purpose                                                                                                  |
| --------------------------------- | -------------------------------------------------------------------------------------------------------- |
| [Repository README](../README.md) | Running the surviving game, basic controls and validation commands.                                      |
| `docs/`                           | Current story, subsystem specifications, open decisions and known issues.                                |
| `public/assets/`                  | Actual game images and other runtime assets. Asset references in Markdown are not copies of those files. |
| `src/`                            | Game implementation.                                                                                     |
| `tests/`                          | Executable unit and browser tests.                                                                       |
| `test-results/`                   | Generated screenshots, traces and other test evidence; ignored by Git.                                   |

There is one current document per subject. Update that document rather than
creating numbered passes, a second design source, or an archive of old docs.

## Document ownership

| Document                                                    | Owns                                                                                                    |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| [Story and progression](story-and-progression.md)           | Premise, Auren, Veyr, campaign, ascension, rifts, restoration and reunion.                              |
| [Progression and continuity](progression-and-continuity.md) | Transition rules, carryover and acceptance checks.                                                      |
| [World and regions](world-and-regions.md)                   | Geography, settlements, routes and expansion proposals.                                                 |
| [World interactions](world-interactions.md)                 | Controls, gathering, construction, hunting, NPC behavior and feedback.                                  |
| [Items and equipment](items-and-equipment.md)               | Inventory, equipment, quality, condition, crafting, storage and trade.                                  |
| [Mastery and build choices](mastery-and-builds.md)          | Six skill tracks, selectable perks, vital growth, respec and their dated approvals.                     |
| [Item catalog](item-catalog.md)                             | Provisional item statistics and creation/processing recipes.                                            |
| [Time and calendar](time-and-calendar.md)                   | Calendar/action clocks, sleep, aging and skip constraints.                                              |
| [Terrain rendering](terrain-rendering.md)                   | Chunking, height, navigation, grounding and local simulation.                                           |
| [Art and animation](art-and-animation.md)                   | Appearance contracts, asset references, extraction and visual review.                                   |
| [Save compatibility](save-compatibility.md)                 | Preservation, supported-format requirements, migrations and integrity checks.                           |
| [Known issues](known-issues.md)                             | Implementation gaps, unresolved defects and verification.                                               |
| [Open decisions](open-decisions.md)                         | Unsettled design, balance and implementation questions.                                                 |
| [Decision register](decisions/README.md)                    | Approval dates, idea origins, decision status and links to explanations.                                |
| [Complete campaign POC](campaign-poc.md)                    | Playable scope, provisional encounter/continuity rules, deferred production content and validation.     |
| [First regional boss](regional-boss.md)                     | Current encounter implementation scope, provisional tuning and acceptance.                              |
| [Implementation guide](implementation-guide.md)             | Verified checkout status, scope discipline and validation responsibilities.                             |
| [Implementation backlog](backlog/README.md)                 | Epics, individual delivery tickets, dependencies and acceptance criteria derived from the owning specs. |

## How to read status

[Expanded overworld](map-layout.md) owns the current layout, dated map decisions
and independent critique evidence; [world and regions](world-and-regions.md)
continues to own broader geography and expansion proposals.

- **Master rule:** settled story/progression direction.
- **Retained requirement:** compatible subsystem behavior to preserve or rebuild.
- **Documented prototype behavior:** reported in the recovered documents;
  verify the current code before claiming it works.
- **Provisional balance:** a tuning value, not final balance.
- **Proposal / open decision:** unresolved; do not treat it as approved.
- **Derived check:** a validation consequence of an existing rule.

Item statistics and recipes remain intact. Their access rules still need to
fit the opening civilization, where iron is known; that does not make every
item available to a new character.

Removing obsolete documentation does not authorize deleting artwork or saves.
Every future saved-state change must follow [save compatibility](save-compatibility.md).

## Interface implementation

[Test sizes](testing.md) defines unit (local functions/localhost without external
network use), medium (integration; network permitted), and large (E2E) coverage
and the current test commands.

[Fantasy UI review](fantasy-ui-review.md) records the implemented menu system, independent critic passes, verification, and remaining issues. [Art prompts](fantasy-ui-art-prompts.md) records the prompts for its bundled illustrations.
