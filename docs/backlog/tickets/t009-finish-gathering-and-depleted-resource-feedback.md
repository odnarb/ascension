# T009: Make gathering and used-up resources clearer

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Blocked — gathering and depleted-resource artwork is missing
- **Design notes:** [world-interactions.md](../../world-interactions.md#gathering)
- **Needs first:** None
- **Waiting on:** Artwork for work actions and used-up resources; it is missing from the recovered assets. See [open decisions](../../open-decisions.md).

## What works today

Gathering already takes time and shows progress at the target in `src/scene.ts`. Tools already affect speed and wear in `src/equipment.ts`. Used-up resources rely on the current sprite treatment.

## What to do

Show clear chopping, mining and picking feedback, and make depleted resources easy to recognize until they recover.

## Done when

- [ ] Finishing a tree gather makes it fall away and leaves a stump. Depleted rocks and plants remain recognizable until they recover.
- [ ] Wood chips, stone fragments and leaves match the work being done and grant no extra rewards.
- [ ] Movement, damage, jumping, Escape and dialogs cancel unfinished gathering; loading never resumes it. Keep the base times: plants take 2 seconds, timber 5 seconds, and stone or ore 7 seconds. Keep the tool-speed formula and one wear charge per completed action.

## How to check it

Test gathering completion and every interruption, including reload, then inspect each work effect and depleted resource in the browser. Confirm rewards and tool wear still happen once. Follow the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md). This work is still planned.
