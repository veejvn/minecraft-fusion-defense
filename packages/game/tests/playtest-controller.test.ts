import { describe, expect, it } from 'vitest';
import { MVP_GAME_DATA, mergePlaytestPresetIntoDataset } from '@mfd/game-data';
import {
  CAMPAIGN_BASE_COSTS,
  CAMPAIGN_BASE_COOLDOWNS,
  CAMPAIGN_GLOVE_COOLDOWN_SECONDS,
  createCampaignPlaytestPreset,
} from '../src/campaign/grassland-campaign-config';
import { PlaytestController } from '../src/playtest/playtest-controller';
import {
  PLAYTEST_DEFENDER_META,
  PLAYTEST_ENEMY_META,
  PLAYTEST_FUSION_RECIPES_META,
  createDefaultPlaytestPreset,
  createPlaytestPresetFromLevel,
} from '../src/playtest/playtest-presets';
import {
  DEFAULT_JOB_SITE_BLOCK_PRICE_EMERALD,
  PLAYTEST_ALL_DEFENDER_META,
  PLAYTEST_JOB_SITE_BLOCKS_META,
  stripProfessionPrototypes,
  withProfessionPrototypes,
} from '../src/playtest/profession-playtest-defs';

describe('PlaytestController (T-10B.1 / T-10B.2 / T-10B.5 / T-14)', () => {
  it('initializes with 22 Defenders, 4 Enemies, 16 Recipes, and 22 Abilities in both modes', () => {
    const preset = createDefaultPlaytestPreset();
    expect(PLAYTEST_DEFENDER_META).toHaveLength(22);
    expect(PLAYTEST_ENEMY_META).toHaveLength(4);
    expect(PLAYTEST_FUSION_RECIPES_META).toHaveLength(16);
    expect(preset.defenders).toHaveLength(22);
    expect(preset.enemies).toHaveLength(4);
    expect(preset.abilities).toHaveLength(22);
    expect(preset.waves).toHaveLength(5);

    const sandbox = new PlaytestController({ mode: 'sandbox' });
    const sandboxSnap = sandbox.getSnapshot();
    expect(sandboxSnap.mode).toBe('sandbox');
    expect(sandboxSnap.waveStatus).toBe('sandbox');
    expect(sandboxSnap.energy).toBe(100);
    expect(sandboxSnap.crystals).toBe(0);
    expect(sandboxSnap.villageChest.enabled).toBe(true);
    expect(sandboxSnap.terminal).toBeNull();

    const fiveWaves = new PlaytestController({ mode: 'five-waves' });
    expect(fiveWaves.getSnapshot().mode).toBe('five-waves');
    expect(fiveWaves.getSnapshot().waveStatus).toBe('pending');

    // Wave 1 starts after initialDelaySeconds = 2s (40 ticks = 40 frames @ 50ms) on Lane 0.
    for (let i = 0; i < 40; i++) {
      fiveWaves.stepMs(50);
    }
    const waveSnap = fiveWaves.getSnapshot();
    expect(waveSnap.currentWaveIndex).toBe(0);
    expect(waveSnap.enemies.length).toBeGreaterThanOrEqual(1);
    expect(waveSnap.enemies.every(enemy => enemy.lane === 0)).toBe(true);
  });

  it('supports free sandbox placement (Tier 1 & Tier 2), Energy summon, drag-fusion, and removal', () => {
    const controller = new PlaytestController({ mode: 'sandbox' });

    // Free sandbox placement works for both Tier 1 and Tier 2 at 0 Energy.
    expect(controller.placeDefender('steel_guardian', { row: 0, column: 2 }, true)).toBe(true);
    // Duplicate same-tick free placement on the same cell is safely rejected before execution.
    expect(controller.placeDefender('iron_golem', { row: 0, column: 2 }, true)).toBe(false);
    controller.stepMs(50);
    expect(controller.getSnapshot().defenders).toHaveLength(1);
    expect(controller.getSnapshot().defenders[0].definitionId).toBe('steel_guardian');
    expect(controller.getSnapshot().energy).toBe(100);

    // Grant +500 Emeralds so we can summon two Tier-1 Skeletons and fuse into Skeleton Sniper.
    expect(controller.grantEnergy()).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().energy).toBe(600);

    // Tier-2 direct standard summon is rejected.
    expect(controller.placeDefender('skeleton_sniper', { row: 0, column: 0 }, false)).toBe(false);

    expect(controller.placeDefender('skeleton', { row: 0, column: 0 }, false)).toBe(true);
    controller.stepMs(50);
    // Wait 5s for Skeleton summon cooldown to clear before summoning second Skeleton.
    for (let i = 0; i < 100; i++) controller.stepMs(50);
    expect(controller.placeDefender('skeleton', { row: 0, column: 1 }, false)).toBe(true);
    controller.stepMs(50);

    const afterSummons = controller.getSnapshot();
    expect(afterSummons.energy).toBe(400);
    const skelA = afterSummons.defenders.find(d => d.column === 0)!;
    const skelB = afterSummons.defenders.find(d => d.column === 1)!;
    expect(controller.canFuse(skelA.id, skelB.id)).toBe(true);
    expect(controller.canFuse(skelA.id, skelA.id)).toBe(false);

    expect(controller.fuseDefenders(skelA.id, skelB.id)).toBe(true);
    controller.stepMs(50);

    const afterFusion = controller.getSnapshot();
    const sniper = afterFusion.defenders.find(d => d.column === 1);
    expect(sniper?.definitionId).toBe('skeleton_sniper');
    expect(afterFusion.defenders.some(d => d.column === 0)).toBe(false);
    expect(afterFusion.flashes.some(f => f.kind === 'fusion')).toBe(true);

    // Remove the fused Skeleton Sniper.
    expect(controller.removeDefender(sniper!.id)).toBe(true);
    // Duplicate same-tick remove is ignored safely.
    expect(controller.removeDefender(sniper!.id)).toBe(false);
    controller.stepMs(50);
    expect(controller.getSnapshot().defenders.some(d => d.id === sniper!.id)).toBe(false);
  });

  it('spawns individual enemies and custom wave bursts on Lane 0', () => {
    const controller = new PlaytestController({ mode: 'sandbox' });
    expect(controller.spawnEnemy('husk', 0)).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().enemies).toHaveLength(1);
    expect(controller.getSnapshot().enemies[0].definitionId).toBe('husk');
    expect(controller.getSnapshot().enemies[0].lane).toBe(0);

    expect(controller.spawnWaveBurst('zombie', 3, 0.5, 0)).toBe(true);
    for (let i = 0; i < 25; i++) {
      controller.stepMs(50);
    }
    expect(controller.getSnapshot().enemies).toHaveLength(4);
  });

  it('activates Confirmed v2.0 abilities, exposes views/flashes, and logs structured rejections', () => {
    const controller = new PlaytestController({ mode: 'sandbox' });

    // Place Snow Golem, Iron Golem, Skeleton, Blaze, Skeleton Sniper, Frost Guardian, Steel Guardian, Alpha Wolf, Inferno Archer.
    controller.placeDefender('snow_golem', { row: 0, column: 0 }, true);
    controller.placeDefender('iron_golem', { row: 0, column: 1 }, true);
    controller.placeDefender('blaze', { row: 0, column: 2 }, true);
    controller.placeDefender('skeleton', { row: 0, column: 3 }, true);
    controller.placeDefender('skeleton_sniper', { row: 1, column: 0 }, true);
    controller.placeDefender('frost_guardian', { row: 1, column: 1 }, true);
    controller.placeDefender('steel_guardian', { row: 1, column: 2 }, true);
    controller.placeDefender('alpha_wolf', { row: 2, column: 1 }, true);
    controller.placeDefender('inferno_archer', { row: 2, column: 0 }, true);
    controller.stepMs(50);

    const defs = controller.getSnapshot().defenders;
    const byId = (defId: string) => defs.find(d => d.definitionId === defId)!;

    // 1. Insufficient crystals rejection.
    expect(controller.activateAbility(byId('skeleton_sniper').id)).toBe(true);
    controller.stepMs(50);
    expect(
      controller.getSnapshot().eventLog.some(entry => entry.message.includes('insufficient-crystals')),
    ).toBe(true);

    // Grant 5 Crystals.
    expect(controller.grantCrystals()).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().crystals).toBe(5);

    // 2. Targetless activation works for all Defenders (e.g. Blizzard & Skeleton Arrow Storm) even when no Enemies exist.
    expect(controller.activateAbility(byId('snow_golem').id)).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().crystals).toBe(4);
    expect(controller.activateAbility(byId('skeleton').id)).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().crystals).toBe(3);
    expect(
      controller
        .getSnapshot()
        .projectiles.some(p => p.kind === 'lane' && p.abilityId === 'arrow_storm' && !p.pierce),
    ).toBe(true);

    // Refill Crystals before testing Tier-2 proactive/defensive abilities.
    expect(controller.grantCrystals()).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().crystals).toBe(5);

    // 3. Proactive / Defensive abilities without enemies:
    // Piercing Barrage -> lane projectile view.
    expect(controller.activateAbility(byId('skeleton_sniper').id)).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().projectiles.some(p => p.kind === 'lane' && p.pierce)).toBe(true);

    // Glacial Fortress -> shield + front slow zone view at (1, 2).
    expect(controller.activateAbility(byId('frost_guardian').id)).toBe(true);
    controller.stepMs(50);
    const afterGlacial = controller.getSnapshot();
    expect(afterGlacial.defenders.find(d => d.definitionId === 'frost_guardian')?.shieldAmount).toBeGreaterThan(0);
    expect(afterGlacial.slowZones).toHaveLength(1);
    expect(afterGlacial.slowZones[0]).toMatchObject({ row: 1, column: 2, slowPct: 0.5 });

    // Iron Bastion -> 100% MaxHP shield + 3x3 redirect aura protecting neighbors (including Frost Guardian & Alpha Wolf).
    expect(controller.activateAbility(byId('steel_guardian').id)).toBe(true);
    controller.stepMs(50);
    const afterBastion = controller.getSnapshot();
    expect(afterBastion.redirectAuras).toHaveLength(1);
    expect(afterBastion.redirectAuras[0].protectedAllyIds).toContain(byId('frost_guardian').id);
    expect(afterBastion.redirectAuras[0].protectedAllyIds).toContain(byId('alpha_wolf').id);

    // Alpha Howl -> +100% AS / +50% AD buff across 3x3 allies.
    expect(controller.activateAbility(byId('alpha_wolf').id)).toBe(true);
    controller.stepMs(50);
    const buffedGuardian = controller
      .getSnapshot()
      .defenders.find(d => d.definitionId === 'steel_guardian')!;
    expect(buffedGuardian.buffDamagePct).toBeCloseTo(0.5);
    expect(buffedGuardian.buffAttackSpeedPct).toBeCloseTo(1);

    // Refill crystals before offensive abilities.
    expect(controller.grantCrystals()).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().crystals).toBe(5);

    // Spawn enemy on Lane 0 and test Blizzard, Earthquake, Inferno, and Meteor Arrow Rain.
    controller.spawnEnemy('husk', 0);
    controller.stepMs(50);

    const preset = controller.getPreset();
    const blizzardEff = preset.abilities.find(a => a.id === 'blizzard')?.effects[0];
    const expectedBlizzardSlow =
      blizzardEff?.kind === 'instant-damage' && blizzardEff.applyStatus?.kind === 'slow'
        ? blizzardEff.applyStatus.slowPct
        : 0.5;

    controller.activateAbility(byId('snow_golem').id);
    controller.stepMs(50);
    expect(controller.getSnapshot().enemies[0].slowPct).toBeCloseTo(expectedBlizzardSlow);

    controller.activateAbility(byId('iron_golem').id);
    controller.stepMs(50);
    expect(controller.getSnapshot().enemies[0].isStunned).toBe(true);

    controller.activateAbility(byId('blaze').id);
    controller.stepMs(500); // wait 10 ticks so lobbed fireball (travelSeconds = 0.45s = 9 ticks) lands & applies Burn
    expect(controller.getSnapshot().enemies[0].burnCount).toBeGreaterThanOrEqual(1);

    controller.activateAbility(byId('inferno_archer').id, { row: 0, column: 8 });
    controller.stepMs(50);
    expect(controller.getSnapshot().projectiles.some(p => p.kind === 'falling')).toBe(true);

    // Verify Arrow Storm and Inferno configurations remain wired cleanly
    const arrowStorm = preset.abilities.find(a => a.id === 'arrow_storm');
    const inferno = preset.abilities.find(a => a.id === 'inferno');
    expect(arrowStorm?.effects[0]).toMatchObject({ kind: 'multihit-projectile', count: 16 });
    expect(inferno?.effects[0]).toMatchObject({ kind: 'multihit-falling-area', count: 8 });

    // Paused rejection log check.
    controller.setPaused(true);
    expect(controller.activateAbility(byId('alpha_wolf').id)).toBe(false);
    expect(
      controller.getSnapshot().eventLog.some(entry => entry.message.includes('Paused')),
    ).toBe(true);
  });

  it('supports pause, stepOneTick, speed multiplier, subscriptions, and live preset reset', () => {
    const controller = new PlaytestController({ mode: 'sandbox' });
    const snapshots: number[] = [];
    const unsubscribe = controller.subscribe(snap => snapshots.push(snap.tick));

    controller.setPaused(true);
    expect(controller.stepMs(500)).toBe(0);
    expect(controller.getSnapshot().tick).toBe(0);

    // stepOneTick advances exactly 1 tick (50ms) even while paused, keeping paused = true.
    expect(controller.stepOneTick()).toBe(1);
    expect(controller.getSnapshot().tick).toBe(1);
    expect(controller.getSnapshot().paused).toBe(true);

    // Speed 2x doubles tick progression on stepMs.
    controller.setPaused(false);
    controller.setSpeed(2);
    expect(controller.stepMs(100)).toBe(4);
    expect(controller.getSnapshot().tick).toBe(5);

    // Live preset tuning + reset applies new Defender Max HP immediately.
    controller.setSpeed(1);
    const tuned = controller.getPreset();
    const ig = tuned.defenders.find(d => d.id === 'iron_golem')!;
    ig.maxHp = 999;
    controller.reset(tuned, 'sandbox');
    controller.placeDefender('iron_golem', { row: 0, column: 0 }, true);
    controller.stepMs(50);

    const snap = controller.getSnapshot();
    expect(snap.tick).toBe(1);
    expect(snap.defenders[0].maxHp).toBe(999);
    expect(snap.defenders[0].hp).toBe(999);

    unsubscribe();
    const countBefore = snapshots.length;
    controller.stepMs(50);
    expect(snapshots.length).toBe(countBefore);
  });

  it('supports Campaign parity preset: summon cooldowns, Direct Shop-Card Fusion, Fusion Glove move/cooldown, and multi-lane waves', () => {
    const campaignPreset = createCampaignPlaytestPreset();
    expect(campaignPreset.fusionGloveCooldownSeconds).toBe(CAMPAIGN_GLOVE_COOLDOWN_SECONDS);
    for (const [id, cost] of Object.entries(CAMPAIGN_BASE_COSTS)) {
      expect(campaignPreset.defenders.find(d => d.id === id)?.summonEnergyCost).toBe(cost);
    }
    for (const [id, cd] of Object.entries(CAMPAIGN_BASE_COOLDOWNS)) {
      expect(campaignPreset.defenders.find(d => d.id === id)?.summonCooldownSeconds).toBe(cd);
    }

    const controller = new PlaytestController({
      preset: campaignPreset,
      mode: 'five-waves',
      showAuxLanes: true,
      allowMultiLaneWaves: true,
    });
    expect(controller.grantEnergy()).toBe(true);
    controller.stepMs(50);

    // Summon Skeleton (100 EN, 5s CD)
    expect(controller.placeDefender('skeleton', { row: 2, column: 1 }, false)).toBe(true);
    controller.stepMs(50);
    const afterSummon = controller.getSnapshot();
    const skeletonCard = afterSummon.baseDefenderCards.find(c => c.id === 'skeleton')!;
    expect(skeletonCard.cost).toBe(100);
    expect(skeletonCard.cooldownTotalSeconds).toBe(5);
    expect(skeletonCard.onCooldown).toBe(true);
    expect(afterSummon.defenders).toHaveLength(1);

    // Advance 5s (100 ticks) so Skeleton summon cooldown expires, then Direct Shop-Card Fusion
    for (let i = 0; i < 100; i++) {
      controller.stepMs(50);
    }
    const targetId = controller.getSnapshot().defenders[0].id;
    expect(controller.getCardFusionOutputId('iron_golem', targetId)).toBe('iron_ranger');
    expect(controller.summonAndFuseDefender('iron_golem', targetId)).toBe(true);
    controller.stepMs(50);

    const afterShopFuse = controller.getSnapshot();
    const ironRanger = afterShopFuse.defenders.find(d => d.column === 1 && d.row === 2);
    expect(ironRanger?.definitionId).toBe('iron_ranger');
    expect(afterShopFuse.lastToast?.message).toContain('Iron Ranger');

    // Move Iron Ranger with Fusion Glove -> moves to (1, 3) and triggers 15s Glove cooldown
    expect(controller.moveDefender(ironRanger!.id, { row: 1, column: 3 })).toBe(true);
    controller.stepMs(50);
    const afterMove = controller.getSnapshot();
    expect(afterMove.defenders[0].row).toBe(1);
    expect(afterMove.defenders[0].column).toBe(3);
    expect(afterMove.gloveCooldown.totalSeconds).toBe(CAMPAIGN_GLOVE_COOLDOWN_SECONDS);
    expect(afterMove.gloveCooldown.onCooldown).toBe(true);
  });

  it('supports Villager -> Master Trader fusion and interactive Village Supply Chest in PlaytestController', () => {
    const controller = new PlaytestController({ mode: 'sandbox' });
    expect(controller.claimVillageChest()).toBe(false);
    expect(controller.getSnapshot().lastToast?.message).toBe('Village Supply Chest is still restocking');

    // Step 10s so Village Supply Chest restocks (+25 EM), then claim it cleanly.
    for (let i = 0; i < 200; i++) controller.stepMs(50);
    expect(controller.getSnapshot().villageChest.ready).toBe(true);
    expect(controller.claimVillageChest()).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().energy).toBe(125);
    expect(controller.getSnapshot().villageChest.ready).toBe(false);

    // Summon two Villagers (50 EM each, 5s CD) and fuse into Master Trader (0 EM)
    expect(controller.placeDefender('villager', { row: 0, column: 0 }, false)).toBe(true);
    controller.stepMs(50);
    for (let i = 0; i < 100; i++) controller.stepMs(50);
    expect(controller.placeDefender('villager', { row: 0, column: 1 }, false)).toBe(true);
    controller.stepMs(50);

    const defs = controller.getSnapshot().defenders;
    expect(controller.getFusionOutputId(defs[0]!.id, defs[1]!.id)).toBe('master_trader');
    expect(controller.fuseDefenders(defs[0]!.id, defs[1]!.id)).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().defenders[0]?.definitionId).toBe('master_trader');
  });

  it('deduplicates same-tick collectItem calls (hover-collect) without item-unavailable errors', () => {
    const controller = new PlaytestController({ mode: 'sandbox' });
    expect(controller.placeDefender('villager', { row: 0, column: 0 }, false)).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().energy).toBe(50);

    // Wait 4s (80 ticks) until Villager spawns its collectible Emerald item.
    for (let i = 0; i < 82; i++) controller.stepMs(50);
    const beforeCollect = controller.getSnapshot().energy;
    const items = controller.getSnapshot().items.filter(i => i.kind === 'energy');
    expect(items).toHaveLength(1);
    const itemId = items[0]!.id;
    const itemAmount = items[0]!.amount;
    expect(itemAmount).toBeGreaterThan(0);

    // Simulate multiple hover pointermove events hitting the same Emerald before the next tick runs.
    expect(controller.collectItem(itemId)).toBe(true);
    expect(controller.collectItem(itemId)).toBe(false);
    expect(controller.collectItem(itemId)).toBe(false);

    controller.stepMs(50);
    const snap = controller.getSnapshot();
    expect(snap.energy).toBe(beforeCollect + itemAmount);
    expect(snap.items.some(i => i.id === itemId)).toBe(false);
    expect(snap.eventLog.some(e => e.message.includes('item-unavailable'))).toBe(false);
    expect(snap.lastToast?.kind === 'error').toBe(false);
  });

  it('builds editor Test Play presets with Jump-to-Wave, startingDefenders, and allowedBaseDefenderIds enforcement (T-15)', () => {
    const baseLevel = structuredClone(MVP_GAME_DATA.campaignLevels[0]!);
    baseLevel.startingDefenders = [
      { definitionId: 'villager', row: 1, column: 0 },
      { definitionId: 'steel_guardian', row: 2, column: 4 },
    ];
    baseLevel.allowedBaseDefenderIds = ['villager', 'iron_golem'];

    const preset = createPlaytestPresetFromLevel(baseLevel, {
      startWaveIndex: 2,
      overrideInitialEmeralds: 500,
    });
    expect(preset.waves).toHaveLength(3);
    expect(preset.waveCrystals).toHaveLength(3);
    expect(preset.initialEmeralds).toBe(500);

    const controller = new PlaytestController({
      preset,
      mode: 'five-waves',
      showAuxLanes: true,
      allowMultiLaneWaves: true,
    });
    const snap = controller.getSnapshot();
    expect(snap.energy).toBe(500);
    expect(snap.totalWaves).toBe(3);
    expect(snap.defenders).toHaveLength(2);
    expect(snap.baseDefenderCards.find(c => c.id === 'iron_golem')?.unlocked).toBe(true);
    expect(snap.baseDefenderCards.find(c => c.id === 'skeleton')?.unlocked).toBe(false);

    // Allowed card summons cleanly; banned base defender is rejected
    expect(controller.placeDefender('skeleton', { row: 0, column: 0 }, false)).toBe(false);
    expect(controller.getSnapshot().lastToast?.message).toContain('restricted in this stage');
    expect(controller.placeDefender('iron_golem', { row: 0, column: 0 }, false)).toBe(true);
  });

  it('applies tuned ability parameters (e.g. Skeleton arrow_storm count and % AD) on live reset', () => {
    const controller = new PlaytestController({ mode: 'sandbox' });
    const tuned = controller.getPreset();
    const arrowStorm = tuned.abilities.find(a => a.id === 'arrow_storm')!;
    const eff = arrowStorm.effects[0];
    if (eff.kind !== 'multihit-projectile') throw new Error('Expected multihit-projectile');
    tuned.abilities = tuned.abilities.map(a =>
      a.id === 'arrow_storm'
        ? { ...a, effects: [{ ...eff, count: 20, damageMultiplier: 1.5 }] }
        : a,
    );

    controller.reset(tuned, 'sandbox');
    expect(controller.getPreset().abilities.find(a => a.id === 'arrow_storm')?.effects[0]).toMatchObject({
      kind: 'multihit-projectile',
      count: 20,
      damageMultiplier: 1.5,
    });

    // Place Skeleton (25 AD) + tanky Husk on Lane 0, grant Crystals, and activate arrow_storm
    expect(controller.placeDefender('skeleton', { row: 0, column: 0 }, true)).toBe(true);
    expect(controller.spawnEnemy('husk', 0)).toBe(true);
    expect(controller.grantCrystals()).toBe(true);
    controller.stepMs(50);

    const skeleton = controller.getSnapshot().defenders[0]!;
    const enemyBefore = controller.getSnapshot().enemies[0]!.hp;
    expect(controller.activateAbility(skeleton.id)).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().projectiles.some(p => p.abilityId === 'arrow_storm')).toBe(true);

    // Let arrows fly and verify Husk takes boosted damage (each arrow deals 1.5 * 25 = 37.5 > baseline 25)
    for (let i = 0; i < 65; i++) {
      controller.stepMs(50);
    }
    const enemyAfter = controller.getSnapshot().enemies[0];
    expect(!enemyAfter || enemyAfter.hp < enemyBefore - 300).toBe(true);
  });

  it('applies tuned basicAttackStatus (e.g. Snow Golem on-hit slowPct and duration) on live reset', () => {
    const controller = new PlaytestController({ mode: 'sandbox' });
    const tuned = controller.getPreset();
    const snowGolem = tuned.defenders.find(d => d.id === 'snow_golem')!;
    snowGolem.basicAttackStatus = { kind: 'slow', slowPct: 0.6, durationSeconds: 4 };
    controller.reset(tuned, 'sandbox');

    expect(controller.placeDefender('snow_golem', { row: 0, column: 7 }, true)).toBe(true);
    expect(controller.spawnEnemy('zombie', 0)).toBe(true);
    controller.stepMs(100);

    const enemy = controller.getSnapshot().enemies[0];
    expect(enemy?.slowPct).toBeCloseTo(0.6);
  });

  it('keeps createCampaignPlaytestPreset output compatible with mergePlaytestPresetIntoDataset sync schema', () => {
    const campaignPreset = createCampaignPlaytestPreset();
    const snowGolem = campaignPreset.defenders.find(d => d.id === 'snow_golem')!;
    snowGolem.maxHp = 320;
    snowGolem.basicAttackStatus = { kind: 'slow', slowPct: 0.45, durationSeconds: 3 };

    const merged = mergePlaytestPresetIntoDataset(MVP_GAME_DATA, campaignPreset);
    expect(merged.defenders.find(d => d.id === 'snow_golem')).toMatchObject({
      maxHp: 320,
      basicAttackStatus: { kind: 'slow', slowPct: 0.45, durationSeconds: 3 },
    });
  });
});

describe('PlaytestController T-16 Phase 6 Professions & Job Site Blocks', () => {
  it('supports all 13 Villager + Job Site Block -> Profession fusions with tiered prices (75-150 EM) and rejects non-Villagers or insufficient Emeralds', () => {
    expect(PLAYTEST_JOB_SITE_BLOCKS_META).toHaveLength(13);
    expect(PLAYTEST_ALL_DEFENDER_META).toHaveLength(35);
    expect(DEFAULT_JOB_SITE_BLOCK_PRICE_EMERALD).toBe(100);

    const priceByBlock = new Map(PLAYTEST_JOB_SITE_BLOCKS_META.map(b => [b.id, b.defaultPriceEmerald]));
    expect(priceByBlock.get('composter')).toBe(75);
    expect(priceByBlock.get('blast_furnace')).toBe(100);
    expect(priceByBlock.get('stonecutter')).toBe(125);
    expect(priceByBlock.get('fletching_table')).toBe(150);

    const preset = withProfessionPrototypes(createCampaignPlaytestPreset());
    preset.initialEmeralds = 2000;
    preset.fusionGloveCooldownSeconds = 0;

    const controller = new PlaytestController({ preset, mode: 'sandbox', showAuxLanes: true });
    expect(controller.getSnapshot().jobSiteBlockCards).toHaveLength(13);
    expect(
      controller.getSnapshot().jobSiteBlockCards.every(c => c.priceEmerald === priceByBlock.get(c.id)),
    ).toBe(true);

    // Fusing a block onto a non-Villager (Iron Golem) must fail cleanly without spending Emeralds.
    expect(controller.placeDefender('iron_golem', { row: 0, column: 0 }, true)).toBe(true);
    controller.stepMs(50);
    const golemId = controller.getSnapshot().defenders.find(d => d.definitionId === 'iron_golem')!.id;
    expect(controller.getJobSiteBlockFusionOutputId('composter', golemId)).toBeNull();
    expect(controller.fuseJobSiteBlock('composter', golemId, false)).toBe(true); // enqueued
    controller.stepMs(50); // rejected in runtime
    expect(controller.getSnapshot().defenders.find(d => d.id === golemId)?.definitionId).toBe('iron_golem');
    expect(controller.getSnapshot().energy).toBe(2000);

    // Fuse all 13 Job Site Blocks onto placed Villagers, verifying exact tiered Emerald deduction.
    for (let idx = 0; idx < PLAYTEST_JOB_SITE_BLOCKS_META.length; idx++) {
      const block = PLAYTEST_JOB_SITE_BLOCKS_META[idx]!;
      const cell = { row: Math.floor((idx + 1) / 10), column: (idx + 1) % 10 };
      const energyBefore = controller.getSnapshot().energy;
      expect(controller.placeDefender('villager', cell, true)).toBe(true);
      controller.stepMs(50);
      const villager = controller.getSnapshot().defenders.find(
        d => d.row === cell.row && d.column === cell.column && d.definitionId === 'villager',
      )!;
      expect(controller.getJobSiteBlockFusionOutputId(block.id, villager.id)).toBe(block.professionId);
      expect(controller.fuseJobSiteBlock(block.id, villager.id, false)).toBe(true);
      controller.stepMs(50);

      const fused = controller.getSnapshot().defenders.find(
        d => d.row === cell.row && d.column === cell.column,
      );
      expect(fused?.definitionId).toBe(block.professionId);
      expect(controller.getSnapshot().energy).toBe(energyBefore - block.defaultPriceEmerald);
    }

    // Test insufficient EM rejection vs Free Sandbox bypass.
    preset.initialEmeralds = 25;
    preset.jobSiteBlocks = preset.jobSiteBlocks?.map(b =>
      b.id === 'composter' ? { ...b, priceEmerald: 75 } : b,
    );
    controller.reset(preset, 'sandbox', true);
    expect(controller.placeDefender('villager', { row: 2, column: 2 }, true)).toBe(true);
    controller.stepMs(50);
    const villagerId = controller.getSnapshot().defenders[0]!.id;

    // Fails in Campaign Rules (25 < 75 EM)
    expect(controller.fuseJobSiteBlock('composter', villagerId, false)).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().defenders[0]!.definitionId).toBe('villager');

    // Succeeds in Free Sandbox (0 EM)
    expect(controller.fuseJobSiteBlock('composter', villagerId, true)).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().defenders[0]!.definitionId).toBe('farmer');
    expect(controller.getSnapshot().energy).toBe(25);
  });

  it('exposes walls, vinePatches, and clouds in PlaytestHudSnapshot when Mason, Farmer, and Cleric cast abilities', () => {
    const preset = withProfessionPrototypes(createCampaignPlaytestPreset());
    const controller = new PlaytestController({ preset, mode: 'sandbox', showAuxLanes: true });

    expect(controller.grantCrystals()).toBe(true);
    expect(controller.placeDefender('mason', { row: 0, column: 1 }, true)).toBe(true);
    expect(controller.placeDefender('farmer', { row: 1, column: 1 }, true)).toBe(true);
    expect(controller.placeDefender('cleric', { row: 2, column: 1 }, true)).toBe(true);
    controller.stepMs(50);

    const defs = controller.getSnapshot().defenders;
    const masonId = defs.find(d => d.definitionId === 'mason')!.id;
    const farmerId = defs.find(d => d.definitionId === 'farmer')!.id;
    const clericId = defs.find(d => d.definitionId === 'cleric')!.id;

    expect(controller.activateAbility(masonId)).toBe(true);
    controller.stepMs(50);
    expect(controller.activateAbility(farmerId)).toBe(true);
    controller.stepMs(50);
    expect(controller.activateAbility(clericId)).toBe(true);
    controller.stepMs(50);

    const snap = controller.getSnapshot();
    expect(snap.walls).toHaveLength(5);
    expect(snap.walls.every(w => w.column === 2 && w.hp === 320)).toBe(true);
    expect(snap.vinePatches).toHaveLength(5);
    expect(snap.clouds).toHaveLength(1);
    expect(snap.clouds[0]).toMatchObject({ centerRow: 2, centerColumn: 3, radius: 1 });
  });

  it('strips prototype entries cleanly before merging into MVP Campaign dataset (Gate G-0)', () => {
    const withProtos = withProfessionPrototypes(createCampaignPlaytestPreset());
    expect(withProtos.defenders).toHaveLength(35);
    expect(withProtos.abilities).toHaveLength(35);
    expect(withProtos.jobSiteBlocks).toHaveLength(13);

    const stripped = stripProfessionPrototypes(withProtos);
    expect(stripped.defenders).toHaveLength(22);
    expect(stripped.abilities).toHaveLength(22);
    expect(stripped.jobSiteBlocks).toBeUndefined();

    const merged = mergePlaytestPresetIntoDataset(MVP_GAME_DATA, stripped);
    expect(merged.defenders).toHaveLength(22);
    expect(merged.abilities).toHaveLength(22);
    expect(merged.fusionRecipes).toHaveLength(16);
  });

  it('does not trigger or require Fusion Glove Move cooldown when fusing a Job Site Block onto a Villager', () => {
    const preset = withProfessionPrototypes(createCampaignPlaytestPreset());
    preset.initialEmeralds = 500;
    preset.fusionGloveCooldownSeconds = 15;

    const controller = new PlaytestController({ preset, mode: 'sandbox', showAuxLanes: true });
    expect(controller.placeDefender('villager', { row: 0, column: 0 }, true)).toBe(true);
    expect(controller.placeDefender('villager', { row: 1, column: 0 }, true)).toBe(true);
    controller.stepMs(50);

    // 1. Applying a Job Site Block onto Villager #1 must leave Fusion Glove ready (not on cooldown).
    const v1 = controller.getSnapshot().defenders.find(d => d.row === 0 && d.column === 0)!;
    expect(controller.fuseJobSiteBlock('composter', v1.id, false)).toBe(true);
    controller.stepMs(50);

    const afterBlockSnap = controller.getSnapshot();
    expect(afterBlockSnap.defenders.find(d => d.row === 0 && d.column === 0)?.definitionId).toBe('farmer');
    expect(afterBlockSnap.energy).toBe(425);
    expect(afterBlockSnap.gloveCooldown.onCooldown).toBe(false);
    expect(afterBlockSnap.gloveCooldown.remainingSeconds).toBe(0);

    // 2. Use Fusion Glove to move Farmer to put Glove on 15s cooldown.
    const farmer = afterBlockSnap.defenders.find(d => d.definitionId === 'farmer')!;
    expect(controller.moveDefender(farmer.id, { row: 0, column: 1 })).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().gloveCooldown.onCooldown).toBe(true);

    // 3. Even while Fusion Glove is on cooldown, Job Site Block fusion onto Villager #2 still succeeds.
    const v2 = controller.getSnapshot().defenders.find(d => d.row === 1 && d.column === 0)!;
    expect(controller.fuseJobSiteBlock('barrel', v2.id, false)).toBe(true);
    controller.stepMs(50);
    const finalSnap = controller.getSnapshot();
    expect(finalSnap.defenders.find(d => d.row === 1 && d.column === 0)?.definitionId).toBe('fisherman');
    expect(finalSnap.energy).toBe(325);
  });

  it('clears and bypasses Summon, Fusion Glove, and Ability cooldowns when setNoCooldown(true) is enabled', () => {
    const preset = createCampaignPlaytestPreset();
    preset.initialEmeralds = 1000;
    preset.fusionGloveCooldownSeconds = 15;
    preset.abilities = preset.abilities.map(a =>
      a.ownerDefenderId === 'iron_golem' ? { ...a, cooldownSeconds: 10 } : a,
    );

    const controller = new PlaytestController({ preset, mode: 'sandbox', showAuxLanes: true });
    expect(controller.grantCrystals()).toBe(true);

    // Put Iron Golem summon, Fusion Glove move, and Iron Bastion ability on cooldown.
    expect(controller.placeDefender('iron_golem', { row: 0, column: 0 }, false)).toBe(true);
    controller.stepMs(50);
    const golemId = controller.getSnapshot().defenders[0]!.id;
    expect(controller.moveDefender(golemId, { row: 0, column: 1 })).toBe(true);
    expect(controller.activateAbility(golemId)).toBe(true);
    controller.stepMs(50);

    const cooledSnap = controller.getSnapshot();
    expect(cooledSnap.baseDefenderCards.find(c => c.id === 'iron_golem')?.onCooldown).toBe(true);
    expect(cooledSnap.gloveCooldown.onCooldown).toBe(true);
    expect(cooledSnap.defenders[0]!.cooldownTicks).toBeGreaterThan(0);

    // Enable No Cooldown -> immediately clears all 3 cooldowns and bypasses future cooldowns.
    controller.setNoCooldown(true);
    controller.stepMs(50);

    const noCdSnap = controller.getSnapshot();
    expect(noCdSnap.noCooldown).toBe(true);
    expect(noCdSnap.baseDefenderCards.find(c => c.id === 'iron_golem')?.onCooldown).toBe(false);
    expect(noCdSnap.gloveCooldown.onCooldown).toBe(false);
    expect(noCdSnap.defenders[0]!.cooldownTicks).toBe(0);

    // Back-to-back Iron Golem summon, Glove move, and Ability cast all succeed with 0 CD.
    expect(controller.placeDefender('iron_golem', { row: 1, column: 0 }, false)).toBe(true);
    expect(controller.moveDefender(golemId, { row: 0, column: 2 })).toBe(true);
    expect(controller.activateAbility(golemId)).toBe(true);
    controller.stepMs(50);

    const afterBypassSnap = controller.getSnapshot();
    expect(afterBypassSnap.defenders).toHaveLength(2);
    expect(afterBypassSnap.baseDefenderCards.find(c => c.id === 'iron_golem')?.onCooldown).toBe(false);
    expect(afterBypassSnap.gloveCooldown.onCooldown).toBe(false);
    expect(afterBypassSnap.defenders.every(d => d.cooldownTicks === 0)).toBe(true);

    // Disabling No Cooldown restores normal cooldown enforcement.
    controller.setNoCooldown(false);
    expect(controller.placeDefender('iron_golem', { row: 2, column: 0 }, false)).toBe(true);
    controller.stepMs(50);
    expect(controller.getSnapshot().baseDefenderCards.find(c => c.id === 'iron_golem')?.onCooldown).toBe(true);
  });
});

describe('Game Balance Verification (MVP Tier-2 + T-16 Professions)', () => {
  it('produces 90 EM per cycle from Master Trader (2 x 45 EM drops)', () => {
    const preset = createCampaignPlaytestPreset();
    const controller = new PlaytestController({ preset, mode: 'sandbox', showAuxLanes: true });

    expect(controller.placeDefender('master_trader', { row: 0, column: 0 }, true)).toBe(true);
    controller.stepMs(50);

    // Advance 4.1s (82 ticks) past Master Trader's initialDelaySeconds (4s)
    for (let i = 0; i < 82; i++) controller.stepMs(50);
    const drops = controller.getSnapshot().items.filter(item => item.kind === 'energy');
    expect(drops).toHaveLength(2);
    expect(drops.reduce((sum, item) => sum + item.amount, 0)).toBe(90);
  });

  it('applies elemental & CC basicAttackStatus on balanced Tier-2 Fusion Defenders', () => {
    const preset = createCampaignPlaytestPreset();
    const controller = new PlaytestController({ preset, mode: 'sandbox', showAuxLanes: true });

    // Place 5 representative Tier-2 Fusions on separate lanes with distant Zombies/Husks
    expect(controller.placeDefender('steel_guardian', { row: 0, column: 8 }, true)).toBe(true);
    expect(controller.placeDefender('ice_golem', { row: 1, column: 3 }, true)).toBe(true);
    expect(controller.placeDefender('infernal_archon', { row: 2, column: 1 }, true)).toBe(true);
    expect(controller.placeDefender('frostfang', { row: 3, column: 8 }, true)).toBe(true);
    expect(controller.placeDefender('steam_warden', { row: 4, column: 6 }, true)).toBe(true);

    expect(controller.spawnEnemy('husk', 0)).toBe(true);
    expect(controller.spawnEnemy('husk', 1)).toBe(true);
    expect(controller.spawnEnemy('husk', 2)).toBe(true);
    expect(controller.spawnEnemy('husk', 3)).toBe(true);
    expect(controller.spawnEnemy('husk', 4)).toBe(true);

    // Step 30 ticks (1.5s): all 5 Husks are alive and carrying their respective status effects
    for (let i = 0; i < 30; i++) controller.stepMs(50);
    const enemies = controller.getSnapshot().enemies;
    const byLane = (lane: number) => enemies.find(e => e.lane === lane);

    expect(byLane(0)?.isStunned).toBe(true);
    expect(byLane(1)?.slowPct).toBeCloseTo(0.45);
    expect(byLane(2)?.burnCount).toBeGreaterThanOrEqual(1);
    expect(byLane(3)?.slowPct).toBeCloseTo(0.35);
    expect(byLane(4)?.burnCount).toBeGreaterThanOrEqual(1);
  });

  it('prevents Armorer Forged Plating + Blast Forge from granting full damage immunity on Steel Guardian', () => {
    const preset = withProfessionPrototypes(createCampaignPlaytestPreset());
    const controller = new PlaytestController({ preset, mode: 'sandbox', showAuxLanes: true });

    expect(controller.grantCrystals()).toBe(true);
    expect(controller.placeDefender('steel_guardian', { row: 0, column: 9 }, true)).toBe(true);
    expect(controller.placeDefender('armorer', { row: 1, column: 8 }, true)).toBe(true);
    controller.stepMs(50);

    // 1. Pillager (15 dmg) vs Steel Guardian (10 armor + 3 Forged Plating = 13) -> still takes 2 dmg/shot
    expect(controller.spawnEnemy('pillager', 0)).toBe(true);
    for (let i = 0; i < 60; i++) controller.stepMs(50);
    const sgBeforeForge = controller.getSnapshot().defenders.find(d => d.definitionId === 'steel_guardian')!;
    expect(sgBeforeForge.hp).toBeLessThan(sgBeforeForge.maxHp);

    // 2. Activate Blast Forge (+6 total Plating = 16 armor) vs Zombie (20 dmg) -> still takes 4 dmg/shot
    const armorerId = controller.getSnapshot().defenders.find(d => d.definitionId === 'armorer')!.id;
    expect(controller.activateAbility(armorerId)).toBe(true);
    const hpAtForgeStart = controller.getSnapshot().defenders.find(d => d.definitionId === 'steel_guardian')!.hp;
    expect(controller.spawnEnemy('zombie', 0)).toBe(true);
    for (let i = 0; i < 60; i++) controller.stepMs(50);
    const sgAfterForge = controller.getSnapshot().defenders.find(d => d.definitionId === 'steel_guardian')!;
    expect(sgAfterForge.hp).toBeLessThan(hpAtForgeStart);
  });

  it('clears full 5-Wave Grassland Campaign-parity playtest using Villager + Job Site Block Professions', () => {
    const preset = withProfessionPrototypes(createCampaignPlaytestPreset());
    const controller = new PlaytestController({
      preset,
      mode: 'five-waves',
      showAuxLanes: true,
      allowMultiLaneWaves: true,
    });

    const targetJobs: ReadonlyArray<{ readonly row: number; readonly col: number; readonly blockId: string }> = [
      { row: 2, col: 1, blockId: 'fletching_table' },
      { row: 1, col: 1, blockId: 'composter' },
      { row: 3, col: 1, blockId: 'cartography_table' },
      { row: 0, col: 1, blockId: 'smoker' },
      { row: 4, col: 1, blockId: 'stonecutter' },
      { row: 2, col: 3, blockId: 'blast_furnace' },
    ];
    let jobIdx = 0;

    for (let step = 0; step < 1200; step++) {
      controller.stepMs(250);
      const snap = controller.getSnapshot();
      for (const item of snap.items) {
        controller.collectItem(item.id);
      }
      if (snap.terminal !== null) break;
      if (snap.villageChest.ready) controller.claimVillageChest();

      const afterCollect = controller.getSnapshot();
      const occupied = new Set(afterCollect.defenders.map(d => `${d.row}:${d.column}`));
      const villagerCard = afterCollect.baseDefenderCards.find(c => c.id === 'villager')!;
      const skeletonCard = afterCollect.baseDefenderCards.find(c => c.id === 'skeleton')!;

      // Maintain 3 Villagers in col 0 for Emerald economy
      const ecoCount = afterCollect.defenders.filter(d => d.definitionId === 'villager').length;
      if (ecoCount < 3 && villagerCard.canAfford && !villagerCard.onCooldown) {
        for (const r of [2, 1, 3, 0, 4]) {
          if (!occupied.has(`${r}:0`)) {
            controller.placeDefender('villager', { row: r, column: 0 }, false);
            break;
          }
        }
      } else if (jobIdx < targetJobs.length) {
        const plan = targetJobs[jobIdx]!;
        const existingVillager = afterCollect.defenders.find(
          d => d.row === plan.row && d.column === plan.col && d.definitionId === 'villager',
        );
        if (!existingVillager && !occupied.has(`${plan.row}:${plan.col}`)) {
          if (villagerCard.canAfford && !villagerCard.onCooldown) {
            controller.placeDefender('villager', { row: plan.row, column: plan.col }, false);
          }
        } else if (existingVillager) {
          const blockCard = afterCollect.jobSiteBlockCards.find(b => b.id === plan.blockId)!;
          if (blockCard.canAfford) {
            controller.fuseJobSiteBlock(plan.blockId, existingVillager.id, false);
            jobIdx++;
          }
        }
      } else if (skeletonCard.canAfford && !skeletonCard.onCooldown) {
        for (const r of [0, 4, 1, 3, 2]) {
          if (!occupied.has(`${r}:2`)) {
            controller.placeDefender('skeleton', { row: r, column: 2 }, false);
            break;
          }
        }
      }

      const afterAction = controller.getSnapshot();
      if (afterAction.crystals >= 1 && afterAction.enemies.length > 0) {
        const caster =
          afterAction.defenders.find(d => d.definitionId === 'fletcher') ??
          afterAction.defenders.find(d => d.definitionId === 'cartographer') ??
          afterAction.defenders.find(d => d.definitionId === 'mason');
        if (caster) controller.activateAbility(caster.id);
      }
    }

    const finalSnap = controller.getSnapshot();
    expect(finalSnap.terminal).toBe('victory');
    expect(finalSnap.currentWaveIndex).toBe(4);
  }, 15000);

  it('allows Shepherd (range 2.0) standing behind Steel Guardian to cleave and apply BLEED to blocked enemies', () => {
    const preset = withProfessionPrototypes(createCampaignPlaytestPreset());
    const controller = new PlaytestController({ preset, mode: 'sandbox', showAuxLanes: true });

    expect(controller.placeDefender('shepherd', { row: 2, column: 7 }, true)).toBe(true);
    expect(controller.placeDefender('steel_guardian', { row: 2, column: 8 }, true)).toBe(true);
    expect(controller.spawnEnemy('husk', 2)).toBe(true);

    let observedBleed = false;
    for (let i = 0; i < 200; i++) {
      controller.stepMs(50);
      const husk = controller.getSnapshot().enemies.find(e => e.lane === 2);
      if (husk?.badges.some(b => b.label.startsWith('BLEED'))) {
        observedBleed = true;
        break;
      }
    }
    expect(observedBleed).toBe(true);
  });

  it('replays Infernal Archon Solar Cataclysm via Librarian Echo of Knowledge at 75% power in /playtest preset', () => {
    const preset = withProfessionPrototypes(createCampaignPlaytestPreset());
    preset.enemies.find(e => e.id === 'husk')!.maxHp = 1000;
    const controller = new PlaytestController({ preset, mode: 'sandbox', showAuxLanes: true });

    expect(controller.grantCrystals()).toBe(true);
    expect(controller.placeDefender('librarian', { row: 2, column: 1 }, true)).toBe(true);
    // Place Infernal Archon out of immediate 9-cell attack range? Range 9 from col 0 reaches 9.5, so step 50ms just after spawn at x=10!
    expect(controller.placeDefender('infernal_archon', { row: 1, column: 0 }, true)).toBe(true);
    expect(controller.spawnEnemy('husk', 4)).toBe(true);
    controller.stepMs(50);

    const defs = controller.getSnapshot().defenders;
    const archonId = defs.find(d => d.definitionId === 'infernal_archon')!.id;
    const librarianId = defs.find(d => d.definitionId === 'librarian')!.id;

    const hpBefore = controller.getSnapshot().enemies.find(e => e.lane === 4)!.hp;
    expect(controller.activateAbility(archonId)).toBe(true);
    controller.stepMs(50);
    const hpAfterOriginal = controller.getSnapshot().enemies.find(e => e.lane === 4)!.hp;
    const originalDamage = hpBefore - hpAfterOriginal;
    expect(originalDamage).toBeCloseTo(72 * 2.5, 6);

    expect(controller.activateAbility(librarianId)).toBe(true);
    controller.stepMs(50);
    const hpAfterEcho = controller.getSnapshot().enemies.find(e => e.lane === 4)!.hp;
    const echoDamage = hpAfterOriginal - hpAfterEcho;
    expect(echoDamage).toBeCloseTo(originalDamage * 0.75, 6);
  });
});
