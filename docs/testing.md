# Test sizes

User-defined test sizes, recorded September 24, 2026. Size describes the test's
scope and dependencies, not its assertion count or duration.

| Size       | Scope and network policy                                                                                                                                                                         | Current location and command                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| **Unit**   | Functions or focused behavior running locally. Localhost is allowed; no external network use or remote-service dependencies. Keep inputs deterministic and isolate browser storage where needed. | `tests/unit/**/*.test.ts`; `npm run test:unit` / `npm test` (Vitest).                                                        |
| **Medium** | Integration across components or services. Network use is allowed; declare the endpoint/service, prerequisites, setup and cleanup. Network access is permitted, not required.                    | `tests/medium/tracker-api.test.ts`; `npm run test:medium` (local HTTP-handler and filesystem integration).                   |
| **Large**  | End-to-end flows through the running game or tracker, including UI, model and persistence together. These remain large even when the entire app runs on localhost.                               | `tests/e2e/**/*.spec.ts`: `npm run test:large`; `tests/tracker-e2e/**/*.spec.ts`: `npm run test:tracker:large` (Playwright). |

## Applying the sizes

The [first-age loop continuation](first-age-loops.md#verification) uses unit
tests for local action access, atomic output limits and bounded walking routes.
Prepared positions identify action boundaries rather than claiming a walked
route or earned materials. Large browser checks exercise real gathering,
harvesting, crafting, wildlife updates, pause and reload against isolated saves.
The existing tracker medium suite covers the updated Markdown integration;
these changes introduce no game network service.

The [tracker work queue](project-tracker/work-queue.md#verification) uses unit
checks for priority grouping, completion, requirements and dependency edges.
Existing medium checks exercise the Markdown API. Its large tests use an
isolated temporary copy of the docs for priority writes, filtering, reload,
source navigation and desktop/mobile layout. They never seed test priorities
in the user's actual action ledger.

[T026 independent boars](independent-wildlife.md#verification) uses local unit
checks for ID-targeted damage/loot, per-animal effects, all-boar safety, fixed
home validation, save migration and failed writes. Large browser checks use
isolated saves, actual combat/harvest inputs and reloads; paired remains and
old saves beside new territories are explicit fixtures. Map pixels and nearby
health labels verify each animal's representation. This does not establish
fresh-character balance or human difficulty. The existing tracker medium
suite covers the documentation integration; no game network service is added.

[T006 safe sleep](safe-sleep.md#verification) uses local unit checks for clock
and threat boundaries, complete sprite visibility, and connected home selection
against the current map. Large checks use isolated prepared saves and real
rest, movement, combat, harvest and save controls. Explicit paused fixtures
inject a nearby threat and probe the first update after camera changes; these
are boundary checks, not naturally occurring village encounters or earned
progression. The existing tracker medium suite covers the Markdown integration.

[T015 terrain height](terrain-height.md#verification) uses unit checks for the
height field, collision edges, picking, paths, spatial queries, interaction
reach and saved-property connectivity. Large checks use prepared isolated saves
and real keyboard/mouse inputs for stairs, cliffs, placement, gathering and
reload, at both desktop sizes. Screenshots check grounding and occlusion; they
do not establish human wayfinding quality. The existing tracker medium suite
covers Markdown/handler integration; no new remote game service is introduced.

[T009 gathering feedback](gathering-feedback.md#verification) uses unit checks
for timing, equipment, rewards and saved recovery boundaries. Its large browser
checks use real gathering and menu inputs with prepared positions and tools;
the damage interruption is injected through the normal game action, and the
recovery-rendering check starts from a saved timer close to expiry. These are
behavior checks, not a fresh-character balance or human playtest. The tracker
medium suite checks the Markdown integration after the B06 decision update.

[U012 alpha](alpha-readiness.md) applies the same sizes: frozen-save migration,
active construction, atomic quantity trading and numeric/range boundaries are
unit checks; actual menu transactions, interruptions, elapsed work and reloads
are large browser checks on localhost. Prepared goods/save fixtures establish
correctness, not earned balance or human enjoyment. The v5 fixture is explicitly
a representative reconstruction; its provenance is in
[the fixture record](../tests/fixtures/README.md). No new game network boundary
was introduced, so no artificial medium game suite is required. The existing
tracker medium suite covers its Markdown/HTTP integration when tracking changes.

[U010 critique continuation](critique-continuation.md#verification) applies these
same sizes to refuge selection, practice-only magic rewards, matched controller
comparisons and earned funded recovery. Prepared comparisons and threshold
fixtures remain separate from fresh earned routes and future human feedback.

- Use unit tests for campaign transitions, eligibility, reward idempotence,
  preservation calculations, item actions and save conversion with local fixtures.
- Use medium tests when an integration warrants them, such as a future save
  service or network-backed system. Do not add network dependencies simply to
  claim all three sizes were exercised.
- Use large tests for playable boss victory, transition/resume, inventory actions
  and save/reload journeys. Test saves must be isolated from the user's browser.
- Test setup and dependency installation are separate from test execution.
  Installing a browser or package does not authorize external requests from a
  unit test.
- Report the sizes actually run, commands, results and any omitted coverage.
  Typechecking, linting, formatting and production builds are additional checks,
  not substitutes for these test sizes.

## Campaign coverage

Unit coverage can prove that regional victories do not advance an age, rewards
apply once, non-final age bosses request transitions, and final-age progression
does not create another descendant. Synthetic encounter fixtures must be labeled
as fixtures; they do not settle the boss roster or establish a playable campaign.

When encounters are integrated, large tests must exercise player access, victory,
the visible consequence and reload without duplicate rewards. Transition and
pursuit checkpoint behavior must follow resolved design rules before those flows
are claimed complete. Medium coverage is added only where the implementation
introduces a relevant integration boundary.

This document defines policy. Individual feature records own their actual test results.

## Project tracker coverage

The [tracker verification record](project-tracker/README.md#verification--2026-09-26)
records the implemented interface and service checks. Unit tests cover local Markdown parsing,
safe source rendering, validation, attribution, and isolated persistence. `npm run test:medium` uses
`vitest.tracker-medium.config.ts` for `tests/medium/tracker-api.test.ts`, covering
the HTTP handler and filesystem boundary with in-memory requests and temporary
documents. No external network calls are made.

Unit and medium checks use the frozen prepared catalog in
`tests/fixtures/tracker-catalog.md`, so completing real follow-ups does not
rewrite their regression scenarios. Browser navigation and current-follow-up
checks use copied current documents. Historical B05 decision regressions inject
the frozen catalog only into guarded temporary files; their approval-versus-
delivery case also injects a blocked ticket there. Canonical completion is never
undone to satisfy a historical test scenario. Fixtures reset between tests and
checks verify the repository's live ledger and specifications remain unchanged.

`npm run test:tracker:large` starts a separate tracker on loopback port 5175,
copies project documents into an isolated temporary fixture, and runs Chromium
against that fixture. It verifies category/source navigation, explicit decisions,
Markdown persistence and attribution, history after reload, stale-write recovery,
keyboard access, hostile HTML escaping, and mobile navigation. The suite requires
an installed Playwright Chromium browser (`npx playwright install chromium` for
setup); execution needs no external service. Global teardown removes the temporary
fixture on Windows as well as other platforms. It never writes test decisions to
the repository's live ledger or the user's game save.

For the September 24 complete POC's actual results and exact commands, see
[campaign validation](campaign-poc.md#evidence--2026-09-24). The full-run browser
test uses prepared possessions but earns its victories through player inputs;
it does not substitute for a future fresh-character balance playtest.

## Expanded-world coverage

The [map continuation](map-layout.md#preservation-and-validation) owns its actual
run results and critique scores. Unit checks cover rectangular bounds, connected
interaction frontages, shared construction rules, stable resource identities,
world-revision conversion and exact-backup/failure behavior. Large checks cover
travel to moved services and campaign entrances, occupied-parcel continuity,
reload in the expanded area and Save retry from the mandatory life summary.
These are local tests; this expansion introduces no remote service or dedicated
medium suite. Earlier campaign test counts remain historical evidence, not proof
that a new map revision passed.

## U013 map readability coverage

[Map wayfinding](map-wayfinding.md) owns the current results. Unit checks cover
authoritative destination/gate selection, screen bearings, clear immediate sign
legs and exact parcel retention. Large browser checks verify M/click map access,
menu pause, keyboard selection, tracking without movement, compact desktop fit,
away-home boundaries, signs yielding to saved property and normal-zoom captures
of the actual junctions. Prepared positions and parcels are explicitly fixtures;
these checks establish guidance behavior, not unaided human wayfinding. No new
network integration is introduced, so no separate medium suite is added.

## Mechanics quality coverage

The [mechanics review](mechanics-quality.md#current-verification) owns the new
review's execution results. Unit tests cover shared costs, guard direction and
impact payment, committed-hit practice, cover, warning geometry and moving-target
encounter progress. Large tests exercise the same contracts through actual
browser controls. The fresh route starts through character creation and earns
its materials, crafting XP and victories without seeding supplies or progress.
Its observation-guided test player can read state and warning geometry; that
proves feasibility, not unaided human difficulty or balanced alternative builds.
The prepared full-campaign fixture remains separately identified. No external
service was added, so no new medium suite is warranted by these changes.

## U007 mastery and market coverage

Local unit checks additionally cover all six perk tracks, selection prerequisites,
refunds without healing, modifier consumers, level caps, Ward/Rime transactions,
equipment prices and UID integrity, and exact v9→v10 preservation. Browser tests
distinguish prepared saves (boundary checks and controlled build comparisons)
from fresh characters who earn their supplies and progress. Prepared gear or
skill XP must never be reported as earned progression. Effect timers, paused
menus, shop quotes/focus, respec and spell assignments are player-flow coverage.
The [U007 ledger](mechanics-quality.md#u007-implementation-continuation) owns the
actual final counts and limitations; human difficulty remains a separate check.

## U008 balance coverage

The [balance continuation](combat-balance.md) records the current results.
`spell-tactics.test.ts` uses actual production controllers and resource rules
for matched opportunity budgets, Rime retreat comparisons and Ward pressure;
these controlled prepared states are unit evidence. A separate large test
delivers Rime through a mouse input beyond Ember's reach. XP boundary units
round-trip legitimate capped characters after ordinary practice, combat,
trading and succession. Tests retain normal rewards below the save cap.

The earned-campaign large tests start through Human character creation and use
ordinary controls to gather, trade, maintain equipment, fight, inherit, ascend
and return. Their reports separate inputs, consumed resources, upkeep and
retries from supplied fixtures. Exact state observation guides these automated
players. Campaign world time deliberately freezes in refuges; do not report
that zero clock delta as zero-duration combat or as exact active-simulation
timing. Human testing and earned non-Human routes are not claimed.

The combat-boundary large regression uses an explicitly prepared wounded
regional encounter at the observed outside-arena position. Ordinary movement
must reenter the clearing before actual attacks earn victory, practice and the
single regional reward. This verifies test-driver recovery after input drift;
it does not relax the game's arena or count as a fresh earned campaign.

## U009 perk readiness coverage

Local unit checks count distinct earned tiers, compare selection prerequisites
and restrictions, and verify purity and recomputation after refunds/reload.
Large browser checks use explicitly prepared states, then ordinary controls to
earn practice, select and reset perks, save/reload and inspect blocked choices.
The keyboard path also verifies the documented J binding during a campaign
encounter, menu pause and withdrawal. Desktop checks cover 900×700 and 1440×900.
These are focused feedback checks, not new whole-campaign balance or human
usability evidence. [The slice record](perk-readiness.md#verification) owns the
actual results; no medium integration or external service was added.

## U011 earned follow-up coverage

[The follow-up record](nonhuman-followups.md) owns current results and limits.
`earned-campaign.spec.ts` now separates second Veyr, pre-final save/reload and
final Veyr, retaining observed magic-threshold crossings and actual perk selections.
`earned-equipment.spec.ts` compares fresh earned partial loadouts, including an
explicitly different quality/perk path. `earned-estate.spec.ts` checks full upkeep
funding, asset retention and once-only spending across three earned transitions.
These are **large** browser tests, despite using localhost only. All save storage
is isolated; game changes use ordinary controls and exact-state reads are disclosed.

Run these long routes serially. Keep runtime code frozen, use dedicated output
directories, and record setup failures separately from completed gameplay results.
Do not use wall-clock duration as active simulation time in the frozen-clock
refuges, and do not count a perk earned during the final fight as usable in that
fight when selection is blocked until victory. No external service integration
is introduced; existing unit and medium suites retain their separate scope.
