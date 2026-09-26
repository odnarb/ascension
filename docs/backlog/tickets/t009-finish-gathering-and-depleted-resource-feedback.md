# T009: Make gathering and used-up resources clearer

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Complete — first-pass gathering feedback, 2026-09-26
- **Design notes:** [world-interactions.md](../../world-interactions.md#gathering)
- **Needs first:** None
- **Waiting on:** None. New depleted-resource artwork is included in this pass.

## What works today

Gathering shows a progress bar, short work motions and matching chips, fragments or leaves. Cut trees leave stumps; mined rocks and picked plants stay visible until they recover. A nearby prompt shows the recovery time. The new art and behavior are described in the [implementation record](../../gathering-feedback.md).

## What to do

No remaining work in this ticket. Full character work animations remain separate from this first-pass feedback; human playtesting can guide later polish.

## Done when

- [x] Finishing a tree gather makes it fall away and leaves a stump. Depleted rocks and plants remain recognizable until they recover.
- [x] Wood chips, stone fragments and leaves match the work being done and grant no extra rewards.
- [x] Movement, damage, jumping, Escape and dialogs cancel unfinished gathering; loading never resumes it. Keep the base times: plants take 2 seconds, timber 5 seconds, and stone or ore 7 seconds. Keep the tool-speed formula and one wear charge per completed action.

## How to check it

The [verification record](../../gathering-feedback.md#verification) covers timing, tools, rewards, every interruption, saved recovery and browser appearance. Follow the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md).
