import type { State, Child, Race } from './model';
import { itemDefinition } from './items';
import { CAMPAIGN_AGES, type CampaignAge } from './campaign';
import { perkBonus } from './mastery';

export type MaintenanceLine = {
  id: string;
  kind: 'building' | 'gear';
  label: string;
  need: number;
  paid: number;
  loss: number;
};
export type TransitionPlan = {
  from: CampaignAge;
  to: CampaignAge;
  years: number;
  cap: number;
  spent: number;
  successor: string;
  generation: number;
  lines: MaintenanceLine[];
};
export type LifeRecord = TransitionPlan & {
  name: string;
  race: Race;
  spouse: string | null;
  children: Child[];
  familyFormedLater: boolean;
  previousGeneration: number;
};

export function preservationPlan(s: State): TransitionPlan | null {
  const index = CAMPAIGN_AGES.indexOf(s.campaign.age);
  const to = CAMPAIGN_AGES[index + 1];
  if (!to) return null;
  const years = Math.max(0, 80 - s.age) + 70;
  const periods = Math.ceil(years / 25);
  const cap = Math.floor(s.inventory.coin * 0.1);
  const gear = [...s.equipment, ...s.storage.equipment].sort((a, b) => {
    const rank = (id: string) =>
      ['ring1', 'necklace'].includes(itemDefinition(id)?.primarySlot ?? '')
        ? 0
        : 1;
    return rank(a.itemId) - rank(b.itemId) || a.uid.localeCompare(b.uid);
  });
  const lines: MaintenanceLine[] = [
    ...[...s.buildings]
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((b) => ({
        id: b.id,
        kind: 'building' as const,
        label: b.kind + (b.construction ? ' (unfinished site)' : ''),
        need: Math.max(
          1,
          periods * (b.kind === 'field' ? 1 : 2) -
            perkBonus(s, 'buildingUpkeepDiscount'),
        ),
        paid: 0,
        loss: 0,
      })),
    ...gear.map((e) => ({
      id: e.uid,
      kind: 'gear' as const,
      label: itemDefinition(e.itemId)!.name,
      need: Math.max(1, periods - perkBonus(s, 'equipmentUpkeepDiscount')),
      paid: 0,
      loss: 0,
    })),
  ];
  let remaining = cap;
  for (const line of lines) {
    line.paid = Math.min(line.need, remaining);
    remaining -= line.paid;
    line.loss = Math.round(20 * (1 - line.paid / line.need) * 100) / 100;
  }
  return {
    from: s.campaign.age,
    to,
    years,
    cap,
    spent: cap - remaining,
    successor: ['Rowan', 'Elian', 'Sera'][index],
    generation: s.generation + 3,
    lines,
  };
}

/** Apply the previously disclosed plan exactly once, on the owning victory. */
export function preserveLife(s: State, plan: TransitionPlan): LifeRecord {
  const record: LifeRecord = {
    ...structuredClone(plan),
    name: s.name,
    race: s.race,
    spouse: s.spouse,
    children: structuredClone(s.children),
    familyFormedLater: !s.spouse,
    previousGeneration: s.generation,
  };
  s.inventory.coin -= plan.spent;
  for (const line of plan.lines) {
    const asset =
      line.kind === 'building'
        ? s.buildings.find((b) => b.id === line.id)
        : [...s.equipment, ...s.storage.equipment].find(
            (e) => e.uid === line.id,
          );
    if (asset) asset.condition = Math.max(0, asset.condition - line.loss);
  }
  return record;
}
