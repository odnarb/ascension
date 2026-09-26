# Tracker interface finish review

Date: 2026-09-26. Reviewer: independent finish-review agent. Target: `tracker/index.html` and the local Ascension project tracker. Method: independent screenshot, source, and test review, followed by verification of the four reported findings; no browser session or detector rerun by this reviewer. This is an assessment of the tracker, not a rating of the game. Final disposition: **SHIP within the reviewed local-tool scope**.

## 1. Evidence and scope

Reviewed the approved Chapter desk composition at `.impeccable/mocks/decision/chapter-desk.png`, the direction contract at `.impeccable/surfaces/tracker-index-html.md`, `PRODUCT.md`, `DESIGN.md`, and Impeccable's craft floor. Inspected every supplied fresh capture: `comp-size.png` (1536 × 1024), `desktop.png` (1440 × 1000), `compact.png` (1280 × 900), `mobile.png` (390 × 844 viewport, full page), `decisions.png`, `mobile-decisions.png`, `ticket.png`, and `review.png` under `.impeccable/review/`.

Also inspected the final comp comparison, its side-by-side image, and the category-heading, review-score, and POC-status region images. The reported 87% pixel similarity describes image similarity; it is not a quality score. The Alice heading differs from the generated reference's exact letterforms, but the self-hosted face, scale, material, proportions, and visual hierarchy make a coherent implementation of the selected direction. Removing duplicated eyebrow labels and replacing invented reference wording with source-grounded wording are appropriate changes.

Read `tracker/src/main.ts`, `style.css`, and `markdown.ts`; the tracker server and types; the Markdown catalog and empty real actions ledger; and the tracker unit, API, and browser tests. The build agent reports all 309 repository unit tests, 4 medium API tests, 5 isolated browser tests, repository lint/typecheck, and the game and tracker production builds passing. Those results were not rerun by this reviewer. The browser tests specifically cover 9 areas/62 tickets, source navigation, attributed Markdown decisions, persisted history, unchanged delivery status, stale-revision draft retention and explicit retry, escaped text, keyboard navigation, and mobile overflow. Test decisions use temporary fixtures; the actual user ledger remains empty.

For the scoped verification, re-inspected all eight refreshed principal captures listed above, the changed implementation, the added browser assertions, and the new `error-mobile.png` and corrected `error-load.png` captures. The build agent reports the expanded **8/8 browser tests passing**, including changed review metadata and ticket statuses, removed F01, visible focused validation/API errors, retained drafts, initial-load/refresh recovery, readable Retry styling, and non-JSON error fallback. Final lint, typecheck, and tracker build also pass. The last targeted correction was confined to initial-load recovery contrast and fallback messaging; it did not trigger another broad design pass. `DESIGN.md` now records the approved tracker extension, actual Alice font, tokens, states, and raster provenance. The build agent reports one shipping raster and no missing provenance records.

The review covers a local first-pass development tool. It does not claim public multiuser readiness, a human usability study, exhaustive assistive-technology validation, or new game-quality evidence. Empty/history, source-load, save-error, and conflict paths were inspected in code and tests; the supplied visual captures show the principal content views rather than every transient state. The prior mechanical detector was supplied as advisory evidence and was not rerun.

## 2. Scores

| Dimension | Score      | Assessment                                                                                                                                                                                                                                                                                       |
| --------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Visuals   | **9.1/10** | The forest, brass, parchment, category index, bookmark selection, and open reading pane form a distinctive and consistent workspace. Desktop retains the selected proportions; mobile keeps readable hierarchy and practical control sizes. Dark-surface focus and Retry contrast are corrected. |
| Clarity   | **9.2/10** | Bounded delivery, review scope, decision origin, and pending specification reconciliation are explicit. Document errors identify the repair need, and failures visibly return keyboard focus to an error summary.                                                                                |
| Tracking  | **9.3/10** | The Markdown ledger, attribution, revision check, atomic replacement, history, preserved drafts, and refreshed source-owned facts are well designed and meaningfully tested.                                                                                                                     |
| Overall   | **9.2/10** | Meets the requested 9/10 floor for this local first-pass tracker. All four reported findings are resolved within the verified scope.                                                                                                                                                             |

Initial scores were visuals 9.1, clarity 8.8, tracking 8.8, overall 8.9. The increases follow the verified source-update and recovery fixes; they are not a completion percentage or a game rating.

## 3. Material findings and verification, ordered

All four findings below are **resolved**. Original observations are retained to make the review and its closure auditable.

1. **[P2] Several visible facts can contradict refreshed Markdown.** In the inspected `tracker/src/main.ts`, the masthead embeds `U010 mechanics review · Sep 26` while the score comes from `catalog.review`; the Review notes footer asserts that T001 is ready and T007 is queued; and every category embeds the F01 magic-timing text and link. `catalog.review.id/date/title`, current ticket states, and the authored follow-up records already exist. A later review, changed ticket status, renamed follow-up, or removed F01 can therefore make the page internally inconsistent even after Refresh documents. Render the masthead from review metadata, render or remove the ticket-status sentence using current tickets, and make the callout use a present authored follow-up or a useful fallback. The current displayed values agree with today's source; the defect is the repeatable update behavior, not an invented present discrepancy.

   **Resolved:** The masthead and review date now use catalog metadata. Related backlog links display the actual ticket title/status. The category callout uses a present catalog follow-up and disappears if none exists. The new isolated browser test changes the review/title/date and T001/T007 statuses and removes F01 before refreshing; the assertions verify the new values and absence of the missing link. Refreshed desktop/mobile captures preserve the hierarchy.

2. **[P2] Failed actions lose the user's keyboard position and may hide the error above the viewport.** `save()` replaces the whole application through `render()` for empty-choice, empty-note, API, and conflict errors. Focus restoration only handles an element with an ID; the triggering submit/action buttons have none. The error container has `role="alert"` but no explicit focus target. Consequently the focused button is removed, and long mobile forms leave the new top-of-pane error outside the visible area. Preserve a useful focus destination and reveal the error, ideally an error summary linked to the invalid field or the required recovery control. Retain the existing draft. The existing tests verify error text and draft preservation but do not assert focus/visibility after these failures.

   **Resolved:** The error summary has a stable ID and programmatic focus target. `focusError()` focuses it and scrolls it into view for validation, save, and load failures. The mobile capture shows the error at the visible reading edge, and new keyboard tests assert focus and visible geometry after empty-note and rejected-save cases while retaining the note. The code applies the same recovery to empty-choice and revision-note validation. Existing stale-write tests still require an explicit reload/retry and preserve the choice/draft.

3. **[P2] Initial-load failures discard actionable document-repair information.** `load()` converts every non-OK response into “The project documents could not be loaded.” The API already distinguishes invalid catalog rows, damaged ledger rows, and missing catalog sources, but their safe recovery messages never reach the page. Repeating Retry cannot repair malformed Markdown, and the interface does not identify that repair is needed. Display the safe API error message for document failures, escape it as other UI text is escaped, and keep retry available. Preserve a generic fallback for unreadable/non-JSON responses and internal errors.

   **Resolved:** Safe API repair text is shown and escaped on initial load and refresh. Non-JSON responses receive a plain recovery message instead of parsing details. The first verification capture exposed a nearly invisible Retry label (approximately 1.19:1 contrast) and weak dark-surface focus; these were corrected within this same recovery finding. The replacement `error-load.png` shows readable light text, a clearly separated Retry action, and brass keyboard focus. Tests assert the Retry color, outline, at least 24px of separation, recovery after retry, retained refresh drafts, and absence of raw HTML/SyntaxError text for a non-JSON 500 response.

4. **[P2] The footer focus indicator is too weak on its dark surface.** The global `:focus-visible` color is `#176273`; its contrast against the footer background `#091817` is approximately **2.63:1**. Header and category controls already override this with light brass, but footer links and Refresh documents do not. Extend the dark-surface focus treatment to the footer. Body/help text and status badges checked from the declared palette retain strong contrast; this is a specific focus-ring issue rather than a general readability problem.

   **Resolved:** The footer now uses `#ffe0a2` focus on `#091817`, approximately **14.23:1**. The computed-style browser assertion verifies the brass 3px outline. The initial-load error page now receives this same dark-surface focus treatment.

## 4. Required fixes and optional future work

No required interface fixes remain from this review. The requested tracker token/provenance text is now in `DESIGN.md`; sidecar validation belongs to the build agent's final documentation handoff rather than a claim made by this screenshot review.

Optional future work, outside the first-pass acceptance gate:

- If the project grows, add an explicit category-to-follow-up relationship so a global follow-up does not look category-specific.
- Replace the stretched parchment background with border slices if much longer documents become common; the present mobile reading pane is readable, but very long pages stretch the ornamental border.
- Add unscheduled/reset-priority behavior if the two current planning actions prove insufficient. Do not infer delivery changes from those actions.
- Human playtest completion needs an explicit future source contract: the current catalog deliberately accepts only `pending`. Recording a planning note is correctly insufficient evidence to change that state.

## 5. Disposition

**SHIP within the reviewed local-tool scope.** The approved Chapter desk direction is preserved, all four findings are resolved, and visuals, clarity, and tracking each meet the requested 9/10 floor. This is a scoped finish verdict based on the inspected captures, source, and reported tests; it does not claim a fresh exhaustive accessibility audit or human usability study. No redesign, further broad visual iteration, or detector rerun is warranted.

Questions skipped: this independent finish review has a concrete approved direction and a defined verification request; the required fixes do not need another product decision.
