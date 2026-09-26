import { tradeQuantity } from './trade-helpers';
import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import type { State } from '../../src/model';
import { preservationPlan, type TransitionPlan } from '../../src/continuity';
import { perkBonus, type PerkId } from '../../src/mastery';
import {
  fixtures,
  trader,
  WOODLAND_APPROACH,
  WORKS_SITE,
  type Point,
} from '../../src/world';
import { readState, walkTo } from './gameplay-helpers';
import {
  earnedSnapshot,
  fightEarnedCampaign,
  type EarnedFightMetrics,
} from './earned-campaign-helpers';

// Large, fresh earned estate. Evaluation observes only; every mutation uses
// ordinary controls. No injected save, wealth, XP, assets, time or victories.
test('earned cottage receives full preservation through three age victories and six reloads', async ({
  page,
}, testInfo) => {
  test.setTimeout(1200000);
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(30000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const startedAt = Date.now();
  const fights: EarnedFightMetrics[] = [];
  const stages: object[] = [];
  const provenance: object[] = [];
  const transitions: object[] = [];
  const gathers: { id: string; resource: string; amount: number }[] = [];
  let sales = 0;
  let saleCoin = 0;
  let equipmentCoin = 0;
  let equipmentPurchases = 0;
  let sleptDays = 0;
  let completed = false;
  const snapshot = (state: State) => ({
    ...earnedSnapshot(state),
    name: state.name,
    characterAge: state.age,
    position: { x: state.player.x, y: state.player.y },
    buildings: state.buildings,
    storage: state.storage,
    nextEquipmentId: state.nextEquipmentId,
    resourceRecovery: state.resources,
    trades: state.trades,
    summary: state.journey.summary,
    plan: state.journey.plan,
  });
  const record = async (name: string, supplied?: State) => {
    const state = supplied ?? (await readState(page));
    stages.push({
      name,
      wallSeconds: (Date.now() - startedAt) / 1000,
      snapshot: snapshot(state),
    });
    await writeFile(
      testInfo.outputPath('earned-estate-progress.json'),
      JSON.stringify({ stages, provenance, transitions }, null, 2),
    );
  };
  const travel = async (label: string, destination: Point, radius = 1.15) => {
    const before = await readState(page);
    const start = Date.now();
    await walkTo(page, destination, radius);
    const after = await readState(page);
    provenance.push({
      action: 'walk',
      label,
      from: { x: before.player.x, y: before.player.y },
      destination,
      reached: { x: after.player.x, y: after.player.y },
      activeClockSeconds: after.clock - before.clock,
      wallSeconds: (Date.now() - start) / 1000,
    });
  };
  const chooseEarnedPerks = async () => {
    const choices: {
      skill: 'gathering' | 'trade' | 'combat';
      threshold: number;
      id: PerkId;
    }[] = [
      { skill: 'gathering', threshold: 20, id: 'forest-lore' },
      { skill: 'gathering', threshold: 60, id: 'trailwise' },
      { skill: 'trade', threshold: 20, id: 'fair-seller' },
      { skill: 'trade', threshold: 60, id: 'village-partner' },
      { skill: 'combat', threshold: 20, id: 'measured-strikes' },
      { skill: 'combat', threshold: 60, id: 'duelist' },
    ];
    for (const choice of choices) {
      const before = await readState(page);
      if (
        before.skills[choice.skill] < choice.threshold ||
        before.mastery.selected.includes(choice.id)
      )
        continue;
      await page.keyboard.press('J');
      await page.locator(`#journal-mastery-${choice.skill}`).click();
      await page.locator(`#perk-${choice.id}`).click();
      const after = await readState(page);
      expect(after.mastery.selected).toContain(choice.id);
      expect(after.skills).toEqual(before.skills);
      expect(after.inventory).toEqual(before.inventory);
      provenance.push({
        action: 'earned perk selection',
        ...choice,
        skillXp: before.skills[choice.skill],
        clock: after.clock,
      });
      await page.keyboard.press('Escape');
    }
  };
  const gather = async (id: string, resource: 'wood' | 'stone' | 'herbs') => {
    const fixture = fixtures.find((candidate) => candidate.id === id)!;
    await travel(id, fixture, 1.25);
    const start = Date.now();
    // Observe and wait for the real cooldown; no sleep/clock shortcut for sales.
    await expect
      .poll(
        async () => {
          const state = await readState(page);
          return (state.resources[id] ?? 0) <= state.clock;
        },
        { timeout: 25000 },
      )
      .toBe(true);
    const before = await readState(page);
    const amount =
      3 + (resource === 'stone' ? 0 : perkBonus(before, 'forestYield'));
    await page.keyboard.press('E');
    await expect
      .poll(async () => (await readState(page)).inventory[resource], {
        timeout: 12000,
      })
      .toBe(before.inventory[resource] + amount);
    const after = await readState(page);
    gathers.push({ id, resource, amount });
    provenance.push({
      action: 'gather',
      id,
      resource,
      amount,
      beforeQuantity: before.inventory[resource],
      afterQuantity: after.inventory[resource],
      beforeGatheringXp: before.skills.gathering,
      afterGatheringXp: after.skills.gathering,
      activeClockSeconds: after.clock - before.clock,
      waitAndGatherWallSeconds: (Date.now() - start) / 1000,
    });
    await chooseEarnedPerks();
  };
  const sleepAtHearth = async () => {
    await travel(
      'hearth',
      fixtures.find((fixture) => fixture.kind === 'camp')!,
      1.25,
    );
    const before = await readState(page);
    await page.keyboard.press('E');
    await page.locator('[data-rest="day"]').click();
    sleptDays++;
    const after = await readState(page);
    provenance.push({
      action: 'ordinary one-day rest',
      before: snapshot(before),
      after: snapshot(after),
    });
  };
  const unchangedHoldings = (actual: State, expected: State) => {
    expect(actual.inventory).toEqual(expected.inventory);
    expect(actual.equipment).toEqual(expected.equipment);
    expect(actual.equipmentSlots).toEqual(expected.equipmentSlots);
    expect(actual.storage).toEqual(expected.storage);
    expect(actual.buildings).toEqual(expected.buildings);
    expect(actual.nextEquipmentId).toBe(expected.nextEquipmentId);
  };
  const assertVisiblePlan = async (plan: TransitionPlan) => {
    await expect(page.getByRole('dialog')).toContainText(
      `Preservation: ${plan.spent} coin`,
    );
    await expect(page.getByRole('dialog')).toContainText(
      `${plan.cap}-coin cap`,
    );
    const rows = page.locator('.campaign-table tbody tr');
    await expect(rows).toHaveCount(plan.lines.length);
    for (const [index, line] of plan.lines.entries())
      expect(await rows.nth(index).locator('td').allTextContents()).toEqual([
        line.label,
        String(line.need),
        String(line.paid),
        String(line.loss),
      ]);
  };
  await page.goto('/');
  await page.locator('#lineage-name').fill('Earned estate');
  await page.getByRole('button', { name: 'Begin your story' }).click();
  await expect(page.locator('#hud')).toBeVisible();
  const initial = await readState(page);
  expect(initial.race).toBe('human');
  expect(initial.xp).toBe(0);
  expect(initial.inventory.coin).toBe(0);
  try {
    await record('fresh Human creation', initial);
    await test.step('earn a purchased axe and a three-transition coin reserve', async () => {
      // Three gear pieces plus one cottage need 30 per transition. A 360-coin
      // reserve funds all three caps; woodland later contributes 20 of it.
      for (let batch = 0; batch < 12; batch++) {
        for (let collection = 0; collection < 9; collection++) {
          await gather(
            ['herbs-3', 'herbs-10', 'herbs-4'][collection % 3],
            'herbs',
          );
          const state = await readState(page);
          const potentialSale =
            Math.floor(state.inventory.herbs / 3) *
            (4 + perkBonus(state, 'bundleBonus'));
          if (equipmentCoin > 0 && state.inventory.coin + potentialSale >= 340)
            break;
        }
        await travel('village trader', trader, 1.25);
        await page.keyboard.press('E');
        while ((await readState(page)).inventory.herbs >= 3) {
          const before = await readState(page);
          await tradeQuantity(page, 'herbs');
          const after = await readState(page);
          const receipt = 4 + perkBonus(before, 'bundleBonus');
          expect(after.inventory.herbs).toBe(before.inventory.herbs - 3);
          expect(after.inventory.coin).toBe(before.inventory.coin + receipt);
          sales++;
          saleCoin += receipt;
          provenance.push({
            action: 'herb bundle sale',
            quantity: 3,
            receipt,
            coinBefore: before.inventory.coin,
            coinAfter: after.inventory.coin,
            tradeXpBefore: before.skills.trade,
            tradeXpAfter: after.skills.trade,
          });
        }
        if (equipmentCoin === 0) {
          const before = await readState(page);
          await page.locator('#open-equipment-market').click();
          await page.locator('#market-offer-stone-axe').click();
          await page.locator('#confirm-equipment').click();
          const bought = await readState(page);
          equipmentCoin = before.inventory.coin - bought.inventory.coin;
          equipmentPurchases++;
          expect(equipmentCoin).toBe(18);
          expect(bought.trades).toBe(before.trades + 1);
          const axe = bought.equipment.find(
            (item) => item.itemId === 'stone-axe',
          )!;
          await page.locator('[data-page="inventory"]').click();
          await page.locator(`[data-item="${axe.uid}"]`).click();
          await page.locator('[data-equip-slot="rightHand"]').click();
          provenance.push({
            action: 'equipment purchase',
            coin: equipmentCoin,
            item: axe,
          });
        }
        await page.keyboard.press('Escape');
        await chooseEarnedPerks();
        await record(`earned savings after herb sale batch ${batch + 1}`);
        if ((await readState(page)).inventory.coin >= 340) break;
      }
      const funded = await readState(page);
      expect(funded.inventory.coin).toBeGreaterThanOrEqual(340);
      expect(funded.inventory.coin).toBe(saleCoin - equipmentCoin);
      expect(funded.trades).toBe(initial.trades + sales + equipmentPurchases);
    });
    await test.step('build the cottage and store an original equipment identity', async () => {
      for (const id of ['tree-28', 'tree-41', 'tree-20'])
        await gather(id, 'wood');
      await gather('rock-10', 'stone');
      await travel('cottage construction frontage', { x: 21, y: 32 });
      const before = await readState(page);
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
      const built = await readState(page);
      expect(built.buildings[0]).toMatchObject({
        kind: 'cottage',
        x: 23,
        y: 33,
        condition: 100,
      });
      expect(built.inventory.wood).toBe(before.inventory.wood - 8);
      expect(built.inventory.stone).toBe(before.inventory.stone - 6);
      provenance.push({
        action: 'cottage construction',
        before: snapshot(before),
        after: snapshot(built),
      });
      await travel('owned cottage storage', built.buildings[0], 1.25);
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
      const stored = await readState(page);
      expect(stored.storage.equipment.map((item) => item.uid)).toEqual([
        'equipment-1',
      ]);
      expect(stored.storage.inventory.wood).toBe(1);
      provenance.push({
        action: 'cottage deposits',
        before: snapshot(built),
        after: snapshot(stored),
      });
      await page.keyboard.press('Escape');
      await page.locator('[data-command="left"]').click();
      expect((await readState(page)).leftHand).toBe('ember');
      await sleepAtHearth();
      await record('earned cottage, stored stone and coin reserve');
    });
    await test.step('earn the woodland victory and complete funding', async () => {
      await travel('woodland approach', WOODLAND_APPROACH, 0.15);
      await page.keyboard.press('E');
      await fightEarnedCampaign(page, 'melee', fights, true);
      const won = await readState(page);
      expect(won.campaign.defeatedBosses).toEqual(['woodland-anchor']);
      expect(won.inventory.coin).toBe(saleCoin - equipmentCoin + 20);
      expect(won.inventory.coin).toBeGreaterThanOrEqual(360);
      await chooseEarnedPerks();
      await sleepAtHearth();
      await record('woodland earned; all three age transitions affordable');
    });
    for (const [index, id] of [
      'intake-guardian',
      'grid-sentinel',
      'relay-warden',
    ].entries()) {
      await test.step(`fully preserve the earned estate after ${id}`, async () => {
        if (index > 0) await sleepAtHearth();
        await chooseEarnedPerks();
        await travel(`works for ${id}`, WORKS_SITE);
        const before = await readState(page);
        const plan = preservationPlan(before)!;
        const need = plan.lines.reduce((sum, line) => sum + line.need, 0);
        expect(plan.lines).toHaveLength(4);
        expect(plan.lines[0]).toMatchObject({
          id: 'cottage',
          kind: 'building',
        });
        expect(plan.cap).toBeGreaterThanOrEqual(need);
        expect(plan.spent).toBe(need);
        expect(
          plan.lines.every(
            (line) => line.paid === line.need && line.loss === 0,
          ),
        ).toBe(true);
        await page.keyboard.press('E');
        await page.locator('#preview-age').click();
        await assertVisiblePlan(plan);
        await record(`${id}: fully funded disclosed preview`, before);
        await page.locator('#challenge-age').click();
        const entered = await readState(page);
        expect(entered.journey.encounter?.id).toBe(id);
        expect(entered.journey.plan).toEqual(plan);
        unchangedHoldings(entered, before);
        await fightEarnedCampaign(page, 'melee', fights);
        await expect(page.locator('#continue-descendant')).toBeVisible();
        const victory = await readState(page);
        expect(victory.journey.summary).toMatchObject(plan);
        expect(victory.journey.lives).toHaveLength(index + 1);
        expect(victory.journey.lives.slice(0, index)).toEqual(
          entered.journey.lives,
        );
        expect(victory.inventory).toEqual({
          ...entered.inventory,
          coin: entered.inventory.coin - plan.spent,
        });
        expect(victory.campaign.defeatedBosses).toEqual([
          ...entered.campaign.defeatedBosses,
          id,
        ]);
        expect(victory.buildings).toEqual(entered.buildings);
        expect(victory.storage).toEqual(entered.storage);
        expect(victory.equipmentSlots).toEqual(entered.equipmentSlots);
        expect(victory.nextEquipmentId).toBe(entered.nextEquipmentId);
        expect(
          victory.equipment.map(({ uid, itemId, quality }) => ({
            uid,
            itemId,
            quality,
          })),
        ).toEqual(
          entered.equipment.map(({ uid, itemId, quality }) => ({
            uid,
            itemId,
            quality,
          })),
        );
        for (const item of entered.equipment) {
          const inherited = victory.equipment.find(
            (candidate) => candidate.uid === item.uid,
          )!;
          if (item.itemId === 'stone-axe') {
            // Fully paid preservation leaves ordinary battle wear in place.
            expect(inherited.condition).toBeLessThan(item.condition);
            expect(inherited.condition).toBeGreaterThan(0);
          } else expect(inherited).toEqual(item);
        }
        await assertVisiblePlan(plan);
        await record(
          `${id}: victory charged once and retained battle wear`,
          victory,
        );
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
        await assertVisiblePlan(plan);
        await record(`${id}: saved life summary reload`, summaryReload);
        const name = `Estate heir ${index + 1}`;
        await page.locator('#descendant-name').fill(name);
        await page.locator('#continue-descendant').click();
        const descendant = await readState(page);
        unchangedHoldings(descendant, victory);
        expect(descendant.name).toBe(name);
        expect(descendant.generation).toBe(4 + index * 3);
        expect(descendant.campaign.age).toBe(plan.to);
        expect(descendant.journey.summary).toBeNull();
        expect(descendant.journey.lives).toEqual(victory.journey.lives);
        expect(descendant.skills).toEqual(victory.skills);
        expect(descendant.mastery).toEqual(victory.mastery);
        await page.getByRole('button', { name: 'Save', exact: true }).click();
        await page.reload();
        await expect(page.locator('#hud')).toBeVisible();
        const descendantReload = await readState(page);
        unchangedHoldings(descendantReload, descendant);
        expect(descendantReload.campaign).toEqual(descendant.campaign);
        expect(descendantReload.journey.lives).toEqual(
          descendant.journey.lives,
        );
        expect(descendantReload.generation).toBe(descendant.generation);
        expect(descendantReload.skills).toEqual(descendant.skills);
        expect(descendantReload.mastery).toEqual(descendant.mastery);
        transitions.push({
          encounter: id,
          plan,
          before: snapshot(entered),
          victory: snapshot(victory),
          summaryReload: snapshot(summaryReload),
          descendant: snapshot(descendant),
          descendantReload: snapshot(descendantReload),
        });
        await record(`${id}: saved successor reload`, descendantReload);
      });
    }
    expect(fights).toHaveLength(4);
    expect(transitions).toHaveLength(3);
    expect(errors).toEqual([]);
    completed = true;
  } finally {
    const artifact = testInfo.outputPath('earned-estate-metrics.json');
    const final = await readState(page);
    await writeFile(
      artifact,
      JSON.stringify(
        {
          race: 'human',
          limitations:
            'One cottage, one stored original rough stone, carried Basic shield and purchased Basic axe. Exact-state-assisted feasible route, not human pacing/difficulty, optimal wealth strategy, improved-quality gear, business, multiple-property or full-portfolio evidence. Ordinary one-day rest is used only for pre-combat recovery; collection cooldowns run naturally. No equipment repairs, purchases or resource sales occur between age victories.',
          completed,
          totalWallSeconds: (Date.now() - startedAt) / 1000,
          activeClockSeconds: final.clock - initial.clock - sleptDays * 4320,
          sleptDays,
          sales,
          saleCoin,
          equipmentCoin,
          equipmentPurchases,
          gathers,
          fights,
          stages,
          provenance,
          transitions,
          final: snapshot(final),
          errors,
        },
        null,
        2,
      ),
    );
    await testInfo.attach('earned estate metrics', {
      path: artifact,
      contentType: 'application/json',
    });
  }
});
