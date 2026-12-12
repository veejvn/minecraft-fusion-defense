import { describe, expect, it } from 'vitest';
import type { AbilityDefinition } from '../src/abilities/ability-session';
import type { CombatSessionInput } from '../src/combat/combat-session';
import type { ResourceSessionInput } from '../src/core/resource-session';
import { BattleRuntime } from '../src/systems/battle-runtime';

// T-16 Phase 3 (Đợt A, Fisherman): Deep Sea Catch pulls the 3 Enemies closest to base across all lanes
// into the caster's lane, 2 cells in front (spawn side), filling the next free cells; each takes
// 100% Attack Damage and is held 1.5s. Test-only values. Never treat them as approved balance.
const resourceFixture = (): ResourceSessionInput => ({
  seed: 1,
  defenders: [
    { id: 'fisherman', classification: 'base', summonEnergyCost: 0, unlocked: true },
    { id: 'stone', classification: 'base', summonEnergyCost: 0, unlocked: true },
  ],
  enemies: [{ id: 'enemy_walk', energy: 0, crystals: 0 }],
  waves: [{ id: 'fixture_wave', crystals: 5 }],
  energyItems: {
    amount: 9,
    intervalSeconds: 999,
    region: { min: { x: 0, y: 0 }, max: { x: 1, y: 1 } },
    positions: [{ x: 0.5, y: 0.5 }],
  },
});

const combatFixture = (): CombatSessionInput => ({
  spawnX: 10,
  defenders: [
    // attackRange 0 keeps the Fisherman's normal targeting silent so only Deep Sea Catch acts.
    { id: 'fisherman', maxHp: 350, damage: 30, attackSpeed: 1, attackRange: 0, targeting: 'CLOSEST_TO_DEFENDER' },
    { id: 'stone', maxHp: 500, damage: 0, attackSpeed: 1, attackRange: 0, targeting: 'CLOSEST_TO_DEFENDER' },
  ],
  enemies: [{ id: 'enemy_walk', maxHp: 10000, moveSpeed: 0.001, behavior: 'IGNORE_DEFENDER' }],
});

const deepSeaCatch: AbilityDefinition = {
  id: 'deep_sea_catch',
  ownerDefenderId: 'fisherman',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'closest-to-base-all-lanes',
  effects: [
    {
      kind: 'pull',
      scope: 'closest-to-base-all-lanes',
      count: 3,
      anchorColumnOffset: 2,
      damageMultiplier: 1,
      damageType: 'physical',
      hookedSeconds: 1.5,
    },
  ],
};

function createBattle(abilities: AbilityDefinition[] = [deepSeaCatch]) {
  return new BattleRuntime(
    { ticksPerSecond: 1, maxCatchUpTicks: 250 },
    resourceFixture(),
    combatFixture(),
    undefined,
    undefined,
    { abilities },
  );
}

// Fisherman at row 2, column 2 -> pull anchor is column 4 in lane 2.
const FISHERMAN = { row: 2, column: 2 };
const enemyAt = (lane: number, position: number) => ({
  type: 'add' as const,
  entity: { kind: 'enemy' as const, definitionId: 'enemy_walk', lane, position },
});

function setup(game: BattleRuntime, lanes: Array<{ lane: number; position: number }>) {
  game.enqueue({ type: 'wave-reward', sourceId: 'fixture_wave' }, 1);
  game.enqueue({ type: 'summon', definitionId: 'fisherman', cell: FISHERMAN }, 1);
  for (const { lane, position } of lanes) game.enqueue(enemyAt(lane, position), 1);
  game.advance(1000);
}

const activate = (game: BattleRuntime) => {
  game.enqueue({ type: 'activate-ability', defenderId: 0n }, 2);
  game.advance(1000);
};
const enemy = (game: BattleRuntime, id: bigint) => {
  const e = game.snapshot().entities.get(id);
  if (e?.kind !== 'enemy') throw new Error(`Enemy ${id} missing`);
  return e;
};
const hp = (game: BattleRuntime, id: bigint) => game.snapshot().combat?.entities.get(id)?.hp ?? Number.NaN;
const holdsOf = (game: BattleRuntime, id: bigint) =>
  (game.snapshot().abilities?.statuses ?? []).filter(s => s.kind === 'hooked' && s.targetEntityId === id);

// Enemy ids follow add order: 1 (lane 0, pos 9), 2 (lane 1, pos 6), 3 (lane 2, pos 7), 4 (lane 3, pos 5), 5 (lane 4, pos 8).
const LANES = [
  { lane: 0, position: 9 },
  { lane: 1, position: 6 },
  { lane: 2, position: 7 },
  { lane: 3, position: 5 },
  { lane: 4, position: 8 },
];

describe('T-16 Phase 3: Deep Sea Catch (Fisherman)', () => {
  it('pulls the 3 Enemies closest to base across all lanes into the caster lane, nearest first', () => {
    const game = createBattle();
    setup(game, LANES);
    activate(game);

    // Closest: id 4 (pos 5), id 2 (pos 6), id 3 (pos 7) -> cells 4, 5, 6 of lane 2 (position = column + 0.5).
    expect(enemy(game, 4n).lane).toBe(2);
    expect(enemy(game, 4n).position).toBeCloseTo(4.5, 2);
    expect(enemy(game, 2n).lane).toBe(2);
    expect(enemy(game, 2n).position).toBeCloseTo(5.5, 2);
    expect(enemy(game, 3n).lane).toBe(2);
    expect(enemy(game, 3n).position).toBeCloseTo(6.5, 2);
    // Not pulled: stays in its own lane.
    expect(enemy(game, 1n).lane).toBe(0);
    expect(enemy(game, 5n).lane).toBe(4);
  });

  it('fills the next free cells toward spawn when a Defender occupies the anchor cell', () => {
    const game = createBattle();
    game.enqueue({ type: 'wave-reward', sourceId: 'fixture_wave' }, 1);
    game.enqueue({ type: 'summon', definitionId: 'fisherman', cell: FISHERMAN }, 1);
    game.enqueue({ type: 'summon', definitionId: 'stone', cell: { row: 2, column: 4 } }, 1);
    // Ids: fisherman 0, stone 1, then enemies 2..6 in LANES order.
    for (const { lane, position } of LANES) game.enqueue(enemyAt(lane, position), 1);
    game.advance(1000);
    activate(game);

    // Closest first: lane 3 (id 5), lane 1 (id 3), lane 2 (id 4). Column 4 is blocked by the stone.
    expect(enemy(game, 5n).lane).toBe(2);
    expect(enemy(game, 5n).position).toBeCloseTo(5.5, 2);
    expect(enemy(game, 3n).position).toBeCloseTo(6.5, 2);
    expect(enemy(game, 4n).position).toBeCloseTo(7.5, 2);
  });

  it('deals 100% Attack Damage to each pulled Enemy only', () => {
    const game = createBattle();
    setup(game, LANES);
    activate(game);

    expect(hp(game, 4n)).toBe(9970);
    expect(hp(game, 2n)).toBe(9970);
    expect(hp(game, 3n)).toBe(9970);
    expect(hp(game, 1n)).toBe(10000);
    expect(hp(game, 5n)).toBe(10000);
  });

  it('holds each pulled Enemy for 1.5s (2 ticks at 1 tick/s) and keeps it in place', () => {
    const game = createBattle();
    setup(game, LANES);
    activate(game);

    for (const id of [4n, 2n, 3n]) {
      expect(holdsOf(game, id)).toHaveLength(1);
      expect(holdsOf(game, id)[0].remainingTicks).toBe(2);
    }
    const heldPosition = enemy(game, 4n).position;
    game.advance(1000);
    expect(enemy(game, 4n).position).toBeCloseTo(heldPosition, 2);
  });

  it('fails validation for a zero pull count', () => {
    const bad: AbilityDefinition = {
      ...deepSeaCatch,
      effects: [{ ...deepSeaCatch.effects[0], kind: 'pull', count: 0 }] as AbilityDefinition['effects'],
    };
    expect(() => createBattle([bad])).toThrow();
  });
});
