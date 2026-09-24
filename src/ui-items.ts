import { RESOURCES, type Resource } from './model';
import { ITEM_DEFS } from './items';
export const ITEMS: Record<
  Resource,
  { name: string; category: string; description: string; use: string }
> = {
  wood: {
    name: 'Timber',
    category: 'Materials',
    description:
      'Freshly split wood, fragrant with resin. The beginning of a home, a handle, or a warm hearth.',
    use: 'Craft a stone axe or build fields, cottages, and a forge.',
  },
  stone: {
    name: 'Stone',
    category: 'Materials',
    description:
      'Weathered stone gathered from the hillside. Dependable in a foundation.',
    use: 'Craft a stone axe or build a cottage and forge.',
  },
  grain: {
    name: 'Grain',
    category: 'Provisions',
    description:
      'Golden seed for a harvest yet to come. A small store can feed a growing settlement.',
    use: 'Eat to restore up to 15 stamina, plant a field, or share with the village.',
  },
  berries: {
    name: 'Berries',
    category: 'Provisions',
    description:
      'Bright woodland berries, gathered where sunlight reaches the forest floor.',
    use: 'Eat to restore up to 15 stamina, or sell three at a time to Toren.',
  },
  herbs: {
    name: 'Herbs',
    category: 'Provisions',
    description:
      'Aromatic leaves and delicate wildflowers tied into a fragrant bundle.',
    use: 'Trade with Toren. Potion brewing is not available yet.',
  },
  copper: {
    name: 'Copper ore',
    category: 'Materials',
    description:
      'A rough mineral with warm copper glinting through its fractured surface.',
    use: 'Smelt two ore into one copper ingot at the smelter.',
  },
  meat: {
    name: 'Meat',
    category: 'Provisions',
    description:
      'Fresh game harvested from a fallen wild boar. Nothing from the hunt need go to waste.',
    use: 'Eat to restore up to 15 stamina, or sell three at a time to Toren.',
  },
  hide: {
    name: 'Hide',
    category: 'Materials',
    description:
      'A thick, unworked animal hide, ready to be scraped and stretched.',
    use: 'Turn one hide into one leather sheet at the tanning rack.',
  },
  leatherSheet: {
    name: 'Leather sheet',
    category: 'Crafted',
    description:
      'Supple leather, worked from a rough hide. Used to assemble, repair, and improve leather equipment.',
    use: 'Cut one sheet into four leather strips at the tanning rack, or trade it.',
  },
  leatherStrip: {
    name: 'Leather strips',
    category: 'Crafted',
    description:
      'Narrow lengths of worked leather, coiled and ready to bind or fasten.',
    use: 'Bind stone tools and assemble leather equipment.',
  },
  copperIngot: {
    name: 'Copper ingot',
    category: 'Crafted',
    description:
      'A solid bar of refined copper, bearing the marks of the mould.',
    use: 'Trade with Toren. Bronze alloying is not available yet.',
  },
  ...(Object.fromEntries(
    (
      [
        'tin',
        'iron',
        'tinIngot',
        'bronzeIngot',
        'ironIngot',
        'buildingFittings',
        'healingPotion',
        'manaPotion',
      ] as const
    ).map((id) => [
      id,
      {
        name: ITEM_DEFS[id].name,
        category: id.endsWith('Potion')
          ? 'Provisions'
          : id.endsWith('Ingot') || id === 'buildingFittings'
            ? 'Crafted'
            : 'Materials',
        description: '',
        use: id.endsWith('Potion')
          ? 'Drink from inventory to restore up to 35 health or mana.'
          : 'Used by documented crafting recipes. Local supply is not yet available.',
      },
    ]),
  ) as Record<
    | 'tin'
    | 'iron'
    | 'tinIngot'
    | 'bronzeIngot'
    | 'ironIngot'
    | 'buildingFittings'
    | 'healingPotion'
    | 'manaPotion',
    { name: string; category: string; description: string; use: string }
  >),
  iron: {
    name: 'Iron ore',
    category: 'Materials',
    description:
      'Heavy dark ore, split from a rocky outcrop and flecked with iron-bearing mineral.',
    use: 'Smelt two ore into one iron ingot at the village smelter.',
  },
  ironIngot: {
    name: 'Iron ingot',
    category: 'Crafted',
    description: 'A solid grey bar of worked iron, ready for the forge.',
    use: 'Forge iron weapons, tools, armor, and jewelry. Repair or improve iron gear with matching ingots.',
  },
  coin: {
    name: 'Coin',
    category: 'Currency',
    description: 'Worn gold changing hands at the village market.',
    use: 'Buy grain or make amends with the village trader.',
  },
};
export const itemIcon = (r: Resource, extra = '') => {
  if (r === 'iron' || r === 'ironIngot')
    return (
      '<span class="item-art iron-item-art ' +
      extra +
      '" aria-hidden="true" style="background-image:url(/assets/ui/' +
      (r === 'iron' ? 'iron-ore' : 'iron-ingot') +
      '.png)"></span>'
    );
  const fallback: Partial<Record<Resource, number>> = {
    tin: 5,
    iron: 5,
    tinIngot: 10,
    bronzeIngot: 10,
    ironIngot: 10,
    buildingFittings: 10,
    healingPotion: 4,
    manaPotion: 4,
  };
  const i = fallback[r] ?? RESOURCES.indexOf(r);
  return (
    '<span class="item-art ' +
    extra +
    '" aria-hidden="true" style="--ix:' +
    (i % 4) +
    ';--iy:' +
    Math.floor(i / 4) +
    '"></span>'
  );
};
