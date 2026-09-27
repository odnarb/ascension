---
name: Ascension
description: Ascension's forest, brass, and parchment interface, with an approved local tracker extension.
colors:
  forest: '#101b19'
  ink: '#141d1b'
  brass: '#d8b774'
  paper: '#e9dec2'
  text: '#ece6d8'
  muted: '#b5b8a8'
  focus-brass: '#ffe0a2'
  game-button: '#202c26'
  game-button-hover: '#344135'
  game-button-active: '#44523e'
  tracker-forest: '#091817'
  tracker-paper: '#e9dfc2'
  tracker-ink: '#20271d'
  tracker-muted: '#b9c3bb'
  tracker-line: '#9f844c'
  tracker-category: '#0a1b18'
  tracker-category-selected: '#18281d'
  tracker-category-hover: '#203323'
  tracker-category-text: '#f0eadc'
  tracker-category-muted: '#c0c9c0'
  tracker-primary: '#163027'
  tracker-primary-hover: '#2c4634'
  tracker-primary-text: '#f5e9d4'
  tracker-control-hover: '#d7c696'
  tracker-nav-active: '#12241e'
  tracker-field: '#fff7e277'
  tracker-field-ink: '#222b21'
  tracker-paper-muted: '#5b523d'
  tracker-focus: '#176273'
  tracker-badge: '#e6d5a5'
  tracker-badge-ink: '#3d351b'
  tracker-complete: '#d0d9b3'
  tracker-complete-ink: '#243b1d'
  tracker-staged: '#f2d6a3'
  tracker-staged-ink: '#754715'
typography:
  heading:
    fontFamily: 'Georgia, Times New Roman, serif'
    fontWeight: 400
  body:
    fontFamily: 'Segoe UI, Arial, sans-serif'
    lineHeight: 1.6
  tracker-heading:
    fontFamily: 'Alice, Georgia, serif'
    fontWeight: 400
  tracker-display-desktop:
    fontFamily: 'Alice, Georgia, serif'
    fontSize: 'calc(50 * (100vw / 1536))'
    fontWeight: 400
    lineHeight: 1.1
  tracker-detail-heading:
    fontFamily: 'Alice, Georgia, serif'
    fontSize: '38px'
    fontWeight: 400
    lineHeight: 1.18
  tracker-category:
    fontFamily: 'Georgia, serif'
    fontSize: 'max(16px, calc(20 * (100vw / 1536)))'
    fontWeight: 400
    lineHeight: 1.3
  tracker-body:
    fontFamily: 'Segoe UI, Arial, sans-serif'
    fontSize: '16px'
    lineHeight: 1.6
  tracker-label:
    fontFamily: 'Segoe UI, Arial, sans-serif'
    fontSize: '15px'
    fontWeight: 600
  tracker-code:
    fontFamily: 'Consolas, monospace'
    fontSize: '0.9em'
rounded:
  control: '3px'
  tracker-badge: '4px'
spacing:
  compact: '8px'
  control: '12px'
  related: '16px'
  group: '20px'
  section: '24px'
  section-large: '32px'
components:
  game-button:
    backgroundColor: '{colors.game-button}'
    textColor: '{colors.text}'
    rounded: '{rounded.control}'
    padding: '10px 16px'
  game-button-hover:
    backgroundColor: '{colors.game-button-hover}'
  game-button-active:
    backgroundColor: '{colors.game-button-active}'
  game-button-primary:
    textColor: '#201c13'
    rounded: '{rounded.control}'
    padding: '10px 16px'
  tracker-button-primary:
    backgroundColor: '{colors.tracker-primary}'
    textColor: '{colors.tracker-primary-text}'
    rounded: '{rounded.control}'
    padding: '12px 20px'
  tracker-button-primary-hover:
    backgroundColor: '{colors.tracker-primary-hover}'
  tracker-button-secondary:
    backgroundColor: 'transparent'
    textColor: '{colors.tracker-ink}'
    rounded: '{rounded.control}'
    padding: '12px 20px'
  tracker-button-secondary-hover:
    backgroundColor: '{colors.tracker-control-hover}'
  tracker-button-refresh:
    backgroundColor: 'transparent'
    textColor: '#e0c488'
    rounded: '{rounded.control}'
    padding: '12px 20px'
  tracker-field:
    backgroundColor: '{colors.tracker-field}'
    textColor: '{colors.tracker-field-ink}'
    rounded: '{rounded.control}'
    padding: '12px'
  tracker-nav-item:
    textColor: '{colors.text}'
    padding: '12px 24px'
  tracker-nav-item-current:
    backgroundColor: '{colors.tracker-nav-active}'
  tracker-category:
    backgroundColor: '{colors.tracker-category}'
    textColor: '{colors.tracker-category-text}'
    rounded: '{rounded.control}'
    typography: '{typography.tracker-category}'
  tracker-category-selected:
    backgroundColor: '{colors.tracker-category-selected}'
  tracker-badge:
    backgroundColor: '{colors.tracker-badge}'
    textColor: '{colors.tracker-badge-ink}'
    rounded: '{rounded.tracker-badge}'
    padding: '6px 10px'
  tracker-badge-complete:
    backgroundColor: '{colors.tracker-complete}'
    textColor: '{colors.tracker-complete-ink}'
  tracker-badge-staged:
    backgroundColor: '{colors.tracker-staged}'
    textColor: '{colors.tracker-staged-ink}'
  tracker-choice:
    rounded: '{rounded.control}'
    padding: '16px'
---

# Design System: Ascension

## Overview

Forest surfaces, restrained brass details, parchment, serif headings, and readable sans-serif controls establish Ascension's fantasy identity. Material treatment supports the interface; project information and controls remain semantic HTML.

This record preserves the game's established visual system in `src/style.css` and `public/assets/ui/`. Tokens without a `tracker-` prefix retain the game baseline or shared values. The `tracker-` tokens describe only the finished local tracker in `tracker/src/style.css` and `tracker/src/main.ts`, built from Brandon's Chapter desk selection on 2026-09-26. They do not restyle the game.

The approved tracker composition belongs to [its surface contract](.impeccable/surfaces/tracker-index-html.md) and [selected image](.impeccable/mocks/decision/chapter-desk.png). Chapter desk is the selected surface concept, not a new metaphor for the entire product. This document records implementation and does not invent a user-authored creative north star.

**Key Characteristics:**

- Dark forest framing, warm reading surfaces, and restrained brass emphasis.
- Serif identity and headings paired with practical sans-serif controls.
- Small corners, thin borders, and visible keyboard focus.
- Material imagery kept behind readable text and native controls.

## Colors

The palette pairs forest and ink with brass and warm paper. The frontmatter is the normative color record; the closely related game and tracker values are intentional surface variants.

### Primary

- **Brass:** Shared identity details and emphasis. The tracker uses it for the selected category bookmark and active navigation border.
- **Focus brass:** Keyboard focus against the game's dark controls and the tracker's masthead, category index, and footer.
- **Tracker primary:** A deep green action surface with warm light text; use for the main recording or follow-up action on paper.

### Neutral

- **Forest, ink, paper, text, and muted:** Preserve the game's existing assignments.
- **Tracker forest and category:** The surrounding page and individual category surfaces. Selected and hovered categories use their named state tokens.
- **Tracker paper and ink:** Long-form reading and form surfaces. Tracker paper muted is for supporting text on paper; tracker muted is for supporting text on dark framing.
- **Tracker line:** Brass-colored structural separators in the dark frame.

### Status

- **Tracker complete:** Pale green with dark green text for bounded delivery states.
- **Tracker staged:** Warm amber with brown text for staged and partial states.
- **Tracker badge:** A neutral paper-toned badge for other source states.

Status always includes a text label. A color, icon, or review score alone must not imply delivery completion.

## Typography

The **game** retains Georgia with Times New Roman as its serif fallback. Shared body text uses Segoe UI with Arial and sans-serif fallbacks.

The **tracker** uses locally hosted Alice for reading headings, proposal summaries, and review numerals; Georgia remains the category-label and wordmark face. Alice's font file and its OFL license are in `tracker/public/fonts/`. This is a tracker-only extension of the existing serif identity.

The desktop tracker display and category token sizes follow the implemented viewport scale with a 1536px reference frame. Display headings become 34px on narrow screens; detail headings become 30px. Section headings are 30px, reducing to 26px on narrow screens. Category labels retain a 16px desktop floor and use 16px on mobile. Form labels are semibold; reading headings remain regular weight.

Body paragraphs use generous leading; longer prose uses 1.65 line height and a maximum measure of 75ch, while leads use 70ch. Ticket identifiers and scores use tabular numerals. Source paths and long titles wrap; they must not force horizontal page overflow.

## Layout

The game uses a fixed play surface with overlay menus. That layout remains game-specific.

The tracker's selected composition, category count, column proportions, and initial content belong to the surface contract. They are not requirements for every Ascension screen. The implementation scales its desktop framing from a 1536px reference width using `--frame-unit`; it keeps content in document flow and lets detailed reading pages grow vertically.

At widths of 900px and below, the tracker stacks content, uses a native expandable category selector, moves the source action below the heading, and reformats ticket rows for wrapping titles. Controls stay at least 44px high. The mobile reading surface has 22px horizontal padding. Text and buttons reflow rather than clipping.

The observed spacing steps in the frontmatter are reusable in controls and content groups. Surface-specific proportional spacing, header dimensions, and category-grid geometry remain in the tracker stylesheet. Supporting layout adjustments at 1350px and at 901–1100px are recorded in the sidecar; the final desktop scaling rules remain authoritative when declarations overlap.

## Elevation & Depth

The game combines raster material surfaces, restrained borders, and inset lighting. Its primary action retains its established brass gradient and shallow shadow.

The tracker uses a dark, mostly flat surrounding interface and a framed parchment reading surface. The raster material in `tracker/public/assets/parchment-panel.png` supplies that surface's texture and ornament. It carries its generation prompt as embedded provenance; retain that provenance when replacing the asset. Background paper color provides the fallback beneath the image. Decorative material must not reduce text contrast.

The tracker primary button has a subtle inset brass stroke. Page changes briefly animate an inset shadow (220ms); the page and text remain present throughout. Hover color transitions take 150ms. `prefers-reduced-motion: reduce` disables animations and transitions. Exact shadow and motion values live in `.impeccable/design.json` because the frontmatter component schema cannot represent them.

## Shapes

Controls use small corners and thin brass-colored borders. The shared control radius also applies to tracker fields, choices, and category tiles; status badges use the slightly larger tracker badge radius.

The tracker category's selected marker is a small brass bookmark with a cut-out tip, paired with a selected border and changed fill. Category and action icons use simple inline SVG outlines with rounded caps and joins. The ornamental reading frame belongs to the parchment asset, not a replacement for the HTML content boundary.

## Components

### Game controls

Preserve the established standard, primary, secondary, and text-button treatments in `src/style.css`. Standard buttons use the game button state tokens; the primary variant retains its brass gradient. Game buttons and fields have a 44px minimum height. Keyboard focus uses a 2px light brass outline with a 3px offset. Existing illustrations and material assets in `public/assets/ui/` supply the game's material language without replacing semantic controls.

### Tracker actions

Primary actions use deep green on the reading pane. Secondary actions use transparent paper with a thin brass-brown border; the source action pairs its label with an outlined book icon. The footer refresh action uses brass text on the dark frame. All use small corners and a 44px minimum height. Disabled controls reduce opacity and preserve their resting background when hovered.

Tracker keyboard focus uses a 3px outline with a 4px offset: teal against parchment, light brass in the masthead, category index, footer, and standalone loading-error view. Do not reuse the paper focus color on dark footer or error actions. The skip link exposes a direct route to the reading content. The loading-error retry action uses light text on the dark page, a dark green hover fill, and 24px separation from the error message.

### Tracker navigation and categories

Navigation uses sans-serif labels, a dark green current/hover fill, and a brass lower border. Current links expose `aria-current`. Category tiles pair outlined brass icons with Georgia titles and smaller sans-serif ticket counts. The selected tile exposes `aria-pressed` and combines its bookmark with an inner brass outline. Hover changes the fill; focus remains independently visible. Mobile category disclosure uses native `details` and `summary` behavior.

### Tracker ticket rows and badges

Ticket rows group the identifier, readable title, textual delivery badge, and disclosure arrow within a thin outlined list. A subtle paper tint signals hover. On mobile, the identifier sits above the wrapped title while the badge and arrow stay alongside. Badges are status text, not action buttons. Complete, staged, and partial states use their corresponding semantic treatments; planning priority appears separately in text.

The consolidated **Work queue** uses a full-width reading surface and ruled
rows instead of category tiles. Its three desktop columns group the title and
area, source state and requirements, then planning actions. Section headings
identify priority groups; identifiers are not numbered rankings. Narrow screens
stack the same facts and actions in reading order. The parchment frame uses
nine-slice borders around a flat warm paper center, so long lists retain the
frame's proportions without stretching texture. Existing Alice
headings, sans-serif controls, small corners, palette and 44px targets remain.
The navigation wraps when its five destinations need another line.

### Tracker fields and decisions

Search, text areas, and selects use a translucent warm field surface, dark text, thin brass-brown border, and visible focus. Fields have explicit labels; text areas resize vertically. Radio choices are bordered rows with native inputs and descriptions. A selected choice changes border and fill while retaining the checked radio indicator. Selecting a choice does not save it: recording is an explicit primary action.

Successful saves appear in a pale green notice with polite status semantics. Failures appear in a warm rust-toned alert and receive focus. Error feedback retains the user's draft; revision conflicts provide a reload-and-review action. These states must stay visible and actionable when documenting or extending the form pattern.

The sidecar contains ten representative, self-contained component previews. They demonstrate the actual game and tracker treatments; they do not turn tracker layout into a shared page template.

## Do's and Don'ts

- Do preserve the game's existing token values and control treatments when editing game screens.
- Do scope the approved tracker palette, Alice reading headings, and component treatments to the tracker.
- Do keep material imagery behind readable text and semantic HTML controls.
- Do use the focus treatment appropriate to the surrounding light or dark surface.
- Do keep labels, checked states, and current navigation semantics alongside visual state changes.
- Do respect reduced motion and allow long titles, source paths, and mobile content to reflow.
- Don't promote the Chapter desk composition into a requirement for every Ascension screen.
- Don't treat game illustrations, review scores, recorded choices, or planning priorities as evidence that implementation is complete.
- Don't replace the game's Georgia headings with the tracker-only Alice extension.
