# Project tracker catalog

This file owns the tracker’s curated decision queue, follow-ups and selected
review. Individual ticket files continue to own delivery status. A proposal
listed here is not an implementation claim. Keep each table row on one line;
escape literal pipes as `&#124;` and line breaks as `&#10;`.

The **Origin** column records the source of an idea. Clicking an option records
the actor as **User** without reattributing the idea. Recorded approval is kept
in [actions](actions.md), awaiting reconciliation into the owning specification
and implementation. If canonical policy changes, update this queue too.

## Proposals

| ID  | Title                               | Question                                                                     | Context                                                                                                                                                                                                                             | Origin                         | Source                      |
| --- | ----------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | --------------------------- |
| B06 | Confirm broken gear stays equipped? | Should broken equipment stay in its slot until repaired or manually removed? | The documented provisional behavior uses zero contribution, retained identity and weight, and repair in place. Confirming it records policy rather than introducing a new mechanic. Read the current specification before choosing. | Documented provisional default | docs/items-and-equipment.md |

## Options

| Proposal | ID            | Label                    | Description                                                                               | Origin                         |
| -------- | ------------- | ------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------ |
| B06      | stay-equipped | Confirm current behavior | Keep broken gear equipped, identifiable and repairable; its stat contribution stays zero. | Documented provisional default |

## Followups

| ID  | Title                            | Description                                                                                                                               | Evidence                                                                                                                                                                                   | Requires human | Source                     |
| --- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- | -------------------------- |
| F04 | Gather first human play feedback | Record combat, crafting, perk timing, preparation effort, upkeep and wayfinding after the user plays, including help and failed attempts. | The user has not played yet. U011's sampled direct caster selected its second perk only after final victory; record whether player choices produce different timing and useful encounters. | yes            | docs/mechanics-playtest.md |

## Completed followups

These are completed bounded measurements, not claims of finished balance or
human acceptance. The [U011 work record](../nonhuman-followups.md) links their
methods, results and independent review. Current game rules remain unchanged.

| ID  | Completed  | Result                                                                                                                                                                                                                                                                                                   | Evidence                                                     |
| --- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| F01 | 2026-09-26 | Measurement answered: direct caster entered final Veyr at 56 magic XP, crossed 60 during the fight and selected Winter Grip after victory, leaving zero encounters for its use. Pacing remains a human-feedback question.                                                                                | [Earned magic timing](../magic-milestone-evidence.md)        |
| F02 | 2026-09-26 | Three fresh earned campaigns passed: Basic leather, Basic iron, and Fine iron with Steadfast. All retained armor identity and quality through permanent return/reload. Acquisition, practice XP, upkeep and wear are recorded; these samples do not establish optimal builds or universal affordability. | [Earned equipment evidence](../earned-equipment-evidence.md) |
| F03 | 2026-09-26 | Fully funded cottage plus three Basic gear identities preserved through three earned age victories and six reloads; exact 30-coin charges, zero preservation loss and ordinary axe wear retained. Savings effort reaches the vitality cap, so combat pressure is not a matched comparison.               | [Earned estate evidence](../earned-estate-evidence.md)       |

## Review

| ID   | Title                   | Date       | Source                          | Scope                                                                                                                                                                                                                                                                                                                                                           | Human testing |
| ---- | ----------------------- | ---------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| U013 | U013 compact-map review | 2026-09-26 | docs/reviews/u013-map-review.md | Map-specific review scored 9.1/10 (exact 9.14), meeting the 9/10 threshold. Existing 45×40 bounds retained; route hierarchy, junction signs and named destination tracking delivered. Road seams and sign overlap are nonblocking polish notes. U012 remains the earlier whole-alpha review; human wayfinding, production assets and wider regions remain open. | pending       |
