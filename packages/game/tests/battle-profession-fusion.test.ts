import { describe, expect, it } from 'vitest';
import type { CombatSessionInput } from '../src/combat/combat-session';
import type { ResourceSessionInput } from '../src/core/resource-session';
import type { FusionSessionInput } from '../src/fusion/fusion-session';
import { createFusionState } from '../src/fusion/fusion-state';
import { validateFusionSession } from '../src/fusion/fusion-session';
import { BattleRuntime } from '../src/systems/battle-runtime';

// T-16 Phase 2 fixtures: Villager + Job Site Block -> Profession Defender.
// Test-only values. Never treat these as approved production balance.
const resourceFixture = (): ResourceSessionInput => ({
  seed: 1,
  defenders: [
    { id: 'villager', classification: 'base', summonEnergyCost: 0, unlocked: true },
    { id: 'skeleton', classification: 'base', summonEnergyCost: 0, unlocked: true },
    { id: 'farmer', classification: 'fusion', summonEnergyCost: 0, unlocked: true },
  ],
  enemies: [{ id: 'enemy_stop', energy: 50, crystals: 0 }],
  waves: [{ id: 'fixture_wave', crystals: 0 }],
  energyItems: {
    amount: 9,
    intervalSeconds: 100,
    region: { min: { x: 0, y: 0 }, max: { x: 1, y: 1 } },
    positions: [{ x: 0.5, y: 0.5 }],
  },
});

const combatFixture = (): CombatSessionInput => ({
  spawnX: 9,
  defenders: [
    { id: 'villager', maxHp: 100, damage: 0, attackSpeed: 1, attackRange: 1, targeting: 'CLOSEST_TO_BASE' },
    { id: 'skeleton', maxHp: 80, damage: 20, attackSpeed: 1, attackRange: 4, targeting: 'CLOSEST_TO_BASE' },
    { id: 'farmer', maxHp: 300, damage: 18, attackSpeed: 1, attackRange: 5, targeting: 'CLOSEST_TO_BASE' },
  ],
  enemies: [
    { id: 'enemy_stop', maxHp: 500, moveSpeed: 1, behavior: 'STOP_AND_ATTACK', damage: 20, attackSpeed: 1, attackRange: 0 },
  ],
});

const fusionFixture = (overrides: Partial<FusionSessionInput> = {}): FusionSessionInput => ({
  defenders: [
    { id: 'villager', tier: 1 },
    { id: 'skeleton', tier: 1 },
    { id: 'farmer', tier: 2 },
  ],
  recipes: [],
  itemRecipes: [
    {
      id: 'fusion_farmer_composter',
      itemId: 'composter',
      inputDefenderId: 'villager',
      outputDefenderId: 'farmer',
      unlocked: true,
      enabled: true,
    },
  ],
  initialItemStock: { composter: 1 },
  ...overrides,
});

const createBattle = (fusion: FusionSessionInput = fusionFixture()) =>
  new BattleRuntime({ ticksPerSecond: 1, maxCatchUpTicks: 250 }, resourceFixture(), combatFixture(), fusion);

const step = (game: BattleRuntime) => game.advance(1000);

function setupVillager(game: BattleRuntime) {
  game.enqueue({ type: 'summon', definitionId: 'villager', cell: { row: 0, column: 2 } }, 1);
  step(game);
}

describe('T-16 Phase 2: Defender + Item Fusion (fuse-item)', () => {
  it('fuses a Villager with a Job Site Block into the mapped Profession Defender at the same cell', () => {
    const game = createBattle();
    setupVillager(game);

    game.enqueue({ type: 'fuse-item', itemId: 'composter', targetId: 0n }, 2);
    step(game);

    const snap = game.snapshot();
    expect(snap.fusion?.outcome).toMatchObject({
      status: 'APPLIED',
      recipeId: 'fusion_farmer_composter',
      targetCell: { row: 0, column: 2 },
    });
    expect(snap.entities.get(0n)).toBeUndefined();
    expect(snap.entities.get(1n)).toMatchObject({
      kind: 'defender',
      definitionId: 'farmer',
      cell: { row: 0, column: 2 },
    });
    expect(snap.fusion?.itemStock?.composter).toBe(0);
  });

  it('rejects with item-unavailable and leaves the Villager when the stock is empty', () => {
    const game = createBattle(fusionFixture({ initialItemStock: { composter: 0 } }));
    setupVillager(game);

    game.enqueue({ type: 'fuse-item', itemId: 'composter', targetId: 0n }, 2);
    step(game);

    expect(game.snapshot().fusion?.outcome).toMatchObject({ status: 'REJECTED', reason: 'item-unavailable' });
    expect(game.snapshot().entities.get(0n)).toMatchObject({ definitionId: 'villager' });
  });

  it('rejects an item with no recipe', () => {
    const game = createBattle();
    setupVillager(game);

    game.enqueue({ type: 'fuse-item', itemId: 'barrel', targetId: 0n }, 2);
    step(game);

    expect(game.snapshot().fusion?.outcome).toMatchObject({ status: 'REJECTED', reason: 'no-item-recipe' });
  });

  it('rejects when the target is not the recipe input Defender and does not consume the item', () => {
    const game = createBattle();
    game.enqueue({ type: 'summon', definitionId: 'skeleton', cell: { row: 1, column: 2 } }, 1);
    step(game);

    game.enqueue({ type: 'fuse-item', itemId: 'composter', targetId: 0n }, 2);
    step(game);

    const snap = game.snapshot();
    expect(snap.fusion?.outcome).toMatchObject({ status: 'REJECTED', reason: 'no-recipe' });
    expect(snap.entities.get(0n)).toMatchObject({ definitionId: 'skeleton' });
    expect(snap.fusion?.itemStock?.composter).toBe(1);
  });

  it('rejects a missing target', () => {
    const game = createBattle();

    game.enqueue({ type: 'fuse-item', itemId: 'composter', targetId: 99n }, 1);
    step(game);

    expect(game.snapshot().fusion?.outcome).toMatchObject({ status: 'REJECTED', reason: 'target-not-found' });
  });

  it('does not consume the item twice: a second use after success is rejected as item-unavailable', () => {
    const game = createBattle(fusionFixture({ initialItemStock: { composter: 1 } }));
    setupVillager(game);
    game.enqueue({ type: 'fuse-item', itemId: 'composter', targetId: 0n }, 2);
    step(game);

    game.enqueue({ type: 'summon', definitionId: 'villager', cell: { row: 1, column: 2 } }, 3);
    step(game);
    game.enqueue({ type: 'fuse-item', itemId: 'composter', targetId: 2n }, 4);
    step(game);

    expect(game.snapshot().fusion?.outcome).toMatchObject({ status: 'REJECTED', reason: 'item-unavailable' });
  });

  it('keeps the Defender-Defender path unaffected when item recipes exist', () => {
    const game = createBattle(fusionFixture({
      recipes: [
        { id: 'fusion_villager_pair', inputDefenderIds: ['villager', 'villager'], outputDefenderId: 'farmer', unlocked: true, enabled: true },
      ],
    }));
    game.enqueue({ type: 'summon', definitionId: 'villager', cell: { row: 0, column: 0 } }, 1);
    game.enqueue({ type: 'summon', definitionId: 'villager', cell: { row: 0, column: 1 } }, 1);
    step(game);

    game.enqueue({ type: 'fuse', sourceId: 0n, targetId: 1n }, 2);
    step(game);

    expect(game.snapshot().fusion?.outcome).toMatchObject({ status: 'APPLIED', recipeId: 'fusion_villager_pair' });
  });

  it('is rejected while paused, like other Fusion commands', () => {
    const game = createBattle();
    setupVillager(game);
    game.setPaused(true);

    const result = game.enqueue({ type: 'fuse-item', itemId: 'composter', targetId: 0n }, 2);
    expect(result).toEqual({ status: 'REJECTED', reason: 'paused' });
  });
});

describe('T-16 Phase 2: item fusion session validation', () => {
  it('starts with an empty item stock when the session has no initialItemStock', () => {
    expect(createFusionState()).toEqual({ outcome: null });
    expect(createFusionState({ composter: 2 })).toEqual({ outcome: null, itemStock: { composter: 2 } });
  });

  it('fails closed on duplicate item recipes, unknown defenders, bad stock and stock for unknown items', () => {
    const base = fusionFixture();

    expect(() => validateFusionSession({
      ...base,
      itemRecipes: [...base.itemRecipes!, { ...base.itemRecipes![0], id: 'fusion_second_composter' }],
    })).toThrow(TypeError);

    expect(() => validateFusionSession({
      ...base,
      itemRecipes: [{ ...base.itemRecipes![0], inputDefenderId: 'missing' }],
    })).toThrow(TypeError);

    expect(() => validateFusionSession({
      ...base,
      itemRecipes: [{ ...base.itemRecipes![0], outputDefenderId: 'missing' }],
    })).toThrow(TypeError);

    expect(() => validateFusionSession({ ...base, initialItemStock: { composter: -1 } })).toThrow(RangeError);
    expect(() => validateFusionSession({ ...base, initialItemStock: { composter: 1.5 } })).toThrow(RangeError);
    expect(() => validateFusionSession({ ...base, initialItemStock: { barrel: 1 } })).toThrow(TypeError);
  });

  it('detaches item stock from the caller input', () => {
    const stock = { composter: 1 };
    const game = createBattle(fusionFixture({ initialItemStock: stock }));
    stock.composter = 5;
    expect(game.snapshot().fusion?.itemStock).toEqual({ composter: 1 });
  });
});
