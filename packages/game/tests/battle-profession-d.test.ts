import { describe, expect, it } from 'vitest';
import type { AbilityDefinition } from '../src/abilities/ability-session';
import type { CombatSessionInput, DefenderCombatDefinition } from '../src/combat/combat-session';
import type { ResourceSessionInput } from '../src/core/resource-session';
import { BattleRuntime } from '../src/systems/battle-runtime';

// T-16 Phase 4 (Đợt D): Cartographer (Compass Needle targeting, Explorer's Map, Charted Weakness) and
// Librarian (Enchanting Aura, Echo of Knowledge). Test-only values. Never treat them as approved balance.

type Def = DefenderCombatDefinition;

const ids = ['cartographer', 'librarian', 'tank'] as const;

const resourceFixture = (): ResourceSessionInput => ({
  seed: 1,
  defenders: ids.map(id => ({ id, classification: 'base', summonEnergyCost: 0, unlocked: true })),
  enemies: [{ id: 'enemy_walk', energy: 0, crystals: 0 }],
  waves: [{ id: 'fixture_wave', crystals: 9 }],
  energyItems: {
    amount: 9,
    intervalSeconds: 999,
    region: { min: { x: 0, y: 0 }, max: { x: 1, y: 1 } },
    positions: [{ x: 0.5, y: 0.5 }],
  },
});

const cartographer: Def = {
  id: 'cartographer',
  maxHp: 240,
  damage: 22,
  attackSpeed: 0.9,
  attackRange: 9,
  targeting: 'FARTHEST_FROM_BASE',
  explorersMap: { markSeconds: 4 },
};

const librarian: Def = {
  id: 'librarian',
  maxHp: 260,
  damage: 20,
  attackSpeed: 0.8,
  attackRange: 7,
  targeting: 'CLOSEST_TO_DEFENDER',
  enchantingAura: { durationMultiplier: 1.5 },
};

const tank: Def = { id: 'tank', maxHp: 300, damage: 0, attackSpeed: 1, attackRange: 0, targeting: 'CLOSEST_TO_BASE' };

const combatFixture = (overrides: readonly Def[]): CombatSessionInput => ({
  spawnX: 10,
  defenders: [cartographer, librarian, tank].map(d => overrides.find(o => o.id === d.id) ?? d),
  enemies: [{ id: 'enemy_walk', maxHp: 10000, moveSpeed: 0.001, behavior: 'IGNORE_DEFENDER' }],
});

const chartedWeakness: AbilityDefinition = {
  id: 'charted_weakness',
  ownerDefenderId: 'cartographer',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'all-enemies',
  effects: [{ kind: 'status', scope: 'all-enemies', status: { kind: 'charted', durationSeconds: 8 } }],
};

const echoOfKnowledge: AbilityDefinition = {
  id: 'echo_of_knowledge',
  ownerDefenderId: 'librarian',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'self',
  effects: [{ kind: 'echo-of-knowledge', defaultPages: 6, defaultDamageMultiplier: 1.2 }],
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

/**
 * Defenders take IDs in enqueue order (0, 1, 2 …); enemies follow in add order. `enemyDef` defaults to a
 * 10000-HP Enemy that ignores Defenders.
 */
function createBattle(opts: {
  defenders: Array<{ def: Def; cell: { row: number; column: number } }>;
  enemies?: Array<{ lane: number; position: number }>;
  enemyAddTick?: number;
  abilities?: AbilityDefinition[];
}) {
  const game = new BattleRuntime(
    { ticksPerSecond: 1, maxCatchUpTicks: 250 },
    resourceFixture(),
    combatFixture(opts.defenders.map(d => d.def)),
    undefined,
    undefined,
    { abilities: [...(opts.abilities ?? []), placeholderAbility] },
  );
  game.enqueue({ type: 'wave-reward', sourceId: 'fixture_wave' }, 1);
  const idOf: Record<string, bigint> = {};
  opts.defenders.forEach((d, i) => {
    idOf[d.def.id] = BigInt(i);
    game.enqueue({ type: 'summon', definitionId: d.def.id, cell: d.cell }, 1);
  });
  const addTick = opts.enemyAddTick ?? 1;
  for (const { lane, position } of opts.enemies ?? []) {
    game.enqueue({ type: 'add', entity: { kind: 'enemy', definitionId: 'enemy_walk', lane, position } }, addTick);
  }
  game.advance(1000);
  return { game, idOf };
}

const tick = (game: BattleRuntime) => game.advance(1000);
const hp = (game: BattleRuntime, id: bigint) => game.snapshot().combat?.entities.get(id)?.hp ?? Number.NaN;
const chartedOn = (game: BattleRuntime, id: bigint) =>
  (game.snapshot().abilities?.statuses ?? []).filter(s => s.kind === 'charted' && s.targetEntityId === id);

describe('T-16 Phase 4 (Đợt D): Cartographer Compass Needle', () => {
  it('targets the Enemy farthest from base in the lane (within range 9), not the closest', () => {
    const { game } = createBattle({
      defenders: [{ def: cartographer, cell: { row: 0, column: 0 } }],
      enemies: [
        { lane: 0, position: 2.0 },
        { lane: 0, position: 6.0 },
      ],
    });
    // Enemy IDs: near = 1, far = 2.
    const before = [hp(game, 1n), hp(game, 2n)];
    for (let i = 0; i < 3; i++) tick(game);
    expect(before[0] - hp(game, 1n)).toBe(0);
    expect(before[1] - hp(game, 2n)).toBeGreaterThan(0);
  });
});

describe('T-16 Phase 4 (Đợt D): Cartographer Charted Weakness and Explorer\'s Map', () => {
  it('Charted Weakness makes direct hits deal +25% damage to every marked Enemy', () => {
    // Two identical battles: A activates Charted Weakness at tick 2, B never does. Per-hit damage compares.
    // Explorer's Map is switched off here: it would mark Enemies in B as well and hide the difference.
    const setup = () =>
      createBattle({
        defenders: [{ def: { ...cartographer, explorersMap: undefined }, cell: { row: 0, column: 0 } }],
        enemies: [{ lane: 0, position: 3.0 }],
        abilities: [chartedWeakness],
      });
    const a = setup();
    const b = setup();
    a.game.enqueue({ type: 'activate-ability', defenderId: 0n }, 2);
    a.game.advance(1000);
    expect(a.game.snapshot().abilities?.outcome?.status).toBe('APPLIED');
    expect(chartedOn(a.game, 1n)).toHaveLength(1);
    expect(chartedOn(b.game, 1n)).toHaveLength(0);

    const drops = (game: BattleRuntime) => {
      const out: number[] = [];
      let last = hp(game, 1n);
      for (let i = 0; i < 6; i++) {
        tick(game);
        const now = hp(game, 1n);
        if (now < last) out.push(last - now);
        last = now;
      }
      return out;
    };
    const marked = drops(a.game);
    const plain = drops(b.game);
    expect(marked.length).toBeGreaterThan(0);
    expect(plain.length).toBeGreaterThan(0);
    expect(marked[0] / plain[0]).toBeCloseTo(1.25, 6);
  });

  it("Explorer's Map charts an Enemy that enters the battle while a Cartographer is alive", () => {
    const { game } = createBattle({
      defenders: [{ def: cartographer, cell: { row: 0, column: 0 } }],
      enemies: [{ lane: 0, position: 8.0 }],
      enemyAddTick: 3,
    });
    for (let i = 0; i < 4; i++) tick(game);
    const marks = chartedOn(game, 1n);
    expect(marks).toHaveLength(1);
    expect(marks[0].abilityId).toBe('explorers_map');
    expect(marks[0].sourceEntityId).toBe(0n);
  });
});

describe('T-16 Phase 4 (Đợt D): Librarian Enchanting Aura', () => {
  it('an ally status applied inside the Librarian 3x3 lasts 1.5x as long; the same status outside it does not', () => {
    // Cartographer (0,0) and Librarian (1,1): the Cartographer is inside the Librarian's 3x3.
    const withLib = createBattle({
      defenders: [
        { def: cartographer, cell: { row: 0, column: 0 } },
        { def: { ...librarian, attackRange: 0 }, cell: { row: 1, column: 1 } },
      ],
      enemies: [{ lane: 0, position: 3.0 }],
      abilities: [chartedWeakness],
    });
    const without = createBattle({
      defenders: [
        { def: cartographer, cell: { row: 0, column: 0 } },
        { def: { ...librarian, attackRange: 0 }, cell: { row: 1, column: 5 } },
      ],
      enemies: [{ lane: 0, position: 3.0 }],
      abilities: [chartedWeakness],
    });
    for (const run of [withLib, without]) {
      run.game.enqueue({ type: 'activate-ability', defenderId: 0n }, 2);
      run.game.advance(1000);
    }
    const aura = chartedOn(withLib.game, 2n)[0].remainingTicks;
    const plain = chartedOn(without.game, 2n)[0].remainingTicks;
    expect(aura - plain).toBe(4); // 8 s -> 12 s at 1 tick per second
  });
});

describe('T-16 Phase 4 (Đợt D): Librarian Echo of Knowledge', () => {
  it('with no ally record, fires 6 pages of 1.2x Attack Damage at the lane Enemy closest to base', () => {
    const { game } = createBattle({
      defenders: [{ def: { ...librarian, attackRange: 0 }, cell: { row: 1, column: 0 } }],
      enemies: [{ lane: 1, position: 3.0 }],
      abilities: [echoOfKnowledge],
    });
    const before = hp(game, 1n);
    game.enqueue({ type: 'activate-ability', defenderId: 0n }, 2);
    game.advance(1000);
    expect(game.snapshot().abilities?.outcome?.status).toBe('APPLIED');
    expect(before - hp(game, 1n)).toBe(6 * 1.2 * 20); // 6 pages x 1.2 x Librarian AD 20
  });

  it('replays the latest ally ability from the Librarian cell, refreshing that ability\'s status', () => {
    // Cartographer (0,0) and Librarian (1,1): the Cartographer is in the Librarian's 3x3, so its activation is recorded.
    const { game } = createBattle({
      defenders: [
        { def: cartographer, cell: { row: 0, column: 0 } },
        { def: { ...librarian, attackRange: 0 }, cell: { row: 1, column: 1 } },
      ],
      enemies: [{ lane: 0, position: 3.0 }],
      abilities: [chartedWeakness, echoOfKnowledge],
    });
    game.enqueue({ type: 'activate-ability', defenderId: 0n }, 2);
    game.advance(1000);
    expect(game.snapshot().abilities?.lastEcho?.abilityId).toBe('charted_weakness');
    for (let i = 0; i < 3; i++) tick(game);
    const beforeEcho = chartedOn(game, 2n)[0].remainingTicks;
    expect(beforeEcho).toBeLessThan(12);

    game.enqueue({ type: 'activate-ability', defenderId: 1n }, game.snapshot().tick + 1);
    game.advance(1000);
    expect(game.snapshot().abilities?.outcome?.status).toBe('APPLIED');
    // Echo replays Charted Weakness from the Librarian's cell; the Librarian covers its own 3x3, so the Aura applies.
    expect(chartedOn(game, 2n)[0].remainingTicks).toBeGreaterThanOrEqual(11);
  });

  it('scales replayed ally ability damage and stone-wall HP/duration by echoPowerScale (0.75)', () => {
    const scaledEcho: AbilityDefinition = {
      ...echoOfKnowledge,
      effects: [{ kind: 'echo-of-knowledge', defaultPages: 6, defaultDamageMultiplier: 1.25, echoPowerScale: 0.75 }],
    };
    const allyBurst: AbilityDefinition = {
      id: 'ally_burst',
      ownerDefenderId: 'cartographer',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'all-enemies',
      effects: [
        { kind: 'instant-damage', scope: 'all-enemies', damageMultiplier: 2.5, damageType: 'fire', armorPiercing: true },
      ],
    };
    const masonWall: AbilityDefinition = {
      id: 'mason_wall',
      ownerDefenderId: 'cartographer',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'column-ahead',
      effects: [{ kind: 'stone-wall', maxHp: 320, durationSeconds: 12 }],
    };

    // 1. Damage scaling: Cartographer (AD 22) x 2.5 = 55; Echo @ 0.75 deals 41.25.
    const burstRun = createBattle({
      defenders: [
        { def: { ...cartographer, attackRange: 0, explorersMap: undefined }, cell: { row: 0, column: 0 } },
        { def: { ...librarian, attackRange: 0 }, cell: { row: 1, column: 1 } },
      ],
      enemies: [{ lane: 0, position: 5.0 }],
      abilities: [allyBurst, scaledEcho],
    });
    const hp0 = hp(burstRun.game, 2n);
    burstRun.game.enqueue({ type: 'activate-ability', defenderId: 0n }, 2);
    burstRun.game.advance(1000);
    const hpAfterOriginal = hp(burstRun.game, 2n);
    expect(hp0 - hpAfterOriginal).toBeCloseTo(55, 6);

    burstRun.game.enqueue({ type: 'activate-ability', defenderId: 1n }, 3);
    burstRun.game.advance(1000);
    const hpAfterEcho = hp(burstRun.game, 2n);
    expect(hpAfterOriginal - hpAfterEcho).toBeCloseTo(55 * 0.75, 6);

    // 2. Stone Wall scaling: 320 HP / 12s -> 240 HP / 9s.
    const wallRun = createBattle({
      defenders: [
        { def: { ...cartographer, attackRange: 0, explorersMap: undefined }, cell: { row: 0, column: 0 } },
        { def: { ...librarian, attackRange: 0 }, cell: { row: 1, column: 1 } },
      ],
      abilities: [masonWall, scaledEcho],
    });
    wallRun.game.enqueue({ type: 'activate-ability', defenderId: 0n }, 2);
    wallRun.game.advance(1000);
    wallRun.game.enqueue({ type: 'activate-ability', defenderId: 1n }, 3);
    wallRun.game.advance(1000);
    const librarianWalls = (wallRun.game.snapshot().abilities?.walls ?? []).filter(w => w.ownerId === 1n);
    expect(librarianWalls).toHaveLength(5);
    expect(librarianWalls[0].maxHp).toBe(240);
    expect(librarianWalls[0].remainingTicks).toBe(9);
  });
});
