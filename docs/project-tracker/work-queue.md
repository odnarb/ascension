# Work queue

## Decisions and origin

| Date       | Origin                          | Decision                                                                | Detail                                                                                                                                       |
| ---------- | ------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-27 | User request                    | Add a consolidated, prioritized dashboard view tied to the docs.        | Keep the existing category view and use Impeccable for the page layout.                                                                      |
| 2026-09-27 | Assistant implementation choice | Use one wide parchment list for tickets and active critique follow-ups. | Keep title, area, delivery state and requirements together. Search and filters narrow the same list.                                         |
| 2026-09-27 | Existing user-approved policy   | Markdown remains the source of truth.                                   | Ticket files own delivery and prerequisites; the catalog owns active follow-ups; the action ledger owns Next and Deferred choices.           |
| 2026-09-27 | Assistant implementation choice | Show priority groups without inventing an exact rank.                   | Prioritized next, other open work, deferred, then completed. Completed work is hidden by default, even when it retains an older Next choice. |

## How to use it

Open **Work queue** in the dashboard navigation. It combines all project areas
and active critique follow-ups. Search by title, ID, area or requirement; filter
by project area or show only prioritized, waiting, deferred or completed work.
**Clear filters** returns to all unfinished work, including deferred items.

Use **Prioritize next** or **Defer** on a row to record a dated entry in
[actions.md](actions.md). These controls change planning priority only. They
cannot complete a ticket, resolve a decision or mark human testing finished.
Open a title for details or **Read source** for its owning Markdown file.
Returning from details keeps the queue filters during the current visit.

## Source ownership and order

The view uses the same catalog as category pages; there is no second backlog
or database to keep in sync. Editing a ticket and choosing **Refresh documents**
updates both views. Browser reload also rereads the docs. Existing conflict
protection applies to queue priority buttons.

Within each planning group, items needing source review, an unfinished
prerequisite or human feedback follow the remaining work.
IDs provide a stable tie-break, not a business rank. A blocked item marked Next
stays visibly blocked. Completed tickets always belong with completed work,
regardless of their older priority. Active follow-ups come from [catalog.md](catalog.md);
completed follow-ups and decision proposals retain their existing dedicated views.

The saved choices have no numbered order. This view does not pretend that ticket
IDs are priority scores or that absence of a detected blocker proves readiness.
Read the delivery state and owning requirements before starting work. Nonempty
requirement text is flagged for review unless it exactly matches an established
no-gate phrase; the tracker does not interpret prose as approval.

## Verification

Verified on 2026-09-27:

| Size / check     | Result                                                                                                                                          |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit             | 38 passing across three tracker files, including 15 new queue cases for ordering, prerequisites and source boundaries. No external network use. |
| Medium           | Four passing Markdown API integration checks.                                                                                                   |
| Large            | 13 passing browser checks: eight existing tracker cases and five new queue cases.                                                               |
| Static and build | TypeScript, repository lint and the tracker production build passed.                                                                            |
| Layout           | Mechanical scan found no issues. Desktop, compact desktop and mobile captures were reviewed.                                                    |

Browser checks cover filtering, source and detail navigation, priority persistence,
completed work with an older priority, keyboard controls and responsive layout.
They use isolated copies of the documents; checks confirmed that the live action
ledger and ticket were unchanged. See [test sizes](../testing.md).

The [independent review](../reviews/tracker-work-queue-review.md) scored the view
**9.2/10 overall**: visuals 9.1, clarity 9.2 and tracking 9.3. Both reported issues
were fixed, with no required fixes remaining. This is a review of the local
tracker view; the game's human playtesting remains pending.
