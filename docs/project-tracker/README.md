# Ascension project tracker

The tracker is in preparation. Its Markdown service and three image mockups are
ready; the user-selected layout and web interface are still pending. See the
[implementation checkpoint](implementation.md) and [mockup critique](../reviews/tracker-mockup-review.md).

## Source ownership

| Information                                             | Source of truth                                             |
| ------------------------------------------------------- | ----------------------------------------------------------- |
| Ticket delivery status, dependencies, scope             | Individual files in [backlog/tickets](../backlog/tickets/)  |
| Category membership                                     | Ticket Epic fields and [epic documents](../backlog/epics/)  |
| Curated proposals, options, follow-ups, selected review | [catalog.md](catalog.md)                                    |
| User decisions, priorities, notes, dates, attribution   | [actions.md](actions.md)                                    |
| Game policy                                             | Owning game specification linked from the catalog or ticket |

The ledger records a decision without silently rewriting the game specification.
An accepted proposal still needs specification reconciliation and implementation.
Priorities and notes do not change a ticket's delivery status or acceptance tests.

## Local service

`npm run tracker` starts Vite and the API on `http://127.0.0.1:5174`.
The API currently works; the root page will be added after mockup selection.
The game continues on port 5173. The tracker is a local development tool,
not a publicly hosted application.

- `GET /api/tracker` returns the current catalog, document revision and write token.
- `GET /api/tracker/document?id=...` reads an allowlisted source document.
- `POST /api/tracker/actions` records a validated action using the revision and
  token, same-origin request, and loopback connection.

Changed documentation rejects a stale action with HTTP 409. Writes are serialized
within the running service and replace the ledger atomically. Refresh and review
the changed source before retrying; never automatically retry a stale decision.

## Verification — 2026-09-26

| Size / check                  | Command                                               | Result                                                                                                              |
| ----------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Unit                          | `npm run test:unit -- tests/unit/tracker.test.ts`     | 13 passing; parsing, validation, attribution, conflicts, persistence, isolated temporary documents                  |
| Medium                        | `npm run test:medium`                                 | 4 passing; request/response handler, headers, origin/token checks, body limits, source access and filesystem errors |
| Large                         | Pending interface implementation                      | No tracker browser E2E result is claimed                                                                            |
| Static                        | TypeScript and targeted ESLint                        | Passed                                                                                                              |
| Local integration observation | GET from the running service against actual repo docs | 9 categories, 62 tickets, 2 proposals, 4 follow-ups, U010 9.1/10, map 8.8/10; live action ledger remained empty     |

Medium tests use in-memory HTTP streams and temporary filesystem fixtures. They
exercise component integration without external network calls. The actual local
service observation was read-only. See the project [test-size policy](../testing.md).
