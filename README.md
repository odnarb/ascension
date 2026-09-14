# Ascension

A single-player isometric fantasy RPG built with TypeScript, Phaser and Vite.

**Current state:** this checkout is the surviving early prototype. The newer
WSL implementation was lost. The recovered [design documentation](docs/README.md)
is the intended direction, not a claim that those features already run here.

## Run locally

Requires Node.js 20.19+ or 22.12+; development was verified with Node.js 24.

```sh
npm ci
npm run dev
```

Open [the game](http://localhost:5173/). Vite binds to all interfaces for LAN
access. Each browser and address has its own local save.

```sh
npm run build
npm run preview
```

## Prototype controls

| Input                     | Action                                              |
| ------------------------- | --------------------------------------------------- |
| WASD / arrow keys         | Move relative to the screen.                        |
| Space                     | Jump.                                               |
| Left mouse button         | Left-hand action; hold to guard with a shield.      |
| Right mouse button        | Right-hand action; hold to guard with a shield.     |
| Mouse pointer             | Aim while using either hand.                        |
| I                         | Open inventory and equipment.                       |
| E                         | Gather or interact nearby.                          |
| B                         | Craft tools or choose a building.                   |
| J                         | Open the skills and settlement journal.             |
| Escape                    | Pause, close a dialog or cancel building placement. |
| Click a hand slot         | Switch equipment and Ember.                         |
| Left-click in build mode  | Place the improvement on clear ground.              |
| Right-click in build mode | Cancel placement.                                   |

Begin as a human adventurer in Ember Glen. This prototype includes gathering,
basic crafting and building, trading, combat, farming, family milestones and
an early Stone-to-Bronze progression. Its progression and timing differ from
the current design.

Save manually with **Save** or the pause menu. The surviving client uses
`ascension.save.v6` in browser localStorage. Verified older local saves are
converted with exact original backups. Keep existing saves when rebuilding
features; follow the [compatibility requirements](docs/save-compatibility.md).

## Fantasy menus

Press **I** for the illustrated inventory, **J** for your skills journal, **B** for building plans, or **Escape** for the camp menu. Menu navigation stays visible while browsing. Select an item for its uses and actual trader price; filter or search your satchel. Tanning and smelting show their inputs, outputs, and required counts.

Menus pause the world. A valid existing save loads automatically; save manually before leaving. Inventory counts are no longer displayed across the HUD. Perk spending remains a future mechanic.

Build a family cottage on clear ground with **B**, then press **E** nearby to deposit or withdraw materials and equipment. No land purchase is required. Stored gear retains quality and condition and is removed from carried weight. Select grain, berries, or meat in **I → Inventory** to eat one for up to 15 stamina. Character age is no longer displayed or announced; existing age progression is retained internally.

Inventory now tracks individual equipment, quality, condition, and carried weight. Select equipment to equip either compatible hand or ring slot. **B → Handcrafting** includes clubs and knives that need no leather. Use **E** near the public forge to craft leather and iron equipment, the tanning rack or smelter to process materials, and the workbench/grindstone to repair and improve gear. Basic → Fine requires 20 crafting XP; early armor repair costs one leather sheet. Equipped gear wears through use, broken weapons fall back to unarmed damage, and overloading slows movement. Mine iron at the three outcrops and smelt two ore into one ingot to craft iron weapons and armor. Broader metal access, equipment trading, and potion use remain unfinished.

Menus use locally bundled illustrated wood/metal frames, leather, parchment, painted navigation icons, and workshop/market scenes. Text and controls stay live and keyboard accessible. Art prompts and asset details are in [UI art provenance](docs/fantasy-ui-art-prompts.md).

See [UI review and remaining issues](docs/fantasy-ui-review.md) for independent critic scores, evidence, and validation.

## Documentation and assets

[docs/README.md](docs/README.md) routes to the current story, subsystem rules,
open decisions and implementation gaps. Start campaign work with
[Story and progression](docs/story-and-progression.md).

Runtime images belong in `public/assets/`. The recovered documentation
contains asset references, not new image files. See
[asset availability](docs/art-and-animation.md#current-checkout-asset-availability).

## Validate

```sh
npm run format:check
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Check actual command results before reporting success. Browser tests use the
local Vite server with isolated test saves; generated evidence belongs in
`test-results/`.

GitHub: [odnarb/ascension](https://github.com/odnarb/ascension).
