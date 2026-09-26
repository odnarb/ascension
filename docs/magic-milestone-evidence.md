# U011: earned magic milestone timing

## Origin and scope

| Date       | Origin                                                         | Record                                                                                                                                     |
| ---------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-09-26 | User request                                                   | Continue the next critique items and use an independent checking agent.                                                                    |
| 2026-09-26 | Assistant recommendation, accepted by the continuation request | Close F01's missing pre-final snapshot before considering pacing changes.                                                                  |
| 2026-09-26 | Assistant observation                                          | The sampled direct caster entered final Veyr at 56 magic XP and reached 60 during that fight. Winter Grip was selected only after victory. |

This extends the [U010 earned campaign record](earned-campaign-evidence.md#perk-timing-remains-distinct-from-selection-access).
That older run grouped the second and final Veyr fights; its retained numbers
remain historical evidence. The new run separates those stages and retains
magic-practice crossings, actual selections, and a saved/reloaded pre-final build.
The [U011 work record](nonhuman-followups.md) owns the overall scope; the independent
[evidence review](reviews/u011-evidence-review.md) owns its assessment.

## Method

Both fresh Human routes start through character creation and finish through
permanent return and saved-world reload. All changes use normal keyboard, mouse
and menu inputs. There are no supplied saves, grants, teleports, accelerated clocks
or inserted practice to make the caster reach a milestone earlier.

The existing driver reads exact state, collision and telegraphs. Each fight now
records its entry/exit magic XP and every observed crossing of 20, 40 and 60 XP,
including attempt, before/after XP, enemy HP, active-encounter state, selected perks
and remaining encounters. Crossings are observed between driver reads, not exact
simulation event timestamps. Retries can produce additional crossings; their
attempt numbers must remain visible. This particular batch had no retries.

After second Veyr, the route attempts any legitimately earned choice, records an
independent snapshot, saves/reloads, and verifies unchanged skills and mastery.
It then enters final Veyr and checks the same build. Reaching a threshold during
an active encounter does not bypass the game's selection restrictions.

## Recorded caster result

| Checkpoint                            |    Magic XP | Selected magic perks      |
| ------------------------------------- | ----------: | ------------------------- |
| Character creation                    |           0 | None                      |
| After woodland                        |           9 | None                      |
| After Intake / subsequent choice      |          20 | Conservation              |
| After Grid                            |          31 | Conservation              |
| After Relay / pursuit departure       |          42 | Conservation              |
| After first Veyr                      |          49 | Conservation              |
| After second Veyr, before final entry |      **56** | **Conservation only**     |
| Observed crossing inside final Veyr   | **59 → 60** | **Conservation only**     |
| Final victory / subsequent choice     |          65 | Conservation; Winter Grip |
| Permanent return and reload           |          65 | Conservation; Winter Grip |

At the 60-XP crossing, final Veyr's observed HP changed **228 → 184**. The fight
was still active, the player was alive, and Winter Grip was not selected. The
observation occurred about **2.96 wall seconds** into the driver's final-fight
sample; this is not an active-simulation or human reaction-time measurement.

The metric's remaining-encounter list contained `veyr-final` because it includes
the currently active fight. That does **not** mean one future fight remained in
which the perk could be chosen and used. The first actual Winter Grip selection
occurred after final victory at refuge four, with an empty remaining-encounter list.
Thus this direct sampled route had **zero campaign encounters available for the
selected second magic perk**.

The earlier crossings were 19 → 20 on the Intake finishing hit (20 enemy HP →
cleared), and 39 → 40 during Relay (76 → 48 enemy HP). Conservation was selected
after Intake's succession, with five campaign encounters remaining. The existing
prepared refuge test separately establishes that an already eligible second-tier
choice can be selected before final Veyr; it does not change this earned result.

## Validation and limits

The two affected **large** tests passed in **8.5 minutes**: fourteen completed
stages and seven fights per route, zero page errors and zero checkpoint retries.
The melee route retained zero magic XP, Measured Strikes and Duelist, ending at
208 general XP. The caster ended at 197 general XP, with the magic observations
above. Both retained the approved victories, lineage transitions, permanent return
and mastery after reload.

Reproduce against the running local game:

```sh
npm run test:large -- tests/e2e/earned-campaign.spec.ts --output test-results/u011-milestones --workers=1
```

The retained files are `earned-caster-campaign-metrics.json`,
`earned-melee-campaign-metrics.json`, and fourteen stage files per build under
`test-results/u011-milestones/`. Test output is intentionally ignored by Git; this
document preserves the selected observations. [Test sizes](testing.md) apply.

**F01's measurement gap is answered for this route.** The result identifies a
pacing concern; it does not prove every caster reaches 60 at the same point.
Other spell use, preparation, fights, retries and player choices can differ.
No XP threshold, reward, boss statistic, location rule or respec rule changed.
Human feedback remains the next input before choosing a pacing adjustment.
