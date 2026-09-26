# T019: Check performance on a second computer

- **Epic:** [E04: Connected terrain and regional world](../epics/e04-connected-terrain-and-regional-world.md)
- **Status:** Blocked — a second physical LAN device is needed
- **Design notes:** [known-issues.md](../../known-issues.md#performance-verification)
- **Needs first:** [T016](t016-blend-and-cache-deterministic-terrain-chunks.md)
- **Waiting on:** Access to a second physical device on the local network. See [open decisions](../../open-decisions.md).

## What works today

Second-device performance has not been checked. That is a missing test, not a confirmed performance problem.

## What to do

Play on a second LAN-connected computer and measure movement, terrain chunk loading/unloading and memory use. Record the device, browser and what actually happens.

## Done when

- [ ] Run a repeatable route on the local and second-device clients, including zoom and terrain-cache behavior.
- [ ] Separate measurements from suggested performance targets. Turn any observed bottlenecks into specific follow-up issues.
- [ ] Confirm saves remain local to each browser and site address. There is no account sync or shared save server.

## How to check it

Repeat the same route and actions on both physical clients, then compare the recorded results. Browser emulation on the first machine does not replace this check. Use the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md). No second-device result is claimed yet.
