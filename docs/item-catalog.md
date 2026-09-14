# Item and Recipe Catalog

**Status:** supplied provisional balance/reference data. Basic quality and 100% condition are shown. Statistics, recipe yields, ingredient quantities, and stations are retained without numerical changes.

The [master](story-and-progression.md) governs the opening and age progression. This catalog intentionally does not assign campaign ages. The September 13 opening decision enables iron mining, smelting, and the catalog's iron forge recipes after gathering their materials; it does not grant starting equipment. Broader access remains a separate decision, not a fourth recipe column inferred from material.

[Items and equipment](items-and-equipment.md) owns quality, condition, carrying, maintenance, damage, and trading rules.

## Data maintenance

`src/items.ts` now contains the 59 item definitions and 45 recipes below, transcribed without changing their numeric balance. Runtime resource IDs retain the surviving game's names (`wood`, `copper`, `leatherSheet`, etc.). The previously referenced `scripts/item-catalog.mjs` generator is still absent; there is no generator command to run. Keep this table and the runtime definitions synchronized. Recipe visibility is separate from the catalog and must not infer campaign ages from metal names.

## Item statistics

| Item                  | Category / slot    | Weight (lb) | Base coin value | Damage | Armor |
| --------------------- | ------------------ | ----------: | --------------: | -----: | ----: |
| Timber                | material           |           2 |               2 |      — |     — |
| Stone                 | material           |           2 |               2 |      — |     — |
| Grain                 | food               |         0.1 |               1 |      — |     — |
| Berries               | food               |         0.1 |               1 |      — |     — |
| Herbs                 | material           |         0.1 |               2 |      — |     — |
| Copper ore            | material           |           2 |               3 |      — |     — |
| Tin ore               | material           |           2 |               3 |      — |     — |
| Iron ore              | material           |           2 |               4 |      — |     — |
| Raw meat              | food               |           1 |               3 |      — |     — |
| Hide                  | material           |           2 |               5 |      — |     — |
| Leather sheets        | material           |           1 |               6 |      — |     — |
| Leather strips        | material           |         0.2 |               2 |      — |     — |
| Copper ingots         | material           |           1 |               8 |      — |     — |
| Tin ingots            | material           |           1 |               8 |      — |     — |
| Bronze ingots         | material           |           1 |               8 |      — |     — |
| Iron ingots           | material           |           1 |              10 |      — |     — |
| Coin                  | material           |           0 |               1 |      — |     — |
| Herbal healing potion | potion             |         0.5 |              12 |      — |     — |
| Herbal mana potion    | potion             |         0.5 |              14 |      — |     — |
| Rough stone           | weapon / right     |           1 |               1 |     10 |     — |
| Woven shield          | armor / left       |           3 |               5 |      — |     4 |
| Wooden club           | weapon / right     |         2.5 |               6 |     12 |     — |
| Stone knife           | weapon / right     |           1 |               8 |     11 |     — |
| Stone axe             | tool / right       |           3 |              14 |     18 |     — |
| Stone pickaxe         | tool / right       |           4 |              18 |     14 |     — |
| Stone spear           | weapon / right     |           4 |              16 |     16 |     — |
| Hide-covered shield   | armor / left       |           5 |              22 |      — |    10 |
| Leather helmet        | armor / head       |         1.5 |              21 |      — |     4 |
| Leather armor         | armor / chest      |           5 |              42 |      — |    10 |
| Leather gloves        | armor / hands      |           1 |              18 |      — |     3 |
| Leather leggings      | armor / legs       |           3 |              30 |      — |     6 |
| Leather boots         | armor / feet       |           2 |              24 |      — |     4 |
| Bronze knife          | weapon / right     |           1 |              40 |     16 |     — |
| Bronze axe            | tool / right       |         2.5 |              58 |     23 |     — |
| Bronze pickaxe        | tool / right       |         3.5 |              48 |     19 |     — |
| Bronze sword          | weapon / right     |           3 |              63 |     25 |     — |
| Bronze spear          | weapon / right     |         3.5 |              58 |     23 |     — |
| Bronze helmet         | armor / head       |           3 |              56 |      — |     8 |
| Bronze cuirass        | armor / chest      |          10 |              80 |      — |    20 |
| Bronze gauntlets      | armor / hands      |           2 |              52 |      — |     6 |
| Bronze greaves        | armor / legs       |           6 |              64 |      — |    12 |
| Bronze boots          | armor / feet       |           4 |              56 |      — |     8 |
| Bronze shield         | armor / left       |           7 |              50 |      — |    20 |
| Bronze ring           | jewelry / ring1    |         0.1 |              25 |      — |     — |
| Bronze necklace       | jewelry / necklace |         0.1 |              25 |      — |     — |
| Iron knife            | weapon / right     |           1 |              40 |     21 |     — |
| Iron axe              | tool / right       |         2.5 |              58 |     28 |     — |
| Iron pickaxe          | tool / right       |         3.5 |              48 |     24 |     — |
| Iron sword            | weapon / right     |           3 |              63 |     30 |     — |
| Iron spear            | weapon / right     |         3.5 |              58 |     28 |     — |
| Iron helmet           | armor / head       |           3 |              56 |      — |    13 |
| Iron cuirass          | armor / chest      |          10 |              80 |      — |    25 |
| Iron gauntlets        | armor / hands      |           2 |              52 |      — |    11 |
| Iron greaves          | armor / legs       |           6 |              64 |      — |    17 |
| Iron boots            | armor / feet       |           4 |              56 |      — |    13 |
| Iron shield           | armor / left       |           7 |              50 |      — |    25 |
| Iron ring             | jewelry / ring1    |         0.1 |              25 |      — |     — |
| Iron necklace         | jewelry / necklace |         0.1 |              25 |      — |     — |
| Building fittings     | material           |         0.5 |               5 |      — |     — |

## Creation and processing recipes

Creation yields Basic quality. Gloves and boots are counted as pairs. Tanning and smelting have no skill requirement; the supplied starter creation recipes require zero crafting XP. Improvement has separate requirements: `20 × target quality index` crafting XP and `current quality index + 1` appropriate materials, as specified in [items and equipment](items-and-equipment.md).

Station labels are repository-facing identifiers: `hand`, `forge`, `tanning`, and `smelter`. The table describes what a recipe consumes and produces, not whether a particular character may currently use it.

| Output                | Ingredients                                           | Station |
| --------------------- | ----------------------------------------------------- | ------- |
| 1 Wooden club         | 2 Timber                                              | hand    |
| 1 Stone knife         | 1 Stone + 1 Timber                                    | hand    |
| 1 Stone axe           | 2 Stone + 1 Timber + 1 Leather strips                 | hand    |
| 1 Stone pickaxe       | 3 Stone + 2 Timber + 2 Leather strips                 | hand    |
| 1 Stone spear         | 1 Stone + 2 Timber + 1 Leather strips                 | hand    |
| 1 Hide-covered shield | 2 Timber + 1 Leather sheets + 2 Leather strips        | forge   |
| 1 Leather helmet      | 2 Leather sheets + 1 Leather strips                   | forge   |
| 1 Leather armor       | 4 Leather sheets + 2 Leather strips                   | forge   |
| 1 Leather gloves      | 1 Leather sheets + 2 Leather strips                   | forge   |
| 1 Leather leggings    | 3 Leather sheets + 2 Leather strips                   | forge   |
| 1 Leather boots       | 2 Leather sheets + 2 Leather strips                   | forge   |
| 1 Leather sheets      | 1 Hide                                                | tanning |
| 4 Leather strips      | 1 Hide                                                | tanning |
| 4 Leather strips      | 1 Leather sheets                                      | tanning |
| 1 Copper ingots       | 2 Copper ore                                          | smelter |
| 1 Tin ingots          | 2 Tin ore                                             | smelter |
| 4 Bronze ingots       | 3 Copper ingots + 1 Tin ingots                        | smelter |
| 1 Iron ingots         | 2 Iron ore                                            | smelter |
| 1 Bronze knife        | 1 Bronze ingots + 1 Leather strips                    | forge   |
| 1 Bronze axe          | 2 Bronze ingots + 1 Timber + 1 Leather strips         | forge   |
| 1 Bronze pickaxe      | 3 Bronze ingots + 2 Timber + 2 Leather strips         | forge   |
| 1 Bronze sword        | 3 Bronze ingots + 1 Leather strips                    | forge   |
| 1 Bronze spear        | 1 Bronze ingots + 2 Timber + 1 Leather strips         | forge   |
| 1 Bronze helmet       | 2 Bronze ingots + 1 Leather strips                    | forge   |
| 1 Bronze cuirass      | 5 Bronze ingots + 2 Leather strips + 1 Leather sheets | forge   |
| 1 Bronze gauntlets    | 2 Bronze ingots + 2 Leather strips + 1 Leather sheets | forge   |
| 1 Bronze greaves      | 3 Bronze ingots + 2 Leather strips + 1 Leather sheets | forge   |
| 1 Bronze boots        | 2 Bronze ingots + 2 Leather strips + 1 Leather sheets | forge   |
| 1 Bronze shield       | 2 Bronze ingots + 2 Timber + 2 Leather strips         | forge   |
| 1 Bronze ring         | 1 Bronze ingots                                       | forge   |
| 1 Bronze necklace     | 1 Bronze ingots                                       | forge   |
| 1 Iron knife          | 1 Iron ingots + 1 Leather strips                      | forge   |
| 1 Iron axe            | 2 Iron ingots + 1 Timber + 1 Leather strips           | forge   |
| 1 Iron pickaxe        | 3 Iron ingots + 2 Timber + 2 Leather strips           | forge   |
| 1 Iron sword          | 3 Iron ingots + 1 Leather strips                      | forge   |
| 1 Iron spear          | 1 Iron ingots + 2 Timber + 1 Leather strips           | forge   |
| 1 Iron helmet         | 2 Iron ingots + 1 Leather strips                      | forge   |
| 1 Iron cuirass        | 5 Iron ingots + 2 Leather strips + 1 Leather sheets   | forge   |
| 1 Iron gauntlets      | 2 Iron ingots + 2 Leather strips + 1 Leather sheets   | forge   |
| 1 Iron greaves        | 3 Iron ingots + 2 Leather strips + 1 Leather sheets   | forge   |
| 1 Iron boots          | 2 Iron ingots + 2 Leather strips + 1 Leather sheets   | forge   |
| 1 Iron shield         | 2 Iron ingots + 2 Timber + 2 Leather strips           | forge   |
| 1 Iron ring           | 1 Iron ingots                                         | forge   |
| 1 Iron necklace       | 1 Iron ingots                                         | forge   |
| 4 Building fittings   | 1 Bronze ingots                                       | forge   |
