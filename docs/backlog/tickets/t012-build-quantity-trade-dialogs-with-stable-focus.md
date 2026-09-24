# T012: Build quantity trade dialogs with stable focus

- **Epic:** [E03: Trading and consumables](../epics/e03-trading-and-consumables.md)
- **Status:** Blocked — decision/evidence
- **Requirement source:** [items-and-equipment.md](../../items-and-equipment.md#trading)
- **Dependencies:** [T011](t011-implement-identity-safe-equipment-trade-transactions.md)
- **Decision/evidence gates:** B05. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

src/ui.ts provides the existing resource trade view and inventory equipment details.

## Implementation scope

Extend current menus with quantity selection and individual equipment sales rather than rebuilding the fantasy UI.

## Acceptance criteria

- [ ] Buy defaults to one and is affordability-limited; sell defaults to held maximum within the transaction cap; totals exactly match model results.
- [ ] Cancel, Escape and backdrop close without spending; trade panes retain independent scroll/focus and fixed viewport height.
- [ ] Implement the explicitly resolved exhausted-row treatment and verify repeated transactions do not jump focus or duplicate sales.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
