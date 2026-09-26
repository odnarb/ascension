import { describe, expect, it } from 'vitest';
import {
  applyAction,
  newGame,
  parseSave,
  type Race,
  type State,
} from '../../src/model';
import {
  MAX_TRADE_ITEMS,
  TRADE_RECEIPTS,
  resourceOffer,
  resourceTradeAction,
  type TradeOffer,
} from '../../src/resource-trading';
import { trader } from '../../src/world';

function customer(race: Race = 'human', partner = false) {
  const s = newGame(race);
  s.started = true;
  Object.assign(s.player, trader);
  s.inventory.coin = 1000;
  s.inventory.wood = 90;
  s.skills.trade = partner ? 60 : 0;
  if (partner) s.mastery.selected = ['keen-buyer', 'village-partner'];
  return s;
}

function rejectedWithoutChange(s: State, offer: TradeOffer, quantity: number) {
  const before = structuredClone(s);
  expect(resourceTradeAction(s, offer, quantity).ok).toBe(false);
  expect(s).toEqual(before);
  const result = applyAction(s, { type: 'trade', offer, quantity });
  expect(result.ok).toBe(false);
  expect(result.state).toBe(s);
  expect(s).toEqual(before);
}

describe('resource transaction quantities (unit; no network)', () => {
  it.each([
    ['human', false, 4, 5],
    ['human', true, 5, 5],
    ['halfling', false, 5, 4],
    ['halfling', true, 6, 4],
  ] as const)(
    'preserves repeated single-bundle totals for %s / village partner %s',
    (race, partner, price, generalXp) => {
      const initial = customer(race, partner);
      const before = structuredClone(initial);
      const batched = applyAction(initial, {
        type: 'trade',
        offer: 'wood',
        quantity: 13,
      });
      expect(batched.ok, batched.message).toBe(true);
      let repeated = initial;
      for (let i = 0; i < 13; i++) {
        const result = applyAction(repeated, { type: 'trade', offer: 'wood' });
        expect(result.ok).toBe(true);
        repeated = result.state;
      }
      // Batch receipts deliberately use one log entry; every persistent mechanic matches.
      expect({ ...batched.state, log: [] }).toEqual({ ...repeated, log: [] });
      expect(initial).toEqual(before);
      expect(batched.state.inventory.wood).toBe(51);
      expect(batched.state.inventory.coin).toBe(1000 + price * 13);
      expect(batched.state.skills.trade).toBe(initial.skills.trade + 4 * 13);
      expect(batched.state.xp).toBe(generalXp * 13);
      expect(batched.state.trades).toBe(13);
      expect(batched.state.civ.prosperity).toBe(51);
      expect(batched.state.relations.trust).toBe(41);
      expect(parseSave(JSON.stringify(batched.state))).toEqual(batched.state);
    },
  );

  it('retains every catalog sale receipt and defaults an omitted quantity to one bundle', () => {
    for (const [offer, receipt] of Object.entries(TRADE_RECEIPTS)) {
      const s = customer();
      s.inventory[offer as keyof State['inventory']] = 7;
      const quote = resourceOffer(s, offer as TradeOffer);
      expect(quote).toMatchObject({
        direction: 'sell',
        size: 3,
        price: receipt,
        maximum: 2,
        reason: '',
      });
      const result = applyAction(s, {
        type: 'trade',
        offer: offer as TradeOffer,
      });
      expect(result.ok).toBe(true);
      expect(result.state.inventory[offer as keyof State['inventory']]).toBe(4);
      expect(result.state.inventory.coin).toBe(1000 + receipt!);
      expect(result.state.skills.trade).toBe(4);
      expect(result.state.xp).toBe(5);
      expect(result.state.trades).toBe(1);
    }
  });

  it.each([
    ['grain', 3, 3],
    ['healingPotion', 1, 15],
    ['manaPotion', 1, 18],
  ] as const)(
    'buys exact batches of %s without inventing sale XP, counters or resource discounts',
    (offer, size, price) => {
      const s = customer('halfling', true);
      const before = structuredClone(s);
      const quote = resourceOffer(s, offer)!;
      expect(quote).toMatchObject({
        direction: 'buy',
        size,
        price,
        maximum: Math.floor(1000 / price),
      });
      expect(s).toEqual(before);
      const result = applyAction(s, { type: 'trade', offer, quantity: 7 });
      expect(result.ok).toBe(true);
      expect(result.state.inventory[offer]).toBe(size * 7);
      expect(result.state.inventory.coin).toBe(1000 - price * 7);
      expect(result.state.skills).toEqual(s.skills);
      expect(result.state.xp).toBe(s.xp);
      expect(result.state.trades).toBe(s.trades);
      expect(result.state.civ).toEqual(s.civ);
      expect(result.state.relations).toEqual(s.relations);
      let repeated = s;
      for (let i = 0; i < 7; i++)
        repeated = applyAction(repeated, { type: 'trade', offer }).state;
      expect({ ...result.state, log: [] }).toEqual({ ...repeated, log: [] });
    },
  );

  it('caps sales and grain purchases at 3333 bundles while one-item purchases allow 10000', () => {
    expect(MAX_TRADE_ITEMS).toBe(10000);
    const seller = customer();
    seller.inventory.wood = 10000;
    expect(resourceOffer(seller, 'wood')?.maximum).toBe(3333);
    rejectedWithoutChange(seller, 'wood', 3334);
    const sale = applyAction(seller, {
      type: 'trade',
      offer: 'wood',
      quantity: 3333,
    });
    expect(sale.ok).toBe(true);
    expect(sale.state.inventory.wood).toBe(1);
    expect(sale.state.inventory.coin).toBe(14332);
    expect(sale.state.skills.trade).toBe(13332);
    expect(sale.state.xp).toBe(16665);
    expect(sale.state.relations.trust).toBe(100);
    expect(sale.state.civ.prosperity).toBe(100);
    expect(parseSave(JSON.stringify(sale.state))).toEqual(sale.state);
    const buyer = customer();
    buyer.inventory.coin = 1e6;
    expect(resourceOffer(buyer, 'grain')?.maximum).toBe(3333);
    expect(resourceOffer(buyer, 'healingPotion')?.maximum).toBe(10000);
    rejectedWithoutChange(buyer, 'grain', 3334);
    rejectedWithoutChange(buyer, 'healingPotion', 10001);
    const bought = applyAction(buyer, {
      type: 'trade',
      offer: 'healingPotion',
      quantity: 10000,
    });
    expect(bought.ok).toBe(true);
    expect(bought.state.inventory.healingPotion).toBe(10000);
    expect(bought.state.inventory.coin).toBe(850000);
    expect(parseSave(JSON.stringify(bought.state))).toEqual(bought.state);
  });

  it.each([
    0,
    -1,
    0.5,
    NaN,
    Infinity,
    Number.MAX_SAFE_INTEGER,
    '2',
    null,
  ] as const)(
    'rejects malformed or unaffordable quantity %s atomically',
    (quantity) => {
      for (const offer of [
        'wood',
        'grain',
        'healingPotion',
        'manaPotion',
      ] as const)
        rejectedWithoutChange(customer(), offer, quantity as number);
    },
  );

  it('revalidates a stale quote instead of partially filling or overdrawing the request', () => {
    const seller = customer();
    expect(resourceOffer(seller, 'wood')?.maximum).toBe(30);
    seller.inventory.wood = 5;
    rejectedWithoutChange(seller, 'wood', 30);
    expect(resourceOffer(seller, 'wood')?.maximum).toBe(1);
    const buyer = customer();
    expect(resourceOffer(buyer, 'healingPotion')?.maximum).toBe(66);
    buyer.inventory.coin = 14;
    rejectedWithoutChange(buyer, 'healingPotion', 66);
    expect(resourceOffer(buyer, 'healingPotion')?.maximum).toBe(0);
  });

  it('revalidates trader range after movement and rejects nonfinite positions', () => {
    const s = customer();
    expect(resourceOffer(s, 'wood')?.maximum).toBe(30);
    s.player.x = trader.x + 1.7001;
    rejectedWithoutChange(s, 'wood', 1);
    rejectedWithoutChange(s, 'healingPotion', 1);
    expect(resourceOffer(s, 'wood')?.maximum).toBe(0);
    s.player.x = NaN;
    rejectedWithoutChange(s, 'wood', 1);
    s.player.x = trader.x + 1.699;
    expect(resourceTradeAction(s, 'wood', 1).ok).toBe(true);
  });

  it('caps quotes by exact coin, item and trade-counter headroom, leaving no overflow', () => {
    const seller = customer();
    seller.inventory.coin = 1e9 - 8;
    expect(resourceOffer(seller, 'wood')?.maximum).toBe(2);
    rejectedWithoutChange(seller, 'wood', 3);
    expect(resourceTradeAction(seller, 'wood', 2).ok).toBe(true);
    expect(seller.inventory.coin).toBe(1e9);
    rejectedWithoutChange(seller, 'wood', 1);
    const buyer = customer();
    buyer.inventory.grain = 1e9 - 5;
    expect(resourceOffer(buyer, 'grain')?.maximum).toBe(1);
    rejectedWithoutChange(buyer, 'grain', 2);
    expect(resourceTradeAction(buyer, 'grain').ok).toBe(true);
    expect(buyer.inventory.grain).toBe(1e9 - 2);
    rejectedWithoutChange(buyer, 'grain', 1);
    const trades = customer();
    trades.trades = 1e9 - 1;
    expect(resourceOffer(trades, 'wood')?.maximum).toBe(1);
    rejectedWithoutChange(trades, 'wood', 2);
    expect(resourceTradeAction(trades, 'wood').ok).toBe(true);
    expect(trades.trades).toBe(1e9);
    rejectedWithoutChange(trades, 'wood', 1);
  });

  it('saturates legitimate XP at its existing limit while keeping the completed transaction saveable', () => {
    const s = customer();
    s.xp = 1e9 - 3;
    s.skills.trade = 1e9 - 2;
    const result = applyAction(s, {
      type: 'trade',
      offer: 'wood',
      quantity: 30,
    });
    expect(result.ok).toBe(true);
    expect(result.state.xp).toBe(1e9);
    expect(result.state.skills.trade).toBe(1e9);
    expect(result.state.inventory.coin).toBe(1120);
    expect(result.state.inventory.wood).toBe(0);
    expect(parseSave(JSON.stringify(result.state))).toEqual(result.state);
  });

  it('rejects malformed persisted numeric totals before changing either side of a transaction', () => {
    for (const value of [-1, 0.5, NaN, Infinity, 1e9 + 1]) {
      for (const mutate of [
        (s: State) => {
          s.inventory.coin = value;
        },
        (s: State) => {
          s.inventory.wood = value;
        },
        (s: State) => {
          s.xp = value;
        },
        (s: State) => {
          s.skills.trade = value;
        },
        (s: State) => {
          s.trades = value;
        },
      ]) {
        const s = customer();
        mutate(s);
        rejectedWithoutChange(s, 'wood', 1);
      }
    }
  });

  it('rejects unavailable, prototype and malformed offers without turning them into restitution', () => {
    for (const offer of [
      'iron',
      'coin',
      'unknown',
      '__proto__',
      'constructor',
      'toString',
      '',
      null,
      {},
    ]) {
      const s = customer();
      expect(resourceOffer(s, offer as TradeOffer)).toBeNull();
      rejectedWithoutChange(s, offer as TradeOffer, 1);
    }
  });

  it('honors life, location and trust restrictions for both purchases and sales', () => {
    for (const mutate of [
      (s: State) => {
        s.dead = true;
      },
      (s: State) => {
        s.relations.trust = 0;
      },
      (s: State) => {
        s.relations.trust = -1;
      },
      (s: State) => {
        s.journey.location = 'arena';
      },
      (s: State) => {
        s.journey.summary = {} as NonNullable<State['journey']['summary']>;
      },
    ]) {
      const s = customer();
      mutate(s);
      rejectedWithoutChange(s, 'wood', 1);
      rejectedWithoutChange(s, 'healingPotion', 1);
    }
  });

  it('retains singular donation and restitution behavior and rejects batching those village actions', () => {
    const s = customer();
    s.inventory.grain = 9;
    for (const offer of ['donate', 'restitution'] as const) {
      for (const quantity of [0, 2, 0.5, NaN, Infinity]) {
        const result = applyAction(s, { type: 'trade', offer, quantity });
        expect(result.ok).toBe(false);
        expect(result.state).toBe(s);
      }
    }
    const donation = applyAction(s, { type: 'trade', offer: 'donate' });
    expect(donation.ok).toBe(true);
    expect(donation.state.inventory.grain).toBe(6);
    expect(donation.state.civ.food).toBe(3);
    expect(donation.state.skills.trade).toBe(3);
    expect(donation.state.xp).toBe(4);
    s.relations.trust = -10;
    const restitution = applyAction(s, {
      type: 'trade',
      offer: 'restitution',
      quantity: 1,
    });
    expect(restitution.ok).toBe(true);
    expect(restitution.state.inventory.coin).toBe(995);
    expect(restitution.state.relations.trust).toBe(15);
  });
});
