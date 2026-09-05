# Ascension

A playable first pass of a single-player, desktop-browser civilization RPG.
Built with TypeScript, Phaser, and Vite, with painted isometric sprites.

## Run locally

Requires Node.js 20.19+ or 22.12+; development was verified with Node.js 24.

```sh
npm ci
npm run dev
```

Open the Local URL printed by Vite, normally http://localhost:5173.

```sh
npm run build
npm run preview
```

## Play

Choose one of seven races and begin in Ember Glen. Toren is the russet-clad
merchant beside the market; Mira is the grower with a basket near the cottage.
Press E near Mira for farming guidance. Both currently share village reputation.

| Input                            | Action                                                                 |
| -------------------------------- | ---------------------------------------------------------------------- |
| Arrow keys                       | Move                                                                   |
| Space                            | Jump                                                                   |
| D                                | Left-hand action; hold to guard when a shield is equipped              |
| F                                | Right-hand attack or spell                                             |
| E                                | Gather or interact with the nearest resource, trader, field, or hearth |
| B                                | Craft tools and choose a building                                      |
| J                                | Open the family and civilization journal                               |
| Escape                           | Pause, close a dialog, or cancel construction                          |
| Click hand slot                  | Switch that hand between its tool/guard and the ember spell            |
| Click clear ground in build mode | Place the selected improvement                                         |

Attacks face the direction you last moved. A boar's warning gives you time to
guard, jump, or retreat. Deliberately striking Toren damages trust and village
organization; restitution can restore cooperation.

Gather timber and stone, craft an axe, and sell resources to Toren. Buy grain to
plant a field, harvest and share food, then build a cottage and copper hearth.
The objectives at the right track readiness for the Bronze Age.

The expanded 30-by-30 overworld adds open wildflower meadows to the south,
rocky copper uplands to the east, and a reed-lined pond beyond the village.
Berry bushes, flowering herbs, and copper deposits can be gathered with E;
each yields three resources and recovers after 20 seconds of active play.
Toren buys three berries for three coins, herbs for four, and copper for six
(Halflings receive one extra coin). These resources currently support trade.
One doe, one buck, two rabbits, and two foxes wander and flee approaching players.
They are peaceful ambient wildlife; the boar remains the combat creature.
Wildlife resets to its habitat on loading; inventory and gathering cooldowns save.
Existing saves automatically gain empty entries for the three new resources.

Marriage occurs at 12 greatness and a child at 24. At death, your heir can
continue in the same age, or enter the Bronze Age if all objectives are complete.
Blessing priority is the eldest surviving son, otherwise the eldest surviving
child. A young heir starts at adulthood. Without surviving children, the run
ends; a new lineage or earlier save remains available.

One year passes per 90 seconds of active play. The hearth offers one- and
ten-year safe time skips for this accelerated prototype. Old age kills at 100.

**Save manually using Save or the pause menu.** One versioned save slot is kept
in this browser's local storage. Loading restores the saved world and can undo
death. Clearing browser storage removes the save. Different ports/origins have
separate saves. There are no accounts, cloud saves, or automatic saves yet.

## First-pass scope

Implemented: seven starter race bonuses, resource gathering and recovery,
crafting, a trader and relationship consequences, guarded melee and magic,
three settlement improvements, farming, family milestones, death and
inheritance, local save/load, and one Stone-to-Bronze transition.

The player has eight-frame front/back walk cycles, mirrored left/right, with
speed tied to ground travel. Melee and spells have four action frames per front/back view; click a hand slot
to equip Ember, then use D (left) or F (right). Dedicated jump animation sheets
remain future work. The compact world, balance, and animations are provisional. Races currently
share one character sprite. Skill experience exists, but full branching skill
trees, advanced fighting-game combinations, and deeper NPC simulation remain
future work. The broader age sequence and MMORPG are long-term directions.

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

Unit tests do not use the network or a database. Browser tests run against the
local Vite server and isolate saves per test. Some later-game browser cases use
explicit save fixtures; a separate rules test exercises the economy-to-Bronze
loop without free materials. Test screenshots and traces are in ignored
`test-results/`.

## Design records

- [Game concept and accepted decisions](docs/game-concept.md)
- [Accepted age progression](docs/age-progression.md)
- [First-pass implementation and provisional choices](docs/first-pass.md)
- [Generated artwork and exact prompt](docs/artwork.md)

GitHub remote: [odnarb/ascension](https://github.com/odnarb/ascension).
