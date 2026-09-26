import { tradeQuantity } from './trade-helpers';
import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { CHECKPOINT_KEY, type State } from '../../src/model';
import { preservationPlan } from '../../src/continuity';
import {
  fixtures,
  trader,
  WOODLAND_APPROACH,
  WORKS_SITE,
} from '../../src/world';
import { aimAt, readState, walkTo } from './gameplay-helpers';
import {
  earnedSnapshot,
  fightEarnedCampaign,
  type EarnedFightMetrics,
} from './earned-campaign-helpers';

// Large, earned recovery: all changes use normal inputs. Evaluation only reads
// state, camera geometry, collision and the checkpoint saved by the game itself.
test('earned cottage and supplies survive genuine defeat, funded preservation and reload', async ({
  page,
}, testInfo) => {
  test.setTimeout(480000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const fights: EarnedFightMetrics[] = [];
  const stages: object[] = [];
  const startedAt = Date.now();
  let checkpoint: State | undefined;
  let completed = false;
  let deliberateFailedAttempts = 0;
  const record = async (name: string, supplied?: State) => {
    const state = supplied ?? (await readState(page));
    stages.push({
      name,
      wallSeconds: (Date.now() - startedAt) / 1000,
      snapshot: earnedSnapshot(state),
      buildings: state.buildings,
      storage: state.storage,
      summary: state.journey.summary,
      dead: state.dead,
      plan: state.journey.plan,
    });
  };
  const gather = async (id: string, resource: 'wood' | 'stone' | 'herbs') => {
    await walkTo(page, fixtures.find((fixture) => fixture.id === id)!, 1.25);
    // Repeated herb rounds respect the real cooldown; no accelerated clock.
    await expect
      .poll(
        async () => {
          const state = await readState(page);
          return (state.resources[id] ?? 0) <= state.clock;
        },
        { timeout: 25000 },
      )
      .toBe(true);
    const before = (await readState(page)).inventory[resource];
    await page.keyboard.press('E');
    await expect
      .poll(async () => (await readState(page)).inventory[resource], {
        timeout: 12000,
      })
      .toBe(before + 3);
  };
  const sleep = async () => {
    await walkTo(
      page,
      fixtures.find((fixture) => fixture.kind === 'camp')!,
      1.25,
    );
    await page.keyboard.press('E');
    await page.locator('[data-rest="day"]').click();
  };
  const unchangedHoldings = (actual: State, expected: State) => {
    expect(actual.inventory).toEqual(expected.inventory);
    expect(actual.equipment).toEqual(expected.equipment);
    expect(actual.equipmentSlots).toEqual(expected.equipmentSlots);
    expect(actual.storage).toEqual(expected.storage);
    expect(actual.buildings).toEqual(expected.buildings);
    expect(actual.nextEquipmentId).toBe(expected.nextEquipmentId);
  };
  await page.goto('/');
  await page.locator('#lineage-name').fill('Earned recovery');
  await page.getByRole('button', { name: 'Begin your story' }).click();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await readState(page)).xp).toBe(0);
  expect((await readState(page)).inventory.coin).toBe(0);
  try {
    await test.step('earn equipment, a potion and a real cottage', async () => {
      for (let round = 0; round < 3; round++)
        for (const id of ['herbs-3', 'herbs-10', 'herbs-4'])
          await gather(id, 'herbs');
      await walkTo(page, trader, 1.25);
      await page.keyboard.press('E');
      for (let sale = 0; sale < 9; sale++) await tradeQuantity(page, 'herbs');
      expect((await readState(page)).inventory.coin).toBe(36);
      await tradeQuantity(page, 'manaPotion');
      await page.locator('#open-equipment-market').click();
      await page.locator('#market-offer-stone-axe').click();
      await page.locator('#confirm-equipment').click();
      const axe = (await readState(page)).equipment.find(
        (item) => item.itemId === 'stone-axe',
      )!;
      await page.locator('[data-page="inventory"]').click();
      await page.locator(`[data-item="${axe.uid}"]`).click();
      await page.locator('[data-equip-slot="rightHand"]').click();
      await page.keyboard.press('Escape');
      for (const id of ['tree-28', 'tree-41', 'tree-20'])
        await gather(id, 'wood');
      await gather('rock-10', 'stone');
      await walkTo(page, { x: 21, y: 32 });
      await page.keyboard.press('B');
      await page.locator('[data-build="cottage"]').click();
      const site = await page.evaluate(async () => {
        const entry = (
          document.querySelector(
            'script[src*="/src/main.ts"]',
          ) as HTMLScriptElement
        ).src;
        const { game } = await import(/* @vite-ignore */ entry);
        const camera = game.scene.getScene('world').cameras.main;
        const rect = game.canvas.getBoundingClientRect();
        const point = camera.matrix.transformPoint(
          (23 - 33) * 40 - camera.scrollX,
          (23 + 33) * 20 - camera.scrollY,
        );
        return { x: rect.left + point.x, y: rect.top + point.y };
      });
      await page.mouse.click(site.x, site.y);
      await expect
        .poll(async () => (await readState(page)).buildings.length)
        .toBe(1);
      const cottage = (await readState(page)).buildings[0];
      expect(cottage.kind).toBe('cottage');
      await walkTo(page, cottage, 1.25);
      await page.keyboard.press('E');
      await expect
        .poll(async () => (await readState(page)).buildings[0].construction, {
          timeout: 120_000,
        })
        .toBeUndefined();
      await page.keyboard.press('E');
      await page
        .locator(
          '[data-transfer="deposit"][data-storage-item="equipment-1"] button',
        )
        .click();
      await page
        .locator('[data-transfer="deposit"][data-storage-item="wood"] button')
        .click();
      expect((await readState(page)).storage.equipment[0].uid).toBe(
        'equipment-1',
      );
      expect((await readState(page)).storage.inventory.wood).toBe(1);
      await page.keyboard.press('Escape');
      await page.locator('[data-command="left"]').click();
      expect((await readState(page)).leftHand).toBe('ember');
      await sleep();
      await record('earned preparations');
    });
    await test.step('earn and retain the earlier woodland victory', async () => {
      await walkTo(page, WOODLAND_APPROACH, 0.15);
      await page.keyboard.press('E');
      await fightEarnedCampaign(page, 'melee', fights, true);
      expect((await readState(page)).campaign.defeatedBosses).toEqual([
        'woodland-anchor',
      ]);
      expect((await readState(page)).inventory.manaPotion).toBe(1);
      await sleep();
      await walkTo(page, WORKS_SITE);
      await record('woodland earned and rested');
    });
    await test.step('disclose a funded estate before entering the age encounter', async () => {
      const before = await readState(page);
      const expected = preservationPlan(before)!;
      expect(expected.spent).toBeGreaterThan(0);
      expect(expected.lines[0].id).toBe('cottage');
      expect(expected.lines[0].paid).toBe(expected.cap);
      expect(expected.lines[0].paid).toBeLessThan(expected.lines[0].need);
      expect(
        expected.lines
          .filter((line) => line.kind === 'gear')
          .every((line) => line.paid === 0),
      ).toBe(true);
      await page.keyboard.press('E');
      await page.locator('#preview-age').click();
      await expect(page.getByRole('dialog')).toContainText(
        `Preservation: ${expected.spent} coin`,
      );
      await page.locator('#challenge-age').click();
      await page.keyboard.press('I');
      checkpoint = await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!),
        CHECKPOINT_KEY,
      );
      expect(checkpoint!.journey.encounter?.id).toBe('intake-guardian');
      expect(checkpoint!.journey.plan).toEqual(expected);
      expect(checkpoint!.campaign.defeatedBosses).toEqual(['woodland-anchor']);
      await record('living pre-fight checkpoint', checkpoint);
      await page.keyboard.press('Escape');
    });
    await test.step('spend supplies and take genuine lethal controller damage', async () => {
      // Two deliberate swings/casts need not hit: expenditures occur through the
      // same controls and resource rules as real play, without granting damage.
      const boss = (await readState(page)).journey.encounter!;
      await aimAt(page, boss);
      const axe = checkpoint!.equipment.find(
        (item) => item.itemId === 'stone-axe',
      )!;
      await page.mouse.down({ button: 'right' });
      await page.waitForTimeout(30);
      await page.mouse.up({ button: 'right' });
      await expect
        .poll(
          async () =>
            (await readState(page)).equipment.find(
              (item) => item.uid === axe.uid,
            )!.condition,
        )
        .toBeLessThan(axe.condition);
      await page.waitForTimeout(700);
      await aimAt(page, (await readState(page)).journey.encounter!);
      await page.mouse.down({ button: 'left' });
      await page.waitForTimeout(30);
      await page.mouse.up({ button: 'left' });
      await page.keyboard.press('I');
      expect((await readState(page)).player.mana).toBeLessThan(
        checkpoint!.player.mana,
      );
      await page.locator('[data-item="manaPotion"]').click();
      await page.locator('#drink-potion').click();
      expect((await readState(page)).inventory.manaPotion).toBe(0);
      await record('failed attempt resources spent');
      await page.keyboard.press('Escape');
      // No HP injection and no synthetic death action: the live controller
      // repeatedly hits a player who no longer moves, attacks or guards.
      await expect
        .poll(async () => (await readState(page)).dead, { timeout: 90000 })
        .toBe(true);
      const failed = await readState(page);
      expect(failed.player.hp).toBe(0);
      expect(failed.journey.encounter!.hp).toBeGreaterThan(0);
      expect(failed.generation).toBe(checkpoint!.generation);
      expect(failed.campaign.defeatedBosses).toEqual(['woodland-anchor']);
      expect(failed.journey.summary).toBeNull();
      expect(failed.journey.lives).toHaveLength(0);
      deliberateFailedAttempts++;
      await record('real controller defeat', failed);
    });
    await test.step('retry restores earned belongings, resources and earlier victory', async () => {
      await expect(page.locator('#retry-checkpoint')).toBeEnabled();
      await page.locator('#retry-checkpoint').click();
      await page.keyboard.press('I');
      const restored = await readState(page);
      expect(restored.dead).toBe(false);
      unchangedHoldings(restored, checkpoint!);
      expect(restored.inventory.manaPotion).toBe(1);
      expect(restored.player.hp).toBe(checkpoint!.player.hp);
      expect(restored.player.mana).toBe(checkpoint!.player.mana);
      expect(restored.player.stamina).toBe(checkpoint!.player.stamina);
      expect(restored.xp).toBe(checkpoint!.xp);
      expect(restored.skills).toEqual(checkpoint!.skills);
      expect(restored.mastery).toEqual(checkpoint!.mastery);
      expect(restored.journey.plan).toEqual(checkpoint!.journey.plan);
      expect(restored.journey.encounter?.hp).toBe(
        checkpoint!.journey.encounter?.hp,
      );
      expect(restored.journey.lives).toHaveLength(0);
      expect(restored.campaign).toEqual(checkpoint!.campaign);
      expect(restored.generation).toBe(1);
      await record('retry restored checkpoint', restored);
      await page.keyboard.press('Escape');
    });
    await test.step('win, apply the disclosed preservation once and resume saved succession', async () => {
      await fightEarnedCampaign(page, 'melee', fights);
      await expect(page.locator('#continue-descendant')).toBeVisible();
      const victory = await readState(page);
      const plan = checkpoint!.journey.plan!;
      expect(victory.journey.summary?.spent).toBe(plan.spent);
      expect(victory.journey.summary?.lines).toEqual(plan.lines);
      expect(victory.inventory.coin).toBe(
        checkpoint!.inventory.coin - plan.spent,
      );
      expect(victory.journey.lives).toHaveLength(1);
      expect(victory.campaign.defeatedBosses).toEqual([
        'woodland-anchor',
        'intake-guardian',
      ]);
      expect(victory.storage.inventory).toEqual(checkpoint!.storage.inventory);
      expect(victory.equipment.map((item) => item.uid)).toEqual(
        checkpoint!.equipment.map((item) => item.uid),
      );
      expect(victory.storage.equipment.map((item) => item.uid)).toEqual(
        checkpoint!.storage.equipment.map((item) => item.uid),
      );
      for (const line of plan.lines) {
        const before =
          line.kind === 'building'
            ? checkpoint!.buildings.find((item) => item.id === line.id)!
            : [...checkpoint!.equipment, ...checkpoint!.storage.equipment].find(
                (item) => item.uid === line.id,
              )!;
        const after =
          line.kind === 'building'
            ? victory.buildings.find((item) => item.id === line.id)!
            : [...victory.equipment, ...victory.storage.equipment].find(
                (item) => item.uid === line.id,
              )!;
        if ('itemId' in before && before.itemId === 'stone-axe') {
          // Combat wear is additional; inert carried/stored gear and the cottage
          // below verify the exact preservation loss without a hit-count oracle.
          expect(after.condition).toBeLessThanOrEqual(
            Math.max(0, before.condition - line.loss),
          );
        } else
          expect(after.condition).toBeCloseTo(
            Math.max(0, before.condition - line.loss),
            5,
          );
      }
      await record('funded age victory', victory);
      await page.locator('#save-transition').click();
      await expect(page.locator('#transition-save-status')).toContainText(
        'Life summary saved',
      );
      await page.reload();
      await expect(page.locator('#continue-descendant')).toBeVisible();
      const summaryReload = await readState(page);
      unchangedHoldings(summaryReload, victory);
      expect(summaryReload.journey.summary).toEqual(victory.journey.summary);
      expect(summaryReload.journey.lives).toEqual(victory.journey.lives);
      await record('summary reloaded without another charge', summaryReload);
      await page.locator('#descendant-name').fill('Recovery heir');
      await page.locator('#continue-descendant').click();
      const descendant = await readState(page);
      expect(descendant.generation).toBe(4);
      expect(descendant.name).toBe('Recovery heir');
      expect(descendant.campaign.age).toBe('mechanization');
      expect(descendant.journey.summary).toBeNull();
      expect(descendant.journey.lives).toEqual(victory.journey.lives);
      unchangedHoldings(descendant, victory);
      expect(descendant.skills).toEqual(victory.skills);
      await page.getByRole('button', { name: 'Save', exact: true }).click();
      await page.reload();
      await expect(page.locator('#hud')).toBeVisible();
      const reloaded = await readState(page);
      unchangedHoldings(reloaded, descendant);
      expect(reloaded.campaign).toEqual(descendant.campaign);
      expect(reloaded.journey.lives).toEqual(descendant.journey.lives);
      expect(reloaded.generation).toBe(4);
      await record('descendant reloaded without another charge', reloaded);
    });
    expect(fights).toHaveLength(2);
    expect(fights.every((fight) => fight.retries === 0)).toBe(true);
    expect(errors).toEqual([]);
    completed = true;
  } finally {
    const artifact = testInfo.outputPath('earned-recovery-metrics.json');
    await writeFile(
      artifact,
      JSON.stringify(
        {
          race: 'human',
          limitations:
            'Exact-state-assisted route, deliberate genuine defeat, and partial cottage funding; not human difficulty or full-portfolio balance.',
          completed,
          deliberateFailedAttempts,
          totalWallSeconds: (Date.now() - startedAt) / 1000,
          fights,
          stages,
          errors,
        },
        null,
        2,
      ),
    );
    await testInfo.attach('earned recovery metrics', {
      path: artifact,
      contentType: 'application/json',
    });
  }
});
