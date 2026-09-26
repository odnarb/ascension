# U011 earned estate across three age victories

## Attribution and scope

| Date       | Origin                         | Decision or evidence                                                                                                                                                                    |
| ---------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                   | Continue the outstanding non-human-playtest critique items with independent checking.                                                                                                   |
| 2026-09-26 | Assistant measurement decision | Measure ordinary acquisition and full preservation of one earned cottage, stored original equipment and carried equipment across all three age transitions.                             |
| 2026-09-26 | Assistant scope limit          | This is a bounded household estate, not a business, several simultaneous properties, a full portfolio, improved-quality equipment, an optimal wealth strategy or human pacing evidence. |

This extends the partial-payment [U010 earned recovery record](earned-recovery-evidence.md). The original [round-2 review](reviews/u010-review-round-2.md) remains historical evidence. No preservation prices, resource yields, perk effects, merchant prices, combat values or runtime behavior were changed for this measurement.

## Method and contract

The [earned estate test](../tests/e2e/earned-estate.spec.ts) is a **large** localhost browser test under the [test-size policy](testing.md). It starts through normal Human character creation with zero coin and zero XP. Player controls gather herbs, sell bundles, purchase and equip an axe, select earned perks, collect construction materials, build a cottage, deposit belongings, defeat the woodland and three age guardians, save and continue the lineage. It never injects saves, coins, XP, gear, positions, damage, victories or time.

Read-only state and collision observations guide walking, route accounting and the existing combat driver. Precise automated reactions assist combat; they do not establish human challenge or unaided route discovery. Gathering cooldowns elapse naturally. The ordinary one-day rest control is used for combat recovery, not to bypass collection cooldowns; rests and active clock time are recorded separately.

For this estate, one cottage needs twelve coin and each of three equipment instances needs six: **thirty coin per transition**. Because the cap is 10% of current family coin, full funding of three consecutive transitions without replenishment requires at least **360 coin before the first age victory**. Ninety coin is ultimately spent, but a much larger reserve is necessary to satisfy the later caps. The test earns the reserve through the merchant and the single woodland reward. It performs no later sale, purchase or equipment repair between age victories.

At each transition the test checks:

- Every visible preview row, the coin cap, full payment of every maintenance need and zero disclosed condition loss; entering the actual fight freezes that plan.
- The victory's exact coin delta, corresponding life record and single newly recorded guardian victory.
- The cottage's identity, position and condition; stored resource quantity and stored equipment identity, quality and condition; carried UIDs, item types, quality, slots and the next-UID counter.
- Exact equality for inert assets. The actively used axe must retain additional real battle wear, so full funding is never presented as a repair.
- Save/reload of the life summary, then continuation and save/reload of the successor, with identical holdings and no repeated charge, asset loss or life record. Three ages therefore exercise six reloads.

The JSON ledger retains route destinations and reached coordinates, resource collections and quantities, each sale and receipt, selected perks and earned XP, purchases, construction/deposits, rest snapshots, combat observations, and every before/victory/reload/successor estate snapshot.

## Verification — 2026-09-26

The corrected fresh run passed **1/1 large tests** with process exit 0 on 2026-09-26. Its ledger records **632.195 wall seconds** (10.54 minutes), **611.831 observed active-clock seconds** after subtracting four ordinary one-day rests, three completed successions, six reloads, zero checkpoint retries, zero potion uses and zero page errors. Playwright reports 10.6 minutes including its runner overhead. Project TypeScript (`tsc --noEmit`), own-file ESLint and formatting also passed. No new medium integration or unit behavior was introduced by this evidence-only test.

The first attempt reached the savings target in 457.340 wall seconds, then failed a test accounting assertion before construction. The game's trade counter correctly included 76 resource sales **and one axe purchase**; the original test expected only the sales. Exact coin reconciliation already passed: 359 coin earned minus the 18-coin axe left 341. The driver now counts the purchase explicitly and checks its own counter increment. No runtime change was needed. The complete failed attempt, JSON, screenshot and trace are retained under `test-results/u011-estate-attempt-1`; the rerun begins again through fresh creation and does not reuse its saved state.

The reproducible large command is `npm run test:large -- tests/e2e/earned-estate.spec.ts --output test-results/u011-estate --workers=1`, using the running localhost server on port 5173. Its isolated Playwright context does not modify the user's game save. The final retained report is `test-results/u011-estate/earned-estate-earned-cotta-ca50e-e-victories-and-six-reloads/earned-estate-metrics.json`; incremental route provenance is also retained beside it as `earned-estate-progress.json`.

### Acquisition cost and effort

The route collects **229 herbs in 59 actions** from `herbs-3`, `herbs-10` and `herbs-4`. The first seven collections yield three each; earned Forest lore raises the remaining fifty-two to four each. It sells 228 herbs in **76 bundles**, leaving one herb: 21 bundles pay four coin and 55 pay five after Village partner, totaling **359 coin**. One ordinary equipment purchase spends **18 coin** on Basic stone axe `equipment-3`, leaving **341 coin**. The runtime trade counter is 77 because it includes that purchase.

Forest lore is selected at 21 gathering XP; Fair seller at 37 trade XP supplies the prerequisite for Village partner, selected at 85 trade XP. Fair seller affects equipment sales and provides no extra receipt in this route. Trailwise is selected at 60 gathering XP and shortens later gathering actions through its ordinary effect. No merchant discount or upkeep discount is selected.

Three tree collections provide twelve timber; one rock collection provides three stone, added to the three starting stones. Building the cottage at `(23, 33)` consumes **eight timber and six stone**. One remaining timber and the original Basic rough stone, `equipment-1`, are deposited through cottage storage. The woodland victory supplies the remaining **20 coin**, four timber and two iron ore. The first age fight therefore begins with **361 coin**, seven carried timber, one stored timber, one carried herb and two iron ore.

| Milestone                                         | Elapsed wall seconds | Coin held | General XP |
| ------------------------------------------------- | -------------------: | --------: | ---------: |
| Savings and axe purchase complete                 |              458.831 |       341 |        618 |
| Cottage built, deposits made, first rest complete |              498.468 |       341 |        644 |
| Woodland earned and rested                        |              525.419 |       361 |        658 |
| Third successor saved and reloaded                |              632.165 |       271 |        727 |

The ledger contains 63 total gathering actions and 80 recorded walks. Recorded walking consumes **306.554 wall seconds**; waiting for resource recovery and completing gathering consumes **244.209 wall seconds**. These categories exclude other UI operations and combat and are not a claim about unaided human route time. Four one-day rests recover combat vitals; the route does not use rest to refresh its herb sales loop. The savings target alone takes about **7.65 minutes** of this assisted route.

Gathering and sales also earn general XP: the 618 XP held after saving reaches the normal vitality-growth ceiling before combat. After woodland preparation the character has 140 HP, 80 mana and 130 stamina. These are earned benefits of the extra economic work, so its fight timings are not a matched difficulty comparison with the shorter direct campaign routes.

### Three fully funded successions

Every plan has four lines: cottage **12/12 paid**, stored rough stone **6/6**, carried shield **6/6** and equipped axe **6/6**, each with **zero preservation condition loss**. The first plan spans 132 years; the two successor plans span 130 years each.

| Earned victory  | Generation before → successor | Coin before | Disclosed cap | Charged once | Coin after | Axe condition before → after |
| --------------- | ----------------------------- | ----------: | ------------: | -----------: | ---------: | ---------------------------- |
| Intake guardian | 1 → 4                         |         361 |            36 |           30 |        331 | 88.2% → 77.0%                |
| Grid sentinel   | 4 → 7                         |         331 |            33 |           30 |        301 | 77.0% → 66.6%                |
| Relay warden    | 7 → 10                        |         301 |            30 |           30 |        271 | 66.6% → 56.2%                |

The 100%-condition cottage retains its identity and `(23, 33)` position throughout. Stored rough stone `equipment-1` and carried woven shield `equipment-2` stay Basic and at 100%. Stored timber stays at one. Axe `equipment-3` remains Basic, equipped in the same slot, and the next equipment UID remains four. No preservation step deletes an asset or changes its quality.

The axe loses three condition points gathering timber, then 8.8 points in woodland combat. Its age fights make 14, 13 and 13 physical inputs, retaining their additional 11.2, 10.4 and 10.4 points of wear. Full funding prevents generational loss; it does not erase prior wear. All three life-summary reloads and all three successor reloads retain each exact post-victory balance, condition, storage inventory and accumulated life records. The route ends as generation ten in Intelligence with **271 coin and three life records**.

### Assisted encounter observations

| Encounter | Observed active seconds | Wall seconds | Visible HP loss | Physical inputs | Evades |
| --------- | ----------------------: | -----------: | --------------: | --------------: | -----: |
| Woodland  |                  10.993 |       10.979 |               0 |              11 |      0 |
| Intake    |                  16.816 |       17.008 |              18 |              14 |      1 |
| Grid      |                  14.099 |       14.231 |               0 |              13 |      1 |
| Relay     |                  14.429 |       14.542 |               0 |              13 |      1 |

Each fight has zero potion uses and zero retries. Measured strikes is earned and selected before Grid at 32 combat XP; no second combat perk is used. Wall and active observations use different sampling boundaries and can differ slightly. Exact-state reactions and the preparation-earned vitality growth limit any inference about human difficulty.

## Measurement recommendation and remaining limits

The assistant recommends treating the observed savings grind and 10% reserve requirement as a pacing measurement for future human testing, rather than changing upkeep prices merely to improve this automated outcome. This recommendation is dated 2026-09-26 and derives from the user's continuation request; it is not a new user-approved balance rule.

This route covers the current Basic-quality household holdings. It does not cover several simultaneous properties, business holdings, higher-quality upgrades, every equipment slot, the cheapest acquisition route, alternative races or human enjoyment. The [recovery route](earned-recovery-evidence.md) separately owns genuine defeat and checkpoint restoration evidence; this route's focus is full funding through three earned successions.
