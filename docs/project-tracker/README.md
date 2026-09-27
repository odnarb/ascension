# Ascension project tracker

The local **Chapter desk** tracker reads the project's Markdown documents. Browse
nine category tiles or the consolidated Work queue, see what each ticket needs and what already works, read source documents,
review critique follow-ups, and record decisions, priorities and notes.

## Run and use

Run `npm run tracker`, then open [the project ledger](http://127.0.0.1:5174/).
The game continues on port 5173. Node and dependency prerequisites are in the
[repository README](../../README.md#run-locally). This is a local development tool.
`npm run tracker:build` verifies the bundle; static output alone does not include
the Markdown write service.

- **Work queue:** see unfinished tickets from every area and active critique
  follow-ups in one prioritized list. Filter, open source documents, and use
  **Prioritize next** or **Defer** without leaving the list. Completed work is
  available in the Show filter. [Ordering and source ownership](work-queue.md)
  explain what the queue does and what it does not infer.
- **Overview:** select a category and ticket. See what to do, what works today,
  what needs to happen first and the checks for finishing. Large categories have filters.
- **Decisions:** read the proposal and source, select an option, add an optional
  note, and press **Record decision**. Changing a radio choice alone saves nothing.
  **Request revision** records a reason for revisiting the proposal.
- **Review notes:** inspect the selected game critique's scope and follow-ups.
  Its scores are not project completion percentages or a rating of this tracker.
- **Plan this work:** prioritize, defer, or add notes to tickets and follow-ups.
  Planning actions never mark delivery complete.
- **History:** inspect saved actions, dates, actor, idea origin and source path.
- **Refresh documents:** load external Markdown edits. A stale write preserves
  the draft and requires **Reload and review**, followed by another explicit save.
  Unsaved drafts survive page navigation but not browser reloads.

## Source ownership

**Ticket wording update — September 26, 2026:** at the user's request, all 62
tickets now use shorter titles and plain explanations. The tracker shows the
task first, followed by what works today, prerequisites and completion checks.
Older ticket headings still load. Ticket IDs, statuses, dependencies, checkbox
states, original links and saved user actions are preserved. The selected
map review's score also now displays correctly with its newer heading format.

Verification: 23 focused unit checks, four medium API checks and all eight
tracker browser checks pass. The navigation case was rerun after the final
wording and score correction. TypeScript, lint and the tracker build pass;
desktop and mobile ticket captures were reviewed. No game mechanics changed.

| Information                                           | Source of truth                                            |
| ----------------------------------------------------- | ---------------------------------------------------------- |
| Delivery status, dependencies, scope                  | Individual [ticket files](../backlog/tickets/)             |
| Category membership                                   | Ticket Epic fields and [epic documents](../backlog/epics/) |
| Proposals, options, follow-ups, selected review       | [catalog.md](catalog.md)                                   |
| User decisions, priorities, notes, dates, attribution | [actions.md](actions.md)                                   |
| Game policy                                           | Owning specification linked from the catalog or ticket     |

The tracker warns when an epic summary disagrees with its individual ticket files.
The ticket's state wins. Historical ticket boundaries remain labeled as historical.
Recorded approval still needs reconciliation into the specification and implementation;
the ledger does not silently rewrite game policy. Idea origin remains separate
from the user who records the action.

## Local service

- `GET /api/tracker` returns the catalog, document revision and write token.
- `GET /api/tracker/document?id=...` reads an allowlisted source document.
- `POST /api/tracker/actions` validates the revision, token, same-origin request
  and loopback connection before recording an action.

Changed documentation rejects stale actions with HTTP 409. Writes are serialized
within the running service and replace the ledger atomically. Source rendering
escapes raw HTML and links only allowlisted documents. Arbitrary paths and symlink
escapes are rejected. Test decisions are written only to isolated temporary fixtures.

## Verification — 2026-09-27

The consolidated Work queue adds cross-category filtering and inline priority
actions using the existing Markdown ledger. All 38 focused tracker unit checks,
four medium checks and 13 browser checks pass. TypeScript, lint and the tracker
build pass. The independent view review scored **9.2/10**, with both findings
resolved. [Queue decisions and verification](work-queue.md) record this scope;
the evidence below describes earlier tracker work.

## Earlier verification — 2026-09-26

U012 revalidation: all eight tracker browser checks and four medium checks pass
after T001/T007/T012 completion and B05 resolution. The full local unit suite now
passes 398 checks; game and tracker builds, TypeScript and ESLint also pass.
[Alpha validation](../alpha-readiness.md) records this later evidence separately
from the tracker interface's original review below. Historical decision tests
use guarded temporary fixtures; they do not reopen completed live tickets.

The independent finish critique scored the tracker **9.2/10 overall**: visuals
9.1, clarity 9.2, tracking 9.3. All four reported findings were resolved; the final
disposition is **Ship** within the reviewed local-tool scope.

| Size / check  | Command                                          | Result                                                                                                              |
| ------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Unit          | `npm run test:unit`                              | 309 passing across 24 files, including 13 tracker service and 8 Markdown renderer tests                             |
| Medium        | `npm run test:medium`                            | 4 passing: API integration, validation, access checks, errors and persistence                                       |
| Large         | `npm run test:tracker:large`                     | 8 passing: browser navigation, persistence, conflicts, source updates, accessible errors, keyboard and mobile paths |
| Static        | `npm run typecheck`; `npm run lint`              | Passed                                                                                                              |
| Build         | `npm run tracker:build`; `npm run build`         | Tracker and game bundles passed                                                                                     |
| Visual review | Desktop/mobile captures and independent critique | [Findings and final disposition](../reviews/tracker-interface-review.md)                                            |

Medium tests use in-memory HTTP streams and temporary documents. Large tests
start a separate loopback service and real Chromium against copied documents,
with guarded fixture cleanup. No external service is required during execution.
See the [test-size policy](../testing.md#project-tracker-coverage).
Automated checks do not replace the user's future game playtesting or tracker feedback.

[Implementation decisions](implementation.md) preserve dates and attribution.
The earlier [mockup review](../reviews/tracker-mockup-review.md) is historical evidence.
