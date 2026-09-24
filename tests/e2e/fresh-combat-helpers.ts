import { expect, type Page } from '@playwright/test';
import { aimAt, readState } from './gameplay-helpers';
import { attackProfile } from '../../src/player-combat';

// Observation-guided test player: no state writes, time acceleration, or rewards.
// This proves earned equipment can win with correct responses, not human balance.
export async function fightWithEarnedGear(
  page: Page,
  regional: boolean,
  options: { magicOnly?: boolean } = {},
) {
  const deadline = Date.now() + 180000;
  while (Date.now() < deadline) {
    const s = await readState(page);
    expect(s.dead, 'Fresh character survived the earned-gear encounter').toBe(
      false,
    );
    const boss = regional ? s.campaign.regionalBoss : s.journey.encounter;
    if (!boss || boss.hp <= 0) return;
    const decision = await page.evaluate(
      async ({ regional, magicOnly }) => {
        const entry = (
          document.querySelector(
            'script[src*="/src/main.ts"]',
          ) as HTMLScriptElement
        ).src;
        const combatUrl = new URL('./encounter-combat.ts', entry).href;
        const regionalUrl = new URL('./regional-boss.ts', entry).href;
        const equipmentUrl = new URL('./equipment.ts', entry).href;
        const playerCombatUrl = new URL('./player-combat.ts', entry).href;
        const { game } = await import(/* @vite-ignore */ entry);
        const { encounterAttackGeometry, attackContains } = await import(
          /* @vite-ignore */ combatUrl
        );
        const { bossAttackGeometry } = await import(
          /* @vite-ignore */ regionalUrl
        );
        const { carrySpeed } = await import(/* @vite-ignore */ equipmentUrl);
        const { attackProfile } = await import(
          /* @vite-ignore */ playerCombatUrl
        );
        const scene = game.scene.getScene(regional ? 'world' : 'campaign');
        const s = scene.store.state,
          p = s.player;
        const enemy = regional ? s.campaign.regionalBoss : s.journey.encounter;
        if (!enemy)
          return {
            keys: [] as string[],
            evade: false,
            cooldown: 1,
            canAttack: false,
          };
        const motion = regional ? scene.bossMotion : scene.motion;
        const shape = regional
          ? bossAttackGeometry(
              motion,
              (x: number, y: number) => !scene.blockedAt(x, y),
            )
          : encounterAttackGeometry(motion, enemy.id);
        const inDanger = (q: { x: number; y: number }) =>
          !!shape &&
          attackContains({ ...shape, radius: shape.radius + 0.2 }, q);
        const bounds = regional
          ? { minX: 10.2, maxX: 13.8, minY: 29.1, maxY: 32.9 }
          : { minX: 10.2, maxX: 19.8, minY: 10.2, maxY: 19.8 };
        const clear = (q: { x: number; y: number }) =>
          q.x > bounds.minX &&
          q.x < bounds.maxX &&
          q.y > bounds.minY &&
          q.y < bounds.maxY &&
          (!regional || !scene.blockedAt(q.x, q.y));
        const positionReady = clear(p);
        // Async input overhead can carry a walking player beyond the predicted
        // endpoint. Recover into the clearing before choosing a firing position;
        // a preferred target distance outside the encounter is never a stop.
        const returnPoint = {
          x: Math.max(bounds.minX + 0.1, Math.min(bounds.maxX - 0.1, p.x)),
          y: Math.max(bounds.minY + 0.1, Math.min(bounds.maxY - 0.1, p.y)),
        };
        const returnDistance = (q: { x: number; y: number }) =>
          Math.hypot(q.x - returnPoint.x, q.y - returnPoint.y);
        const distance = (q: { x: number; y: number }) =>
          Math.hypot(q.x - enemy.x, q.y - enemy.y);
        const threatened = inDanger(p);
        const physical = attackProfile(s, 'rightHand');
        const spell = attackProfile(s, 'leftHand');
        const desiredRange =
          !magicOnly && p.mana < spell.cost && motion.phase === 'recover'
            ? Math.max(0.5, physical.range - 0.25)
            : Math.max(0.5, spell.range - 1.1);
        if (
          positionReady &&
          !threatened &&
          Math.abs(distance(p) - desiredRange) < 0.35
        )
          return {
            keys: [] as string[],
            evade: false,
            cooldown: scene.cooldown,
            canAttack: true,
          };
        const speed = 145 * carrySpeed(s);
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
        const options = keys
          .map((keys, i) => {
            const sx = Math.cos((i * Math.PI) / 4) * speed * 0.18;
            const sy = Math.sin((i * Math.PI) / 4) * speed * 0.18;
            const q = {
              x: p.x + sx / 80 + sy / 40,
              y: p.y + sy / 40 - sx / 80,
            };
            return {
              keys,
              q,
              score: positionReady
                ? (inDanger(q) ? 100 : 0) + Math.abs(distance(q) - desiredRange)
                : returnDistance(q),
            };
          })
          .filter(
            (o) =>
              (clear(o.q) ||
                (!positionReady &&
                  returnDistance(o.q) < returnDistance(p) - 0.001)) &&
              (!regional ||
                [0.25, 0.5, 0.75, 1].every(
                  (t) =>
                    !scene.blockedAt(
                      p.x + (o.q.x - p.x) * t,
                      p.y + (o.q.y - p.y) * t,
                    ),
                )),
          )
          .sort((a, b) => a.score - b.score);
        return {
          keys: options[0]?.keys ?? [],
          evade:
            threatened &&
            motion.remaining < 0.3 &&
            String(motion.phase).endsWith('Warning'),
          cooldown: scene.cooldown,
          canAttack: positionReady,
        };
      },
      { regional, magicOnly: options.magicOnly ?? false },
    );
    if (decision.evade && s.player.stamina >= 15)
      await page.keyboard.press('Space');
    for (const key of decision.keys) await page.keyboard.down(key);
    const distance = Math.hypot(boss.x - s.player.x, boss.y - s.player.y);
    const spell = attackProfile(s, 'leftHand');
    const physical = attackProfile(s, 'rightHand');
    if (
      decision.canAttack &&
      decision.cooldown <= 0 &&
      distance < spell.range - 0.1 &&
      s.player.mana >= spell.cost
    ) {
      await aimAt(page, boss);
      await page.mouse.down({ button: 'left' });
      await page.waitForTimeout(30);
      await page.mouse.up({ button: 'left' });
    } else if (
      !options.magicOnly &&
      decision.canAttack &&
      decision.cooldown <= 0 &&
      distance < physical.range - 0.1 &&
      s.player.stamina >= physical.cost
    ) {
      await aimAt(page, boss);
      await page.mouse.down({ button: 'right' });
      await page.waitForTimeout(30);
      await page.mouse.up({ button: 'right' });
    }
    await page.waitForTimeout(decision.keys.length ? 150 : 80);
    for (const key of decision.keys) await page.keyboard.up(key);
  }
  throw new Error(
    'Fresh encounter did not finish within its test budget: ' +
      JSON.stringify(await readState(page)),
  );
}
