# U012: playable alpha

## Decisions and origin

| Date       | Origin                                                                   | Decision                                                                                      | Detail                                                                                                                                                                                                                                  |
| ---------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                                                             | Work through feasible tickets toward a workable alpha with workers and an independent critic. | Character design and animations are excluded from this pass.                                                                                                                                                                            |
| 2026-09-26 | Assistant implementation scope                                           | Keep the complete 45×40 campaign and prioritize T001, T007 and T012.                          | Save reliability, resumable construction and quantity trading improve the existing playable loop without inventing regional content or shop access.                                                                                     |
| 2026-09-26 | Assistant save-safety choice                                             | Advance the local save format to v11 for construction progress.                               | Preserve completed structures, every existing possession and exact pre-upgrade backups. Unsupported recovered formats remain T002.                                                                                                      |
| 2026-09-26 | Retained specification                                                   | Fields require 15 active seconds; cottages require 90, within two tiles.                      | Reserve materials once. Interruptions/reload pause work; E resumes. Sleep/calendar skips grant no work. No land purchase.                                                                                                               |
| 2026-09-26 | Assistant continuity mapping under the approved retained-investment rule | Carry unfinished sites and their exact reserved investment/progress across age transitions.   | Existing disclosed building upkeep applies; completion never repairs condition. Active work does not carry across transitions. Forge remains instant because no work duration is specified.                                             |
| 2026-09-26 | Assistant implementation choice; optional user preference requested      | Keep exhausted sale rows disabled until the shop session closes.                              | B05 permits resolution during UI implementation. Applied the stated default while the optional preference remains unanswered; preserve focus, independent pane scroll and exact counts. This is not attributed as a user-authored rule. |
| 2026-09-26 | Assistant quantity mapping                                               | Preserve existing three-item bundle prices and per-bundle rewards.                            | Buy defaults to one bundle/potion; sale defaults to the held maximum within 10,000 items. Equipment remains a single identified piece per transaction.                                                                                  |

The [story master](story-and-progression.md), [item rules](items-and-equipment.md)
and [construction contract](world-interactions.md#active-construction-and-crops)
remain authoritative. This is delivery scope and evidence, not a replacement
balance specification. The [U011 measurements](nonhuman-followups.md) remain
valid historical evidence; they do not settle human enjoyment or perk pacing.

## Alpha acceptance

- Existing characters load safely and retain possessions, mastery, deadlines and
  campaign state; failures never silently reset progress or replace backups.
- A player can reserve, work on, interrupt, save and resume a field or cottage.
  A completed cottage unlocks storage; completed fields begin their growth cycle.
- Purchases and sales have a visible exact quantity and total, atomic model
  validation, safe cancellation and stable keyboard/scroll behavior.
- The regional/age/final campaign and once-only preservation remain playable;
  new construction participates in persistence and narrative transitions safely.
- Ticket and epic statuses identify actual delivery and remaining scope.
  Unit, medium and large checks follow [the test-size policy](testing.md).
- An independent critic reviews the integrated result, with up to five fix/review
  rounds or a score of at least 9/10 for this bounded alpha scope.

## Scope retained for later

T008 gained functional progress/stage indicators using existing primitives;
its production artwork remains open. T006 now closes construction/sleep checks
while broader wildlife safety stays with its owning tickets. Unknown recovered
save layouts, regional height/chunk/content expansion, additional populations,
specialist pricing/access, transformed-skill content, a production ascended city,
and physical-device performance remain separate work with their existing gates.
Character/animation work stays deferred as requested. Human play feedback remains
F04 and is never synthesized from browser tests.

## Delivery and validation

| Ticket                                                                                                                                                    | Delivered                                                                                                                               | Remaining boundary                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| [T001](backlog/tickets/t001-extend-migration-fixtures-and-failure-coverage.md)                                                                            | Frozen recognized local save fixtures through v10; v11 migration, exact backups and failure/reload assurance.                           | Unknown recovered schemas stay T002; the v5 reconstruction is explicitly labeled. |
| [T007](backlog/tickets/t007-persist-reserved-construction-sites-and-active-progress.md)                                                                   | Reserved materials, active field/cottage work, pause/resume, crop timing, completed-cottage storage and retained unfinished investment. | No new forge duration, demolition/refund or business system.                      |
| [T012](backlog/tickets/t012-build-quantity-trade-dialogs-with-stable-focus.md)                                                                            | Existing offers gain exact quantity confirmation, atomic validation and stable rows/focus/scroll.                                       | Existing prices preserved; specialist schedules remain T014.                      |
| [T006](backlog/tickets/t006-implement-safe-one-day-sleep-with-independent-recovery.md), [T008](backlog/tickets/t008-show-construction-and-crop-stages.md) | Sleep gives no active work; functional saved construction/crop stages render.                                                           | Wider independent wildlife safety and final stage artwork remain staged.          |

Validation on 2026-09-26:

| Size / check                 | Evidence                                                                                           | Result                                                                                                                                                                                                         |
| ---------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit                         | Full `vitest run`                                                                                  | 398 checks across 27 files pass, including 56 compatibility cases, 25 quantity cases and 8 focused construction cases.                                                                                         |
| Medium                       | Tracker HTTP/Markdown integration                                                                  | 4 checks pass against isolated local fixtures.                                                                                                                                                                 |
| Large — saves                | `save-compatibility.spec.ts`                                                                       | 2 pass: migration followed by menu crafting/equipping and three reloads; invalid newest save blocks fallback.                                                                                                  |
| Large — construction/storage | `construction.spec.ts`, `possessions.spec.ts`                                                      | 5 pass: actual 15/90-second work, interruption/reload/manual resume, first crop growth, storage and saved visual stages.                                                                                       |
| Large — quantity             | `quantity-trading.spec.ts`                                                                         | 3 pass at 1440×900 and 900×700, including all cancel paths, invalid/stale input, duplicate submission and retained focus/scroll. Included again in the broader regression batch.                               |
| Static / production          | TypeScript, ESLint, game and tracker Vite builds                                                   | Pass.                                                                                                                                                                                                          |
| Large — game regression      | `equipment`, `fantasy-ui`, `game`, `map-layout`, `mastery-market`, `poc`, `quantity-trading` specs | All 52 pass, including the full prepared regional → three age guardians → AI → ascension → Veyr → permanent return/reload campaign. Together with saves/construction above: 59 distinct passing game checks.   |
| Large — earned purchase      | `fresh-purchase.spec.ts`                                                                           | 1 pass in 1.9 minutes: new character gathers and sells goods, buys gear, wins regional/first age encounters, selects earned perks and reloads the retained build. Total distinct game checks in this pass: 60. |
| Large — tracker              | Isolated tracker browser suite                                                                     | All 8 pass. Live read-only catalog check also confirms T001/T007/T012 complete, U012 selected, and only unresolved B06 in the proposal queue.                                                                  |

Browser fixtures use isolated storage. The full prepared campaign regression
earns its victories through controls but starts with supplied possessions; it
does not replace the prior fresh earned measurements or future human feedback.
Construction stage captures likewise use prepared saves for presentation;
separate elapsed-time tests establish actual work. Earlier field attempts were
excluded after a development hot reload and a test-driver harvest-range error;
the corrected stable run passes.

The independent [alpha critique](reviews/u012-alpha-review.md) scores the bounded
alpha **9.1/10**, with the retained map **8.8/10**. No blocking finding remains in
that reviewed scope; the loop stops after one scored candidate, meeting the 9/10
threshold. Human acceptance and broader production scope remain open.
The subsequent [U013 map pass](map-wayfinding.md) improves route clarity and
scores 9.1/10 under its own map-specific rubric. The U012 scores above remain
historical; the new map work does not re-score the complete alpha.
A separate fresh visual review checked the new
shop controls; its exit-label finding was corrected and independently scored
**resolved — ship at fix scope** against refreshed captures. Existing design documents
were retained. Their older brass-gradient description differs from the game's
existing green material primary buttons; this preexisting documentation drift
was recorded without redesigning the established interface.
