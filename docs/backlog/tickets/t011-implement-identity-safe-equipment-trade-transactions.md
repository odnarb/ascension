# T011: Implement identity-safe equipment trade transactions

- **Epic:** [E03: Trading and consumables](../epics/e03-trading-and-consumables.md)
- **Status:** Blocked — decision/evidence
- **Requirement source:** [items-and-equipment.md](../../items-and-equipment.md#trading)
- **Dependencies:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Decision/evidence gates:** B02. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

Current model offers resource trades through TRADE_RECEIPTS; no equipment buy/sell transaction path exists.

## Implementation scope

Add model-level quantity purchases and UID-based equipment sales with proximity/trust validation. Resolve price-quality multiplier before shipping valuations.

## Acceptance criteria

- [ ] Apply the documented symbolic equipment valuation, approved multiplier and Toren's 60%/75% sale and 125% buy rounding rules exactly.
- [ ] New purchased equipment is Basic/100%; selling a UID clears its slot and never sells stored or nonexistent gear.
- [ ] Reject insufficient coin/stock, invalid quantities, absent proximity/trust and duplicate actions without partial mutation; cap sales at 10000 and unique equipment at one.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
