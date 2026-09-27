# First-age and recurring work loops

## Decisions and origin

| Date       | Origin                            | Decision                                                                                                                        | Detail                                                                                                                                                                                                                                        |
| ---------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-27 | User request                      | Complete up to five unblocked tasks for the first age or loops that continue throughout the game.                               | Work within the current approved rules. Do not invent missing decisions to close tickets.                                                                                                                                                     |
| 2026-09-27 | Assistant recommendation          | Make three bounded improvements: walking recovery for current boars, reliable gathering/harvest access, and safe output limits. | These improve the existing hunting, gathering, farming and crafting loops without needing new habitats, shops, artwork or balance values.                                                                                                     |
| 2026-09-27 | Existing game contract            | Keep current map, resource identities, reach, yields, wear, timers and save limits.                                             | Historical copper deposit IDs still identify iron on the current map. Preserved property can hide scenery. Existing save limits are technical bounds, not new carrying-capacity balance.                                                      |
| 2026-09-27 | Assistant implementation choice   | Advance the walking-recovery portion of T027 only.                                                                              | Use the existing three boars and current exclusion distances. Production habitat widths and later huntable species remain open under W03/T027/T028.                                                                                           |
| 2026-09-27 | Assistant critique recommendation | Add a fourth task: prevent new solid buildings from enclosing living boars, and keep overlapping remains selectable.            | Use the existing solid collision footprint. Old overlapping saves still load; remains with room for their whole output win an exact-distance interaction tie. Full satchels can still access cottage storage. No habitat distance is changed. |

## Work in this pass

1. **Boars walk away from new property.** A displaced living boar follows a reachable walking route instead of instantly relocating. A trapped animal waits safely; it does not teleport through a building or cliff. Existing off-camera respawn rules remain separate from living-animal recovery.
2. **Gather and harvest only within reach.** The game rules check the actual resource identity, its current map presence, matching resource type, distance and traversable terrain. Field harvesting uses the same local-access boundary. Rejected actions preserve the original state and do not award items, XP or work credit.
3. **Production respects save limits.** Output room is checked before consuming crafting inputs or awarding gathered goods. Carried and stored equipment count together. A full output rejects the transaction without partial rewards or consumed inputs.
4. **Keep buildings and wildlife usable together.** A new cottage or forge cannot enclose a living boar. When old property and unharvested remains share an interaction position, E can collect the loot; if the satchel is full, cottage storage remains accessible to make room.

These are four tasks, not new ticket IDs. T027 advances only for current
walking recovery; T009 and the delivered crafting/farming/hunting loops receive
correctness fixes. Existing IDs and wider decision gates are retained.

## Walking recovery

The route starts at the animal's exact saved position. It uses the current
five-tile territory and two-tile property buffer, sampled against the shared
terrain and ordinary collisions. Only an overlap with the newly placed
property buffer can be exited; each step moves outward from that overlap.
Roads, settlements, reserved approaches, other property and actual solid
collisions remain excluded.

Recovery uses the existing 1.25-tile/second return speed; Rime retains its
existing half-speed effect. The animal cannot attack while returning. Pausing
stops it. Saving records intermediate coordinates, not a new route format.
Reload rebuilds the route without snapping to a grid or new home.

If an older saved cottage encloses the animal's actual collision position, or no connected
route exists, it stays still without attacking. It retries when geometry
changes or the game reloads. The existing game has no demolition control; this
pass does not invent one or move the animal through solid matter. Unharvested
remains keep their location, damage and reward state.

## Work access and output room

Gathering resolves an ID from the effective fixtures after saved property is
applied. Hidden scenery, invented IDs, resource-kind mismatches and targets
beyond the existing 1.7-tile completion reach or across a cliff are rejected.
Active-work timing and cancellation still belong to the scene. Field harvests
require a completed field within the same reach; existing field condition does
not become a new eligibility gate.

Resource outputs use the existing one-billion-per-stack save limit. Equipment
creation counts both satchel and cottage storage toward the existing 10,000
identities and refuses an exhausted or reused UID before spending materials.
Crop/donation village-food and hunting-count outputs retain their existing
numeric bounds, including accepted fractional civic counts. No balance value,
recipe, carrying-weight threshold or output quantity changes.

Whole bundles are checked before mutation: both meat and hides, and all of the
regional boss's coin/timber/iron reward. A rejected lethal damage action keeps
HP, victory, effects and rewards unchanged. Attack mana/stamina or weapon wear
already paid by the scene for an attempted attack are outside that transaction
and are not refunded. Technical-limit messages tell the player what cannot be
stored; rewards are never silently truncated.

Current saves remain **v12 / world revision 2**. There are no new saved fields,
format conversion or inventory truncation. Unknown formats and original save
backup rules remain as documented.

## Building placement and overlapping remains

Both the build cursor and final action reject new solid cottage/forge placement
when the existing 0.7-tile collision footprint would contain a living boar.
All three animal identities are checked at their current positions. Rejection
reserves no materials or site. Walkable fields remain allowed and trigger the
walking recovery described above; the wider two-tile habitat buffer is unchanged.

Existing overlapping property is never deleted, moved or rejected on load. On
an exact-distance interaction tie, unharvested remains take priority if the
whole meat/hide output fits. When it does not fit, the cottage remains available
so the player can store goods and then collect the remains. This also fixes
saved fields sharing a remains position. No new loot-exclusion radius, key
binding or demolition feature is added.

## Related documents

- [World interactions](world-interactions.md) owns gathering, farming and hunting.
- [Independent wildlife](independent-wildlife.md) owns the three current boars and their save identities.
- [T027](backlog/tickets/t027-enforce-habitat-paths-and-safe-respawns.md) retains the wider habitat gate.
- [Items and equipment](items-and-equipment.md) owns recipes, storage and maintenance.
- [Save compatibility](save-compatibility.md) owns supported formats and preservation.
- [Test sizes](testing.md) separates local unit checks, integration checks and browser E2E.

## Verification

Verified on September 27, 2026:

| Size / check         | Result                      | Scope                                                                                                        |
| -------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Unit                 | 709 passing across 47 files | Full local suite, including 44 new checks across four files. No external network use.                        |
| Medium               | 4 passing                   | Existing Markdown/API integration. No game network service was added.                                        |
| Large, final runtime | 21 passing                  | Six recovery/access cases, three new production cases, eight gathering, two construction and two iron cases. |
| Static and build     | Passed                      | TypeScript, full ESLint and game production bundle.                                                          |

There are **34 distinct passing browser cases across this continuation**. The
21 final-runtime cases include the affected field-recovery regression. Thirteen
additional boar, independent-wildlife and safe-sleep checks passed before the
fourth task and final step correction; they were not all rerun afterward. Counts
are distinct scenarios, not repeated executions.

The five new recovery/access scenarios check bounded movement on every sampled
frame, pause and exact saved position, old solid overlap, new placement rejection,
field/cottage remains selection, and storage access when the loot output is full.
The three new production scenarios use actual crafting/eating inputs to free
room, retry the work and retain exact-limit outputs through Save/reload.
Prepared saves and the explicitly injected paused build action isolate these
boundaries; they do not establish an earned resource route.

The [independent critique](reviews/first-age-loop-review.md) scores this bounded
four-task implementation **9.4/10** (weighted 9.405), with no required fixes
remaining. It records source findings, its fixed rubric and final disposition. The critic independently
reran the 44 new local checks; those are part of the 709, not extra tests.

An initial browser failure exposed a real movement bug: a planned diagonal
route was valid, but terrain's hypothetical corner probes rejected short
steps out of an already overlapping, non-solid property buffer. The fix keeps
the analytic outward-motion check and all solid/cliff/protected-area checks;
it removes only that false buffer rejection. Regression tests execute routes
from six fractional starting offsets in each of the three current habitats.
The final affected browser cases pass without loosening their travel checks.

Older unit tests used invented resource IDs or gathered from the spawn point.
They now use actual nearby map fixtures, explicitly prepared rather than
claimed as walked routes. The first added multi-boar placement test also needed
to activate the third boar in its fixture; new-game secondary territories
correctly start awaiting safe arrival. Runtime rules were not weakened for
either test assumption.

These tests establish the named mechanics and preservation boundaries, not a
fresh earned campaign or whole-game balance. Human playtesting remains pending.
