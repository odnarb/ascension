# Fantasy UI and menu review

Status: richer image-based refinement completed and independently reviewed, September 13, 2026. Latest UI score: **9.0/10 after three materials passes**. The original four-pass review is retained below as history.

## Scope and acceptance

User requested an immersive, illustrated fantasy menu system for the existing Phaser game. Up to five builder/independent-critic passes. The critic must score honestly; 9/10 represents the requested AAA bar. Passing browser tests alone does not grant that score. Outstanding findings remain listed after pass five if not resolved.

The interface is a DOM overlay over Phaser. This preserves sharp scalable text, native buttons and keyboard navigation, without replacing Phaser or changing the save schema. Modal menus pause the world and isolate keyboard input. New characters are human; previously saved races remain loadable.

## Delivered interface

- Illustrated Ember Glen start/pause screens; preserved original adventurer portrait art.
- Compact health/mana/stamina/XP HUD; inventory lives in its own menu.
- Persistent Camp menu / Inventory / Journal / Build navigation and Return to world.
- Illustrated item cards, counts, category filters, search and parchment detail panel with actual uses and trader values.
- Illustrated building plans, material counts and unavailable-action explanations.
- Visual tanning/smelting input-output recipes. No direct hide-to-strips menu option.
- Trader shows the newly supported materials and removes zero-count sale rows.
- Journal displays actual character/skill XP, with unfinished perk mechanics labeled honestly.
- No save wipe or schema change. Invalid saves are preserved for recovery.

## Review ledger

| Pass | Critic                    | Score    | Status                                                |
| ---- | ------------------------- | -------- | ----------------------------------------------------- |
| 1    | /root/fantasy_ui_critic_1 | 7.4 / 10 | Seven ranked findings; changes made in pass 2         |
| 2    | /root/fantasy_ui_critic_1 | 8.4 / 10 | Improved first-pass findings; five remaining findings |
| 3    | /root/fantasy_ui_critic_1 | 8.8 / 10 | Five fixes verified; two polish findings              |
| 4    | /root/fantasy_ui_critic_1 | 9.0 / 10 | Target met; no unresolved actionable findings         |

## Critic findings and corrections

| Finding from pass 1                                     | Severity | Pass 2 change                                                                                                  | Verification                        |
| ------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Selected inventory identity scrolls out of view         | P2       | Separate scrolling for item grid and detail pane; reset detail scroll on selection; keyboard access to details | Confirmed fixed by critic in pass 2 |
| Crafting/buying actions initially offscreen             | P2       | Compact two-column construction plans and trade sidebar                                                        | Confirmed fixed by critic in pass 2 |
| Crowded labels and narrow-screen HUD                    | P2       | Nearby labels only, overlap rejection, high-resolution text, compact panels                                    | Confirmed fixed by critic in pass 2 |
| Welcome toast obscures hand controls                    | P2       | Gameplay notifications above controls; menu notifications in footer                                            | Confirmed fixed by critic in pass 2 |
| White browser rectangle around headings                 | P2       | Programmatically focused headings styled consistently; button focus retained                                   | Confirmed fixed by critic in pass 2 |
| Death offers Load when no save exists                   | P2       | Disable unavailable recovery; promote new game                                                                 | Confirmed fixed by critic in pass 2 |
| Rest/death lack visual hierarchy                        | P3       | Illustrated rest with HP/age summary and styled memorial                                                       | Confirmed fixed by critic in pass 2 |
| Construction sprites stretched square (builder finding) | P3       | Preserve actual 3:4 source-cell ratio                                                                          | Source geometry checked             |

Pass 1 category scores: visual craft 8.0, hierarchy/readability 7.3, interaction/accessibility 7.8, responsive/gameplay utility 6.6. The overall score was 7.4. Functional tests did not override these scores.

## Evidence

Before screenshots: `test-results/ui-review/before/`.
Builder pass 1: `test-results/ui-review/pass-1/`.
Critic evidence: `test-results/ui-review/critic-1/` through `critic-4/`.
Browser validation screenshots: `test-results/ui-review/validation/`.
Replay in the running game at `/`: I inventory, J journal, B build, Esc pause/close.

## Art provenance

Built-in image generation was used (not CLI). New assets are stored in `public/assets/ui/`: `ember-glen.webp`, `items.webp`, `plans.webp`, `hands.webp`. Generated PNGs were encoded as WebP for fast local loading; character sprites were not redrawn. Prompts are recorded in `docs/fantasy-ui-art-prompts.md`.

## Pass 2 findings and pass 3 changes

Pass 2 category scores: visual craft 8.5, hierarchy/readability 8.2, interaction/accessibility 8.7, responsive/gameplay utility 8.1.

| Finding                                        | Severity        | Pass 3 correction                                                                       | Status                                                  |
| ---------------------------------------------- | --------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Failed second save leaves stale success note   | P2              | Update prominent note and footer on every attempt; retain earlier save                  | Browser regression passed; verified by critic in pass 3 |
| Coin balance scrolls away from trade controls  | P2              | Fixed transaction header, independent goods/sidebar scrolling; retain subscroll         | Browser regression passed; verified by critic in pass 3 |
| Tanning action visible without material labels | P2              | Compact horizontal recipe rows; both complete recipes fit at 900x700                    | Browser regression passed; verified by critic in pass 3 |
| World labels shrink to 8–9 pixels              | P2              | Inverse camera scale preserves 14px titles/12px roles; only actionable target gets role | Verified by critic in pass 3                            |
| Preview in wrong pane                          | User preference | Original adventurer preview moved to illustrated left pane                              | Verified by critic in pass 3                            |

## Validation of the initial interface

- TypeScript type checking: passed.
- ESLint: passed.
- Unit tests: 23 passed.
- Browser tests: 28 passed, including 12 focused UI cases plus the existing gameplay coverage.
- Production build: passed; local UI images included in dist.
- Formatting check for the changed implementation, tests and review files: passed.
- Live development server: HTTP 200 at http://localhost:5173/, listening on 0.0.0.0:5173.

Tests cover new-game creation, automatic existing-save loading, input isolation and focus, item filtering/counts, crafting/processing, trading, scrolling visibility, save failures, death recovery, equipment icons, movement/combat and gameplay save/reload. Test saves use isolated browser contexts; the user's save was not deleted.

## Pass 3 findings and pass 4 changes

Pass 3 score: **8.8/10** (visual craft 8.6, hierarchy/readability 8.8, interaction/accessibility 9.0, responsive/gameplay utility 8.8). The critic verified all five pass 2 corrections.

| Finding                                                               | Severity | Pass 4 correction                                                                                           | Status                                                         |
| --------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Static hand glyphs contradict equipped actions and disappear at 900px | P2       | New painted guard/stone/axe/Ember atlas, selected from actual hand state; retained at every supported width | Browser regression passed; verified by critic in pass 4        |
| Trade illustrations protrude from rows                                | P3       | Minimum row height and contained sprite dimensions/padding                                                  | Browser bounds regression passed; verified by critic in pass 4 |

Hand artwork: `public/assets/ui/hands.webp`, generated with the built-in image tool and encoded as WebP. All four UI artwork files total about 1.19 MB. No external font service is required.

## Final independent assessment

**Pass 4: 9.0/10 overall. The UI review target was met in four passes; a fifth was unnecessary.**

| Category                      | Final score |
| ----------------------------- | ----------- |
| Visual craft / immersion      | 9.0         |
| Hierarchy / readability       | 9.0         |
| Interaction / accessibility   | 9.1         |
| Responsive / gameplay utility | 8.9         |

The independent critic ran the game and captured its own evidence at 1440×900, 1280×720, and 900×700. It reported no unresolved actionable UI findings. It did not modify game code, artwork, tests, or baselines. Scores reflect the critic’s visual and interaction judgment, not an automated certification of the whole game.

### Remaining issues and scope boundaries

No outstanding actionable findings remain from these four UI reviews. This is not a claim that Ascension’s broader gameplay or animation backlog is complete. Perk spending, full equipment/repair mechanics, expanded races and other recovered-design features remain outside this interface slice. Their unavailable states are identified in the menus.

### Final critic evidence

- [Opening and left-pane preview](../test-results/ui-review/critic-4/1440-start.jpg)
- [Compact equipment HUD](../test-results/ui-review/critic-4/900-hud-double-ember.jpg)
- [Selected inventory details](../test-results/ui-review/critic-4/900-inventory-selected.jpg)
- [Building plans](../test-results/ui-review/critic-4/900-build.jpg)
- [Tanning recipes](../test-results/ui-review/critic-4/900-tanning.jpg)
- [Balance and scrolled trading](../test-results/ui-review/critic-4/900-trade-buy-scrolled.jpg)
- [Failed save after success](../test-results/ui-review/critic-4/900-save-failed-after-success.jpg)
- [Rest](../test-results/ui-review/critic-4/900-rest.jpg) and [death](../test-results/ui-review/critic-4/900-death.jpg)
- [Independent measurements](../test-results/ui-review/critic-4/interaction-evidence.json)

Earlier scores and evidence remain in the critic-1, critic-2 and critic-3 directories under test-results/ui-review. Evidence is local generated output, excluded from Git. Run the browser suite to reproduce functional validation screenshots; those do not replace the critic’s independent captures.

## New reference-driven refinement round

Status: completed at an independently reviewed 9.0/10 after three new passes. The earlier interface score is historical; the materials round was judged separately against the supplied references.

Scope: carved wood/metal nine-slice frames, real leather and parchment texture assets, painted navigation icons, scene art for crafting and trading, consistent framed start/pause/journal views, and live readable text above the artwork. Preserve all current game mechanics and browser saves. No equipment, price, or recipe systems invented to match the mockup pictures.

### Builder findings before independent review

- Decorative frame initially covered footer text and selected-item category labels: reserve the actual border depth in layout, and increase item-card bottom padding.
- Scrolling parchment/stock frames could move with content: use actual border images for those scrolling panes.
- Richer trader header pushed Buy partly below the fold at 900×700: pair stock icon with its description and keep Buy visible. Existing transaction-context regression now passes.

Independent critic: /root/fantasy_ui_critic_1, new evidence in test-results/ui-review/materials-critic-1/. Builder initial screenshots are in test-results/ui-review/materials-builder-1/. This new round is capped at five review passes.

### Materials pass 1 — independent score 8.0/10

Category scores: visual craft/immersion 8.2, hierarchy/readability 7.8, interaction/accessibility 8.8, responsive/gameplay utility 7.2. The critic independently compared the supplied references and captured all main menu flows at 1440×900, 1280×800, and 900×700.

| Severity | Finding                                                                                                                  | Pass 2 correction                                                                                                                                                                             |
| -------- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P2       | Construction labels began 14px inside a 20px decorative rail, obscuring 6px of text; inventory count too close to frame. | Remove oversized nested construction/satchel rails; give quiet inner panels proper padding.                                                                                                   |
| P2       | Cottage/forge actions fell behind the footer at both 900×700 and 1280×800.                                               | Compact parchment plan cards and header; preserve all four initial actions and original recipe information. Add viewport assertions for every action.                                         |
| P2       | Inventory header/frame consumed space; 171px grid clipped empty-state instructions and showed only one complete row.     | Combine heading and coin balance, reduce duplicate labels in compact cards, enlarge usable grid, fit empty-state guidance. Add initial two-row and complete empty-guidance regression checks. |
| P2       | Coarse leather and identical framing competed across nested levels.                                                      | Subdue/fine the reading-surface texture; reserve heavy rails for dialog/scenes; use parchment plans and quieter item/camp panels.                                                             |

Pass 1 evidence: test-results/ui-review/materials-critic-1/, including layout-evidence.json. The initial trade Buy clipping was separately fixed and confirmed resolved by the critic. No page errors; navigating, inspection, trading, crafting, saving and death controls were independently exercised.

### Materials pass 2

Status: reviewed at 8.8/10, then refined in pass 3. Additional visual semantics: journal combat/magic/building icons now depict axe/Ember/crafting tools instead of unrelated resource items. Original character art and save schema remain unchanged. Evidence requested in test-results/ui-review/materials-critic-2/.

### Materials pass 2 result — 8.8/10

Independent scores: visual craft/immersion 8.7, hierarchy/readability 9.0, interaction/accessibility 9.0, responsive/gameplay utility 8.6. All four pass 1 findings are visually resolved. No page errors or new functional regressions were found.

Remaining P3 findings:

- At 900×700, the start-screen save help ended at y679.75 while the initial content viewport ended at y664. It was reachable by scrolling, but should fit initially.
- On parchment construction cards, the unchanged illustrations' black backgrounds appeared abrupt. Add restrained brass-edged mounts and depth.

Pass 3 fixes: tightened only short-window onboarding spacing, showing the help completely (builder measured bottom y643.4 within y664); added deliberate inset mounts to plan and ingredient artwork. No sprites repainted. Submitted for final independent review in test-results/ui-review/materials-critic-3/.

Final validation note: the first complete browser run passed 28 of 29 tests. One timed gathering test did not advance its inventory and passed unchanged on an isolated rerun. Source formatting/HMR and simultaneous browser review were active during the initial run; those are possible interference, not a proven root cause. The final suite will run with source files frozen.

### Materials pass 3 result — 9.0/10 (target met)

| Category                      | Final independent score |
| ----------------------------- | ----------------------- |
| Visual craft / immersion      | 9.0                     |
| Hierarchy / readability       | 9.1                     |
| Interaction / accessibility   | 9.0                     |
| Responsive / gameplay utility | 8.9                     |

Critic: /root/fantasy_ui_critic_1. Both pass 2 findings are resolved. All pass 1 corrections remain. The critic independently exercised the game at 1440×900, 1280×800, and 900×700, including keyboard focus, inventory search/selection/scroll, crafting, trading, save/confirmation, and death. No page errors or new actionable regressions were found. No tests, assets, code, or baselines were edited by the critic.

**Unresolved findings from this UI refinement round: none.** This is a scoped independent UI assessment, not an assertion that the unfinished game's missing mechanics or animation backlog are complete.

Final independent evidence:

- test-results/ui-review/materials-critic-3/900-start.jpg
- test-results/ui-review/materials-critic-3/1440-build.jpg
- test-results/ui-review/materials-critic-3/900-inventory-full.jpg
- test-results/ui-review/materials-critic-3/capture-report.json
- Full screenshot set in test-results/ui-review/materials-critic-3/.

All three materials review passes are retained (8.0 → 8.8 → 9.0), within the five-pass limit for this new user-requested refinement round. Earlier interface passes are historical and remain separate.

### Delivery and loading

Ten new runtime images are bundled in public/assets/ui/: four frame panels, two surface textures, three environmental scenes, and one four-icon navigation atlas. The main adventurer source sprite, game rules, prices, progression, and save schema are preserved.

The artwork is rendered through CSS background images and nine-slice border images in the existing DOM overlay over Phaser. All labels, controls, quantities, descriptions, and feedback remain live text; ornaments ignore pointer events. Modal input isolation, focus handling, independent scrolling and saved-game autoload remain intact.

The initial screen requests only its current artwork (Ember Glen, leather, green button panel, structural frame). Forge, leatherwork, and market images load on their relevant menus. A fresh local Playwright check reached the ready button in approximately 1.1 seconds; this is a local observation, not a physical LAN-device benchmark. Prompts and asset dimensions are recorded in fantasy-ui-art-prompts.md.

### Final validation of the materials refinement

- Clean full browser run: **29 passed**, including the timed gathering/crafting/field-placement flow that failed during the earlier interrupted run.
- Unit tests: **23 passed**.
- TypeScript, ESLint, production build: **passed** after final runtime/style changes.
- Formatting: **passed** for the changed implementation, tests, README, and UI documentation.
- Development server remains available at http://localhost:5173/ and listens on 0.0.0.0:5173.
- Browser contexts used isolated test saves. No user save was deleted, migrated to an incompatible format, or overwritten by these checks.

Replay: open the game, press I for the satchel, B for construction, J for the journal, Escape for the camp menu, or E near the trader/tanning rack/smelter. The local asset paths and prompts are in fantasy-ui-art-prompts.md.
