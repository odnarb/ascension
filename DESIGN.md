---
name: Ascension
description: The existing game's forest, brass, and parchment interface.
colors:
  forest: '#101b19'
  ink: '#141d1b'
  brass: '#d8b774'
  paper: '#e9dec2'
  text: '#ece6d8'
  muted: '#b5b8a8'
typography:
  heading:
    fontFamily: 'Georgia, Times New Roman, serif'
    fontWeight: 400
  body:
    fontFamily: 'Segoe UI, Arial, sans-serif'
    lineHeight: 1.6
rounded:
  control: '3px'
---

# Design System: Ascension

## Overview

This initial record describes the existing game interface in `src/style.css` and `public/assets/ui/`. Forest-colored surfaces, brass details, parchment, and practical typography establish the fantasy identity. It documents observed implementation; no new creative metaphor is attributed to the user.

## Colors

Forest and ink ground the interface. Brass marks emphasis and borders. Paper supplies warm reading surfaces; text and muted tones serve the dark panels.

## Typography

Georgia headings carry the fantasy character. Segoe UI body text and controls preserve legibility in dense menus.

## Layout

The game uses a fixed play surface with overlay menus. The new project tracker has its own composition, to be selected from image mockups; the game layout is not a requirement for the tracker.

## Elevation & Depth

The existing interface combines raster material surfaces, restrained borders, and inset lighting. Decorative material must not reduce text contrast.

## Shapes

Controls use small corners and thin brass-colored borders rather than highly rounded shapes.

## Components

Buttons have a 44px minimum height. Keyboard focus uses a visible light brass outline. Existing illustrations and material assets are in `public/assets/ui/`; they supply visual references without replacing semantic controls.

## Do's and Don'ts

- Do retain the established palette and typography for related tools.
- Do distinguish fantasy atmosphere from operational information.
- Do keep core text and controls as accessible HTML.
- Don't treat game illustrations as factual evidence about project progress.
