# Approved campaign progression decisions

**Approved 2026-09-24.** The user accepted the assistant's eight-part
recommendation and the proposed next slice. [The decision register](README.md)
records origin and dates. This document explains those decisions and their
limits; it is not a claim that the whole campaign is implemented.

The [story master](../story-and-progression.md) remains the authority for the
fiction. [Progression and continuity](../progression-and-continuity.md) owns
operational rules, [save compatibility](../save-compatibility.md) owns migrations,
and [open decisions](../open-decisions.md) owns remaining questions.

## D001 Four technological ages

The campaign uses **Foundations → Mechanization → Electrification → Intelligence**.
Foundations is the existing modest but established civilization: iron is known,
and farming, masonry, settlements and trade already exist. It is not a stone-age
start. Each later age expands production, infrastructure, equipment and threats.

Keep recognizable settlements and family holdings through transitions so that
advancement preserves personal meaning. The age names and order are approved;
the later breakthroughs, content rosters and access tables are not supplied by
this decision. Existing prototype `stone`/`bronze` values must be preserved as
legacy progress rather than silently reinterpreted as these ages.

## D002 First regional liberation

The first required regional boss is a **Veyr-bound boar**, distinct from ordinary
wildlife. It controls the woodland approach to the mountain works. Reuse existing
combat and artwork for the first delivery, with an encounter identity that the
player can distinguish from the ordinary boar.

Its moves are a readable charge, a close-range sweep and recovery windows that
support melee or magic. Victory permanently liberates the approach, removes this
anchor of Veyr's influence and grants a modest permanent maximum-stamina increase
plus supplies. A regional victory never changes the age or creates a descendant.

The [regional boss specification](../regional-boss.md) owns implementation tuning,
map placement and slice acceptance. The approved recommendation did not choose exact HP, damage, timings, reward
quantities or stamina points. Those are explicitly provisional implementation
tuning, recorded with the delivered encounter. Award and liberation state must
survive save/reload and cannot be replayed for duplicate rewards. A full expanded
regional map is not required to stage this encounter on the current map.

## D003 First age-ending barrier

A corrupted guardian occupies the water intake and workshop complex needed for
powered industry. Local craftspeople already understand the machinery but cannot
safely commission it. The first regional liberation is required for access.
Defeating the guardian removes the obstacle; mechanization develops during the
generational transition.

Avoid additional crafting or household checklists. Do not make the invention a
generic reward for killing an unrelated enemy. The guardian's exact combat,
location layout and subsequent age barriers remain to be authored. Do not expose
an age-ending victory before the immediate transition and continuity systems can
complete safely.

## D004 Reliable succession

Before an age-ending encounter, warn that victory concludes the current playable
incarnation. Victory immediately begins the life summary. Preserve an established
family; when needed, summarize family formation during the remainder of that
life so mandatory family side quests cannot block the campaign. Introduce an
adult descendant with optional naming.

Determine the elapsed interval from the completed life and intervening generations
rather than forcing every transition into a short fixed gap. Exact years,
descendant selection rules and resumable presentation checkpoints remain open.
One playable incarnation per age and death-before-victory reloading remain rules.

Keep age internal, retain safe sleep and defer year/decade skip controls. Skips,
calendar aging, readiness and death cannot substitute for the non-final age boss.
See [time and calendar](../time-and-calendar.md) for clock ownership.

## D005 Continuity and preservation

Directly applicable skills retain earned mastery. Transformed skills grant faster
learning in related successor skills; exact mappings and bonuses remain open.
Keep property ownership, stored possessions and unfinished-project investment.
Carry community reputation separately from personal relationships. This decision
does not define a full business simulation.

Preservation has an **approved provisional cap of 10% of family coins**. Fixed
upkeep needs depend on asset type and elapsed time, not the owner's wealth. Show
exact costs and expected deterioration before the age-ending encounter. Deduct
only actual spending once per transition, prioritizing property/businesses,
heirlooms, then ordinary equipment. Insufficient funds cause repairable
deterioration rather than disappearing belongings; obsolescence remains separate.

The 10% cap is not a complete formula. Asset rate tables, elapsed-time calculation,
deterioration outcomes, rounding and transfer bonuses still need design/tuning
before the first age transition ships. No upkeep charge is part of a regional
boss victory. Migration must preserve older records while those details are open.

## D006 Authored responsibility

Significant harm creates a visible obligation identifying who suffered and what
would meaningfully repair the damage. Initially, only authored, consequential
harmful actions enter the system. Generic reputation loss does not automatically
create an ascension debt. A player without significant unresolved harm proceeds
without invented restitution errands.

The authored harmful actions and sufficient remedies remain to be designed. Keep
this system separate from routine social scores and optional side quests. Auren's
responsibility gate is still required before ascension and direct Veyr combat.

## D007 Campaign-earned AI access

The final technological objective secures the knowledge, power and computing
installation required to combine discoveries preserved across the ages. AI enables
the material transformation. Then follow **AI breakthrough → Auren → meaningful
amends, if any remain → ascension → pursuit**.

No separate research grind or mandatory mastery of every craft is required.
Exact installations, access objectives and encounters remain open. Intelligence
does not end with another descendant transition, and material enhancement does
not bypass Auren.

## D008 Finite pursuit and checkpoints

Use **four refuges and three direct fights**:

1. First forced confrontation with Veyr.
2. Exploration encounter that removes an escape route.
3. Second confrontation.
4. Final refuge and permanent victory.

Wounds and destroyed routes persist. Ascended movement opens traversal while
Veyr remains dangerous. Completed victories survive checkpoints; death retries
the current encounter without duplicating rewards or restarting the whole hunt.

The specific refuge places, route graph, injury sequence, discovery mechanics,
checkpoint placement and retry restoration details remain open. All routes obey
the master's distinction between dormant and permanently destroyed rifts, and a
discoverable way forward must remain. Restoration does not rewind ordinary
history or revive ordinary deceased people.

## D009 Delivery boundary

The immediate slice is **campaign foundations plus the first regional boss** on
the existing map, with persistence and tests. This is a priority change from the
September 14 backlog order, not approval to implement every future subsystem now.

| Work                                                                                                                                                                                                       | Treatment                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [T020 campaign contract](../backlog/tickets/t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md)                                                                                     | Current slice: implement role boundaries and production regional progression. Later age/pursuit contracts may be tested without claiming playable content. |
| [T004 campaign migration](../backlog/tickets/t004-define-and-migrate-campaign-state-from-prototype-progress.md)                                                                                            | Stage incrementally: preserve existing saves and add the fields needed for this slice. Full descendant/upkeep migration waits for its owning systems.      |
| [T021 first regional encounter](../backlog/tickets/t021-author-the-first-regional-liberation-encounter.md)                                                                                                 | Current slice: Veyr-bound boar, readable combat, liberation, once-only reward, save/reload.                                                                |
| [T017 connected region](../backlog/tickets/t017-rebuild-the-connected-ember-glen-and-stonepass-slice.md)                                                                                                   | Retained future work; superseded as a prerequisite for T021. Reuse the current map now.                                                                    |
| [T022 age boss](../backlog/tickets/t022-author-the-first-age-ending-barrier-and-breakthrough.md) and [T023 succession](../backlog/tickets/t023-deliver-resumable-age-transition-and-descendant-handoff.md) | Follow this slice after continuity calculations and transition details are ready.                                                                          |
| [T013 potion use](../backlog/tickets/t013-enable-catalog-potion-consumption.md)                                                                                                                            | Still valid and technically ready, deferred in delivery priority; it is not a prerequisite for this boss.                                                  |
| Appearance additions, side quests and more character types                                                                                                                                                 | Deferred from this slice by user scope; existing art and player mechanics remain available.                                                                |
| AI, restitution, ascension and Veyr pursuit                                                                                                                                                                | Approved roadmap direction; defer production content until their owning tickets and remaining decisions are ready.                                         |

Use [documented test sizes](../testing.md): unit for local rules and persistence,
medium where an actual integration boundary warrants it, and large for E2E
encounter victory/reward/reload behavior. Approval does not prove test success;
record actual validation on the delivered tickets.
