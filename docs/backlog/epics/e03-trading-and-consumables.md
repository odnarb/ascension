# E03: Trading and consumables

**Status:** Alpha delivery updated 2026-09-26; individual rows distinguish delivered Toren mechanics from deferred specialist content.

Complete the buy-or-craft preparation loop without changing catalog balance or inventing access rules.

**Authority:** [items-and-equipment.md](../../items-and-equipment.md). The [master](../../story-and-progression.md) and explicit later user decisions remain authoritative.

## Implementation tickets

| Ticket                                                                                                                                  | Status                                               | Dependencies     | Decision/evidence gates                    |
| --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ---------------- | ------------------------------------------ |
| [T011: Implement identity-safe equipment trade transactions](../tickets/t011-implement-identity-safe-equipment-trade-transactions.md)   | Complete — fixed-one Toren scope                     | T001             | B02 resolved 2026-09-24                    |
| [T012: Build quantity trade dialogs with stable focus](../tickets/t012-build-quantity-trade-dialogs-with-stable-focus.md)               | Complete — U012                                      | T011             | B05 resolved for alpha UI                  |
| [T013: Enable catalog potion consumption](../tickets/t013-enable-catalog-potion-consumption.md)                                         | Complete — 2026-09-24                                | None             | POC choices; see ticket for deferred scope |
| [T014: Populate specialist shops and approved opening access](../tickets/t014-populate-specialist-shops-and-approved-opening-access.md) | Partial — Toren delivered; wider specialists blocked | T011, T012, T013 | B03; B07; C01                              |

## Epic acceptance

Every child ticket's acceptance criteria must be satisfied, and integrated behavior must preserve the owning specification's rules. Decision-blocked or missing-art tickets remain open; fixtures or a single appearance cannot establish campaign, region or whole-cast completion. Reuse implemented foundations listed in the [baseline](../README.md#verified-baseline) and apply the [completion contract](../README.md#completion-contract).
