import { describe, expect, it } from 'vitest';
import type { AbilityDefinition } from '../src/abilities/ability-session';
import type { CombatSessionInput } from '../src/combat/combat-session';
import type { ResourceSessionInput } from '../src/core/resource-session';
import { BattleRuntime } from '../src/systems/battle-runtime';

// T-16 Phase 3 (Đợt A, Farmer): Harvest Growth lays one 1-cell vine patch per lane in front of the lane's
// first Enemy. An Enemy entering a patch is Rooted 1.5s once per patch; patches last 6s.
// Test-only values. Never treat them as approved balance.
const resourceFixture = (): ResourceSessionInput => ({
  seed: 1,
  defenders: [{ id: 'farmer', classification: 'base', summonEnergyCost: 0, unlocked: true }],
  enemies: [{ id: 'enemy_walk', energy: 0, crystals: 0 }],
  waves: [{ id: 'fixture_wave', crystals: 5 }],
  energyItems: {
    amount: 9,
    intervalSeconds: 999,
    region: { min: { x: 0, y: 0 }, max: { x: 1, y: 1 } },
    positions: [{ x: 0.5, y: 0.5 }],
  },
});

const combatFixture = (moveSpeed: number): CombatSessionInput => ({
  spawnX: 10,
  // Damage 0 and range 0: the Farmer never attacks, so only Harvest Growth acts.
  defenders: [{ id: 'farmer', maxHp: 300, damage: 0, attackSpeed: 1, attackRange: 0, targeting: 'CLOSEST_TO_DEFENDER' }],
  enemies: [{ id: 'enemy_walk', maxHp: 10000, moveSpeed, behavior: 'IGNORE_DEFENDER' }],
});

const harvestGrowth: AbilityDefinition = {
  id: 'harvest_growth',
  ownerDefenderId: 'farmer',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'first-enemy-per-lane',
  effects: [{ kind: 'vine-patch', durationSeconds: 6, rootSeconds: 1.5 }],
};

function createBattle(moveSpeed: number, abilities: AbilityDefinition[] = [harvestGrowth]) {
  return new BattleRuntime(
    { ticksPerSecond: 1, maxCatchUpTicks: 250 },
    resourceFixture(),
    combatFixture(moveSpeed),
    undefined,
    undefined,
    { abilities },
  );
}

function setup(game: BattleRuntime, enemies: Array<{ lane: number; position: number }>) {
  game.enqueue({ type: 'wave-reward', sourceId: 'fixture_wave' }, 1);
  game.enqueue({ type: 'summon', definitionId: 'farmer', cell: { row: 2, column: 2 } }, 1);
  for (const { lane, position } of enemies) {
    game.enqueue({ type: 'add', entity: { kind: 'enemy', definitionId: 'enemy_walk', lane, position } }, 1);
  }
  game.advance(1000);
}

const activate = (game: BattleRuntime) => {
  game.enqueue({ type: 'activate-ability', defenderId: 0n }, 2);
  game.advance(1000);
};
const patches = (game: BattleRuntime) => game.snapshot().abilities?.vinePatches ?? [];
const rootsOn = (game: BattleRuntime, id: bigint) =>
  (game.snapshot().abilities?.statuses ?? []).filter(s => s.kind === 'root' && s.targetEntityId === id);

describe('T-16 Phase 3: Harvest Growth vine patches (Farmer)', () => {
  it('lays one patch per lane: in front of the closest Enemy, or at column 6 for an empty lane', () => {
    const game = createBattle(0.001);
    setup(game, [{ lane: 0, position: 5.3 }]);
    activate(game);

    const byLane = new Map(patches(game).map(p => [p.lane, p]));
    expect(byLane.size).toBe(5);
    // Lane 0: first Enemy at 5.3 (cell 5) -> patch one cell toward base, column 4.
    expect(byLane.get(0)?.column).toBe(4);
    for (const lane of [1, 2, 3, 4]) expect(byLane.get(lane)?.column).toBe(6);
    expect(patches(game).every(p => p.rootedEnemyIds.length === 0)).toBe(true);
  });

  it('roots an Enemy once when it enters the patch, and does not root it again from the same patch', () => {
    // Enemy walks 1 cell per tick, so it steps into the lane-0 patch within a couple of ticks of activation.
    const game = createBattle(1);
    setup(game, [{ lane: 0, position: 5.3 }]);
    activate(game);
    for (let i = 0; i < 3 && rootsOn(game, 1n).length === 0; i++) game.advance(1000);

    expect(rootsOn(game, 1n)).toHaveLength(1);
    const lanePatch = patches(game).find(p => p.lane === 0)!;
    expect(lanePatch.rootedEnemyIds).toEqual([1n]);

    // Keep the Enemy in the patch longer; it must not be rooted a second time by the same patch.
    for (let i = 0; i < 3; i++) game.advance(1000);
    expect(patches(game).find(p => p.lane === 0)?.rootedEnemyIds).toEqual([1n]);
  });

  it('expires the patches after their 6s lifetime', () => {
    const game = createBattle(0.001);
    setup(game, [{ lane: 0, position: 5.3 }]);
    activate(game);
    expect(patches(game)).toHaveLength(5);

    for (let i = 0; i < 8; i++) game.advance(1000);
    expect(patches(game)).toHaveLength(0);
  });

  it('does not Root an Enemy outside every patch', () => {
    const game = createBattle(0.001);
    setup(game, [{ lane: 0, position: 8.5 }]);
    activate(game);
    // Position 8.5 is outside the column-6 patch of an empty lane and not in lane 0's column-7 patch.
    expect(rootsOn(game, 1n)).toHaveLength(0);
  });

  it('rejects a vine patch with a non-positive lifetime', () => {
    const bad: AbilityDefinition = {
      ...harvestGrowth,
      effects: [{ kind: 'vine-patch', durationSeconds: 0, rootSeconds: 1.5 }],
    };
    expect(() => createBattle(0.001, [bad])).toThrow();
  });
});
