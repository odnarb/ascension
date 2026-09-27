# T027: Keep wildlife and respawns in safe places

- **Epic:** [E05: Wildlife and settlement actors](../epics/e05-wildlife-and-settlement-actors.md)
- **Status:** Blocked — needs agreed habitat distances
- **Design notes:** [world-and-regions.md](../../world-and-regions.md#wildlife-and-safe-areas)
- **Needs first:** [T026](t026-persist-independent-wildlife-territories-and-remains.md), [T015](t015-unify-height-picking-movement-and-collision.md)
- **Waiting on:** W03 must settle the production corridor widths and distances. See [open decisions](../../open-decisions.md); do not replace missing decisions with guessed values.

## What works today

Three independently saved boars return toward their own homes and avoid
protected village/building areas. Each uses its own timer and the shared safe
respawn check. [T026](../../independent-wildlife.md) owns the provisional homes
and v12 records.

[T006's September 26 work](../../safe-sleep.md) added full body/shadow camera
checks and connected replacement homes for the original boar. T026 applies
those checks to all three, retaining the existing distances. This does not
resolve W03 or finish the requirements below.

The [September 27 recurring-loop pass](../../first-age-loops.md) replaces
immediate relocation with walking recovery for the current three boars. New
property can be exited using the existing buffer and connected terrain; a
solid obstruction or unavailable route leaves the animal waiting without
attacking. Exact positions survive save/reload. Wider habitat policy remains
blocked on W03.

## What to do

Keep animals within connected habitats and out of protected routes. A finished respawn timer must not be enough on its own to bring an animal back.

## Done when

- [ ] Animals cannot spawn or move into all agreed villages, active farms, paddocks, or protected approaches under the wider habitat policy.
- [x] Current living boars displaced by new property walk toward a connected safe home rather than teleporting; trapped animals wait, and remains never move.
- [ ] After the 35-second boar or 120-second ordinary-wildlife timer, respawning still requires a reachable valid home, an off-camera position, and enough distance from the player.
- [ ] Spawn groups and population limits stay consistent. Sleep or reload cannot force an unsafe spawn. The proposed 12-tile buffer is not yet approved.

## How to check it

Test elapsed timers with blocked homes, nearby players, visible spawn points, sleep, and reload. Walk the habitat routes in the browser to check protected areas. Follow the [shared completion checklist](../README.md#completion-contract). Existing checks are recorded in [safe sleep](../../safe-sleep.md#verification) and [independent wildlife](../../independent-wildlife.md#verification); production habitats and later species still need their own checks. The [walking-recovery continuation](../../first-age-loops.md#verification) records the bounded current-boar checks.
