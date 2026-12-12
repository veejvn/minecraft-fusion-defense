import { describe, expect, it } from 'vitest';
import type { AbilityDefinition } from '../src/abilities/ability-session';
import type { CombatSessionInput, DefenderCombatDefinition } from '../src/combat/combat-session';
import type { ResourceSessionInput } from '../src/core/resource-session';
import { BattleRuntime } from '../src/systems/battle-runtime';

// T-16 Phase 4 (Đợt C): Weaponsmith (Honed Cleave, Bloodthirst, Hunt & Return), Toolsmith (Tool Belt,
// Smithing Share), Butcher (Prime Cut, Butcher's Return). Test-only values. Never treat them as approved balance.

type Def = DefenderCombatDefinition;

const ids = ['weaponsmith', 'toolsmith', 'butcher', 'tank'] as const;

const resourceFixture = (): ResourceSessionInput => ({
  seed: 1,
  defenders: ids.map(id => ({ id, classification: 'base', summonEnergyCost: 0, unlocked: true })),
  enemies: [
    { id: 'enemy_walk', energy: 0, crystals: 0 },
    { id: 'enemy_weak', energy: 0, crystals: 0 },
    { id: 'enemy_big', energy: 0, crystals: 0 },
  ],
  waves: [{ id: 'fixture_wave', crystals: 9 }],
  energyItems: {
    amount: 9,
    intervalSeconds: 999,
    region: { min: { x: 0, y: 0 }, max: { x: 1, y: 1 } },
    positions: [{ x: 0.5, y: 0.5 }],
  },
});

const weaponsmith: Def = {
  id: 'weaponsmith',
  maxHp: 450,
  damage: 40,
  attackSpeed: 0.8,
  attackRange: 1.5,
  targeting: 'CLOSEST_TO_BASE',
  armor: 4,
  cleave: true,
  bloodthirst: { maxStacks: 5, attackSpeedPerStack: 0.15, durationSeconds: 5 },
};

const toolsmith: Def = {
  id: 'toolsmith',
  maxHp: 420,
  damage: 32,
  attackSpeed: 1,
  attackRange: 1.2,
  targeting: 'CLOSEST_TO_DEFENDER',
  armor: 5,
  toolBelt: { cycleSeconds: 5 },
};

const butcher: Def = {
  id: 'butcher',
  maxHp: 300,
  damage: 35,
  attackSpeed: 0.9,
  attackRange: 4,
  targeting: 'CLOSEST_TO_DEFENDER',
  primeCut: { executeThresholdPct: 0.2, maxBounces: 3, bounceRadius: 2 },
};

const tank: Def = { id: 'tank', maxHp: 300, damage: 0, attackSpeed: 1, attackRange: 0, targeting: 'CLOSEST_TO_BASE' };

const combatFixture = (overrides: readonly Def[]): CombatSessionInput => ({
  spawnX: 10,
  defenders: [weaponsmith, toolsmith, butcher, tank].map(d => overrides.find(o => o.id === d.id) ?? d),
  enemies: [
    { id: 'enemy_walk', maxHp: 10000, moveSpeed: 0.001, behavior: 'IGNORE_DEFENDER' },
    { id: 'enemy_weak', maxHp: 40, moveSpeed: 0.001, behavior: 'IGNORE_DEFENDER' },
    { id: 'enemy_big', maxHp: 12000, moveSpeed: 0.001, behavior: 'IGNORE_DEFENDER' },
  ],
});

const huntAndReturn: AbilityDefinition = {
  id: 'hunt_and_return',
  ownerDefenderId: 'weaponsmith',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'highest-hp-same-lane',
  effects: [{ kind: 'hunt-strike', damageMultiplier: 4, splashCells: 1 }],
};

const smithingShare: AbilityDefinition = {
  id: 'smithing_share',
  ownerDefenderId: 'toolsmith',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'ally-3x3',
  effects: [{ kind: 'status', scope: 'ally-3x3', status: { kind: 'smithing', durationSeconds: 8 } }],
};

const butchersReturn: AbilityDefinition = {
  id: 'butchers_return',
  ownerDefenderId: 'butcher',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'same-lane-enemies',
  effects: [{ kind: 'butcher-return', damageMultiplier: 2 }],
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
 * Summon order fixes defender IDs (0, 1, 2 …) in enqueue order; enemies take the next IDs in add order.
 * The enemy definition is picked per entry (`enemy_walk` ignores Defenders; `enemy_weak` and `enemy_big` too).
 */
function createBattle(opts: {
  defenders: Array<{ def: Def; cell: { row: number; column: number } }>;
  enemies?: Array<{ lane: number; position: number; def?: 'enemy_walk' | 'enemy_weak' | 'enemy_big' }>;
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
  for (const { def, cell } of opts.defenders) {
    game.enqueue({ type: 'summon', definitionId: def.id, cell }, 1);
  }
  for (const { lane, position, def } of opts.enemies ?? []) {
    game.enqueue({ type: 'add', entity: { kind: 'enemy', definitionId: def ?? 'enemy_walk', lane, position } }, 1);
  }
  game.advance(1000);
  const idOf: Record<string, bigint> = {};
  opts.defenders.forEach((d, i) => {
    idOf[d.def.id] = BigInt(i);
  });
  return { game, idOf };
}

const tick = (game: BattleRuntime) => game.advance(1000);
const hp = (game: BattleRuntime, id: bigint) => game.snapshot().combat?.entities.get(id)?.hp ?? Number.NaN;
const buffsOf = (game: BattleRuntime, id: bigint) =>
  (game.snapshot().abilities?.statuses ?? []).filter(s => s.kind === 'buff' && s.targetEntityId === id);

describe('T-16 Phase 4 (Đợt C): Weaponsmith Honed Cleave', () => {
  it('the basic attack hits every Enemy in reach in the lane and not those beyond 1.5 cells', () => {
    // Weaponsmith at column 0 (centre 0.5). Reach 1.5: positions 1.2 and 1.8 are in reach, 3.0 is not.
    const { game, idOf } = createBattle({
      defenders: [{ def: weaponsmith, cell: { row: 0, column: 0 } }],
      enemies: [
        { lane: 0, position: 1.2 },
        { lane: 0, position: 1.8 },
        { lane: 0, position: 3.0 },
      ],
    });
    const enemyIds = [1n, 2n, 3n];
    const before = enemyIds.map(id => hp(game, id));
    for (let i = 0; i < 3; i++) tick(game);
    const drops = enemyIds.map((id, i) => before[i] - hp(game, id));
    expect(drops[0]).toBeGreaterThan(0);
    expect(drops[1]).toBe(drops[0]);
    expect(drops[2]).toBe(0);
    expect(drops[0] % 40).toBe(0); // every swing is 40 Attack Damage
    expect(idOf.weaponsmith).toBe(0n);
  });
});

describe('T-16 Phase 4 (Đợt C): Weaponsmith Bloodthirst', () => {
  it('one swing that kills six Enemies caps Bloodthirst at 5 stacks (+75% attack speed)', () => {
    const { game } = createBattle({
      defenders: [{ def: weaponsmith, cell: { row: 0, column: 0 } }],
      enemies: [
        { lane: 0, position: 1.1, def: 'enemy_weak' },
        { lane: 0, position: 1.2, def: 'enemy_weak' },
        { lane: 0, position: 1.3, def: 'enemy_weak' },
        { lane: 0, position: 1.4, def: 'enemy_weak' },
        { lane: 0, position: 1.5, def: 'enemy_weak' },
        { lane: 0, position: 1.6, def: 'enemy_weak' },
      ],
    });
    tick(game);
    const bloodthirst = buffsOf(game, 0n).filter(s => s.abilityId === 'bloodthirst');
    expect(bloodthirst).toHaveLength(1);
    expect(bloodthirst[0].attackSpeedBonusPct).toBeCloseTo(0.75, 10);
    // The kills land during setup, so one tick has already passed; the stack refreshes to 5 s at the kill.
    expect(bloodthirst[0].remainingTicks).toBeLessThanOrEqual(5);
  });

  it('each kill adds one stack of +15% attack speed', () => {
    const { game } = createBattle({
      defenders: [{ def: weaponsmith, cell: { row: 0, column: 0 } }],
      enemies: [
        { lane: 0, position: 1.1, def: 'enemy_weak' },
        { lane: 0, position: 1.2, def: 'enemy_weak' },
      ],
    });
    tick(game);
    const stacks = buffsOf(game, 0n).filter(s => s.abilityId === 'bloodthirst');
    expect(stacks).toHaveLength(1);
    expect(stacks[0].attackSpeedBonusPct).toBeCloseTo(0.3, 10);
  });
});

describe('T-16 Phase 4 (Đợt C): Weaponsmith Hunt & Return (strike part)', () => {
  it('strikes the highest-HP Enemy in the lane for 4x Attack Damage plus 1-cell splash; farther Enemies untouched', () => {
    const { game } = createBattle({
      defenders: [{ def: weaponsmith, cell: { row: 0, column: 0 } }],
      enemies: [
        { lane: 0, position: 5.0, def: 'enemy_big' },
        { lane: 0, position: 5.5, def: 'enemy_walk' },
        { lane: 0, position: 8.0, def: 'enemy_walk' },
      ],
      abilities: [huntAndReturn],
    });
    // Enemy IDs follow add order: big = 1, splash = 2, far = 3.
    const before = [hp(game, 1n), hp(game, 2n), hp(game, 3n)];
    game.enqueue({ type: 'activate-ability', defenderId: 0n }, 2);
    game.advance(1000);

    expect(game.snapshot().abilities?.outcome?.status).toBe('APPLIED');
    expect(before[0] - hp(game, 1n)).toBe(160); // 4 x 40
    expect(before[1] - hp(game, 2n)).toBe(160); // within 1 cell of the target
    expect(before[2] - hp(game, 3n)).toBe(0);
  });
});

describe('T-16 Phase 4 (Đợt C): Toolsmith Tool Belt and Smithing Share', () => {
  it('the Toolsmith cycles Pickaxe (ticks 0-4), Axe (5-9), Shovel (10-14), and the Axe adds +50% to a healthy target', () => {
    const { game } = createBattle({
      defenders: [{ def: toolsmith, cell: { row: 0, column: 0 } }],
      enemies: [{ lane: 0, position: 1.2, def: 'enemy_big' }],
    });
    const drops: Array<{ tick: number; drop: number }> = [];
    let last = hp(game, 1n);
    for (let i = 0; i < 14; i++) {
      tick(game);
      const now = hp(game, 1n);
      const s = game.snapshot();
      if (now < last) drops.push({ tick: s.tick, drop: last - now });
      last = now;
    }
    const axe = drops.filter(d => d.tick >= 5 && d.tick <= 9);
    const other = drops.filter(d => d.tick < 5 || d.tick >= 10);
    expect(axe.length).toBeGreaterThan(0);
    expect(other.length).toBeGreaterThan(0);
    for (const d of axe) expect(d.drop).toBe(48); // 32 x 1.5
    for (const d of other) expect(d.drop).toBe(32);
  });

  it('a Shovel hit stuns the target for 0.4 s (the Shovel window is ticks 10-14)', () => {
    const { game } = createBattle({
      defenders: [{ def: toolsmith, cell: { row: 0, column: 0 } }],
      enemies: [{ lane: 0, position: 1.2, def: 'enemy_big' }],
    });
    const stunTicks: number[] = [];
    for (let i = 0; i < 14; i++) {
      tick(game);
      const s = game.snapshot();
      if (s.abilities?.statuses.some(st => st.kind === 'stun' && st.targetEntityId === 1n)) stunTicks.push(s.tick);
    }
    expect(stunTicks.length).toBeGreaterThan(0);
    for (const t of stunTicks) expect(t >= 10 && t <= 14).toBe(true);
  });

  it('Smithing Share marks allies in the 3x3 and not those outside it', () => {
    const { game, idOf } = createBattle({
      defenders: [
        { def: toolsmith, cell: { row: 0, column: 0 } },
        { def: tank, cell: { row: 1, column: 0 } },
        { def: weaponsmith, cell: { row: 0, column: 3 } },
      ],
      abilities: [smithingShare],
    });
    game.enqueue({ type: 'activate-ability', defenderId: idOf.toolsmith }, 2);
    game.advance(1000);
    const smithing = (id: bigint) =>
      (game.snapshot().abilities?.statuses ?? []).filter(s => s.kind === 'smithing' && s.targetEntityId === id);
    expect(smithing(idOf.tank)).toHaveLength(1);
    expect(smithing(idOf.weaponsmith)).toHaveLength(0);
  });
});

describe('T-16 Phase 4 (Đợt C): Butcher Prime Cut', () => {
  it('a kill on an Enemy below 20% Max HP bounces to the nearest Enemy in radius 2, which takes a normal hit', () => {
    // Enemy A (lane 0, max 40): the first 35-damage toss leaves 5 HP (< 8, the 20% threshold).
    // The next toss kills A, and the blade bounces to B (lane 1, same column), which takes 35.
    const { game } = createBattle({
      defenders: [{ def: butcher, cell: { row: 0, column: 0 } }],
      enemies: [
        { lane: 0, position: 2.0, def: 'enemy_weak' },
        { lane: 1, position: 2.0, def: 'enemy_walk' },
      ],
    });
    // Enemy IDs: A = 1, B = 2.
    const bBefore = hp(game, 2n);
    for (let i = 0; i < 6 && (game.snapshot().combat?.entities.get(1n)?.hp ?? 0) > 0; i++) tick(game);
    expect(game.snapshot().combat?.entities.get(1n)?.hp ?? 0).toBeLessThanOrEqual(0);
    expect(bBefore - hp(game, 2n)).toBe(35);
  });
});

describe("T-16 Phase 4 (Đợt C): Butcher's Return", () => {
  it('hits every Enemy in the lane twice for 2x Attack Damage, kills those below 20%, and leaves other lanes alone', () => {
    // Basic attack range 0 so the Butcher's own toss cannot touch the Enemies under test.
    const { game } = createBattle({
      defenders: [{ def: { ...butcher, attackRange: 0 }, cell: { row: 0, column: 0 } }],
      enemies: [
        { lane: 0, position: 3.0, def: 'enemy_big' },
        { lane: 0, position: 5.0, def: 'enemy_weak' },
        { lane: 1, position: 3.0, def: 'enemy_big' },
      ],
      abilities: [butchersReturn],
    });
    // Enemy IDs: big(lane 0) = 1, weak(lane 0) = 2, big(lane 1) = 3.
    const before = [hp(game, 1n), hp(game, 3n)];
    game.enqueue({ type: 'activate-ability', defenderId: 0n }, 2);
    game.advance(1000);

    expect(game.snapshot().abilities?.outcome?.status).toBe('APPLIED');
    expect(before[0] - hp(game, 1n)).toBe(140); // 2 passes x 70
    expect(game.snapshot().combat?.entities.get(2n)?.hp ?? 0).toBeLessThanOrEqual(0);
    expect(before[1] - hp(game, 3n)).toBe(0);
  });
});
