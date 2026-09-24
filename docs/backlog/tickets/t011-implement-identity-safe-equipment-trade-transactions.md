# T011: Implement identity-safe equipment trade transactions

- **Epic:** [E03: Trading and consumables](../epics/e03-trading-and-consumables.md)
- **Status:** Complete for U007 fixed-one equipment scope; broad quantity/material dialogs remain T012
- **Requirement source:** [items-and-equipment.md](../../items-and-equipment.md#trading)
- **Dependencies:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Decision/evidence gates:** B02 resolved by user approval on 2026-09-24; [approved market contract](../../items-and-equipment.md#u007-equipment-market--2026-09-24).

## Current boundary

U007 adds Toren equipment purchases and carried-UID resale beside the unchanged
resource bundles. Each equipment transaction transfers one piece. The approved
catalog replenishes without saved stock counts; finite stock and broad quantity
dialogs are deferred rather than invented as release gates.

## Implementation scope

Implement fixed-one equipment purchases and UID-based equipment sales with proximity/trust validation, using the approved price-quality multiplier. Broader quantity purchases remain T012.

## Acceptance criteria

- [x] Apply the documented symbolic equipment valuation, approved multiplier and Toren's 60%/75% sale and 125% buy rounding rules exactly.
- [x] New purchased equipment is Basic/100%; selling a UID clears its slot and never sells stored or nonexistent gear.
- [x] Reject insufficient coin, invalid quantities, absent proximity/trust and duplicate sales without partial mutation. Equipment quantity is exactly one; carried plus stored pieces are capped at 10,000.
- Finite stock and broad material-quantity sales are deferred under the approved first-pass scope; no unapproved stock gate is claimed implemented.

## Validation and completion

Validation follows the [shared completion contract](../README.md#completion-contract): focused model checks, browser transaction flows and save preservation for persistent changes. Completed evidence is recorded below.

U007 validation: 18 dedicated trade unit tests plus reducer integration checks
and large quote/confirmation/resale/reload tests pass. A fresh earned-wealth
purchase route also passes through the first two bosses. See the
[current ledger](../../mechanics-quality.md#current-verification) for the complete run status.
