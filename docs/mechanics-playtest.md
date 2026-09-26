# Human mechanics playtest

## Status and purpose

| Date       | Origin                   | Record                                                                                                                                         |
| ---------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-24 | Assistant recommendation | Use this protocol to investigate the human difficulty and usability gaps left by the independent mechanics critique.                           |
| 2026-09-24 | Evidence status          | No human session has been performed or inferred from automated tests. This file is a plan and blank record, not completed acceptance evidence. |
| 2026-09-26 | User response            | The user has not played the current build yet and will provide feedback later. Human difficulty, usability and navigation remain unmeasured.   |

The [balance continuation](combat-balance.md) separates earned automated routes
from prepared controller comparisons. Neither establishes whether a new player
understands the game or finds its choices rewarding. Keep the approved story,
catalog and [controls](../README.md) as the reference while gathering feedback.

The [U011 follow-up measurements](nonhuman-followups.md) add concrete questions
for that feedback. On the sampled direct caster route, the second magic perk
became selectable only after final Veyr. Record whether players reach it earlier
through their own preparation, notice the milestone, and have useful encounters
left after selecting it. The observation is not itself an approved XP change.

The [fully funded estate route](earned-estate-evidence.md) required a much larger
reserve than the sum of its three upkeep charges because each transition caps
spending at 10% of current wealth. Economic preparation also earned substantial
general XP. Record whether the preview helps players predict payment order,
deterioration and the value of keeping a reserve. Keep progression earned through
preparation separate from the effect of the equipment purchased with that money.

## Session procedure

Use a separate browser profile for a fresh game so an existing player's save is
preserved. Record the commit, viewport, prior familiarity with the game and any
assistance. Do not direct someone into a harder encounter solely to obtain a
failure. Let them stop or change their build whenever they want.

1. Ask the player to prepare for the woodland threat. Observe whether the map,
   journal and station/shop information let them find a sensible route. Record
   gathering trips, purchases, crafting, time spent searching and any advice.
2. Ask what they expect each hand, stamina, mana and guarding to do. Compare
   those expectations with actual behavior. Record confusion without correcting
   it until it blocks progress, then record the help supplied.
3. Observe a regional and age encounter. Record recognition of warnings,
   incoming damage, spent consumables, empty-resource periods, retries and what
   the player changed between attempts. Distinguish a misunderstood rule from
   an understood rule that feels unrewarding or too demanding.
4. Once milestones are earned, ask the player to choose a perk and explain the
   tradeoff. Let them discover respec and learned spells from the normal menus.
   If Ward or Rime is used, ask what benefit they expected and whether they
   noticed it. A prepared later-game session must be labeled separately.
5. At a life transition, ask the player to predict what will remain and what
   upkeep will cost before confirming. Later whole-campaign sessions should
   record maintenance, age changes, Veyr retries and the permanent return.

Do not treat automated run times as expected human completion times. The first
session need not complete the campaign; incomplete routes and confusing points
are useful results. Compare players' reasons for choices before changing costs
or rewards. Document any resulting recommendation and its origin before coding.

## Session record template

| Field                                                     | Observation  |
| --------------------------------------------------------- | ------------ |
| Date, commit and viewport                                 | Not recorded |
| Player familiarity; supplied assistance                   | Not recorded |
| Fresh or explicitly prepared start                        | Not recorded |
| Chosen build; why alternatives were rejected              | Not recorded |
| Preparation time, route, purchases and crafting           | Not recorded |
| Warning comprehension, damage, resource waits and retries | Not recorded |
| Perk discovery, respec and spell usefulness               | Not recorded |
| Upkeep prediction versus actual outcome                   | Not recorded |
| Confusion or friction, with reproduction steps            | Not recorded |
| Proposed fix and reason; user approval if needed          | Not recorded |

Actual reports should preserve observations separately from interpretation and
link to the [independent critique](reviews/mechanics-balance-review.md). Do not
fill this template with simulated participants or assign a human quality score
without a real session.
