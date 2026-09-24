# Mechanics quality review — round 3

## Candidate and evidence boundary

| Date       | Origin / role                             | Record                                                                                                                                                 |
| ---------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-09-24 | Independent assistant critic              | Re-review the fixes after [round 2](mechanics-quality-round-2.md), retaining the original scope and weighted rubric.                                   |
| 2026-09-24 | Main runner's reported execution evidence | 167 unit tests pass. Four combat-resource browser tests pass, including a blocked Ember cast that spends mana without granting damage or XP.           |
| 2026-09-24 | Independent critic's deterministic probes | Relay no longer stalls at the floating-point engagement boundary. A moving-target Grid probe exposes a separate approach-only pattern described below. |

At scoring time, the extended fresh-character regional/first-guardian route and
the prepared full-campaign route are still running. They are **not counted as
passed** in this round. The earlier fresh starter crafting route remains valid
historical evidence, with its limited scope explained in
[round 2](mechanics-quality-round-2.md#candidate-and-evidence).

No skill-tree or equipment-market decision has been approved by the user in the
evidence supplied to this critic. Their absence remains scored; implementation
questions are not presumed answered by elapsed time.

## Unchanged rubric and result

| Dimension                                   |   Weight | Round 2 | Round 3 | Assessment                                                                                                                                           |
| ------------------------------------------- | -------: | ------: | ------: | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fighting and encounter design               |      25% |     6.8 |     7.3 | Relay stall fixed; impacts use actual incoming origins. Grid still needs a response to sustained ranged movement.                                    |
| XP, skills and meaningful build choices     |      20% |     3.4 |     3.4 | Reward integrity improved earlier; actual mastery choices, spell development and level benefits remain absent.                                       |
| Crafting, resources and preparation economy |      15% |     6.2 |     6.2 | Fresh opening route is proved; extended preparation/boss evidence is still pending and the purchase path is absent.                                  |
| Reliability and edge cases                  |      15% |     8.2 |     9.0 | Deterministic boundary fix, atomic ordinary-boar rewards and 167 passing units strengthen correctness. Complete changed-route validation is pending. |
| Mechanical feedback and accessibility       |      10% |     7.8 |     8.4 | Arena impact outcomes, obstruction feedback and location-aware encounter instructions now exist.                                                     |
| Specifications and story                    |       8% |     8.8 |     9.0 | Current provisional rules are attributed; guardian instructions explain their actual mechanics and age-ending consequence.                           |
| Doubled-map flow                            |       7% |     8.8 |     8.8 | The 45×40 arrangement, service access and saved-property contract remain unchanged.                                                                  |
| **Weighted overall**                        | **100%** | **6.6** | **7.0** | **Exact weighted sum 6.961. Below 9.5; continue to round 4.**                                                                                        |

## Confirmed improvements

- **MQ-09:** `stepEncounter` now uses an engagement tolerance. Repeating the
  original Relay reproduction at distance 4.000000000000001 traverses line
  warning, line, recovery, blast warning and blast during ten seconds instead
  of remaining in approach.
- **MQ-10, Ember:** [player-combat.ts](../../src/player-combat.ts) checks actual
  solid footprints, including owned buildings and scenery yielded to saved
  property. Both scene feedback and hostile damage reducers enforce the cast's
  obstruction rule. A blocked cast pays its cost but grants neither hit nor XP.
  This is specifically an Ember change; melee is still range/cone based.
- **MQ-11:** the campaign scene now reports `Blocked`, `Guard broken` and `Hit`
  with HP loss. Guardian objective text changes on entry and explains the
  current response, withdrawal option and succession consequence.
- Ordinary-boar HP reduction, final-hit rewards and magic practice now resolve
  atomically. The standalone `kill` action cannot duplicate rewards; existing
  v9 save fields remain sufficient.
- Campaign and regional controllers return impact origins. Directional guard
  no longer relies on the boss's position after a charge step; ground blasts
  use their center. The implementing agent reports a normal-timestep crossing
  reproduction and regression tests for this correction.

## MQ-12 follow-up — Grid can remain in approach indefinitely

**Priority: medium-high mechanical design/counterplay issue.** Closing to the
Grid's self-discharge radius fixes the previous empty stationary blasts, but
the fixed sequence cannot advance while the target maintains certain movement.

Independent local simulation:

```text
Grid starts at (15, 15).
Player(t) = (15 + 3 cos(0.65t), 15 + 3 sin(0.65t)).
Simulate 3,600 frames at 1/60 second, Grid profile.

Observed phases: approach only.
Observed hits: 0.
Player-to-boss distance: approximately 1.5 to 2.979 tiles.
Maximum projected player speed: 110.31 px/s.
Ordinary unburdened player movement budget: 145 px/s.
```

The entire path stays inside the arena and within Ember's 3.6-tile range. This
is a controller probe of a continuous movement path, not a claim that a browser
test executed that exact analog curve. Its speed is below the character's
movement allowance, so it identifies a meaningful balancing concern rather
than an impossible high-speed target.

The approach branch clamps movement at the engagement distance, then exits.
On the following frame, a moving target can already be outside that distance
again. Here the first self-blast never arms, so its subsequent line response is
never reached. Kiting itself is a valid strategy; a boss that makes no attack
attempt for an entire plausible kill window lacks the intended counterplay.

**Recommended fix:** allow same-frame engagement when pursuit reaches its
threshold and/or add a bounded pursuit interval that selects the existing,
clearly telegraphed line attack when a self-discharge cannot engage. Do not
teleport the boss, silently accelerate it beyond readable motion, or punish all
ranged movement. Keep deliberate retreat and sidestepping useful.

**Verification:** retain the stationary self-discharge test; add a moving-target
test that proves an attack warning eventually occurs, plus actual ranged play
showing the warning remains avoidable. Cover arena corners and repeat cycles.

## Remaining production gaps and next review

1. **MQ-01:** meaningful use-based mastery, skill-tree choices and explicit
   HP/mana/stamina progression still need their design contract and
   implementation. General XP and displayed levels are not a substitute.
2. **MQ-03:** magic has one fixed Ember behavior. Tactical spell purposes and
   mastery benefits remain absent despite correct hit rewards.
3. **MQ-07:** weapon reach/cadence/cost remain effectively one profile, and
   equipment cannot be purchased. Merchant parity and sustained economy/build
   balance remain unproved.
4. Finish the currently running fresh regional/guardian and prepared campaign
   tests; preserve any failure as evidence and fix its cause. Passing these
   routes will establish feasibility, not comprehensive race/build balance.
5. Fix and review the Grid moving-target behavior with shared, readable
   telegraphs. Retain the map arrangement; no extra expansion is needed.

The revised candidate is a stronger playable POC. **7.0/10 is the current
mechanics quality assessment**, not certification of the requested 9.5 target.
Proceed with the next fix/review round without reducing the rubric's scope.
