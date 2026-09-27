# World Interactions

**Status:** compatible documented prototype behavior and provisional tuning. The [master](story-and-progression.md) owns campaign progression. This document owns action controls and local interaction behavior, not age-unlock criteria.

## Controls

| Input                      | Behavior                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------- |
| I                          | Open inventory/equipment.                                                             |
| E near an interactable     | Interact, begin/resume eligible work, access owned house storage, or harvest remains. |
| B                          | Build, including the player's own cottage.                                            |
| WASD / arrow keys          | Move relative to the screen; diagonal movement is normalized.                         |
| Left mouse button          | Use the left hand toward the cursor; hold to guard if that hand carries a shield.     |
| Right mouse button         | Use the right hand toward the cursor; hold to guard if that hand carries a shield.    |
| Left-click while building  | Place on valid ground.                                                                |
| Right-click while building | Cancel placement.                                                                     |
| Space                      | Jump.                                                                                 |
| J                          | Open the journal.                                                                     |
| Escape                     | Cancel gathering or close eligible popups without a transaction.                      |

These are the current fixed bindings; remapping is deferred. Clicking HUD controls or menus never fires a hand action. Moving the pointer out of the game canvas, opening a modal, or losing window focus clears held hand actions. Right-click movement and manual zoom are not current bindings. The camera uses its responsive default zoom.

## Gathering

| Resource  | Base active work time |
| --------- | --------------------- |
| Plants    | 2 seconds.            |
| Timber    | 5 seconds.            |
| Stone/ore | 7 seconds.            |

One interaction starts work. Moving, taking damage, jumping, Escape, or opening a dialog cancels unearned gathering progress. Active gathering does not resume on loading a save. Progress indicators follow the target in screen space through camera movement, zoom, and resizing.

A matching equipped axe speeds timber gathering; a matching pickaxe speeds stone/ore gathering. The supplied tool factor is:

```text
(1.35 + 0.12 × quality_index + bronze_bonus) × (0.5 + condition / 200)
bronze_bonus = 0.2 for bronze, otherwise 0
actual_gather_time = base_time / tool_factor
```

This is the supplied provisional formula, not a designed material progression for the complete campaign. Iron and later-material efficiency need review with the opening-access model. A broken tool supplies no tool-speed bonus. A matching tool loses 1 condition after a completed gathering action.

Resource recovery is documented at 20 simulation seconds. Chopping, mining, plant picking, and building use work animations and local wood-chip, stone-fragment, or leaf effects. A felled tree tips away and leaves a stump; depleted rocks and picked plants use depleted art until recovery.

**September 26 gathering pass:** [T009's implementation record](gathering-feedback.md)
describes the new depleted artwork, short working motion and material effects.
The existing mastery modifiers still apply to duration, yield and tool wear.
Losing focus or changing the active gathering tool also cancels unfinished work;
pressing E again on the same target leaves current progress alone. Menus pause
resource recovery and temporary effects. Loading keeps the resource's recovery
deadline but clears unfinished gathering and temporary effects. Full character
work clips remain separate from this first-pass feedback.

**September 27 local-action checks:** completed gathering rechecks the target
against current scenery after saved property is applied, its resource kind,
the existing 1.7-tile reach and traversable terrain. A historical copper deposit
ID pays iron only. Crop harvesting likewise requires a completed nearby field
on reachable ground. Rejection leaves rewards, wear, practice and recovery
deadlines untouched. [The recurring-loop record](first-age-loops.md) owns the
implementation and verification.

## Active construction and crops

**September 26 alpha implementation:** placement reserves the existing cottage
or field recipe once. The site keeps its identity, coordinates, condition and
completed work in v11 saves. It does not produce completion rewards, crops or
cottage storage until work finishes. The personal forge retains its existing
instant completion because no active forge duration is approved. See the dated
[alpha implementation decisions](alpha-readiness.md) and
[T007](backlog/tickets/t007-persist-reserved-construction-sites-and-active-progress.md).

For now, the player may place their cottage anywhere that passes the normal clear-ground and playable-boundary checks. No land purchase or designated homestead plot is required.

New cottages and forges also require their existing solid footprint to be clear
of living boars. The cursor and final action share this check, and a rejected
site consumes no materials. Fields remain walkable and do not add this solid
collision check. Older saved overlaps are preserved. Usable remains win an
exact-distance interaction tie with a building when the whole reward fits;
if the satchel is full, cottage storage stays accessible to free room first.

An unfinished field requires 15 seconds of active work; a cottage requires 90.
Press E within two world tiles to begin or resume while standing still. Movement,
jumping, damage, a hand action, Escape, opening a menu, losing window focus or
leaving home pauses the work. The completed work stays; returning, closing the
menu or reloading does not restart it automatically. No refund/demolition flow
is established.

Cottage stages use functional ground-aligned geometry for foundation, frame,
partial walls and roof/scaffolding before the completed cottage artwork. Fields
show bare soil, sprouts, green wheat and ripe grain from their saved recovery
deadline. These are state-readable alpha indicators, not final authored stage
art. [T008](backlog/tickets/t008-show-construction-and-crop-stages.md) retains its
artwork gate. Newly completed fields grow for 25 simulation seconds before
first harvest; each harvest starts the same cycle (existing earned crop perks
still apply). Sleep can expire crop deadlines but supplies zero active work.

The village cottage belongs to villagers. Its prompt points to **B → build your own cottage** for personal storage. Completed player cottages expose storage near the entrance; see [items and equipment](items-and-equipment.md).

Construction is local development, not itself the age-ending trigger. The master
assigns that role to the age-ending boss. For this alpha, unfinished investment
and exact work remain through the life summary, descendant handoff and return.
The existing disclosed building-upkeep calculation can reduce site condition;
it does not remove materials or work. Completion does not repair that condition
for free. This bounded preservation mapping does not define a future demolition,
refund or business rule.

## Hunting and remains

**Current 45×40-map boar behavior:** three independently saved boars use the
[documented current homes](independent-wildlife.md#provisional-map-placement).
Each wanders slowly within roughly 1.2 tiles of its resting spot, notices a
player within 3 tiles, approaches at 1.35 tiles per second, and retains the
0.65-second attack warning, 14 base damage and 1.6-second recovery. Pursuit stays
within 5 tiles of the fixed territory anchor. Leaving that territory or entering
protected space cancels the attack and sends the boar home. Water, fixtures,
roads, village and reserved campaign sites are excluded, with a 2-tile buffer
around player buildings. Menus pause the behavior. Current-format remains keep
their saved location; old formats use the documented world conversion first.
See [save compatibility](save-compatibility.md#current-checkout-boundary).
Property placed over a living animal uses the September 27 walking recovery
described below; T027 still owns the wider unresolved habitat policy.

**Retained wildlife requirements:** wildlife has visible nearby health bars and levels, fleeing behavior, remains collection, and respawn. Current rabbits, foxes and deer are ambient wildlife with safe movement, not independently saved huntable populations; those lifecycles remain [T027–T028](backlog/epics/e05-wildlife-and-settlement-actors.md). Each territory's state is separate. Animals must respect the habitat and protected-area rules in [world and regions](world-and-regions.md).

| Animal | Documented material yield                             |
| ------ | ----------------------------------------------------- |
| Rabbit | 1 meat, 1 hide.                                       |
| Fox    | 2 meat, 2 hides.                                      |
| Deer   | 3 meat, 2 hides.                                      |
| Boar   | 3 meat, 2 pelts stored as the existing hide material. |

Boars leave visible remains. The kill awards combat experience, coin, and road-safety effects; E harvests the meat/hides afterward. The supplied coin default is 3 per boar kill. The exact experience amount and road-safety calculation are not specified here.

**Delivered T026 behavior:** three ordinary boars have independent saved remains,
separately from the regional boss. Unharvested materials survive reload. E
harvests the selected reachable animal once; another territory's loot is
unchanged. A new life gets a fresh loot state only after the safe respawn gate.
A save whose kill already awarded materials cannot receive those materials
again. The two new territories initially wait for a safe arrival without
crediting any historical kill or reward.

Documented respawn delays are 120 simulation seconds for ordinary wildlife and 35 for boars. A timer expiring is not sufficient to spawn: home must be valid, outside protected areas, out of view, and away from the player. Every boar participates in combat, safe-rest checks, saving, health bars, and the minimap.

**September 26 safe recovery:** every ordinary boar waits for its full
body and shadow to be outside the current camera, more than five tiles from
the player, and a valid home with a traversable neighboring connection. Roads,
village and two-tile building exclusions remain unchanged. If property leaves
no connected home, respawn waits. Unharvested remains are never replaced by an
expired timer. [Safe sleep](safe-sleep.md) records the original gate;
[independent wildlife](independent-wildlife.md) extends it to all three boars.

**September 27 walking recovery:** new property no longer instantly relocates
a living boar. It walks out of an initial property-buffer overlap toward its
connected resting spot, retaining the fixed territory and current return speed.
While recovering it cannot attack. It cannot walk through a cottage, cliff,
road or other protected area; a trapped animal waits until a route is available.
Reload retains its saved position and replans. Dead remains and off-camera
respawn gates are unchanged. This advances T027 without choosing wider habitat
distances.
Broader habitat/corridor rules remain T027 work.

## Residents, visitors, and horses

NPCs wander locally, roughly 1.3 tiles around their workplace, with pauses near the player. Documented travel speed is 0.55 world tiles per second. Stationary actors retain facing, and gait follows actual distance traveled rather than time alone.

NPCs are protected from death, including player attacks and world effects, in the documented prototype. Attacking them still damages reputation. The campaign POC also records an authored injury obligation for each assault, with supplies and active service as the remedy; generic trading-trust restoration does not clear it. See [responsibility](campaign-poc.md#responsibility-and-ai). Broader authored harms remain future work.

Bay, grey, and chestnut horses are protected decorative residents of the stable area. They make short local walks with pauses and collision checks. Ownership, riding, and horse equipment remain future work.

## Presentation feedback

Use readable world labels with role information, restrained dark backing, lighter outlines, and four-times-resolution text. Avoid redundant Public subtitles. Any lock label must describe approved access conditions; opening labels must not imply that civilization has yet to discover iron.

Bottom-left events fade after about six seconds. Up to 100 event messages remain in saves; the legacy-stone popup focuses on family, learned skills, and civilization rather than listing that history.

Static buildings and resources use visible ground-contact anchors and footprint shadows. Fire and smoke attach to normalized points on displayed artwork; only visible chimneys and burning braziers emit. Smoke expands and fades; forge and palisade flames flicker. Rendering and animation implementation belong in [terrain rendering](terrain-rendering.md) and [art and animation](art-and-animation.md).
