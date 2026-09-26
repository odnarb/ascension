# T012: Build quantity trade dialogs with stable focus

- **Epic:** [E03: Trading and consumables](../epics/e03-trading-and-consumables.md)
- **Status:** Complete — 2026-09-26; U012 existing Toren offers
- **Requirement source:** [items-and-equipment.md](../../items-and-equipment.md#trading)
- **Dependencies:** [T011](t011-implement-identity-safe-equipment-trade-transactions.md)
- **Decision/evidence gates:** B05 resolved during UI implementation; [dated origin and scope](../../alpha-readiness.md). No new prices or specialist stock inferred.

## Current boundary

Resource bundles and potion purchases now open exact quantity confirmation.
Buy defaults to one bundle/potion; sales default to the held maximum within
10,000 items (3,333 three-item bundles). Equipment retains fixed-one UID trades.
Exhausted goods and sold pieces stay disabled until the shop session ends.
This is an assistant UI choice under the alpha request, not a separate user approval.

## Implementation scope

Extend current menus with quantity selection and individual equipment sales rather than rebuilding the fantasy UI.

## Acceptance criteria

- [x] Buy defaults to one and is affordability-limited; sell defaults to held maximum within the transaction cap; totals exactly match model results.
- [x] Cancel, Escape and backdrop close the draft without spending; trade panes retain independent scroll/focus and fixed viewport height.
- [x] Exhausted rows stay disabled; repeated transactions retain useful focus and cannot duplicate a completed draft.

## Validation and completion

25 focused unit checks in `tests/unit/resource-trading.test.ts` pass: old
per-bundle Human XP rounding, race/perk prices, caps, exact balances, prototype
offer names, atomic invalid/stale inputs, numeric saturation and Toren proximity.
Three large checks in `tests/e2e/quantity-trading.spec.ts` pass at 1440×900 and
900×700: defaults/totals, input validation, repeated submission, disabled rows,
predictable focus, separate scroll, all cancellation paths and stale funds/range.
Existing earned-route helpers explicitly confirm one bundle, retaining their
original economic assertions rather than accidentally selling the new maximum.

The independent alpha review and broader regression results live in
[U012](../../alpha-readiness.md). Specialist catalogs, finite merchant inventory
and unrelated future pricing rules remain outside this ticket's delivered scope.
