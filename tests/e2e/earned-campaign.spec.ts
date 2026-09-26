import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import {
  fixtures,
  trader,
  WOODLAND_APPROACH,
  WORKS_SITE,
} from '../../src/world';
import { AI_SITES, AUREN_SITE, REFUGE_SITES } from '../../src/encounters';
import type { PerkId } from '../../src/mastery';
import { readState, walkTo } from './gameplay-helpers';
import {
  earnedSnapshot,
  fightEarnedCampaign,
  remainingEarnedEncounters,
  type EarnedBuild,
  type EarnedFightMetrics,
} from './earned-campaign-helpers';

// Large, earned routes. Creation is Human-only in the approved first-pass UI;
// these compare builds, not races. No seed, storage injection, reducer dispatch,
// teleport, awarded XP, accelerated clock, or granted victory is permitted.
for (const build of [
  'melee',
  'caster',
] as const satisfies readonly EarnedBuild[]) {
  test(`earned whole campaign: Human ${build}, practice choices, continuity and permanent return`, async ({
    page,
  }, testInfo) => {
    test.setTimeout(1200000);
    page.setDefaultTimeout(15000);
    page.setDefaultNavigationTimeout(30000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const fights: EarnedFightMetrics[] = [];
    const stages: object[] = [];
    const perkSelections: object[] = [];
    let preFinal: ReturnType<typeof earnedSnapshot> | null = null;
    let sleeps = 0;
    let equipmentCoinSpent = 0;
    let potionCoinSpent = 0;
    const record = async (name: string, task: () => Promise<void>) => {
      const before = earnedSnapshot(await readState(page));
      const startedAt = Date.now();
      const previousSleeps = sleeps;
      let completed = false;
      try {
        await test.step(name, task);
        completed = true;
      } finally {
        const after = earnedSnapshot(await readState(page));
        stages.push({
          name,
          completed,
          wallSeconds: (Date.now() - startedAt) / 1000,
          activeClockSeconds:
            before.location !== 'refuge' && after.clock >= before.clock
              ? Math.max(
                  0,
                  after.clock - before.clock - (sleeps - previousSleeps) * 4320,
                )
              : null,
          clockRestoredAtPermanentReturn: after.clock < before.clock,
          sleptDays: sleeps - previousSleeps,
          before,
          after,
        });
        const stagePath = testInfo.outputPath(
          `earned-${build}-stage-${stages.length}.json`,
        );
        await writeFile(stagePath, JSON.stringify(stages.at(-1), null, 2));
        await testInfo.attach(`earned-${build}-${stages.length}`, {
          path: stagePath,
          contentType: 'application/json',
        });
      }
    };
    const sleepAtHearth = async () => {
      await walkTo(page, fixtures.find((f) => f.kind === 'camp')!, 1.25);
      await page.keyboard.press('E');
      await page.locator('[data-rest="day"]').click();
      sleeps++;
    };
    const selectEarnedBuild = async () => {
      const state = await readState(page);
      const choices =
        build === 'melee'
          ? [
              {
                skill: 'combat',
                xp: state.skills.combat,
                tier: 20,
                id: 'measured-strikes',
              },
              {
                skill: 'combat',
                xp: state.skills.combat,
                tier: 60,
                id: 'duelist',
              },
            ]
          : [
              {
                skill: 'magic',
                xp: state.skills.magic,
                tier: 20,
                id: 'conservation',
              },
              {
                skill: 'magic',
                xp: state.skills.magic,
                tier: 60,
                id: 'winter-grip',
              },
            ];
      for (const choice of choices) {
        if (
          choice.xp < choice.tier ||
          state.mastery.selected.includes(choice.id as PerkId)
        )
          continue;
        await page.keyboard.press('J');
        await page.locator(`#journal-mastery-${choice.skill}`).click();
        await page.locator(`#perk-${choice.id}`).click();
        await page.keyboard.press('Escape');
        const chosen = await readState(page);
        expect(chosen.mastery.selected).toContain(choice.id);
        expect(chosen.skills).toEqual(state.skills);
        perkSelections.push({
          perk: choice.id,
          threshold: choice.tier,
          magicXp: chosen.skills.magic,
          encounter: chosen.journey.encounter?.id ?? null,
          location: chosen.journey.location,
          refuge: chosen.journey.refuge,
          defeatedBosses: [...chosen.campaign.defeatedBosses],
          remainingEncounters: remainingEarnedEncounters(chosen),
        });
      }
      if (
        build === 'caster' &&
        state.skills.magic >= 40 &&
        state.spellAssignments.rightHand !== 'rime'
      ) {
        await page.keyboard.press('J');
        await page.locator('#journal-magic').click();
        await page.locator('#spell-rightHand-rime').click();
        await page.keyboard.press('Escape');
      }
    };
    const repairEarnedWeapon = async () => {
      if (build !== 'melee') return;
      const before = await readState(page);
      const axe = before.equipment.find((e) => e.itemId === 'stone-axe')!;
      await walkTo(page, fixtures.find((f) => f.kind === 'grindstone')!, 1.3);
      await page.keyboard.press('E');
      await page
        .locator(`[data-maintain="repair"][data-uid="${axe.uid}"]`)
        .click();
      await page.keyboard.press('Escape');
      const after = await readState(page);
      expect(after.inventory.stone).toBe(before.inventory.stone - 1);
      expect(after.equipment.find((e) => e.uid === axe.uid)?.condition).toBe(
        100,
      );
    };
    await page.goto('/');
    await page.locator('#lineage-name').fill(`Earned ${build}`);
    await page.getByRole('button', { name: 'Begin your story' }).click();
    await expect(page.locator('#hud')).toBeVisible();
    expect((await readState(page)).race).toBe('human');
    expect((await readState(page)).xp).toBe(0);
    expect((await readState(page)).inventory.coin).toBe(0);
    try {
      await record(
        'Earn 20 coin and purchase the build’s first investment',
        async () => {
          for (const id of [
            'tree-10',
            'tree-11',
            'tree-12',
            'tree-13',
            'tree-35',
          ]) {
            await walkTo(page, fixtures.find((f) => f.id === id)!, 1.25);
            const before = (await readState(page)).inventory.wood;
            await page.keyboard.press('E');
            await expect
              .poll(async () => (await readState(page)).inventory.wood, {
                timeout: 12000,
              })
              .toBe(before + 3);
          }
          await walkTo(page, trader, 1.25);
          await page.keyboard.press('E');
          for (let i = 0; i < 5; i++)
            await page.locator('[data-offer="wood"]').click();
          expect((await readState(page)).inventory.coin).toBe(20);
          if (build === 'melee') {
            await page.locator('#open-equipment-market').click();
            await page.locator('#market-offer-stone-axe').click();
            await page.locator('#confirm-equipment').click();
            equipmentCoinSpent += 18;
            const axe = (await readState(page)).equipment.find(
              (e) => e.itemId === 'stone-axe',
            )!;
            await page.locator('[data-page="inventory"]').click();
            await page.locator(`[data-item="${axe.uid}"]`).click();
            await page.locator('[data-equip-slot="rightHand"]').click();
            expect((await readState(page)).equipmentSlots.rightHand).toBe(
              axe.uid,
            );
          } else {
            await page.locator('[data-offer="manaPotion"]').click();
            potionCoinSpent += 18;
          }
          expect((await readState(page)).inventory.coin).toBe(2);
          await page.keyboard.press('Escape');
          if (build === 'caster') {
            await page.locator('[data-command="left"]').click();
            expect((await readState(page)).leftHand).toBe('ember');
          }
          await sleepAtHearth();
        },
      );
      await record(
        'Liberate the woodland with earned preparations',
        async () => {
          await walkTo(page, WOODLAND_APPROACH, 0.15);
          await page.keyboard.press('E');
          await fightEarnedCampaign(page, build, fights, true);
          expect((await readState(page)).campaign.defeatedBosses).toContain(
            'woodland-anchor',
          );
        },
      );
      await record(
        'Spend the regional reward on one healing potion and rest',
        async () => {
          await walkTo(page, trader, 1.25);
          await page.keyboard.press('E');
          await page.locator('[data-offer="healingPotion"]').click();
          potionCoinSpent += 15;
          await page.keyboard.press('Escape');
          await sleepAtHearth();
          await walkTo(page, WORKS_SITE);
        },
      );
      for (const [index, id] of [
        'intake-guardian',
        'grid-sentinel',
        'relay-warden',
      ].entries()) {
        await record(
          `Defeat ${id} and inherit the disclosed upkeep`,
          async () => {
            await selectEarnedBuild();
            await page.keyboard.press('E');
            await page.locator('#preview-age').click();
            await page.locator('#challenge-age').click();
            const entered = await readState(page);
            expect(entered.journey.encounter?.id).toBe(id);
            const disclosedPlan = structuredClone(entered.journey.plan)!;
            await fightEarnedCampaign(page, build, fights);
            await expect(page.locator('#continue-descendant')).toBeVisible();
            const victory = await readState(page);
            expect(victory.journey.summary?.spent).toBe(disclosedPlan.spent);
            expect(victory.journey.summary?.lines).toEqual(disclosedPlan.lines);
            expect(victory.inventory.coin).toBe(
              entered.inventory.coin - disclosedPlan.spent,
            );
            const previousEquipmentIds = victory.equipment.map((e) => e.uid);
            await page
              .locator('#descendant-name')
              .fill(`Earned ${build} ${index + 2}`);
            await page.locator('#continue-descendant').click();
            expect((await readState(page)).generation).toBe(4 + index * 3);
            expect((await readState(page)).equipment.map((e) => e.uid)).toEqual(
              previousEquipmentIds,
            );
          },
        );
        await record(
          `Prepare the inherited ${build} build after age ${index + 1}`,
          async () => {
            await repairEarnedWeapon();
            await walkTo(page, WORKS_SITE);
            await selectEarnedBuild();
          },
        );
      }
      await record(
        'Earn AI, meet Auren and enter the finite pursuit',
        async () => {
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
          await page.locator('#enter-pursuit').click();
        },
      );
      const departure = (await readState(page)).journey.departure!;
      await record('Wound Veyr and destroy both retreat routes', async () => {
        await fightEarnedCampaign(page, build, fights);
        await selectEarnedBuild();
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
      });
      await record(
        'Win the narrowing refuge and inspect earned perks before final Veyr',
        async () => {
          await fightEarnedCampaign(page, build, fights);
          await selectEarnedBuild();
          const cleared = await readState(page);
          expect(cleared.journey.encounter).toBeNull();
          expect(cleared.journey.wounds).toEqual(['veyr-first', 'veyr-second']);
          expect(remainingEarnedEncounters(cleared)).toEqual(['veyr-final']);
          preFinal = earnedSnapshot(cleared);
          if (build === 'caster') {
            expect(cleared.mastery.selected.includes('winter-grip')).toBe(
              cleared.skills.magic >= 60,
            );
          }
          await page.getByRole('button', { name: 'Save', exact: true }).click();
          await page.reload();
          await expect(page.locator('#hud')).toBeVisible();
          const reloaded = await readState(page);
          expect(reloaded.skills).toEqual(cleared.skills);
          expect(reloaded.mastery).toEqual(cleared.mastery);
          expect(reloaded.journey.wounds).toEqual(cleared.journey.wounds);
        },
      );
      await record(
        'Defeat final Veyr with the pre-final earned build',
        async () => {
          await walkTo(page, REFUGE_SITES.portal, 0.8);
          await page.keyboard.press('E');
          const entered = await readState(page);
          expect(entered.journey.encounter?.id).toBe('veyr-final');
          expect(entered.skills).toEqual(preFinal!.skills);
          expect(entered.mastery).toEqual(preFinal!.mastery);
          await fightEarnedCampaign(page, build, fights);
          expect((await readState(page)).journey.victory).toBe(true);
          await selectEarnedBuild();
        },
      );
      await record(
        'Return permanently and reload the earned world',
        async () => {
          await walkTo(page, REFUGE_SITES.portal, 0.8);
          await page.keyboard.press('E');
          await expect
            .poll(async () => (await readState(page)).journey.restored)
            .toBe(true);
          const end = await readState(page);
          expect(end.journey.wounds).toHaveLength(3);
          expect(end.journey.lives).toHaveLength(3);
          expect(end.day).toBe(departure.day);
          expect(end.clock - departure.clock).toBeLessThan(5);
          expect(end.campaign.defeatedBosses).toEqual(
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
          expect(end.mastery.selected).toContain(
            build === 'melee' ? 'measured-strikes' : 'conservation',
          );
          if (build === 'caster')
            expect(end.spellAssignments.rightHand).toBe('rime');
          await page.getByRole('button', { name: 'Save', exact: true }).click();
          await page.reload();
          await expect(page.locator('#quest-title')).toHaveText(
            'Your world is free',
          );
          expect((await readState(page)).journey.restored).toBe(true);
          expect((await readState(page)).mastery).toEqual(end.mastery);
        },
      );
      expect(fights).toHaveLength(7);
      if (build === 'melee')
        expect(
          fights.every(
            (fight) => fight.emberInputs === 0 && fight.rimeInputs === 0,
          ),
        ).toBe(true);
      else {
        expect(fights.every((fight) => fight.physicalInputs === 0)).toBe(true);
        expect(
          fights.find((fight) => fight.encounter === 'veyr-final')
            ?.magicXpAtEntry,
        ).toBe(preFinal!.skills.magic);
        // The observed route decides the answer. Do not require the milestone
        // to occur early or force extra practice to make this evidence green.
        for (const threshold of [20, 40, 60]) {
          if ((await readState(page)).skills.magic < threshold) continue;
          expect(
            fights
              .flatMap((fight) => fight.magicMilestones)
              .some((event) => event.threshold === threshold),
          ).toBe(true);
        }
      }
      expect(errors).toEqual([]);
    } finally {
      const metricsPath = testInfo.outputPath(
        `earned-${build}-campaign-metrics.json`,
      );
      await writeFile(
        metricsPath,
        JSON.stringify(
          {
            build,
            race: 'human',
            limitations:
              'Exact-state observation and scripted telegraph responses; establishes earned-route feasibility, not human difficulty, race balance, or optimal build performance. Refuge simulation time is unavailable because its world clock is frozen; wallSeconds includes observation overhead, menus and retries. Potion counters count use inputs across attempts, not net spending after checkpoint refunds. Inventory snapshots and retries disclose any restored supplies. observedHpLoss sums visible health decreases between observations.',
            equipmentCoinSpent,
            potionCoinSpent,
            sleptDays: sleeps,
            fights,
            stages,
            preFinal,
            perkSelections,
            final: earnedSnapshot(await readState(page)),
            errors,
          },
          null,
          2,
        ),
      );
      await testInfo.attach(`earned-${build}-campaign-metrics`, {
        path: metricsPath,
        contentType: 'application/json',
      });
    }
  });
}
