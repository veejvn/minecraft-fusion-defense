import { describe, expect, it } from 'vitest';
import type { CombatSessionInput } from '../src/combat/combat-session';
import type { ResourceSessionInput } from '../src/core/resource-session';
import { BattleRuntime } from '../src/systems/battle-runtime';

// T-16 Phase 3 (Đợt A, Fisherman): Fishing Hook holds 2.5s, then releases for 150% damage.
// Test-only values. Never treat these as approved production balance.
const resourceFixture = (): ResourceSessionInput => ({
  seed: 1,
  defenders: [{ id: 'fisherman', classification: 'base', summonEnergyCost: 0, unlocked: true }],
  enemies: [{ id: 'enemy_walk', energy: 0, crystals: 0 }],
  waves: [{ id: 'fixture_wave', crystals: 0 }],
  energyItems: {
    amount: 9,
    intervalSeconds: 999,
    region: { min: { x: 0, y: 0 }, max: { x: 1, y: 1 } },
    positions: [{ x: 0.5, y: 0.5 }],
  },
});

const combatFixture = (overrides: Partial<CombatSessionInput['defenders'][number]> = {}): CombatSessionInput => ({
  spawnX: 9,
  defenders: [
    {
      id: 'fisherman',
      maxHp: 350,
      damage: 30,
      attackSpeed: 1,
      attackRange: 9,
      targeting: 'CLOSEST_TO_DEFENDER',
      basicAttackHook: { holdSeconds: 2.5, releaseDamageMultiplier: 1.5 },
      ...overrides,
    },
  ],
  enemies: [{ id: 'enemy_walk', maxHp: 10000, moveSpeed: 1, behavior: 'IGNORE_DEFENDER' }],
});

// Placeholder ability: the fixture grants no crystals, so it is never cast.
const placeholderAbilities = {
  abilities: [
    {
      id: 'fisherman_unused',
      ownerDefenderId: 'fisherman',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'same-lane-enemies' as const,
      effects: [
        { kind: 'status' as const, scope: 'same-lane-enemies' as const, status: { kind: 'slow' as const, slowPct: 0.1, durationSeconds: 1 } },
      ],
    },
  ],
};

function createBattle(overrides?: Partial<CombatSessionInput['defenders'][number]>) {
  const game = new BattleRuntime(
    { ticksPerSecond: 1, maxCatchUpTicks: 250 },
    resourceFixture(),
    combatFixture(overrides),
    undefined,
    undefined,
    placeholderAbilities,
  );
  game.enqueue({ type: 'summon', definitionId: 'fisherman', cell: { row: 0, column: 0 } }, 1);
  game.enqueue({ type: 'spawn-enemy', definitionId: 'enemy_walk', lane: 0 }, 1);
  game.advance(1000);
  return game;
}

const tick = (game: BattleRuntime) => game.advance(1000);
const hooks = (game: BattleRuntime) =>
  (game.snapshot().abilities?.statuses ?? []).filter(s => s.kind === 'hooked' && s.targetEntityId === 1n);
const enemyPosition = (game: BattleRuntime) => {
  const enemy = game.snapshot().entities.get(1n);
  return enemy?.kind === 'enemy' ? enemy.position : Number.NaN;
};
const enemyHp = (game: BattleRuntime, id = 1n) => game.snapshot().combat?.entities.get(id)?.hp ?? Number.NaN;

describe('T-16 Phase 3: Fishing Hook (Fisherman)', () => {
  it('holds the Enemy immobile and deals no damage during the 2.5s hold', () => {
    const game = createBattle();
    while (hooks(game).length === 0) tick(game);

    const position = enemyPosition(game);
    const hp = enemyHp(game);
    for (let i = 0; i < 2; i++) {
      tick(game);
      expect(hooks(game).length).toBe(1);
      expect(enemyPosition(game)).toBe(position);
      expect(enemyHp(game)).toBe(hp);
    }
  });

  it('releases for 150% of attack damage when the hold ends, and the Enemy moves again on that tick', () => {
    const game = createBattle();
    while (hooks(game).length === 0) tick(game);
    const hpBeforeRelease = enemyHp(game);
    const positionWhileHeld = enemyPosition(game);
    while (hooks(game).length > 0) tick(game);

    // The release lands when the hold ends and deals exactly 150% of the 30 Attack Damage.
    expect(hpBeforeRelease - enemyHp(game)).toBe(45);
    // The Enemy walks on the release tick (it is no longer held).
    expect(enemyPosition(game)).toBeLessThan(positionWhileHeld);
  });

  it('re-hooks only after the 1s attack interval following a release', () => {
    const game = createBattle();
    while (hooks(game).length === 0) tick(game);
    while (hooks(game).length > 0) tick(game);

    // The 1s attack interval after release (one tick at 1 tick/s) ends and a new hook is cast on it.
    const releasedPosition = enemyPosition(game);
    tick(game);
    expect(hooks(game)).toHaveLength(1);
    expect(enemyPosition(game)).toBe(releasedPosition);
  });

  it('keeps the Fisherman from attacking any other Enemy while its line is held', () => {
    const game = createBattle();
    game.enqueue({ type: 'add', entity: { kind: 'enemy', definitionId: 'enemy_walk', lane: 0, position: 5 } }, 1);
    game.advance(1000);
    while (game.snapshot().abilities?.statuses.every(s => s.kind !== 'hooked')) tick(game);

    const held = game.snapshot().abilities!.statuses.find(s => s.kind === 'hooked')!;
    const otherId = held.targetEntityId === 1n ? 2n : 1n;
    const otherHp = enemyHp(game, otherId);
    for (let i = 0; i < 2; i++) {
      tick(game);
      expect(hooks(game).length).toBe(1);
      expect(enemyHp(game, otherId)).toBe(otherHp);
    }
  });

  it('does not stack a second line on an Enemy that is already held', () => {
    const game = createBattle({ basicAttackHook: { holdSeconds: 5, releaseDamageMultiplier: 1.5 } });
    while (hooks(game).length === 0) tick(game);
    expect(game.snapshot().combat?.entities.get(0n)).toBeDefined();
    const held = hooks(game)[0];
    expect(held.sourceEntityId).toBe(0n);
    // Hold is still active on the second tick: no second hooked status was created on the same Enemy.
    tick(game);
    expect(hooks(game)).toHaveLength(1);
    expect(hooks(game)[0].statusId).toBe(held.statusId);
  });
});

describe('T-16 Phase 3: Fishing Hook validation', () => {
  it('rejects a Fishing Hook combined with an on-hit status', () => {
    expect(() =>
      createBattle({ basicAttackStatus: { kind: 'stun', durationSeconds: 1 } }),
    ).toThrow(TypeError);
  });

  it('rejects a non-positive hold duration or release multiplier', () => {
    expect(() => createBattle({ basicAttackHook: { holdSeconds: 0, releaseDamageMultiplier: 1.5 } })).toThrow();
    expect(() => createBattle({ basicAttackHook: { holdSeconds: 2.5, releaseDamageMultiplier: 0 } })).toThrow();
  });
});
