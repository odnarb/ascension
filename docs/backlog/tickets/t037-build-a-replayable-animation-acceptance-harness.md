# T037: Build a replayable animation acceptance harness

- **Epic:** [E09: Appearance and animation acceptance](../epics/e09-appearance-and-animation-acceptance.md)
- **Status:** Ready
- **Requirement source:** [art-and-animation.md](../../art-and-animation.md#required-animation-review)
- **Dependencies:** None
- **Decision/evidence gates:** None for this bounded scope.

## Current boundary

Walking/combat unit tests exist, but the documented test:animations command and full appearance audit are absent.

## Implementation scope

Add a deterministic review harness around current renderers, with absent appearance/action cases explicitly reported as missing.

## Acceptance criteria

- [ ] Capture front/rear/mirrored cycles and action transitions through actual movement at game scale and enlarged scale; include references, origins and fixed scales.
- [ ] Review alternating biped contacts, all quadruped legs, rabbit takeoff/landing, facing, complete anatomy and foot grounding.
- [ ] Passing pixel/pose tests cannot auto-approve art; baseline changes require deliberate visual review. Missing assets never count as passing appearances.

## Validation and completion

Run the per-appearance replay and automated coverage appropriate to this ticket; retain explicit visual review evidence. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
