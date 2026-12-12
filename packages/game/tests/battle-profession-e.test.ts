import { describe, expect, it } from 'vitest';
import type { AbilityDefinition } from '../src/abilities/ability-session';
import type { Cell } from '../src/battlefield/grid';
import type {
  CombatSessionInput,
  DefenderCombatDefinition,
  EnemyCombatDefinition,
} from '../src/combat/combat-session';
import type { ResourceSessionInput } from '../src/core/resource-session';
import { BattleRuntime } from '../src/systems/battle-runtime';

// T-16 Phase 4 (Đợt E): Shepherd (Shear Snip, Bleeding Cut, Wool Avalanche) and Mason (Stone Brick Toss,
// Shatter, Stone Wall). Test-only values. Never treat them as approved balance.

const shepherdAttack: DefenderCombatDefinition = {
  id: 'shepherd',
  maxHp: 330,
  damage: 14,
  attackSpeed: 0.9,
  attackRange: 1.2,
  targeting: 'CLOSEST_TO_DEFENDER',
  basicAttackHits: 2,
  basicAttackStatus: { kind: 'bleed', maxStacks: 10, durationSeconds: 5, damagePerStackPerSecond: 3, movingMultiplier: 2 },
};

/** Keeps the Shepherd's Attack Damage (for Wool Avalanche and Bleed tests) but never attacks on its own. */
const shepherdNoAttack: DefenderCombatDefinition = { ...shepherdAttack, attackRange: 0, basicAttackStatus: undefined, basicAttackHits: undefined };

const masonDef: DefenderCombatDefinition = {
  id: 'mason',
  maxHp: 380,
  damage: 30,
  attackSpeed: 0.8,
  attackRange: 5,
  targeting: 'CLOSEST_TO_DEFENDER',
  shatter: { damageMultiplier: 0.5, columnTolerance: 0.5 },
};

const tankDef: DefenderCombatDefinition = { id: 'tank', maxHp: 300, damage: 0, attackSpeed: 1, attackRange: 0, targeting: 'CLOSEST_TO_BASE' };

const bleedStackAbility: AbilityDefinition = {
  id: 'bleed_stack',
  ownerDefenderId: 'shepherd',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'same-lane-enemies',
  effects: [
    {
      kind: 'status',
      scope: 'same-lane-enemies',
      status: { kind: 'bleed', maxStacks: 10, durationSeconds: 5, damagePerStackPerSecond: 3, movingMultiplier: 2 },
    },
  ],
};

const woolAvalanche: AbilityDefinition = {
  id: 'wool_avalanche',
  ownerDefenderId: 'shepherd',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'same-lane-enemies-ahead',
  effects: [
    { kind: 'wool-avalanche', pushCells: 3, endColumn: 10, damageMultiplier: 0.5, bossDamageMultiplier: 3 },
  ],
};

const stoneWall: AbilityDefinition = {
  id: 'stone_wall',
  ownerDefenderId: 'mason',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'column-ahead',
  effects: [{ kind: 'stone-wall', maxHp: 400, durationSeconds: 15 }],
};

const placeholderAbility: AbilityDefinition = {
  id: 'placeholder',
  ownerDefenderId: 'tank',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'self',
  effects: [{ kind: 'status', scope: 'self', status: { kind: 'buff', attackSpeedBonusPct: 0, attackDamageBonusPct: 0, durationSeconds: 1 } }],
};

interface Setup {
  readonly defenders: Array<{ def: DefenderCombatDefinition; cell: Cell }>;
  readonly enemyDefs?: EnemyCombatDefinition[];
  readonly enemies?: Array<{ definitionId?: string; lane: number; position: number }>;
  readonly abilities?: AbilityDefinition[];
}

/**
 * Defenders take IDs 0, 1, 2 … in enqueue order and enemies follow in add order. `tank` is always available for
 * summon tests. The default Enemy `enemy_walk` ignores Defenders and moves 0.001 cells per second.
 */
function createBattle(setup: Setup) {
  const defenderIds = Array.from(new Set([...setup.defenders.map(d => d.def.id), 'tank']));
  const extraEnemies = setup.enemyDefs ?? [];
  const resources: ResourceSessionInput = {
    seed: 1,
    defenders: defenderIds.map(id => ({ id, classification: 'base', summonEnergyCost: 0, unlocked: true })),
    enemies: [{ id: 'enemy_walk', energy: 0, crystals: 0 }, ...extraEnemies.map(e => ({ id: e.id, energy: 0, crystals: 0 }))],
    waves: [{ id: 'fixture_wave', crystals: 9 }],
    energyItems: {
      amount: 9,
      intervalSeconds: 999,
      region: { min: { x: 0, y: 0 }, max: { x: 1, y: 1 } },
      positions: [{ x: 0.5, y: 0.5 }],
    },
  };
  const combat: CombatSessionInput = {
    spawnX: 10,
    defenders: [...setup.defenders.map(d => d.def), tankDef],
    enemies: [{ id: 'enemy_walk', maxHp: 10000, moveSpeed: 0.001, behavior: 'IGNORE_DEFENDER' }, ...extraEnemies],
  };
  const game = new BattleRuntime(
    { ticksPerSecond: 1, maxCatchUpTicks: 250 },
    resources,
    combat,
    undefined,
    undefined,
    { abilities: [...(setup.abilities ?? []), placeholderAbility] },
  );
  game.enqueue({ type: 'wave-reward', sourceId: 'fixture_wave' }, 1);
  setup.defenders.forEach(d => game.enqueue({ type: 'summon', definitionId: d.def.id, cell: d.cell }, 1));
  for (const e of setup.enemies ?? []) {
    game.enqueue(
      { type: 'add', entity: { kind: 'enemy', definitionId: e.definitionId ?? 'enemy_walk', lane: e.lane, position: e.position } },
      1,
    );
  }
  game.advance(1000);
  return { game };
}

const tick = (game: BattleRuntime) => game.advance(1000);
const activate = (game: BattleRuntime, defenderId: bigint) => {
  game.enqueue({ type: 'activate-ability', defenderId }, game.snapshot().tick + 1);
  tick(game);
};
const hp = (game: BattleRuntime, id: bigint) => game.snapshot().combat?.entities.get(id)?.hp ?? Number.NaN;
const enemyPosition = (game: BattleRuntime, id: bigint) => {
  const e = game.snapshot().entities.get(id);
  if (e?.kind !== 'enemy') throw new Error(`Enemy ${id} missing`);
  return e.position;
};
const bleedOn = (game: BattleRuntime, id: bigint) =>
  (game.snapshot().abilities?.statuses ?? []).find(s => s.kind === 'bleed' && s.targetEntityId === id);
const walls = (game: BattleRuntime) => game.snapshot().abilities?.walls ?? [];

describe('T-16 Phase 4 (Đợt E): Shepherd Shear Snip and Bleeding Cut', () => {
  it('Shear Snip lands two hits per attack, each adding one Bleed stack, capped at 10', () => {
    const { game } = createBattle({
      defenders: [{ def: shepherdAttack, cell: { row: 0, column: 0 } }],
      enemies: [{ lane: 0, position: 1.5 }],
    });
    for (let i = 0; i < 5 && bleedOn(game, 1n) === undefined; i++) tick(game);
    expect(bleedOn(game, 1n)?.bleedStacks).toBe(2);
    for (let i = 0; i < 15; i++) tick(game);
    expect(bleedOn(game, 1n)?.bleedStacks).toBe(10);
  });

  it('Bleed deals 3 per stack per second, doubled while the Enemy moves', () => {
    const { game } = createBattle({
      defenders: [{ def: shepherdNoAttack, cell: { row: 0, column: 0 } }],
      enemies: [{ lane: 0, position: 6.5 }],
      abilities: [bleedStackAbility],
    });
    activate(game, 0n);
    activate(game, 0n);
    expect(bleedOn(game, 1n)?.bleedStacks).toBe(2);
    // The Enemy drifts 0.001 cells per second, so it is always moving: 2 stacks x 3 x 2 = 12 per tick.
    const deltas: number[] = [];
    for (let i = 0; i < 3; i++) {
      const before = hp(game, 1n);
      tick(game);
      deltas.push(before - hp(game, 1n));
    }
    expect(deltas).toEqual([12, 12, 12]);
  });
});

describe('T-16 Phase 4 (Đợt E): Shepherd Wool Avalanche', () => {
  it('pushes lane Enemies 3 cells toward spawn for 50% Attack Damage and leaves other lanes alone', () => {
    const { game } = createBattle({
      defenders: [{ def: shepherdNoAttack, cell: { row: 0, column: 0 } }],
      enemies: [
        { lane: 0, position: 2.0 },
        { lane: 1, position: 2.0 },
      ],
      abilities: [woolAvalanche],
    });
    const laneOneBefore = hp(game, 2n);
    const laneZeroBefore = hp(game, 1n);
    activate(game, 0n);
    expect(game.snapshot().abilities?.outcome?.status).toBe('APPLIED');
    // Shepherd Attack Damage 14 x 0.5 = 7 on the pushed Enemy only.
    expect(laneZeroBefore - hp(game, 1n)).toBe(7);
    expect(laneOneBefore - hp(game, 2n)).toBe(0);
    expect(enemyPosition(game, 1n)).toBeCloseTo(5, 2);
    expect(enemyPosition(game, 2n)).toBeCloseTo(2, 2);
  });

  it('stops a pushed Enemy at the left edge of a Stone Wall ahead of it', () => {
    // Shepherd (id 0) at (0,0); Mason (id 1) at (2,3) builds its wall in column 4 across all lanes; Enemy is id 2.
    // An unobstructed push would reach 5 (2 + 3); the wall at column 4 must stop it at 4.
    const { game } = createBattle({
      defenders: [
        { def: shepherdNoAttack, cell: { row: 0, column: 0 } },
        { def: masonDef, cell: { row: 2, column: 3 } },
      ],
      enemies: [{ lane: 0, position: 2.0 }],
      abilities: [woolAvalanche, stoneWall],
    });
    activate(game, 1n);
    expect(walls(game).some(w => w.lane === 0 && w.column === 4)).toBe(true);
    const before = hp(game, 2n);
    activate(game, 0n);
    expect(enemyPosition(game, 2n)).toBeCloseTo(4, 2);
    expect(before - hp(game, 2n)).toBe(7);
  });

  it('does not push a knockback-resistant Enemy; it takes 300% Attack Damage instead', () => {
    const boss: EnemyCombatDefinition = {
      id: 'enemy_boss',
      maxHp: 10000,
      moveSpeed: 0.001,
      behavior: 'IGNORE_DEFENDER',
      knockbackResistant: true,
    };
    const { game } = createBattle({
      defenders: [{ def: shepherdNoAttack, cell: { row: 0, column: 0 } }],
      enemyDefs: [boss],
      enemies: [{ definitionId: 'enemy_boss', lane: 0, position: 3.0 }],
      abilities: [woolAvalanche],
    });
    const before = hp(game, 1n);
    activate(game, 0n);
    expect(before - hp(game, 1n)).toBe(14 * 3);
    expect(enemyPosition(game, 1n)).toBeLessThanOrEqual(3);
  });
});

describe('T-16 Phase 4 (Đợt E): Mason Stone Wall', () => {
  it('builds one cell per lane in the first free column ahead, refreshes on recast, and blocks summons into it', () => {
    const { game } = createBattle({
      defenders: [{ def: masonDef, cell: { row: 2, column: 4 } }],
      abilities: [stoneWall],
    });
    activate(game, 0n);
    expect(game.snapshot().abilities?.outcome?.status).toBe('APPLIED');
    expect(walls(game)).toHaveLength(5);
    expect(walls(game).every(w => w.column === 5 && w.hp === 400)).toBe(true);

    // Summon into the wall column is rejected; the same lane one column further is accepted.
    game.enqueue({ type: 'summon', definitionId: 'tank', cell: { row: 0, column: 5 } }, game.snapshot().tick + 1);
    game.enqueue({ type: 'summon', definitionId: 'tank', cell: { row: 0, column: 6 } }, game.snapshot().tick + 1);
    tick(game);
    const defendersAt = (column: number, row: number) =>
      [...game.snapshot().entities.values()].filter(
        e => e.kind === 'defender' && e.cell.column === column && e.cell.row === row,
      ).length;
    expect(defendersAt(5, 0)).toBe(0);
    expect(defendersAt(6, 0)).toBe(1);

    // Recast after some HP loss and time: wall count stays 5, HP refills and the timer resets to full.
    for (let i = 0; i < 4; i++) tick(game);
    const beforeRecast = walls(game)[0].remainingTicks;
    activate(game, 0n);
    expect(walls(game)).toHaveLength(5);
    expect(walls(game)[0].remainingTicks).toBeGreaterThan(beforeRecast);
    // Full duration (15 ticks), allowing one tick of decay in the same step as the recast.
    expect(walls(game)[0].remainingTicks).toBeGreaterThanOrEqual(14);
  });

  it('crumbles after 15 seconds', () => {
    const { game } = createBattle({
      defenders: [{ def: masonDef, cell: { row: 2, column: 4 } }],
      abilities: [stoneWall],
    });
    activate(game, 0n);
    expect(walls(game)).toHaveLength(5);
    for (let i = 0; i < 20 && walls(game).length > 0; i++) tick(game);
    expect(walls(game)).toHaveLength(0);
  });

  it('stops a STOP_AND_ATTACK Enemy at the wall edge and damages the wall, not Defenders', () => {
    const breaker: EnemyCombatDefinition = {
      id: 'enemy_wall_breaker',
      maxHp: 10000,
      moveSpeed: 1,
      behavior: 'STOP_AND_ATTACK',
      damage: 10,
      attackSpeed: 1,
      attackRange: 1,
    };
    const { game } = createBattle({
      defenders: [{ def: masonDef, cell: { row: 2, column: 4 } }],
      enemyDefs: [breaker],
      enemies: [{ definitionId: 'enemy_wall_breaker', lane: 2, position: 9.5 }],
      abilities: [stoneWall],
    });
    activate(game, 0n);
    for (let i = 0; i < 8; i++) tick(game);
    // The wall's right edge is column 5 + 1 = 6: the Enemy stops exactly there.
    expect(enemyPosition(game, 1n)).toBeCloseTo(6, 6);
    const laneTwoWall = walls(game).find(w => w.lane === 2);
    expect(laneTwoWall).toBeDefined();
    expect(laneTwoWall!.hp).toBeLessThan(400);
  });
});

describe('T-16 Phase 4 (Đợt E): checkpoint round-trip', () => {
  it('restores Bleed stacks and Stone Wall cells exactly from a checkpoint', () => {
    // Mason (id 0) at (2,4) builds walls; Shepherd (id 1) at (0,0) stacks Bleed on Enemy id 2 in lane 0.
    const { game } = createBattle({
      defenders: [
        { def: masonDef, cell: { row: 2, column: 4 } },
        { def: shepherdNoAttack, cell: { row: 0, column: 0 } },
      ],
      enemies: [{ lane: 0, position: 9.0 }],
      abilities: [stoneWall, bleedStackAbility],
    });
    activate(game, 0n);
    activate(game, 1n);
    activate(game, 1n);
    const wallsBefore = walls(game).map(w => ({ ...w }));
    const stacksBefore = bleedOn(game, 2n)?.bleedStacks;
    expect(stacksBefore).toBe(2);

    const checkpoint = game.createCheckpoint('manual');
    tick(game);
    tick(game);
    game.restoreCheckpoint(checkpoint.json);

    expect(walls(game)).toEqual(wallsBefore);
    expect(bleedOn(game, 2n)?.bleedStacks).toBe(stacksBefore);
  });
});

describe('T-16 Phase 4 (Đợt E): Mason Shatter', () => {
  it('splashes 50% Attack Damage to adjacent-lane Enemies within 0.5 cells of the hit Enemy only', () => {
    const { game } = createBattle({
      defenders: [{ def: masonDef, cell: { row: 2, column: 0 } }],
      enemies: [
        { lane: 2, position: 3.0 }, // target (id 1)
        { lane: 1, position: 3.2 }, // adjacent lane, same column: splashed (id 2)
        { lane: 3, position: 4.0 }, // adjacent lane, one cell further: untouched (id 3)
        { lane: 0, position: 3.0 }, // two lanes away: untouched (id 4)
      ],
    });
    const start = [hp(game, 1n), hp(game, 2n), hp(game, 3n), hp(game, 4n)];
    for (let i = 0; i < 4; i++) tick(game);
    const drops = [start[0] - hp(game, 1n), start[1] - hp(game, 2n), start[2] - hp(game, 3n), start[3] - hp(game, 4n)];
    expect(drops[0]).toBeGreaterThan(0);
    expect(drops[1]).toBeCloseTo(drops[0] / 2, 6);
    expect(drops[2]).toBe(0);
    expect(drops[3]).toBe(0);
  });
});
