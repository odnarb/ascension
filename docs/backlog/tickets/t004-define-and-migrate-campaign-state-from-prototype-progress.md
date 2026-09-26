# T004: Carry old progress into the campaign

- **Epic:** [E01: Persistence and migration safety](../epics/e01-persistence-and-migration-safety.md)
- **Status:** Complete — POC, 2026-09-24
- **Design notes:** [save-compatibility.md](../../save-compatibility.md#campaign-integration-requirements)
- **Needs first:** The regional checks in [T001](t001-extend-migration-fixtures-and-failure-coverage.md); that ticket owns the wider set of save examples.
- **Waiting on:** Nothing for the first playable campaign described in [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Later production content is separate.

## What works today

The local v8 update preserves recognized older progress and adds the journey, saved transition plan, life records, obligations, AI breakthrough, ascension, pursuit routes and restoration. Original saves and supported v7 checkpoints are backed up exactly. Unknown recovered formats are preserved but not converted.

V8 replaces the earlier regional-only v7 work. It includes the chosen descendant, a life summary that can be resumed after reload, actual upkeep payments, responsibility and pursuit progress.

## What to do

Add campaign save fields alongside the feature that needs them. Preserve prototype achievements and keep old stone/bronze markers as history; they must not be treated as completed campaign ages.

Back up the original before conversion and check repeated loads. The first delivery connects the regional progress in T020/T021 without waiting for every later campaign feature.

## Done when

- [x] Mastery, wealth, equipment, storage, family history, reputation and buildings survive. Bronze is not relabeled as a campaign age.
- [x] Regional liberation and its rewards stay completed without replay, while prototype accomplishments remain recorded.
- [x] The chosen descendant, transition stage and actual upkeep payment survive without being applied twice.
- [x] Old accomplishments without a new equivalent remain recorded. Conversion stops if it would discard or reinterpret them; undecided future mechanics do not block safe regional additions.

## How to check it

[Journey unit tests](../../../tests/unit/journey.test.ts), [large campaign flows](../../../tests/e2e/poc.spec.ts), and the regional, equipment and save tests cover this delivery. [POC test results](../../campaign-poc.md#delivery-and-validation) list the commands and outcomes for the current world and item catalog.

Use the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md) for later changes. These completed checks do not claim that future production content is finished.
