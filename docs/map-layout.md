# Expanded overworld and critique record

## Scope and decisions

| ID | Date | Origin | Decision and explanation |
| --- | --- | --- | --- |
| U004 | 2026-09-24 | User request | Double the map size and rearrange its contents for better flow. |
| M001 | 2026-09-24 | Assistant interpretation pending optional clarification | Use exactly twice the tile area: 45×40 = 1,800 tiles, from 30×30 = 900. Keep tile, character and movement scale unchanged. Doubling both dimensions would instead quadruple area. |
| M002 | 2026-09-24 | Assistant implementation recommendation | Connect a quieter western residential lane, central market/hearth, eastern craft yard, woodland gathering, northeastern iron/stone and southern homestead clearings. Smelting/tanning occupy the craft-yard edge. |
| M003 | 2026-09-24 | Assistant implementation choice | Centralize map landmarks, roads, collision/placement boundaries and campaign access; add an independent world revision and exact-backup save migration. Preserve valid old parcels, possessions, resource identities and progress. |
| U005 | 2026-09-24 | User request | Independent critique of the previous POC and expanded map; score out of ten, fix findings and repeat for at most five rounds, stopping at 9/10 or higher. |

The [world specification](world-and-regions.md) governs the street plan and
property preservation. The [campaign POC](campaign-poc.md) and
[story master](story-and-progression.md) govern mechanics and story. This bounded
expansion does not approve the older, much larger regional proposals or add new
character, animation, asset or effects production.

## Routes and districts

The village stays compact enough for ordinary crafting trips. Its roads connect
the market, residential frontage and public stations; trees and rock deposits
belong outside those working areas. Starter wood and stone remain accessible
without crossing a hostile territory. The iron road connects deposits to the
smelter and forge. Southern open land remains available for player property.

The southwestern woodland route leads to the Veyr-bound boar, then the mountain
works. The legacy stone remains southeast of the village. These destinations
share authoritative coordinates with the campaign model and interaction prompts.
Guardian and refuge arenas keep their existing local coordinate space.

## Preservation and validation

Migration preserves building IDs/condition/contents, equipment, resource recovery,
enemy damage and loot, household records, victories and return anchors. Decorative
scenery yields to saved player property. Only obstructed parcels or positions are
relocated, deterministically, with a visible migration record. Main saves and
checkpoints keep exact originals before conversion; unknown formats stay intact.

Tests use the documented [unit, medium and large sizes](testing.md). Validate
reachable interaction frontages with actual collisions, safe construction,
rectangular bounds/camera/minimap, migrated parcels and remains, campaign routes,
save failures and reload. Visual inspection checks the authored arrangement at
the existing sprite scale.

## Independent critique

The critic's baseline audit precedes numbered candidate reviews. It identified
an inaccessible Save retry in the mandatory life summary, insufficient validation
before overwriting a damaged current save, and forge copy implying that the
established civilization had just invented metalworking. These are included in
this delivery's fixes.

| Round | Overall / 10 | Mechanics and edge cases | Specs and story | Map flow | Persistence | Usability | Outcome |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pending | — | — | — | — | — | — | Score the completed candidate and its evidence; no score is inferred from the plan. |

Record each critique and corresponding fixes here, including any remaining
findings after the fifth round. A high score applies to the bounded POC scope,
not production art or exhaustive balance across every character build.
