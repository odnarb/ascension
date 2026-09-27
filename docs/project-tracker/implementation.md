# Project tracker implementation

## Decisions

| Date       | Origin                                                      | Decision                                                                       | Detail                                                                                                                      |
| ---------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User original request                                       | Build a fantasy tracker with category tiles, drill-downs and decision buttons. | Run locally and obtain an independent visuals, clarity and tracking critique against 9/10.                                  |
| 2026-09-26 | Assistant recommendation, explicitly selected by user       | Markdown is the source of truth.                                               | Ticket files own delivery; a dated, attributed Markdown ledger owns user actions. No SQLite database.                       |
| 2026-09-26 | User selected from offered approaches                       | Create image mockups first.                                                    | Three compositions saved under `.impeccable/mocks/decision/`.                                                               |
| 2026-09-26 | Assistant composition proposal, explicitly selected by user | Implement Chapter desk.                                                        | User selected `chapter-desk` on the image decision page: category tiles beside a parchment reading pane, stacked on mobile. |
| 2026-09-26 | Assistant implementation choice under the tracker request   | Separate delivery, planning and recorded approval.                             | Prioritizing work or approving a proposal does not assert implementation or testing is complete.                            |
| 2026-09-26 | Assistant implementation choice under the tracker request   | Reject stale writes and preserve drafts for review.                            | Require refresh, review and explicit retry after a document revision conflict.                                              |

## Delivered scope

The September 27 [work queue](work-queue.md) adds one consolidated view across
all ticket categories and active critique follow-ups. It reuses the existing
catalog, priority ledger and write endpoint. Category pages and source-owned
delivery states remain available. That continuation owns its dated choices,
ordering rules and verification, separately from the original checkpoint below.

The interface and local service read nine epics and 62 individual tickets, with
two proposals and four game-review follow-ups at this checkpoint. Counts and
states come from the documents at runtime. Source reading, ticket details,
planning controls, decision choices and audit history are working.

The service reports stale epic summaries and preserves original ticket boundaries
as historical scope when appropriate. Actions carry a UTC timestamp, user actor,
idea attribution and source path in [actions.md](actions.md). Source policy and
test evidence remain separate from those records.

The tracker uses the user-selected composition, the game's forest/brass/paper
palette, a generated parchment surface, locally bundled Alice headings and
semantic HTML controls. The game is unchanged by this slice. The paper retains
its exact generation prompt in PNG metadata; the font license ships beside the font.

## Evidence and limits

- [Usage and source ownership](README.md) define the local write behavior.
- [Interface critique](../reviews/tracker-interface-review.md) records scores,
  material fixes and final disposition.
- [Mockup critique](../reviews/tracker-mockup-review.md) preserves static evidence;
  its preferred option did not override the user's Chapter desk selection.
- [Test sizes](../testing.md#project-tracker-coverage) distinguish unit checks,
  API integration and isolated browser E2E.
- [Design system](../../DESIGN.md) and `.impeccable/surfaces/tracker-index-html.md`
  record visual rules and the surface contract.

This is a local single-user planning tool. It records decisions without automatically
rewriting arbitrary specifications, implementing approved work or certifying human
playtesting. There is no account service, cloud synchronization or SQLite migration.
