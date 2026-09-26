import type { Resource, State } from './model';
import { perkBonus } from './mastery';
import { awardPractice } from './experience';
import { distance, trader } from './world';

export const TRADE_RECEIPTS: Partial<Record<Resource, number>> = {
  wood: 4,
  stone: 4,
  berries: 3,
  herbs: 4,
  copper: 6,
  meat: 5,
  hide: 9,
  leatherSheet: 10,
  leatherStrip: 3,
  copperIngot: 14,
};
export type TradeOffer = Exclude<Resource, 'coin'> | 'donate' | 'restitution';
export const MAX_TRADE_ITEMS = 10000;
const MAX_COUNT = 1e9;
const validCount = (n: number) =>
  Number.isSafeInteger(n) && n >= 0 && n <= MAX_COUNT;
const purchases = {
  grain: { size: 3, price: 3 },
  healingPotion: { size: 1, price: 15 },
  manaPotion: { size: 1, price: 18 },
};

export function resourceOffer(s: State, offer: TradeOffer) {
  if (typeof offer !== 'string') return null;
  const buy = Object.hasOwn(purchases, offer)
    ? purchases[offer as keyof typeof purchases]
    : undefined;
  const receipt = Object.hasOwn(TRADE_RECEIPTS, offer)
    ? TRADE_RECEIPTS[offer as Resource]
    : undefined;
  if (!buy && receipt === undefined) return null;
  const resource = offer as Resource;
  const size = buy?.size ?? 3;
  const price =
    buy?.price ??
    receipt! + (s.race === 'halfling' ? 1 : 0) + perkBonus(s, 'bundleBonus');
  let reason =
    s.dead || s.journey.location !== 'home' || s.journey.summary
      ? 'Trade at home during your current life.'
      : s.relations.trust <= 0
        ? 'Rebuild trading trust before trading.'
        : '';
  if (!reason && !(distance(s.player, trader) < 1.7))
    reason = 'Move closer to Toren to trade supplies.';
  if (
    ![
      s.inventory.coin,
      s.inventory[resource],
      s.trades,
      s.xp,
      s.skills.trade,
    ].every(validCount)
  )
    reason = 'The transaction totals are outside the supported range.';
  const limit = Math.floor(MAX_TRADE_ITEMS / size);
  const maximum = reason
    ? 0
    : Math.max(
        0,
        Math.min(
          limit,
          buy
            ? Math.min(
                Math.floor(s.inventory.coin / price),
                Math.floor((MAX_COUNT - s.inventory[resource]) / size),
              )
            : Math.min(
                Math.floor(s.inventory[resource] / size),
                Math.floor((MAX_COUNT - s.inventory.coin) / price),
                MAX_COUNT - s.trades,
              ),
        ),
      );
  if (!reason && !maximum)
    reason = buy
      ? 'Not enough coin or inventory capacity.'
      : 'Not enough goods or room for this sale.';
  return {
    resource,
    direction: buy ? ('buy' as const) : ('sell' as const),
    size,
    price,
    maximum,
    reason,
  };
}

/** The reducer supplies a private state copy. Validate the entire batch before mutation. */
export function resourceTradeAction(s: State, offer: TradeOffer, quantity = 1) {
  const quoted = resourceOffer(s, offer);
  if (!quoted) return { ok: false, message: 'That offer is not available.' };
  if (quoted.reason) return { ok: false, message: quoted.reason };
  if (
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > quoted.maximum
  )
    return {
      ok: false,
      message: `Choose a whole quantity from 1 to ${quoted.maximum}.`,
    };
  const count = quantity * quoted.size,
    coins = quantity * quoted.price;
  const label =
    quoted.resource === 'wood'
      ? 'timber'
      : quoted.resource === 'healingPotion'
        ? 'healing potions'
        : quoted.resource === 'manaPotion'
          ? 'mana potions'
          : quoted.resource;
  if (quoted.direction === 'buy') {
    s.inventory.coin -= coins;
    s.inventory[quoted.resource] += count;
    return { ok: true, message: `Bought ${count} ${label} for ${coins} coin.` };
  }
  s.inventory[quoted.resource] -= count;
  s.inventory.coin += coins;
  s.trades += quantity;
  s.civ.prosperity = Math.min(100, s.civ.prosperity + 2 * quantity);
  s.relations.trust = Math.min(100, s.relations.trust + 2 * quantity);
  // Preserve per-bundle Human rounding: ceil(4 × 1.15) each, not ceil(4 × n × 1.15).
  for (let i = 0; i < quantity; i++) awardPractice(s, 'trade', 4);
  return { ok: true, message: `Sold ${count} ${label} for ${coins} coin.` };
}
