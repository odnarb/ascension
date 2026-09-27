# First-age and recurring-loop review

**Final scope score: 9.4/10 (weighted 9.405). No required fix remains in the
four reviewed tasks.** The walking-step defect found by browser testing is
corrected, and the affected recovery/access and production batches pass.

## Scope and independence

| Date       | Origin / role                                              | Record                                                                                                                                                                                                                                   |
| ---------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-27 | User request                                               | Complete up to five unblocked tasks for the first age or mechanics that repeat through the game.                                                                                                                                         |
| 2026-09-27 | Assistant implementation recommendation                    | Select three connected improvements: living-boar recovery, local work access and production output limits. The [implementation record](../first-age-loops.md) owns their scope and decisions.                                            |
| 2026-09-27 | Independent critique recommendation; implemented by runner | Add a fourth task: prevent new solid construction from enclosing living boars, and keep usable remains selectable when saved property shares their position. This uses the existing collision footprint and changes no habitat distance. |
| 2026-09-27 | Independent assistant critic                               | Read the remaining tickets and decision gates before implementation, reviewed the changes and adversarial cases, and independently ran a focused unit subset. The critic did not implement the runtime or its tests.                     |

This review covers those four improvements. It does not rescore the entire
game or approve production habitat widths, specialist stock, additional
species, replacement skills, animation or human pacing. T027 is advanced only
for the current boars' walking recovery; W03 and the rest of T027 remain open.

## Review findings

| Area                           | Assessment                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Walking recovery               | Living boars retain their exact saved positions on load. A route can leave an existing property buffer only by moving outward; ordinary solid collisions, roads, protected areas, cliffs and the current territory boundary still apply. Recovery consumes the existing movement budget, respects Rime and disables aggression until it finishes. Each moved position is saved. Dead animals take the separate remains/respawn path. |
| Local work                     | Gathering resolves the actual current fixture after preserved property is applied. It checks matching material, distance and terrain access before rewards, tool wear or cooldown. Historic `copper-*` deposit identities still produce iron. Harvesting requires a nearby completed field; no new condition threshold was invented.                                                                                                 |
| Placement and overlapping loot | New cottage and forge reservations reject the existing solid footprint of a living boar in both the preview and reducer. Fields remain walkable. Remains win an exact-distance interaction tie when their whole harvest fits. When stacks are full, the cottage stays accessible so materials can be stored first. After harvest, the ordinary field or cottage interaction returns. No new dead-loot exclusion radius was added.    |
| Output limits                  | Recipes count stored and carried equipment together, preserve the UID allocator and check stack outputs after consumed inputs. Gathering, crops, remains, donations and lethal first-age rewards check the whole result before mutation. Rejected results retain ingredients, ripe crops, remains, HP, victory records and practice. Existing save limits are reused; prices, yields and balance are unchanged.                      |
| Compatibility                  | No schema, coordinate or save-version change is introduced. Technical resource limits remain integer-based, while already accepted fractional civic/kill counters are preserved. Existing numeric and container limits are not presented as new carrying-capacity rules.                                                                                                                                                             |

The review caught two output details during implementation: successful lethal hits
also needed complete reward checks, and a shared integer-only helper would
have rejected fractional civic counters already accepted by the parser. The
final branches check lethal rewards before changing HP or victory state, and
the helper distinguishes persisted counters from whole resource stacks.

The review also identified an avoidable permanent trap from new solid
construction and an interaction tie that could hide existing remains behind
a field or cottage. These became the fourth bounded task. The final source
shares the existing 0.7-tile solid footprint between placement and collision,
and resolves tied interactions in favor of uncollected remains. Old overlapping
saves remain accepted and keep their positions and property.

Browser testing also found a real movement defect from slightly offset starts:
a complete planned diagonal was accepted, but a short step along it could fail
the non-solid property-buffer check at a virtual axis-corner probe. The fix
keeps the analytic outward-motion test on the actual segment and excludes only
the initial non-solid buffer from those virtual probes. Solids, terrain,
protected areas and other property buffers still receive the normal collision
checks. A new prefix regression and six fractional starts in each of the three
current habitats execute the routes in small steps and check outward motion.
The failing browser assertions were retained and now pass. The initially
suspected home-selection issue was not the cause of these failures.

The atomic guarantee applies to the reducer result. A player's attack attempt
can already have consumed mana, stamina or wear in the scene before the hit's
reward is rejected; this review does not claim that the entire attack input is
rolled back.

## Fixed rubric

The weights were set before implementation review. Test counts support the
assessment; they do not determine the score.

| Dimension                                |   Weight | Score / 10 | Assessment                                                                                                                                                                                                                    |
| ---------------------------------------- | -------: | ---------: | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repeat-loop correctness and atomicity    |      30% |        9.4 | Effective resource identity, reach and complete output checks agree with existing mechanics. Invalid work retains its original state; recovery never trades collision safety for a teleport.                                  |
| Saving, reload and continuity            |      25% |        9.5 | Exact-limit output roundtrips and both-container identities are covered. Recovery saves each intermediate position and reconstructs a route without a new schema.                                                             |
| First-age playability and clarity        |      20% |        9.2 | Existing work inputs remain usable, full outputs explain the failure, recovery is gradual, and new solid placement cannot create the known animal trap. Saved overlapping remains remain reachable. Human feel is unmeasured. |
| Specification, story and gate discipline |      15% |        9.6 | The pass advances only the named unblocked work, retains original scales and rewards, and leaves the wider habitat and content decisions open.                                                                                |
| Test strength                            |      10% |        9.3 | Independent local checks cover new failure boundaries and all three habitat models; browser assertions measure actual frame travel, pause and reload. Prepared evidence is labeled accurately.                                |
| **Weighted overall**                     | **100%** |    **9.4** | **Exact weighted sum 9.405. Bounded four-task scope only.**                                                                                                                                                                   |

The first three-task assessment was 9.345. The fourth task raises the
playability dimension from 8.9 to 9.2 by preventing new traps and making
overlapping loot reachable. The weights and other dimensions are unchanged.

## Verification

The critic independently ran **44/44 local unit checks across four files**
after the walking-step correction:
production capacity, walking recovery, local work access and building/wildlife
access. These include exact limits, partial bundle rejection, stored equipment,
UID safety, saved output roundtrips,
outward movement, solid/cliff obstruction, deterministic detours, all three
current habitats and fractional saved positions. The first compiler launch
was blocked by sandbox configuration access; the normal-access rerun passed.

The critic also inspected the changed older fixtures. Those fixtures now use
real nearby resources instead of invented IDs. They are explicitly prepared model inputs, not evidence of
walking to a resource or completing timed work through player input.

The [test-size policy](../testing.md) remains authoritative: browser E2E is
large even when it runs only on localhost.

The runner reports **709/709 unit checks across 47 files**, **4/4 existing
tracker medium checks**, TypeScript, full ESLint and the game production build
passing after the final runtime correction. The critic's 44 checks belong to
that unit total, not additional distinct tests. No new network service or game
integration boundary was added.

The wildlife worker reports **19 distinct large checks passing across runs**:
14 existing cases and five new recovery/access cases. The six affected cases
(all five new ones and the existing live-property check) passed together after
the correction in about 48 seconds. The other 13 passed in the earlier batch;
this is not a claim of one final 19-case run. Assertions measure actual frame
travel, menu pause, saved intermediate coordinates, rejected new solid plots,
old overlapping remains and making room through cottage storage. These use
prepared saves and, for placement boundaries, the normal build reducer while
paused. They do not establish earned preparation or build-cursor play.

The production worker reports **15/15 large checks passing together on the
final runtime** in about 3.4 minutes: three new production-capacity cases,
eight gathering cases, two construction cases and two iron cases. The new
checks use validated prepared saves, then actual E and menu inputs to reject a
full output, free room through crafting or eating, retry successfully, and
save/reload the exact technical limit. They do not seed successful outcomes or
claim an earned campaign. No browser errors were reported.

Together this establishes **34 distinct large cases across runs**, with **21
passing against the final runtime** (six recovery/access plus 15 production).
The other 13 wildlife regressions passed earlier; no final full game E2E suite
was run. Browser execution was performed by the runner/workers; the critic
inspected source and assertions rather than claiming independent execution or
a visual animation review.

## Limits

- A living animal embedded inside a solid structure, or without a permitted
  route to the selected home, waits. It retries after relevant geometry changes
  or an explicit load; it never tunnels or teleports out. Broader habitat
  planning stays in T027. With no demolition control, an animal already trapped
  inside an old saved structure can remain unavailable indefinitely. New solid
  reservations can no longer create that direct overlap.
- The output limits are distant technical boundaries, not a completed economy
  or difficulty review. Automatic tests do not establish human preparation
  time, combat feel or gathering repetition.
- The current 45×40 map, first-age story, controls, public stations, cottage
  ownership and no-land-purchase rule remain intact. No new asset or animation
  acceptance is claimed.
