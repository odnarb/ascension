# Expanded overworld and critique record

## Scope and decisions

| ID   | Date       | Origin                                                  | Decision and explanation                                                                                                                                                                                                           |
| ---- | ---------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| U004 | 2026-09-24 | User request                                            | Double the map size and rearrange its contents for better flow.                                                                                                                                                                    |
| M001 | 2026-09-24 | Assistant interpretation pending optional clarification | Use exactly twice the tile area: 45×40 = 1,800 tiles, from 30×30 = 900. Keep tile, character and movement scale unchanged. Doubling both dimensions would instead quadruple area.                                                  |
| M002 | 2026-09-24 | Assistant implementation recommendation                 | Connect a quieter western residential lane, central market/hearth, eastern craft yard, woodland gathering, northeastern iron/stone and southern homestead clearings. Smelting/tanning occupy the craft-yard edge.                  |
| M003 | 2026-09-24 | Assistant implementation choice                         | Centralize map landmarks, roads, collision/placement boundaries and campaign access; add an independent world revision and exact-backup save migration. Preserve valid old parcels, possessions, resource identities and progress. |
| U005 | 2026-09-24 | User request                                            | Independent critique of the previous POC and expanded map; score out of ten, fix findings and repeat for at most five rounds, stopping at 9/10 or higher.                                                                          |
| M004 | 2026-09-24 | Assistant critique fix                                  | Cache static terrain, preserve occupied parcels before relocating conflicts, protect wildlife from owned-property overlaps, and expose migration notices in the journal.                                                           |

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
scenery yields to saved player property. Clear parcels and safe player/home-return
positions stay unchanged; obstructed ones move deterministically with a visible
migration record. Ordinary boar/remains and the regional boss follow their
explicitly relocated habitats while retaining damage and loot. Main saves and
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

| Round | Overall / 10 | Mechanics and edge cases | Specs and story | Map flow | Persistence | Usability | Outcome                                                                                                                                |
| ----- | ------------ | ------------------------ | --------------- | -------- | ----------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | 8.2          | 8.0                      | 9.3             | 9.0      | 7.0         | 7.5       | Fix occupied-parcel ordering, passive wildlife/property conflicts, visible relocation records and static-ground rendering performance. |
| 2     | 9.1          | 9.1                      | 9.3             | 9.0      | 9.2         | 9.0       | Acceptance threshold met; no outstanding blocking critiques in the bounded POC. Stop after two rounds.                                 |

Record each critique and corresponding fixes here, including any remaining
findings after the fifth round. A high score applies to the bounded POC scope,
not production art or exhaustive balance across every character build.

### Round 1 · 2026-09-24

Independent review of runtime code, map collision tests and overview/village/craft-yard
captures. Weighted score: mechanics 30%, specs/story 20%, map flow 20%, persistence
20%, usability 10% (8.21, reported as 8.2). The critic authored documentation but
none of the implementation being reviewed. Production art and exhaustive balance
are outside this bounded POC review.

1. **Occupied parcels:** reserve unobstructed legacy properties before relocating
   obstructed ones; an earlier relocation must not displace a later valid parcel.
2. **Wildlife:** choose safe habitat positions when a saved property overlaps a
   passive animal's home, and keep wandering animals clear of houses and farms.
3. **Relocation records:** show preserved migration notices in the journal,
   including original and new positions; retain them across reload.
4. **Performance:** cache static ground. A headless-renderer diagnostic showed
   only 0.65 simulation seconds advancing over three wall seconds before caching.
5. **Evidence:** refresh minimap screenshots after a normal live update and finish
   the broader browser regression run before final acceptance.

The reviewer found campaign sequencing/permanent victory coherent and district
spacing, connected routes and centralized coordinates sound. The blank minimap
in the first capture was verified as capture timing, not a persistent defect.

### Fixes after Round 1

- Migration reserves clear original properties before choosing relocation sites;
  an array-order regression protects an existing field beside a conflicting cottage.
- Passive wildlife uses clear habitat positions and avoids every owned property,
  including fields. Ordinary boar home selection also respects owned property;
  unlooted remains persist beyond the respawn deadline.
- Journal → Campaign → World changes displays escaped, persistent migration notices with
  original/new locations. Hidden scenery and its shadow yield together to parcels.
- Ground drawing is cached into a render texture. A local software-renderer
  diagnostic advanced approximately 3.01 simulation seconds over three wall
  seconds after caching; the earlier diagnostic advanced 0.65. This is local
  diagnostic evidence, not a cross-device performance guarantee. The minimap
  now also paints during scene synchronization.

### Round 2 · 2026-09-24

The independent critic reviewed the fixes, refreshed overview/village/craft-yard
captures and completed test evidence. Weighted result: **9.13/10**, reported as
**9.1/10**, using the same weights as Round 1. Clear station spacing, connected
roads, grounded objects and a populated minimap were confirmed. All four required
implementation critiques are resolved. The user's stopping threshold is met
after **two of the maximum five rounds**.

No blocking critique remains within the agreed scope. A fresh-character balance
playtest and performance testing on another device remain unverified. The full
campaign test starts with prepared equipment and supplies, then earns every
victory through player inputs. It does not establish balance for every build.
Production art, animation, effects and larger authored levels remain deferred.

## Final validation · 2026-09-24

| Check      | Result                                                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Unit       | **137 passed** across 13 files; local functions and fixtures, no external network.                                              |
| Large      | **63 distinct E2E tests passed** across two partitions and corrected targeted reruns; isolated browser saves against localhost. |
| Medium     | Not added or run: this change introduces no remote integration requiring a separate suite.                                      |
| Additional | Typecheck, lint and production build passed. Refreshed map captures inspected.                                                  |

The first final browser partition passed 28/29 tests; its old field-placement
coordinate conflicted with the new street plan. The test now chooses visible
legal ground and places through an actual click. Its corrected rerun passed.
The second partition passed 34/34, including the complete regional-to-final-boss
campaign and permanent return (3.6 minutes for that test). A two-test targeted
rerun passed construction and additional wildlife/field-clearance assertions.
This records complete distinct coverage, not a single green 63-test invocation.

Commands (the bundled Node runtime was invoked directly where `npm` was not on
the shell path):

```sh
npm run test:unit
npm run typecheck
npm run lint
npm run build
npx playwright test tests/e2e/campaign.spec.ts tests/e2e/game.spec.ts tests/e2e/iron.spec.ts tests/e2e/map-layout.spec.ts
npx playwright test tests/e2e/boar.spec.ts tests/e2e/campaign-resume.spec.ts tests/e2e/controls.spec.ts tests/e2e/equipment.spec.ts tests/e2e/fantasy-ui.spec.ts tests/e2e/poc.spec.ts tests/e2e/possessions.spec.ts
npx playwright test tests/e2e/game.spec.ts tests/e2e/map-layout.spec.ts --grep "gather, trade, craft and place|boar home yields"
```

The map tests also cover owned-forge crafting, life-summary Save retry without
duplicate upkeep, expanded bounds and reload, exact v8 backup, preserved occupied
parcels, scenery/shadow yielding and visible migration history. See
[T003](backlog/tickets/t003-version-world-layouts-and-preserve-occupied-parcels.md)
for the completed migration boundary and [T017](backlog/tickets/t017-rebuild-the-connected-ember-glen-and-stonepass-slice.md)
for the larger regional work that remains open.
