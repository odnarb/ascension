import { expect, type Page } from '@playwright/test';
import { maxHp, type State } from '../../src/model';
import { attackProfile } from '../../src/player-combat';
import { aimAt, readState } from './gameplay-helpers';

export type EarnedBuild = 'melee' | 'caster';
export const earnedCampaignEncounters = [
  'woodland-anchor',
  'intake-guardian',
  'grid-sentinel',
  'relay-warden',
  'veyr-first',
  'veyr-second',
  'veyr-final',
] as const;
export const remainingEarnedEncounters = (s: State) =>
  earnedCampaignEncounters.filter(
    (id) => !s.campaign.defeatedBosses.includes(id),
  );
export type EarnedFightMetrics = {
  encounter: string;
  activeSeconds: number | null;
  wallSeconds: number;
  observedHpLoss: number;
  minimumHp: number;
  minimumMana: number;
  minimumStamina: number;
  physicalInputs: number;
  emberInputs: number;
  rimeInputs: number;
  successfulRimeEffects: number;
  evadeInputs: number;
  healingPotions: number;
  manaPotions: number;
  retries: number;
  magicXpAtEntry: number;
  magicXpAtExit: number;
  magicMilestones: {
    threshold: number;
    xpBefore: number;
    xpAfter: number;
    attempt: number;
    wallSeconds: number;
    enemyHpBefore: number | null;
    enemyHpAfter: number | null;
    encounterStillActive: boolean;
    dead: boolean;
    selectedPerks: string[];
    remainingEncounters: readonly string[];
  }[];
};

// The driver reads the same telegraph geometry visible to the player. It never
// dispatches reducers, changes positions, grants resources, or accelerates time.
// Precise automated reactions establish feasibility, not human difficulty.
export async function fightEarnedCampaign(
  page: Page,
  build: EarnedBuild,
  metrics: EarnedFightMetrics[],
  regional = false,
) {
  let previous = await readState(page);
  const enemy = regional
    ? previous.campaign.regionalBoss
    : previous.journey.encounter;
  expect(enemy, 'An encounter was entered through player input').toBeTruthy();
  const metric: EarnedFightMetrics = {
    encounter: regional ? 'woodland-anchor' : previous.journey.encounter!.id,
    activeSeconds: previous.journey.location === 'refuge' ? null : 0,
    wallSeconds: 0,
    observedHpLoss: 0,
    minimumHp: previous.player.hp,
    minimumMana: previous.player.mana,
    minimumStamina: previous.player.stamina,
    physicalInputs: 0,
    emberInputs: 0,
    rimeInputs: 0,
    successfulRimeEffects: 0,
    evadeInputs: 0,
    healingPotions: 0,
    manaPotions: 0,
    retries: 0,
    magicXpAtEntry: previous.skills.magic,
    magicXpAtExit: previous.skills.magic,
    magicMilestones: [],
  };
  metrics.push(metric);
  const startedAt = Date.now();
  const deadline = startedAt + 240000;
  while (Date.now() < deadline) {
    const state = await readState(page);
    metric.magicXpAtExit = state.skills.magic;
    for (const threshold of [20, 40, 60]) {
      if (
        previous.skills.magic < threshold &&
        state.skills.magic >= threshold
      ) {
        const beforeBoss = regional
          ? previous.campaign.regionalBoss
          : previous.journey.encounter;
        const afterBoss = regional
          ? state.campaign.regionalBoss
          : state.journey.encounter;
        metric.magicMilestones.push({
          threshold,
          xpBefore: previous.skills.magic,
          xpAfter: state.skills.magic,
          attempt: metric.retries + 1,
          wallSeconds: (Date.now() - startedAt) / 1000,
          enemyHpBefore: beforeBoss?.hp ?? null,
          enemyHpAfter: afterBoss?.hp ?? null,
          encounterStillActive: !!afterBoss && afterBoss.hp > 0,
          dead: state.dead,
          selectedPerks: [...state.mastery.selected],
          remainingEncounters: remainingEarnedEncounters(state),
        });
      }
    }
    const activeDelta = state.clock - previous.clock;
    // Checkpoint restores move the clock backward. Count actual observed time
    // across attempts; do not subtract an unsuccessful attempt from the result.
    metric.wallSeconds = (Date.now() - startedAt) / 1000;
    if (metric.activeSeconds !== null && activeDelta >= 0 && activeDelta < 10)
      metric.activeSeconds += activeDelta;
    metric.observedHpLoss += Math.max(0, previous.player.hp - state.player.hp);
    metric.minimumHp = Math.min(metric.minimumHp, state.player.hp);
    metric.minimumMana = Math.min(metric.minimumMana, state.player.mana);
    metric.minimumStamina = Math.min(
      metric.minimumStamina,
      state.player.stamina,
    );
    const slowKey = regional ? 'regionalSlow' : 'encounterSlow';
    if (state.combatEffects[slowKey] > previous.combatEffects[slowKey] + 0.1)
      metric.successfulRimeEffects++;
    previous = state;
    if (state.dead) {
      expect(
        metric.retries,
        'At most two earned checkpoint retries',
      ).toBeLessThan(2);
      await expect(page.locator('#retry-checkpoint')).toBeEnabled();
      metric.retries++;
      await page.locator('#retry-checkpoint').click();
      continue;
    }
    const boss = regional
      ? state.campaign.regionalBoss
      : state.journey.encounter;
    if (!boss || boss.hp <= 0) return metric;
    const consumable =
      state.player.hp < maxHp(state) * 0.45 && state.inventory.healingPotion > 0
        ? 'healingPotion'
        : build === 'caster' &&
            state.player.mana < attackProfile(state, 'leftHand').cost &&
            state.inventory.manaPotion > 0
          ? 'manaPotion'
          : null;
    if (consumable) {
      await page.keyboard.press('I');
      await page.locator(`[data-item="${consumable}"]`).click();
      await page.locator('#drink-potion').click();
      await page.keyboard.press('Escape');
      if (consumable === 'healingPotion') metric.healingPotions++;
      else metric.manaPotions++;
      continue;
    }
    const decision = await page.evaluate(
      async ({ regional, build }) => {
        const entry = (
          document.querySelector(
            'script[src*="/src/main.ts"]',
          ) as HTMLScriptElement
        ).src;
        const { game } = await import(/* @vite-ignore */ entry);
        const { encounterAttackGeometry, attackContains } = await import(
          /* @vite-ignore */ new URL('./encounter-combat.ts', entry).href
        );
        const { bossAttackGeometry } = await import(
          /* @vite-ignore */ new URL('./regional-boss.ts', entry).href
        );
        const { carrySpeed } = await import(
          /* @vite-ignore */ new URL('./equipment.ts', entry).href
        );
        const { attackProfile } = await import(
          /* @vite-ignore */ new URL('./player-combat.ts', entry).href
        );
        const scene = game.scene.getScene(regional ? 'world' : 'campaign');
        const s = scene.store.state;
        const enemy = regional ? s.campaign.regionalBoss : s.journey.encounter;
        if (!enemy)
          return {
            keys: [] as string[],
            evade: false,
            cooldown: 1,
            canAttack: false,
            phase: '',
            threatened: false,
          };
        const motion = regional ? scene.bossMotion : scene.motion;
        const shape = regional
          ? bossAttackGeometry(
              motion,
              (x: number, y: number) => !scene.blockedAt(x, y),
            )
          : encounterAttackGeometry(motion, enemy.id);
        const danger = (q: { x: number; y: number }) =>
          !!shape &&
          attackContains({ ...shape, radius: shape.radius + 0.25 }, q);
        const bounds = regional
          ? { minX: 10.2, maxX: 13.8, minY: 29.1, maxY: 32.9 }
          : { minX: 10.2, maxX: 19.8, minY: 10.2, maxY: 19.8 };
        const clear = (q: { x: number; y: number }) =>
          q.x > bounds.minX &&
          q.x < bounds.maxX &&
          q.y > bounds.minY &&
          q.y < bounds.maxY &&
          (!regional || !scene.blockedAt(q.x, q.y));
        const positionReady = clear(s.player);
        // Real input can remain held longer than the predicted step. Re-enter
        // the clearing before parking at a preferred range or attempting a hit.
        const returnPoint = {
          x: Math.max(
            bounds.minX + 0.1,
            Math.min(bounds.maxX - 0.1, s.player.x),
          ),
          y: Math.max(
            bounds.minY + 0.1,
            Math.min(bounds.maxY - 0.1, s.player.y),
          ),
        };
        const returnDistance = (q: { x: number; y: number }) =>
          Math.hypot(q.x - returnPoint.x, q.y - returnPoint.y);
        const distance = (q: { x: number; y: number }) =>
          Math.hypot(q.x - enemy.x, q.y - enemy.y);
        const profile = attackProfile(
          s,
          build === 'melee' ? 'rightHand' : 'leftHand',
        );
        const desiredRange = Math.max(
          0.5,
          profile.range - (build === 'melee' ? 0.3 : 1),
        );
        const threatened = danger(s.player);
        const speed = 145 * carrySpeed(s) * (s.journey.ascended ? 1.65 : 1);
        const keys = [
          ['d'],
          ['d', 's'],
          ['s'],
          ['a', 's'],
          ['a'],
          ['a', 'w'],
          ['w'],
          ['d', 'w'],
        ];
        const choices = keys
          .map((keys, i) => {
            const sx = Math.cos((i * Math.PI) / 4) * speed * 0.16;
            const sy = Math.sin((i * Math.PI) / 4) * speed * 0.16;
            const q = {
              x: s.player.x + sx / 80 + sy / 40,
              y: s.player.y + sy / 40 - sx / 80,
            };
            return {
              keys,
              q,
              score: positionReady
                ? (danger(q) ? 100 : 0) + Math.abs(distance(q) - desiredRange)
                : returnDistance(q),
            };
          })
          .filter(
            (choice) =>
              (clear(choice.q) ||
                (!positionReady &&
                  returnDistance(choice.q) <
                    returnDistance(s.player) - 0.001)) &&
              (!regional ||
                [0.25, 0.5, 0.75, 1].every(
                  (t) =>
                    !scene.blockedAt(
                      s.player.x + (choice.q.x - s.player.x) * t,
                      s.player.y + (choice.q.y - s.player.y) * t,
                    ),
                )),
          )
          .sort((a, b) => a.score - b.score);
        return {
          keys:
            positionReady &&
            !threatened &&
            Math.abs(distance(s.player) - desiredRange) < 0.25
              ? []
              : (choices[0]?.keys ?? []),
          evade:
            threatened &&
            motion.remaining < 0.3 &&
            String(motion.phase).endsWith('Warning'),
          cooldown: scene.cooldown,
          canAttack: positionReady,
          phase: motion.phase,
          threatened,
        };
      },
      { regional, build },
    );
    if (decision.evade && state.player.stamina >= 15) {
      await page.keyboard.press('Space');
      metric.evadeInputs++;
    }
    for (const key of decision.keys) await page.keyboard.down(key);
    const distance = Math.hypot(
      boss.x - state.player.x,
      boss.y - state.player.y,
    );
    const primary = attackProfile(
      state,
      build === 'melee' ? 'rightHand' : 'leftHand',
    );
    const rime = attackProfile(state, 'rightHand');
    // Rime is used for a real approach window once earned. It is never forced
    // during a fixed warning, charge, or recovery that its slow does not affect.
    const useRime =
      build === 'caster' &&
      rime.spell === 'rime' &&
      decision.phase === 'approach' &&
      state.combatEffects[slowKey] <= 0 &&
      state.player.mana >= rime.cost &&
      distance < rime.range - 0.1;
    const profile = useRime ? rime : primary;
    if (
      decision.canAttack &&
      decision.cooldown <= 0 &&
      distance < profile.range - 0.1 &&
      state.player[profile.vital] >= profile.cost
    ) {
      await aimAt(page, boss);
      const button = build === 'melee' || useRime ? 'right' : 'left';
      await page.mouse.down({ button });
      await page.waitForTimeout(30);
      await page.mouse.up({ button });
      if (build === 'melee') metric.physicalInputs++;
      else if (useRime) metric.rimeInputs++;
      else metric.emberInputs++;
    }
    await page.waitForTimeout(decision.keys.length ? 130 : 80);
    for (const key of decision.keys) await page.keyboard.up(key);
  }
  throw new Error(
    'Earned campaign encounter exceeded four minutes: ' +
      JSON.stringify({ metric, state: await readState(page) }),
  );
}

export function earnedSnapshot(s: State) {
  return {
    clock: s.clock,
    day: s.day,
    generation: s.generation,
    age: s.campaign.age,
    location: s.journey.location,
    xp: s.xp,
    skills: s.skills,
    vitals: { hp: s.player.hp, mana: s.player.mana, stamina: s.player.stamina },
    inventory: s.inventory,
    equipment: s.equipment,
    equipmentSlots: s.equipmentSlots,
    mastery: s.mastery,
    defeatedBosses: s.campaign.defeatedBosses,
    lives: s.journey.lives,
    wounds: s.journey.wounds,
    restored: s.journey.restored,
  };
}
