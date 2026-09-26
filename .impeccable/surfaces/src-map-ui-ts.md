---
version: 1
slug: 'src-map-ui-ts'
primary_target: 'src/map-ui.ts'
related_targets: ['src/map-ui.css']
---

# Ember Glen local map

Mode: Operate. Help the player identify a named destination and choose guidance while the world is paused. This is an extension of the existing game-book overlay; preserve `DESIGN.md`, its sidecar, and the separate tracker contracts.

## Direction contract

**THESIS:** Connect a readable local overview to named destinations, their current rules, and an explicit tracking action.

**OWN-WORLD:** Inherit the game's forest surfaces, brass framing, Georgia headings, Segoe UI controls, and existing material assets. No new visual identity or raster asset.

**STORY:** Open the map, select a destination, read its status, then track it or return to the journey objective. The direction is a landmark bearing; roads and signs provide the route. Selection never moves the player or bypasses a gate.

**FIRST VIEWPORT:** A map occupies the left pane; a named destination legend scrolls independently on the right. Selected details and tracking actions remain below both panes. Verify at 1440×900 and 900×700.

**FORM:** Preserve the incumbent game-book surface. No new comp or surface tournament. Numbered pins retain the ordinal of the complete destination list; grouped stations and ore deposits reveal their specific pin when selected.

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Interaction and sizing

- Render the canvas at its visible CSS dimensions and redraw on resize, retaining authored 12px pin numerals. Keep the compass and threat key visible.
- Support Tab and Enter, plus Up/Down/Home/End within the destination list. Selection exposes `aria-pressed` and updates the live detail region. Preserve brass focus outlines and the overlay's focus trap; Escape closes and returns focus to the game.
- Keep tracking explicit. “Follow journey objective” clears custom tracking. Locked destinations remain inspectable with explanatory status text.
- Pause movement and game time while reading. Away from home, explain the boundary and omit local pins and tracking controls.

## Finish evidence

The [independent U013 map review](../../docs/reviews/u013-map-review.md) scored the bounded map change **9.14/10**, with no blocking finding. A separate fresh-context finish agent was unavailable because of the harness agent limit; the independent map critic supplied the finish check with that limitation recorded.

Four focused map-guide browser cases passed, including resize, paused time, keyboard selection, independent scrolling, tracking without travel, and the away-home state. Final [desktop](../../test-results/u013-map-1440.png) and [900px](../../test-results/u013-map-900.png) captures were inspected after correcting bitmap scaling. Existing global design documentation and tracker contracts remain unchanged.
