import { tradeQuantity } from './trade-helpers';
import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { AI_SITES, AUREN_SITE, REFUGE_SITES } from '../../src/encounters';
import { carryWeight, totalArmor } from '../../src/equipment';
import { maxHp, maxMana, maxStamina } from '../../src/model';
import {
  fixtures,
  trader,
  WOODLAND_APPROACH,
  WORKS_SITE,
} from '../../src/world';
import { readState, walkTo } from './gameplay-helpers';
import {
  earnedSnapshot,
  fightEarnedCampaign,
  type EarnedFightMetrics,
} from './earned-campaign-helpers';

// Large, earned comparison of partial loadouts, not a prepared armor fixture.
// The Basic pair shares the actual-input herb/sale budget, axe, potion and
// combat perk policy; a third Fine/Steadfast path adds disclosed preparation.
// Chest investment changes the reserve available for normal preservation.
// Evaluation only observes state/collision. No seeded XP, money, equipment,
// position, clock or victories, including on a failed attempt or checkpoint retry.
for (const route of [
  {
    name: 'leather',
    chest: 'leather-armor',
    chestCoin: 53,
    quality: 'Basic',
    firstCombatPerk: 'measured-strikes',
  },
  {
    name: 'iron',
    chest: 'iron-cuirass',
    chestCoin: 100,
    quality: 'Basic',
    firstCombatPerk: 'measured-strikes',
  },
  {
    name: 'iron-fine-steadfast',
    chest: 'iron-cuirass',
    chestCoin: 100,
    quality: 'Fine',
    firstCombatPerk: 'steadfast',
  },
] as const) {
  test(`earned whole campaign equipment: Human ${route.name} chest with the same herb-sale budget`, async ({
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
    const transactions: object[] = [];
    let completed = false;
    let gathers = 0;
    let additionalGathers = 0;
    let sales = 0;
    let sleptDays = 0;
    let repairMaterials = 0;
    let equipmentCoinSpent = 0;
    let potionCoinSpent = 0;
    let preservationCoinSpent = 0;
    let chestUid = '';
    let axeUid = '';
    const snapshot = async () => {
      const state = await readState(page);
      return {
        ...earnedSnapshot(state),
        capacity: {
          hp: maxHp(state),
          mana: maxMana(state),
          stamina: maxStamina(state),
        },
        armor: totalArmor(state),
        carryWeight: carryWeight(state),
        tradeTransactions: state.trades,
        nextEquipmentId: state.nextEquipmentId,
        plan: state.journey.plan,
        summary: state.journey.summary,
        dead: state.dead,
      };
    };
    const record = async (name: string) => {
      const stage = {
        name,
        wallSeconds: (Date.now() - startedAt) / 1000,
        gathers,
        additionalGathers,
        sales,
        sleptDays,
        repairMaterials,
        equipmentCoinSpent,
        potionCoinSpent,
        preservationCoinSpent,
        snapshot: await snapshot(),
      };
      stages.push(stage);
      const artifact = testInfo.outputPath(
        `earned-${route.name}-stage-${stages.length}.json`,
      );
      await writeFile(artifact, JSON.stringify(stage, null, 2));
      await testInfo.attach(`earned ${route.name} ${name}`, {
        path: artifact,
        contentType: 'application/json',
      });
    };
    const sleepAtHearth = async () => {
      await walkTo(
        page,
        fixtures.find((fixture) => fixture.kind === 'camp')!,
        1.25,
      );
      await page.keyboard.press('E');
      await page.locator('[data-rest="day"]').click();
      sleptDays++;
    };
    const chooseCombatPerks = async () => {
      for (const choice of [
        { id: route.firstCombatPerk, threshold: 20 },
        { id: 'duelist', threshold: 60 },
      ] as const) {
        const before = await readState(page);
        if (
          before.skills.combat < choice.threshold ||
          before.mastery.selected.includes(choice.id)
        )
          continue;
        await page.keyboard.press('J');
        await page.locator('#journal-mastery-combat').click();
        await page.locator(`#perk-${choice.id}`).click();
        const after = await readState(page);
        expect(after.mastery.selected).toContain(choice.id);
        expect(after.player.hp).toBe(before.player.hp);
        transactions.push({
          action: 'choosePerk',
          id: choice.id,
          combatXp: before.skills.combat,
          generation: before.generation,
          location: before.journey.location,
        });
        await page.keyboard.press('Escape');
      }
    };
    const repairAxe = async () => {
      await walkTo(
        page,
        fixtures.find((fixture) => fixture.kind === 'grindstone')!,
        1.3,
      );
      await page.keyboard.press('E');
      const before = await readState(page);
      const previousAxe = before.equipment.find((item) => item.uid === axeUid)!;
      expect(previousAxe.condition).toBeLessThan(100);
      await page
        .locator(`[data-maintain="repair"][data-uid="${axeUid}"]`)
        .click();
      const after = await readState(page);
      expect(after.inventory.stone).toBe(before.inventory.stone - 1);
      expect(after.equipment.find((item) => item.uid === axeUid)).toEqual({
        ...previousAxe,
        condition: 100,
      });
      expect(after.equipment.find((item) => item.uid === chestUid)).toEqual(
        before.equipment.find((item) => item.uid === chestUid),
      );
      repairMaterials++;
      transactions.push({
        action: 'repair',
        uid: axeUid,
        material: 'stone',
        quantity: 1,
        before: previousAxe,
        after: after.equipment.find((item) => item.uid === axeUid),
        craftingXp: after.skills.crafting,
      });
      await page.keyboard.press('Escape');
    };
    await page.goto('/');
    await page.locator('#lineage-name').fill(`Earned ${route.name} armor`);
    await page.getByRole('button', { name: 'Begin your story' }).click();
    await expect(page.locator('#hud')).toBeVisible();
    expect((await readState(page)).race).toBe('human');
    expect((await readState(page)).xp).toBe(0);
    expect((await readState(page)).inventory.coin).toBe(0);
    try {
      await record('fresh Human and standard starter possessions');
      await test.step('earn the same 144 coin through 36 real herb harvests and sales', async () => {
        for (let round = 0; round < 12; round++) {
          for (const id of ['herbs-3', 'herbs-10', 'herbs-4']) {
            await walkTo(
              page,
              fixtures.find((fixture) => fixture.id === id)!,
              1.25,
            );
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
            await page.keyboard.press('E');
            await expect
              .poll(async () => (await readState(page)).inventory.herbs, {
                timeout: 12000,
              })
              .toBe(before.inventory.herbs + 3);
            gathers++;
          }
        }
        expect((await readState(page)).inventory.herbs).toBe(108);
        await record('36 harvests completed');
        await walkTo(page, trader, 1.25);
        await page.keyboard.press('E');
        for (let sale = 0; sale < 36; sale++) {
          const before = await readState(page);
          await tradeQuantity(page, 'herbs');
          const after = await readState(page);
          expect(after.inventory.herbs).toBe(before.inventory.herbs - 3);
          expect(after.inventory.coin).toBe(before.inventory.coin + 4);
          sales++;
        }
        expect((await readState(page)).inventory.coin).toBe(144);
        expect((await readState(page)).inventory.herbs).toBe(0);
        transactions.push({
          action: 'herbSales',
          bundles: sales,
          herbs: sales * 3,
          earnedCoin: 144,
        });
        await record('144 coin earned before equipment choice');
      });
      await test.step('buy, equip and retain the actual partial armor investment', async () => {
        await tradeQuantity(page, 'healingPotion');
        potionCoinSpent += 15;
        expect((await readState(page)).inventory.healingPotion).toBe(1);
        await page.locator('#open-equipment-market').click();
        for (const purchase of [
          { item: 'stone-axe', slot: 'rightHand', price: 18 },
          { item: route.chest, slot: 'chest', price: route.chestCoin },
        ] as const) {
          const before = await readState(page);
          expect(before.inventory.coin).toBeGreaterThanOrEqual(purchase.price);
          await page.locator(`#market-offer-${purchase.item}`).click();
          await page.locator('#confirm-equipment').click();
          const after = await readState(page);
          expect(after.inventory.coin).toBe(
            before.inventory.coin - purchase.price,
          );
          const equipment = after.equipment.find(
            (item) => item.itemId === purchase.item,
          )!;
          expect(equipment.quality).toBe('Basic');
          expect(equipment.condition).toBe(100);
          equipmentCoinSpent += purchase.price;
          transactions.push({
            action: 'purchase',
            item: purchase.item,
            uid: equipment.uid,
            price: purchase.price,
            coinBefore: before.inventory.coin,
            coinAfter: after.inventory.coin,
          });
          if (purchase.slot === 'chest') chestUid = equipment.uid;
          else axeUid = equipment.uid;
        }
        await page.locator('[data-page="inventory"]').click();
        for (const [uid, slot] of [
          [axeUid, 'rightHand'],
          [chestUid, 'chest'],
        ]) {
          await page.locator(`[data-item="${uid}"]`).click();
          await page.locator(`[data-equip-slot="${slot}"]`).click();
        }
        const equipped = await readState(page);
        expect(equipped.equipmentSlots.rightHand).toBe(axeUid);
        expect(equipped.equipmentSlots.chest).toBe(chestUid);
        expect(equipped.inventory.coin).toBe(144 - 15 - 18 - route.chestCoin);
        expect(equipped.mastery.selected).toEqual([]);
        await page.keyboard.press('Escape');
        await record(
          'purchased Basic loadout before optional extra preparation',
        );
      });
      if (route.quality === 'Fine') {
        await test.step('earn crafting practice and one smelted ingot for the Fine variant', async () => {
          for (const [id, resource] of [
            ['tree-13', 'wood'],
            ['tree-12', 'wood'],
            ['tree-11', 'wood'],
            ['copper-6', 'iron'],
          ] as const) {
            await walkTo(
              page,
              fixtures.find((fixture) => fixture.id === id)!,
              1.25,
            );
            const before = await readState(page);
            await page.keyboard.press('E');
            await expect
              .poll(async () => (await readState(page)).inventory[resource], {
                timeout: 12000,
              })
              .toBe(before.inventory[resource] + 3);
            additionalGathers++;
            transactions.push({
              action: 'extraGather',
              fixture: id,
              resource,
              quantity: 3,
            });
          }
          await page.keyboard.press('B');
          await page.locator('#handcraft').click();
          for (let craft = 0; craft < 4; craft++) {
            const before = await readState(page);
            await page.locator('[data-recipe="wooden-club"]').click();
            const after = await readState(page);
            expect(after.inventory.wood).toBe(before.inventory.wood - 2);
            expect(after.skills.crafting).toBe(before.skills.crafting + 5);
            const equipment = after.equipment.find(
              (item) =>
                !before.equipment.some((previous) => previous.uid === item.uid),
            )!;
            expect(equipment.itemId).toBe('wooden-club');
            transactions.push({
              action: 'craft',
              recipe: 'wooden-club',
              uid: equipment.uid,
              timberSpent: 2,
              craftingXpBefore: before.skills.crafting,
              craftingXpAfter: after.skills.crafting,
            });
          }
          expect((await readState(page)).skills.crafting).toBe(20);
          await page.keyboard.press('Escape');
          await walkTo(
            page,
            fixtures.find((fixture) => fixture.kind === 'smelter')!,
            1.3,
          );
          await page.keyboard.press('E');
          await page.locator('[data-recipe="smeltIron"]').click();
          expect((await readState(page)).inventory.ironIngot).toBe(1);
          expect((await readState(page)).inventory.iron).toBe(1);
          expect((await readState(page)).skills.crafting).toBe(20);
          transactions.push({
            action: 'smelt',
            recipe: 'smeltIron',
            ironOreSpent: 2,
            ingotsProduced: 1,
            craftingXp: 20,
          });
          await page.keyboard.press('Escape');
          await walkTo(
            page,
            fixtures.find((fixture) => fixture.kind === 'workbench')!,
            1.3,
          );
          await page.keyboard.press('E');
          const before = await readState(page);
          const chest = before.equipment.find((item) => item.uid === chestUid)!;
          await page
            .locator(`[data-maintain="improve"][data-uid="${chestUid}"]`)
            .click();
          const after = await readState(page);
          expect(after.inventory.ironIngot).toBe(0);
          expect(after.skills.crafting).toBe(22);
          expect(after.equipment.find((item) => item.uid === chestUid)).toEqual(
            { ...chest, quality: 'Fine', condition: 100 },
          );
          expect(after.inventory.wood).toBe(1);
          expect(
            after.equipment.filter((item) => item.itemId === 'wooden-club'),
          ).toHaveLength(4);
          transactions.push({
            action: 'improve',
            uid: chestUid,
            material: 'ironIngot',
            quantity: 1,
            craftingXpBefore: before.skills.crafting,
            craftingXpAfter: after.skills.crafting,
            before: chest,
            after: after.equipment.find((item) => item.uid === chestUid),
          });
          await page.keyboard.press('Escape');
          await record(
            'earned Fine iron chest and retained four crafted clubs',
          );
        });
      }
      await test.step('rest the earned loadout before woodland', async () => {
        await sleepAtHearth();
        await record('purchased loadout rested before woodland');
      });
      await test.step('earn woodland victory and retain its reward', async () => {
        await walkTo(page, WOODLAND_APPROACH, 0.15);
        await page.keyboard.press('E');
        await record('woodland entry');
        const coinBefore = (await readState(page)).inventory.coin;
        await fightEarnedCampaign(page, 'melee', fights, true);
        const after = await readState(page);
        expect(after.campaign.defeatedBosses).toContain('woodland-anchor');
        expect(after.inventory.coin).toBe(coinBefore + 20);
        transactions.push({ action: 'woodlandReward', coin: 20 });
        await record('woodland victory');
        await sleepAtHearth();
        await walkTo(page, WORKS_SITE);
      });
      for (const [index, encounter] of [
        'intake-guardian',
        'grid-sentinel',
        'relay-warden',
      ].entries()) {
        await test.step(`earn ${encounter}, preserve identities and pay the disclosed upkeep`, async () => {
          await chooseCombatPerks();
          await page.keyboard.press('E');
          await page.locator('#preview-age').click();
          await page.locator('#challenge-age').click();
          const before = await readState(page);
          expect(before.journey.encounter?.id).toBe(encounter);
          const plan = structuredClone(before.journey.plan)!;
          await record(`${encounter} entry with disclosed preservation`);
          await fightEarnedCampaign(page, 'melee', fights);
          await expect(page.locator('#continue-descendant')).toBeVisible();
          const victory = await readState(page);
          expect(victory.inventory.coin).toBe(
            before.inventory.coin - plan.spent,
          );
          expect(victory.journey.summary?.lines).toEqual(plan.lines);
          expect(victory.journey.summary?.spent).toBe(plan.spent);
          expect(victory.equipment.map((item) => item.uid)).toEqual(
            before.equipment.map((item) => item.uid),
          );
          expect(
            victory.equipment.find((item) => item.uid === chestUid)?.condition,
          ).toBeLessThanOrEqual(
            Math.max(
              0,
              before.equipment.find((item) => item.uid === chestUid)!
                .condition -
                plan.lines.find((line) => line.id === chestUid)!.loss,
            ),
          );
          preservationCoinSpent += plan.spent;
          transactions.push({
            action: 'preservation',
            encounter,
            coinBefore: before.inventory.coin,
            coinAfter: victory.inventory.coin,
            plan,
          });
          await record(`${encounter} victory and paid life summary`);
          await page
            .locator('#descendant-name')
            .fill(`${route.name} heir ${index + 2}`);
          await page.locator('#continue-descendant').click();
          const inherited = await readState(page);
          expect(inherited.generation).toBe(4 + index * 3);
          expect(inherited.equipment).toEqual(victory.equipment);
          expect(inherited.equipmentSlots).toEqual(victory.equipmentSlots);
          await repairAxe();
          await record(
            `inherited after ${encounter}; axe repaired, armor unrepaired`,
          );
          await walkTo(page, WORKS_SITE);
        });
      }
      await test.step('earn Intelligence and ascend with the inherited armor', async () => {
        await chooseCombatPerks();
        expect((await readState(page)).campaign.age).toBe('intelligence');
        for (const site of AI_SITES) {
          await walkTo(page, site);
          await page.keyboard.press('E');
          await page.locator('#ai-' + site.id).click();
          await page.keyboard.press('Escape');
        }
        await walkTo(page, AUREN_SITE);
        await page.keyboard.press('E');
        await page.locator('#meet-auren').click();
        await page.locator('#ascend').click();
        expect((await readState(page)).generation).toBe(10);
        await record('earned ascension before pursuit');
        await page.locator('#enter-pursuit').click();
      });
      const departure = (await readState(page)).journey.departure!;
      await test.step('earn three Veyr victories with no armor replacement', async () => {
        await record('veyr-first entry');
        await fightEarnedCampaign(page, 'melee', fights);
        await record('veyr-first victory');
        await walkTo(page, REFUGE_SITES.portal, 0.8);
        await page.keyboard.press('E');
        expect((await readState(page)).journey.refuge).toBe(2);
        await walkTo(page, REFUGE_SITES.escape, 0.8);
        await page.keyboard.press('E');
        await walkTo(page, REFUGE_SITES.forward, 0.8);
        await page.keyboard.press('E');
        expect((await readState(page)).journey.escapeDestroyed).toBe(true);
        expect((await readState(page)).journey.forwardOpen).toBe(true);
        await walkTo(page, REFUGE_SITES.portal, 0.8);
        await page.keyboard.press('E');
        await record('veyr-second entry');
        await fightEarnedCampaign(page, 'melee', fights);
        await record('veyr-second victory');
        await walkTo(page, REFUGE_SITES.portal, 0.8);
        await page.keyboard.press('E');
        await record('veyr-final entry');
        await fightEarnedCampaign(page, 'melee', fights);
        expect((await readState(page)).journey.victory).toBe(true);
        await record('veyr-final victory');
      });
      await test.step('return permanently, save and verify earned identity continuity', async () => {
        await walkTo(page, REFUGE_SITES.portal, 0.8);
        await page.keyboard.press('E');
        await expect
          .poll(async () => (await readState(page)).journey.restored)
          .toBe(true);
        const beforeReload = await readState(page);
        expect(beforeReload.journey.wounds).toHaveLength(3);
        expect(beforeReload.journey.lives).toHaveLength(3);
        expect(beforeReload.day).toBe(departure.day);
        expect(beforeReload.clock - departure.clock).toBeLessThan(5);
        expect(beforeReload.campaign.defeatedBosses).toEqual(
          expect.arrayContaining([
            'woodland-anchor',
            'intake-guardian',
            'grid-sentinel',
            'relay-warden',
            'ai-breakthrough',
            'veyr-first',
            'veyr-second',
            'veyr-final',
          ]),
        );
        expect(beforeReload.mastery.selected).toEqual([
          route.firstCombatPerk,
          'duelist',
        ]);
        expect(
          beforeReload.equipment.find((item) => item.uid === chestUid)?.quality,
        ).toBe(route.quality);
        expect(beforeReload.equipmentSlots.chest).toBe(chestUid);
        expect(beforeReload.equipmentSlots.rightHand).toBe(axeUid);
        expect(beforeReload.inventory.coin).toBe(
          144 +
            20 -
            equipmentCoinSpent -
            potionCoinSpent -
            preservationCoinSpent,
        );
        expect(beforeReload.inventory.stone).toBe(3 - repairMaterials);
        await page.getByRole('button', { name: 'Save', exact: true }).click();
        await page.reload();
        await expect(page.locator('#quest-title')).toHaveText(
          'Your world is free',
        );
        const reloaded = await readState(page);
        expect(reloaded.journey.restored).toBe(true);
        expect(reloaded.equipment).toEqual(beforeReload.equipment);
        expect(reloaded.equipmentSlots).toEqual(beforeReload.equipmentSlots);
        expect(reloaded.inventory).toEqual(beforeReload.inventory);
        expect(reloaded.mastery).toEqual(beforeReload.mastery);
        await record('permanent return reloaded');
      });
      expect(gathers).toBe(36);
      expect(additionalGathers).toBe(route.quality === 'Fine' ? 4 : 0);
      expect(sales).toBe(36);
      expect(repairMaterials).toBe(3);
      expect(fights).toHaveLength(7);
      expect(
        fights.every(
          (fight) => fight.emberInputs === 0 && fight.rimeInputs === 0,
        ),
      ).toBe(true);
      expect(errors).toEqual([]);
      completed = true;
    } finally {
      const artifact = testInfo.outputPath(
        `earned-${route.name}-equipment-metrics.json`,
      );
      await writeFile(
        artifact,
        JSON.stringify(
          {
            route,
            race: 'human',
            completed,
            limitations:
              'Partial chest loadouts: the Basic leather and iron pair has the same earned harvest/sale budget, starting possessions and combat perk policy. The additional Fine iron/Steadfast route earns extra resources and crafting practice, retaining its four crafted clubs; its preparation, XP, carry weight, perk and quality are confounded build choices. Exact-state observation and scripted telegraph responses establish feasibility, not human difficulty, optimal acquisition or universal equipment affordability. Body armor is never repaired. Different coin reserves and retained possessions affect preservation; resulting condition/armor and timing are observed whole-route consequences, not a matched incoming-damage experiment. Wall time includes observation overhead, movement and menus. World clock freezes in refuges; combat active seconds there are unavailable. Input counts include any failed attempts and potion refunds disclosed by retries/snapshots.',
            totalWallSeconds: (Date.now() - startedAt) / 1000,
            gathers,
            additionalGathers,
            sales,
            earnedSaleCoin: sales * 4,
            equipmentCoinSpent,
            potionCoinSpent,
            preservationCoinSpent,
            starterStoneUsedForRepairs: repairMaterials,
            sleptDays,
            axeUid,
            chestUid,
            transactions,
            fights,
            stages,
            final: await snapshot(),
            errors,
          },
          null,
          2,
        ),
      );
      await testInfo.attach(`earned ${route.name} equipment metrics`, {
        path: artifact,
        contentType: 'application/json',
      });
    }
  });
}
