# Ascension

A single-player isometric fantasy RPG built with TypeScript, Phaser and Vite.

[Apache 2.0 for original source code](#license) · Original artwork and branding reserved.

**Current state:** a playable campaign POC, from Ember Glen through four
technological ages, ascension and the final victory over Veyr. It uses existing
art and compact encounter spaces. Major animation, character, asset, level and
effects design remain future work. [Scope and provisional rules](docs/campaign-poc.md).
The overworld is now 45×40 tiles, twice its former area, with connected village,
crafting, gathering and campaign routes. [Map scope and critique](docs/map-layout.md).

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

## Project tracker

Run `npm run tracker` and open [the local project ledger](http://127.0.0.1:5174/).
Browse nine categories, ticket scope, review follow-ups and source documents.
Decision, priority and note controls save dated, attributed entries to Markdown;
they do not mark implementation complete. The tracker runs alongside the game.
See [usage, source ownership and verification](docs/project-tracker/README.md).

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
| M / click the minimap     | Open the local map and track a named destination.   |
| Escape                    | Pause, close a dialog or cancel building placement. |
| Click a hand slot         | Switch physical gear and the selected hand spell.   |
| Left-click in build mode  | Place the improvement on clear ground.              |
| Right-click in build mode | Cancel placement.                                   |

Begin in Ember Glen during Foundations. The playable slice includes gathering,
crafting, building, trading, combat, farming, family milestones and the first
regional liberation encounter, three age guardians, descendant continuity,
AI objectives, restitution, ascension and the finite Veyr pursuit. Active home
and guardian play uses the 20:1 calendar; menus pause simulation.

Save manually with **Save** or the pause menu. The surviving client uses
`ascension.save.v10` in browser localStorage, with world revision 2. Verified older local saves are
converted with exact original backups. Keep existing saves when rebuilding
features; follow the [compatibility requirements](docs/save-compatibility.md).

## Fantasy menus

Press **I** for the illustrated inventory, **J** for your skills journal, **B** for building plans, or **Escape** for the camp menu. Menu navigation stays visible while browsing. Select an item for its uses and actual trader price; filter or search your satchel. Tanning and smelting show their inputs, outputs, and required counts.

Menus pause the world. A valid existing save loads automatically; save manually before leaving. Inventory counts are no longer displayed across the HUD. The Journal button flags earned, unselected perks. Use **J → Choose perk** on the relevant skill to select one benefit at 20 and 60 XP; the journal explains any location, threat or prerequisite restriction. XP is retained, never spent; reset choices for free beside the legacy stone. **J → Choose hand spells** readies Ember, Ward (20 magic XP) or Rime (40 magic XP).

Build a family cottage on clear ground with **B**, then press **E** nearby to deposit or withdraw materials and equipment. No land purchase is required. Stored gear retains quality and condition and is removed from carried weight. Select grain, berries, or meat in **I → Inventory** to eat one for up to 15 stamina, or 20 with Hearthkeeper. Character age is no longer displayed or announced; existing age progression is retained internally.

Inventory now tracks individual equipment, quality, condition, and carried weight. Select equipment to equip either compatible hand or ring slot. **B → Handcrafting** includes clubs and knives that need no leather. Use **E** near the public forge to craft leather and iron equipment, the tanning rack or smelter to process materials, and the workbench/grindstone to repair and improve gear. Basic → Fine requires 20 crafting XP; early armor repair costs one leather sheet. Equipped gear wears through use, broken weapons fall back to unarmed damage, and overloading slows movement. Mine iron at the three outcrops and smelt two ore into one ingot to craft iron weapons and armor. Toren sells healing and mana potions for 15 and 18 coin; use them in inventory
for up to 35 HP or mana. Toren also buys individual carried equipment and sells starter tools, leather and iron gear. The equipment counter shows exact combat stats and prices before confirmation; wider specialist shops remain future work.

Menus use locally bundled illustrated wood/metal frames, leather, parchment, painted navigation icons, and workshop/market scenes. Text and controls stay live and keyboard accessible. Art prompts and asset details are in [UI art provenance](docs/fantasy-ui-art-prompts.md).

See [UI review and remaining issues](docs/fantasy-ui-review.md) for independent critic scores, evidence, and validation.

Six mastery tracks and bounded level growth now support different builds.
[Mastery rules and approvals](docs/mastery-and-builds.md) own thresholds and
perks; [combat](docs/combat.md) owns weapon roles, Ward/Rime and live effects.
[Independent mechanics review](docs/mechanics-quality.md) records evidence and
remaining balance limits.
The [balance continuation](docs/combat-balance.md) records controlled spell
comparisons and earned campaign evidence. Mana recovers between committed
actions; Rime can now be cast before a guardian closes to attack range.

## First campaign encounter

Follow the woodland approach southwest of Ember Glen and press **E** to challenge
the Veyr-bound boar. Dodge its charge and sweep, then attack during recovery.
Victory permanently opens the approach and grants stamina and supplies.

Continue south to the mountain works. The campaign journal previews each age
guardian and the family upkeep before entry. Each guardian victory saves a life
summary, then hands control to an adult descendant in the next age. Skills,
possessions, storage and owned buildings carry forward; condition reflects upkeep.

In Intelligence, secure archives at the legacy stone, power at the smelter and
computing at the workbench. Meet Auren, resolve any recorded harms, ascend and
enter the four-refuge pursuit. Three direct Veyr fights, irreversible routes and
the final restoration complete the campaign. The optional celebration returns
you to a permanently freed home. **J → Campaign** tracks the current objective.

Death offers checkpoint/save reload, never a new descendant. Critical campaign
actions save progress. v10 migration preserves exact originals and supported v9/v8/v7
checkpoints without relocating the expanded map again. The mandatory life summary also offers **Save** to retry a failed
write before continuing. See [save compatibility](docs/save-compatibility.md), the
[decision register](docs/decisions/README.md) and [POC rules](docs/campaign-poc.md).
Use the documented [test sizes](docs/testing.md) for validation.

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

## License

Ascension’s original source code, including the game logic, interface code, tracker, tests and build tools, is licensed under the [Apache License, Version 2.0](LICENSE) (`Apache-2.0`).

**Creative assets.** All rights reserved in the project’s original artwork, sprites, audio, story, dialogue, lore, character designs, design documents, logos and branding. These materials are outside the Apache license, including when embedded in source files. If you redistribute a fork, replace them with your own assets or obtain separate permission unless another right or license already permits your use.

**Third-party materials.** Third-party code, fonts, data and other assets retain their respective licenses and attribution requirements. The bundled Alice font is covered by the [SIL Open Font License 1.1](tracker/public/fonts/OFL.txt).
