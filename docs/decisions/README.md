# Decision register

This register records who proposed a decision, when it was approved, and where
its explanation lives. Approval and implementation are different states. The
[backlog](../backlog/README.md) records delivery; the [open decisions](../open-decisions.md)
record unresolved details. The [story master](../story-and-progression.md) owns
the campaign's governing rules.

Dates use `YYYY-MM-DD`. The date below is the conversation's recorded approval
date, not an inferred date of an older idea. “Assistant recommendation; user
approved” identifies the origin of the new recommendation, including when it
builds on existing story rules. It does not attribute those older rules to the
assistant. Where original authorship or an original date cannot be verified,
the register says so.

## Approved campaign decisions

These rows preserve the original approval scope. The continuation below links
to POC choices resolving implementation details that were still open here; D009’s
regional-only priority has been superseded by U003.

| ID   | Approval date | Origin                                  | Decision                                                                                                                                                                         | Status and explanation                                                                                                                         |
| ---- | ------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| D001 | 2026-09-24    | Assistant recommendation; user approved | Four ages: Foundations → Mechanization → Electrification → Intelligence.                                                                                                         | Approved direction; [ages](campaign-progression.md#d001-four-technological-ages).                                                              |
| D002 | 2026-09-24    | Assistant recommendation; user approved | First required regional boss is a distinct Veyr-bound boar; liberate the woodland approach, grant a modest permanent stamina increase and supplies.                              | Approved encounter; numerical tuning remains provisional; [first regional boss](campaign-progression.md#d002-first-regional-liberation).       |
| D003 | 2026-09-24    | Assistant recommendation; user approved | A corrupted guardian blocks the water intake and workshops needed for mechanization; the first regional liberation opens access.                                                 | Approved next encounter direction; [first age boss](campaign-progression.md#d003-first-age-ending-barrier).                                    |
| D004 | 2026-09-24    | Assistant recommendation; user approved | Warn before an age-ending encounter, summarize the completed life and generations, introduce an adult descendant without mandatory family side quests; defer long-skip controls. | Approved succession direction; exact intervals remain open; [succession](campaign-progression.md#d004-reliable-succession).                    |
| D005 | 2026-09-24    | Assistant recommendation; user approved | Preserve family achievements and use predictable upkeep with a provisional 10% family-coin spending cap.                                                                         | Approved principles and provisional cap; rate tables remain open; [continuity](campaign-progression.md#d005-continuity-and-preservation).      |
| D006 | 2026-09-24    | Assistant recommendation; user approved | Record authored significant harms as visible obligations with specific meaningful restitution.                                                                                   | Approved responsibility model; authored cases remain open; [amends](campaign-progression.md#d006-authored-responsibility).                     |
| D007 | 2026-09-24    | Assistant recommendation; user approved | Earn AI access through the main campaign's knowledge, power and computing objective, then follow Auren's gate.                                                                   | Approved campaign structure; detailed objective remains open; [AI access](campaign-progression.md#d007-campaign-earned-ai-access).             |
| D008 | 2026-09-24    | Assistant recommendation; user approved | Finite pursuit through four refuges and three direct fights; retain completed victories and retry the current encounter after death.                                             | Approved scope and failure rule; exact routes/checkpoints remain open; [pursuit](campaign-progression.md#d008-finite-pursuit-and-checkpoints). |
| D009 | 2026-09-24    | Assistant recommendation; user approved | Implement campaign foundations and the first regional boss next, then the age-ending encounter and descendant transition.                                                        | Approved delivery priority; [current slice](campaign-progression.md#d009-delivery-boundary).                                                   |
| U001 | 2026-09-24    | User request                            | Prioritize system mechanics, regional/age/final bosses ahead of visual additions, side quests and more character types.                                                          | Active scope constraint; [delivery boundary](campaign-progression.md#d009-delivery-boundary).                                                  |
| U002 | 2026-09-24    | User request                            | Document dated decisions and their origin first; keep explanations separate and linked; reconcile superseded/deferred tickets before implementation.                             | Documentation and implementation workflow for this slice.                                                                                      |

## Complete POC continuation

The user extended implementation scope on **2026-09-24** after the regional
slice. [U003 and P001–P005](../campaign-poc.md#first-pass-decisions) record the
new request and separate provisional assistant-authored implementation choices.
This supersedes D009's regional-only priority; D001–D008 still govern the story.

## Map continuation

[U004–U005 and M001–M003](../map-layout.md#scope-and-decisions) record the
**2026-09-24** request to double the map area, improve its arrangement and run
up to five independent critiques, stopping at 9/10 or higher. The exact 45×40
dimensions are the assistant's interpretation of doubling the former 30×30
area, not a separately confirmed user-selected dimension. The owning document
keeps that distinction and records the implementation choices and review results.

## Mechanics quality continuation

The [mechanics quality review](../mechanics-quality.md) records U006: the user's
higher 9.5/10 threshold and AAA mechanics target. Its dated table separates that
request, implementation recommendations and pending design choices.

| ID                  | Date       | Origin                                  | Decision and explanation                                                                                                                                      | Status                                                                                           |
| ------------------- | ---------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| U007                | 2026-09-24 | User request                            | Continue implementation after the five-round critique.                                                                                                        | Active continuation; does not rewrite earlier scores.                                            |
| Q003 / mastery M001 | 2026-09-24 | Assistant recommendation; user approved | [Selectable milestone perks and free legacy-stone respec](../mastery-and-builds.md).                                                                          | Approved direction. Numerical thresholds/modifiers are separately attributed provisional tuning. |
| Q004 / market E001  | 2026-09-24 | Assistant recommendation; user approved | [Toren sells starter tools, leather and iron gear; UID resale uses the existing quality factor](../items-and-equipment.md#u007-equipment-market--2026-09-24). | Approved first-pass scope and B02 pricing factor. Wider specialist schedules remain deferred.    |

## Gathering and broken equipment

| ID  | Approval date | Origin                                                 | Decision                                                       | Explanation                                                                                                                                                     |
| --- | ------------- | ------------------------------------------------------ | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B06 | 2026-09-26    | Existing documented default; user confirmed in tracker | Broken gear stays equipped until repaired or manually removed. | [Recorded choice](../project-tracker/actions.md); [equipment rules](../items-and-equipment.md). This confirms existing code, rather than adding a new mechanic. |

[T009 gathering feedback](../gathering-feedback.md#decisions-and-origin) records
the user's September 26 implementation request and the separate presentation
choices made to deliver it.

[T015 terrain height](../terrain-height.md#decisions-and-origin) records the
September 26 request to take the next queued item. Its table separates the
existing terrain rules from the assistant's raised-shelf layout and conservative
saved-property treatment.

## Safe sleep and recovery

[T026 independent wildlife](../independent-wildlife.md#decisions-and-origin)
records the next-ticket request, v12 compatibility choices and provisional
forest homes. The placement is an assistant implementation choice, not a
resolution of the broader W03 corridor-distance decision.

[T006 safe sleep](../safe-sleep.md#decisions-and-origin) records the September 26
request to make another ticket push. It separates the assistant's selection and
camera/home-validation changes from existing clock and wildlife balance rules.
It does not settle W03's broader habitat distances.

## Perk readiness feedback

[U009 and PR001](../perk-readiness.md#decision-and-origin) record the
2026-09-24 user approval of journal perk-readiness cues and the assistant's
derived-count implementation. Existing mastery selection rules remain in force.

## Existing authority and attribution limits

[U010 and CC001–CC005](../critique-continuation.md#decisions-and-origin) record
the 2026-09-26 user request to fix the current critique, the new 9/10 or five-round
stop rule, and separate assistant decisions for cleared-refuge choices,
practice-only magic rewards and evidence collection. The existing doubled map
and catalog remain authoritative. The user has not yet playtested this build.

The subsequent [U008 balance continuation](../combat-balance.md#decisions-and-provenance)
records the user's request to keep going and use a critique helper, separately
from assistant-authored pacing targets, measured numeric refinements and XP
boundary corrections. U007's approvals and historical review scores remain intact.

| Reference                                                                                                    | Evidence date                                                      | Origin                                                                           | Treatment                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Story master](../story-and-progression.md)                                                                  | Working draft dated 2026-09-08; original decision dates unverified | Existing documented rules; original authorship unverified                        | Regional versus age bosses, one incarnation per age, continuing soul, Auren's gate, finite rifts and permanent restoration predate this approval. Keep those rules; do not relabel them as newly invented by either participant. |
| [Existing explicit equipment clarification](../open-decisions.md#already-settled--do-not-reopen-by-accident) | Documented resolution dated 2026-09-13                             | User choice: Basic → Fine needs 20 XP; early armor repair uses one leather sheet | Retained by the campaign slice; not a new balance approval.                                                                                                                                                                      |

For later clarification, update the owning explanation and record any new
approval date here. Preserve stable IDs and links. A provisional tuning value
may be implemented as tuning; it must not be reported as a final user-selected
number. Unresolved narrative or systemic choices remain in the open register.
