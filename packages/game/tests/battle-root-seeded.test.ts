import { describe, expect, it } from 'vitest';
import { validateAttachedStatus } from '../src/abilities/ability-session';
import { getEnemySpeedModifiers, type AbilityState } from '../src/abilities/ability-state';
import type { CombatSessionInput } from '../src/combat/combat-session';
import type { ResourceSessionInput } from '../src/core/resource-session';
import { BattleRuntime } from '../src/systems/battle-runtime';

// T-16 Phase 3 (Đợt A, Farmer): Seeded stacks -> Root. Test-only values, not approved balance.
const resourceFixture = (): ResourceSessionInput => ({
  seed: 1,
  defenders: [{ id: 'farmer', classification: 'base', summonEnergyCost: 0, unlocked: true }],
  enemies: [{ id: 'enemy_walk', energy: 0, crystals: 0 }],
  waves: [{ id: 'fixture_wave', crystals: 0 }],
  energyItems: {
    amount: 9,
    intervalSeconds: 999,
    region: { min: { x: 0, y: 0 }, max: { x: 1, y: 1 } },
    positions: [{ x: 0.5, y: 0.5 }],
  },
});

const combatFixture = (): CombatSessionInput => ({
  spawnX: 9,
  defenders: [
    {
      id: 'farmer',
      maxHp: 300,
      damage: 1,
      attackSpeed: 1,
      attackRange: 9,
      targeting: 'CLOSEST_TO_BASE',
      basicAttackStatus: { kind: 'seeded', durationSeconds: 6, stacksToRoot: 4, rootDurationSeconds: 2 },
    },
  ],
  enemies: [
    { id: 'enemy_walk', maxHp: 10000, moveSpeed: 1, behavior: 'IGNORE_DEFENDER' },
  ],
});

function createBattle() {
  const game = new BattleRuntime(
    { ticksPerSecond: 1, maxCatchUpTicks: 250 },
    resourceFixture(),
    combatFixture(),
    undefined,
    undefined,
    // Placeholder ability: the fixture grants no crystals, so it is never cast.
    {
      abilities: [
        {
          id: 'farmer_unused',
          ownerDefenderId: 'farmer',
          powerCrystalCost: 1,
          cooldownSeconds: 0,
          requiresTarget: false,
          targetScope: 'same-lane-enemies',
          effects: [
            { kind: 'status', scope: 'same-lane-enemies', status: { kind: 'slow', slowPct: 0.1, durationSeconds: 1 } },
          ],
        },
      ],
    },
  );
  game.enqueue({ type: 'summon', definitionId: 'farmer', cell: { row: 0, column: 0 } }, 1);
  game.enqueue({ type: 'spawn-enemy', definitionId: 'enemy_walk', lane: 0 }, 1);
  game.advance(1000);
  return game;
}

const tick = (game: BattleRuntime) => game.advance(1000);
const statusesOf = (game: BattleRuntime, kind: string) =>
  (game.snapshot().abilities?.statuses ?? []).filter(s => s.kind === kind && s.targetEntityId === 1n);
const enemyPosition = (game: BattleRuntime) => {
  const enemy = game.snapshot().entities.get(1n);
  return enemy?.kind === 'enemy' ? enemy.position : Number.NaN;
};

describe('T-16 Phase 3: Seeded stacks and Root', () => {
  it('accumulates Seeded stacks per hit and applies Root (2s) at the threshold, consuming the stacks', () => {
    const game = createBattle();
    let sawStacks = new Set<number>();
    let rootTicks: number | undefined;

    for (let i = 0; i < 20 && rootTicks === undefined; i++) {
      tick(game);
      for (const s of statusesOf(game, 'seeded')) sawStacks.add(s.seedStacks ?? 0);
      const root = statusesOf(game, 'root')[0];
      if (root) rootTicks = root.remainingTicks;
    }

    expect(rootTicks).toBeDefined();
    expect(rootTicks).toBe(2);
    expect(statusesOf(game, 'seeded')).toHaveLength(0);
    expect([...sawStacks].every(n => n >= 1 && n <= 3)).toBe(true);
  });

  it('keeps Root on the Enemy: a rooted Enemy does not move but still takes Defender attacks', () => {
    const game = createBattle();
    while (statusesOf(game, 'root').length === 0) tick(game);

    const positionAtRoot = enemyPosition(game);
    const hpAtRoot = game.snapshot().combat?.entities.get(1n)?.hp ?? Number.NaN;
    tick(game);

    expect(enemyPosition(game)).toBe(positionAtRoot);
    expect(game.snapshot().combat?.entities.get(1n)?.hp).toBeLessThan(hpAtRoot);
  });

  it('lets the Enemy move again once Root expires', () => {
    const game = createBattle();
    while (statusesOf(game, 'root').length === 0) tick(game);
    while (statusesOf(game, 'root').length > 0) tick(game);

    const positionAfterRoot = enemyPosition(game);
    tick(game);
    expect(enemyPosition(game)).toBeLessThan(positionAfterRoot);
  });
});

describe('T-16 Phase 3: Root movement lock (unit)', () => {
  const stateWith = (kind: 'root' | 'slow', remainingTicks: number): AbilityState => ({
    cooldowns: new Map(),
    statuses: [
      {
        statusId: 0n,
        version: 1,
        targetEntityId: 5n,
        sourceEntityId: 0n,
        abilityId: 'test',
        kind,
        remainingTicks,
        ...(kind === 'slow' ? { slowPct: 0.5 } : {}),
      },
    ],
    shields: [],
    redirects: [],
    vinePatches: [],
    clouds: [],
    walls: [],
    cadences: [],
    projectiles: [],
    nextEffectId: 1n,
    nextShieldOrder: 0,
    outcome: null,
  });

  it('returns no modifiers without Root or Slow, and a zero-speed modifier under Root', () => {
    expect(getEnemySpeedModifiers(undefined, 5n)).toEqual([]);
    expect(getEnemySpeedModifiers(stateWith('slow', 3), 6n)).toEqual([]);
    const [rootModifier] = getEnemySpeedModifiers(stateWith('root', 2), 5n);
    expect(rootModifier(1)).toBe(0);
  });

  it('ignores expired Root', () => {
    expect(getEnemySpeedModifiers(stateWith('root', 0), 5n)).toEqual([]);
  });
});

describe('T-16 Phase 3: Root and Seeded spec validation', () => {
  it('accepts valid root and seeded specs', () => {
    expect(() => validateAttachedStatus({ kind: 'root', durationSeconds: 2 }, 1)).not.toThrow();
    expect(() =>
      validateAttachedStatus({ kind: 'seeded', durationSeconds: 6, stacksToRoot: 4, rootDurationSeconds: 2 }, 1),
    ).not.toThrow();
  });

  it('fails closed on a zero threshold, a non-integer threshold or a non-positive duration', () => {
    expect(() =>
      validateAttachedStatus({ kind: 'seeded', durationSeconds: 6, stacksToRoot: 0, rootDurationSeconds: 2 }, 1),
    ).toThrow();
    expect(() =>
      validateAttachedStatus({ kind: 'seeded', durationSeconds: 6, stacksToRoot: 1.5, rootDurationSeconds: 2 }, 1),
    ).toThrow();
    expect(() => validateAttachedStatus({ kind: 'root', durationSeconds: 0 }, 1)).toThrow();
  });
});
