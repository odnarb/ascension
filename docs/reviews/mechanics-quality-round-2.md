# Mechanics quality review — round 2

## Candidate and evidence

| Date       | Origin / role                             | Record                                                                                                                                                                 |
| ---------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-24 | Independent assistant critic              | Re-review the implementation changes following [round 1](mechanics-quality-round-1.md), retaining its scope and weights.                                               |
| 2026-09-24 | Main runner's reported execution evidence | 155 unit tests pass; typecheck and lint pass. The 18-case browser partition finishes with 17 passes and one failed full-campaign test.                                 |
| 2026-09-24 | Independent critic's additional check     | A deterministic 600-frame probe reproduces the Relay approach stall at distance `4.000000000000001`; screenshots inspected for the fresh crafting route and arena HUD. |

The passing browser cases cover regional melee/magic, three combat-resource
cases, four control cases, the fresh preparation route, Auren, a later Veyr
retry, guardian melee/guard/reload and old-save conversion. The new fresh route
completes in 51.4 seconds of automated test time, earning a club, a hunted boar's
hides, an axe and the documented 20 crafting XP required for Fine. This is
useful feasibility evidence, **not** a measured first-time human completion time
or a complete fresh-character boss/campaign balance test.

The failed campaign case reaches the Relay guardian and then stalls. No full
campaign pass is claimed for this candidate. No user approval of the pending
skill-tree or equipment-market design is assumed.

## Unchanged rubric and result

| Dimension                                   |   Weight | Round 1 | Round 2 | Assessment                                                                                                                       |
| ------------------------------------------- | -------: | ------: | ------: | -------------------------------------------------------------------------------------------------------------------------------- |
| Fighting and encounter design               |      25% |     5.2 |     6.8 | Meaningful guard tradeoffs and differentiated response patterns; a reproducible approach stall blocks acceptance.                |
| XP, skills and meaningful build choices     |      20% |     3.0 |     3.4 | Magic hit rewards now have integrity and contribute general XP; mastery benefits and selectable choices remain absent.           |
| Crafting, resources and preparation economy |      15% |     5.6 |     6.2 | A genuinely fresh opening crafting route passes; purchase parity and complete build/economy balance remain unproved.             |
| Reliability and edge cases                  |      15% |     8.8 |     8.2 | Additional shared-function tests help, but the new boundary stall is a real regression exposed by the full route.                |
| Mechanical feedback and accessibility       |      10% |     6.0 |     7.8 | Filled attack footprints, action costs and failure feedback improve readability; arena guard breaks and stale directions remain. |
| Specifications and story                    |       8% |     8.2 |     8.8 | Current versus planned documentation is clearer; Veyr's wounds now create longer recovery openings.                              |
| Doubled-map flow                            |       7% |     8.8 |     8.8 | Already-doubled arrangement remains intact and the fresh route exercises its services. No new map change is necessary.           |
| **Weighted overall**                        | **100%** | **5.9** | **6.6** | **Exact weighted sum 6.640. Below 9.5. Continue fixes and review.**                                                              |

## Findings addressed or improved

- **MQ-02:** [player-combat.ts](../../src/player-combat.ts) and the damage reducer
  now share guard impact payment. Guarding drains stamina, interrupts recovery,
  checks facing and cannot protect attack recovery. Insufficient stamina fails
  to mitigate. The existing armor formula and shield multiplier remain.
- **MQ-03, reward integrity:** empty casts no longer award magic XP. Successful
  hostile health reductions award practice and general XP through one helper.
  Magic mastery still provides no advancement choice or benefit; the larger
  finding remains open.
- **MQ-04, encounter identity:** the Grid's self-centered discharge asks melee
  players to retreat, and the Relay predicts movement at warning start. Veyr's
  later wounds expose longer recovery windows. These are useful changes beyond
  rearranging identical attacks, but still need full-route validation and
  varied-build testing.
- **MQ-05:** shared capsule/circle geometry now drives simulation and filled
  isometric warning outlines, with arena/path clipping. Focused tests cover
  radius boundaries and timing. The inspected arena-entry screenshot contains
  no active warning, so it alone does not prove warning visibility during combat.
- **MQ-06:** both scenes explain insufficient resources with repeat suppression;
  the jump protection/landing contract is shared. Hand controls display actual
  costs. Remaining arena feedback is described below.
- **MQ-08:** owning interaction documentation now distinguishes current
  construction/wildlife behavior from future requirements and links the actual
  responsibility system.

## Required next fixes

### MQ-09 — Close the floating-point approach stall

**Priority: high.** [encounter-combat.ts](../../src/encounter-combat.ts), in
`stepEncounter`'s approach phase, checks `d > profile.engageRange`, then moves by
`min(d - engageRange, speed × dt)` and exits that substep. When the distance is
4.000000000000001 against a 4-tile engage range, the requested displacement is
too small to change the represented coordinates. Every following frame repeats
the approach branch; no warning begins.

Independent reproduction: boss `(15,12.5)`, player
`(15 + 2√2,12.5 + 2√2)`, Relay profile, 600 calls at `1/60` second. Initial and
final distance both equal 4.000000000000001; final phase is still `approach`.
This agrees with the main runner's real-input failure. The old test driver also
assumed every boss approached within spell range; that test assumption should
be corrected separately, without disguising this controller defect.

**Fix:** use a bounded numeric tolerance and ensure a reachable near-threshold
approach transitions into a warning. Preserve meaningful attack distances and
do not solve it by teleporting the player or awarding a victory.

**Verify:** exact threshold, threshold ± tiny epsilon, diagonal positions,
multiple profiles, long stationary engagement, then the full campaign through
real inputs.

### MQ-10 — Decide and enforce attack obstruction consistently

**Priority: medium.** Player attacks still choose targets by distance and facing
alone ([scene.ts](../../src/scene.ts), `attack`). A valid player at `(31,26)` can
target a boar at `(33,26)` through the solid tree centered at `(32,26)`. This is
a source-level range/geometry reproduction; it is not claimed as an observed
fresh-play exploit.

**Fix:** make ordinary mortal attack obstruction deliberate and shared between
target selection and feedback. A short line-of-sight check against actual solid
fixtures is a reasonable default for melee/Ember. If some spell intentionally
passes matter, document and teach that exception; ascension's traversal power
does not by itself define every attack's obstruction rule.

**Verify:** blocked and clear targets, grazed edges, owned buildings, scenery
that yields to property, defeated targets and ascended behavior. Rejected hits
must not grant practice or damage.

### MQ-11 — Finish arena feedback and location-aware directions

**Priority: medium.** Home combat says `Blocked`, `Guard broken` or `Hit`; the
campaign damage path only applies the damage action. Its new impact economy is
therefore harder to learn exactly where it matters. In the inspected
`poc-guardian.png`, the player is inside Mountain works while the objective
still instructs them to enter from the approach and preview the transition.

**Fix:** surface actual guard outcomes in arenas and make objective directions
depend on current encounter/location. Explain the current response and the
available withdrawal route. Do not replace outcome feedback with a generic
toast on every update.

**Verify:** successful block, insufficient-stamina break and unblocked impact;
correct objective before entry, inside each guardian, after withdrawal and
after victory. Inspect an active warning screenshot at a supported small size.

### MQ-12 — Check Grid pressure and the complete preparation path

**Priority: medium; design/playtest concern.** Grid engages from 4 tiles but its
self-centered blast reaches 1.7. A player keeping distance can receive two
empty discharges per three-attack cycle. A punishable area-denial attack can be
intentional; it should not make the boss passively spend most of the fight
attacking empty space without a decision for the player.

**Fix:** test melee and ranged responses. Consider attack-specific approach
distance or deliberate follow-up pressure, keeping readable windups and
opportunities to retaliate. Record this as provisional tuning, not a discovered
user-selected coefficient.

The fresh crafting test closes only the opening feasibility gap. Continue with
earned-supply regional/guardian preparation, recovery after defeat, and distinct
build paths. Avoid treating a deliberately overequipped campaign fixture as
the missing balance evidence.

## Still open from round 1

**MQ-01** remains the largest structural gap: a displayed level and accumulated
skill counters do not provide the requested progression/skill-tree experience.
**MQ-03** still needs magical mastery and different tactical spell purposes.
**MQ-07** still needs an equipment purchase route and meaningful weapon/build
decisions. These require the pending systemic choices; changing their labels
or reducing their rubric weights would not implement them.

The current work makes the POC substantially fairer and more coherent. It is
not yet a finalized 9.5/10 mechanics implementation. Proceed to round 3 after
fixes and verification, retaining this review as the scored record of the
candidate that exposed the Relay stall.
