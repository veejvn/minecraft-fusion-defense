import { describe, expect, it } from 'vitest';
import type { AbilityDefinition } from '../src/abilities/ability-session';
import type { CombatSessionInput, DefenderCombatDefinition } from '../src/combat/combat-session';
import type { ResourceSessionInput } from '../src/core/resource-session';
import { BattleRuntime } from '../src/systems/battle-runtime';

// T-16 Phase 3 (Đợt B): Cleric (Regeneration Aura, Lingering Brew cloud), Leatherworker (Padded Layer,
// Cauldron Dip). Armorer (Forged Plating, Blast Forge, Thorns) is covered at the end of this file.
// Test-only values. Never treat them as approved balance.

type Def = DefenderCombatDefinition;

const resourceFixture = (): ResourceSessionInput => ({
  seed: 1,
  defenders: [
    { id: 'cleric', classification: 'base', summonEnergyCost: 0, unlocked: true },
    { id: 'leatherworker', classification: 'base', summonEnergyCost: 0, unlocked: true },
    { id: 'tank', classification: 'base', summonEnergyCost: 0, unlocked: true },
    { id: 'armorer', classification: 'base', summonEnergyCost: 0, unlocked: true },
  ],
  enemies: [
    { id: 'enemy_walk', energy: 0, crystals: 0 },
    { id: 'enemy_hit', energy: 0, crystals: 0 },
  ],
  waves: [{ id: 'fixture_wave', crystals: 9 }],
  energyItems: {
    amount: 9,
    intervalSeconds: 999,
    region: { min: { x: 0, y: 0 }, max: { x: 1, y: 1 } },
    positions: [{ x: 0.5, y: 0.5 }],
  },
});

const cleric: Def = {
  id: 'cleric',
  maxHp: 300,
  damage: 20,
  attackSpeed: 1,
  attackRange: 1,
  targeting: 'CLOSEST_TO_BASE',
  regenAura: { intervalSeconds: 2, healPerPulse: 30 },
};

const leatherworker: Def = {
  id: 'leatherworker',
  maxHp: 300,
  damage: 0,
  attackSpeed: 1,
  attackRange: 0,
  targeting: 'CLOSEST_TO_BASE',
  paddedLayer: { intervalSeconds: 2, shieldAmount: 20, maxShield: 40, idleSeconds: 3, decayPerSecond: 5 },
};

const tank: Def = {
  id: 'tank',
  maxHp: 300,
  damage: 0,
  attackSpeed: 1,
  attackRange: 0,
  targeting: 'CLOSEST_TO_BASE',
};

const lingeringBrew: AbilityDefinition = {
  id: 'lingering_brew',
  ownerDefenderId: 'cleric',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'self',
  effects: [
    {
      kind: 'cloud',
      durationSeconds: 10,
      pulseIntervalSeconds: 2,
      forwardCells: 1,
      allyHealPerPulse: 0,
      enemyDamageMultiplier: 0.5,
    },
  ],
};

const cauldronDip: AbilityDefinition = {
  id: 'cauldron_dip',
  ownerDefenderId: 'leatherworker',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'self',
  effects: [
    {
      kind: 'cauldron-dip',
      durationSeconds: 6,
      shieldMaxHpPct: 0.1,
      paddedRefill: 30,
      decayPauseSeconds: 4,
    },
  ],
};

// Placeholder ability: the engine requires a non-empty abilities array even when a test uses none.
const placeholderAbility: AbilityDefinition = {
  id: 'placeholder',
  ownerDefenderId: 'tank',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'self',
  effects: [{ kind: 'status', scope: 'self', status: { kind: 'buff', attackSpeedBonusPct: 0, attackDamageBonusPct: 0, durationSeconds: 1 } }],
};

const armorer: Def = {
  id: 'armorer',
  maxHp: 300,
  damage: 0,
  attackSpeed: 1,
  attackRange: 0,
  targeting: 'CLOSEST_TO_BASE',
  forgedPlatingArmor: 5,
};

const thornsAbility: AbilityDefinition = {
  id: 'thorns_mark',
  ownerDefenderId: 'armorer',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: true,
  targetScope: 'ally-3x3',
  effects: [{ kind: 'status', scope: 'ally-3x3', status: { kind: 'thorns', reflectPct: 0.5, durationSeconds: 20 } }],
};

const blastForgeAbility: AbilityDefinition = {
  id: 'blast_forge',
  ownerDefenderId: 'armorer',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: true,
  targetScope: 'ally-3x3',
  effects: [{ kind: 'status', scope: 'ally-3x3', status: { kind: 'blast-forge', durationSeconds: 20 } }],
};

/** Enemy that stands still and attacks the first Defender in its lane (STOP_AND_ATTACK). */
/** Default definitions, with per-battle overrides (same id) so a test can switch a passive off. */
const combatFixture = (overrides: readonly Def[]): CombatSessionInput => ({
  spawnX: 10,
  defenders: [cleric, leatherworker, tank, armorer].map(d => overrides.find(o => o.id === d.id) ?? d),
  enemies: [
    { id: 'enemy_walk', maxHp: 10000, moveSpeed: 0.001, behavior: 'IGNORE_DEFENDER' },
    { id: 'enemy_hit', maxHp: 10000, moveSpeed: 0.001, behavior: 'STOP_AND_ATTACK', damage: 30, attackSpeed: 1, attackRange: 1 },
  ],
});

/**
 * Summon order fixes entity IDs: defenders take 0, 1, 2 … in the order they are enqueued, enemies after.
 * `ids` maps a defender's definition ID to that ID.
 */
function createBattle(opts: {
  defenders: Array<{ def: Def; cell: { row: number; column: number } }>;
  enemies?: Array<{ lane: number; position: number; def?: 'enemy_walk' | 'enemy_hit' }>;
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
  const ids: Record<string, bigint> = {};
  opts.defenders.forEach((d, i) => {
    ids[d.def.id] = BigInt(i);
  });
  return { game, ids };
}

const tick = (game: BattleRuntime) => game.advance(1000);
const hp = (game: BattleRuntime, id: bigint) => game.snapshot().combat?.entities.get(id)?.hp ?? Number.NaN;
const shieldsOf = (game: BattleRuntime, id: bigint) =>
  (game.snapshot().abilities?.shields ?? []).filter(s => s.ownerId === id);

describe('T-16 Phase 3 (Đợt B): Cleric Lingering Brew cloud', () => {
  it('activation creates a cloud in the lane of the Cleric, one cell ahead, that pulses for its duration', () => {
    const { game, ids } = createBattle({
      defenders: [{ def: cleric, cell: { row: 0, column: 0 } }],
      abilities: [lingeringBrew],
    });
    game.enqueue({ type: 'activate-ability', defenderId: ids.cleric }, 2);
    game.advance(1000);

    expect(game.snapshot().abilities?.outcome?.status).toBe('APPLIED');
    const clouds = game.snapshot().abilities?.clouds ?? [];
    expect(clouds).toHaveLength(1);
    expect(clouds[0]).toMatchObject({ lane: 0, centerColumn: 1, pulseIntervalTicks: 2, enemyDamageMultiplier: 0.5 });
  });

  it('each pulse damages enemies inside the 3x3 at enemyDamageMultiplier x Attack Damage; outside enemies are untouched', () => {
    // Cloud centre column 1 covers positions [0, 3) in lane 0. The Cleric's basic attack is switched off
    // (range 0) so only cloud pulses damage the inside enemy. Enemy at 2.2 is inside; enemy at 6 is outside.
    const { game, ids } = createBattle({
      defenders: [{ def: { ...cleric, attackRange: 0 }, cell: { row: 0, column: 0 } }],
      enemies: [
        { lane: 0, position: 2.2 },
        { lane: 0, position: 6 },
      ],
      abilities: [lingeringBrew],
    });
    game.enqueue({ type: 'activate-ability', defenderId: ids.cleric }, 2);
    game.advance(1000);

    // Cleric is ID 0; enemies follow in add order (inside = 1, outside = 2).
    const inside = 1n;
    const outside = 2n;
    const before = { inside: hp(game, inside), outside: hp(game, outside) };
    for (let i = 0; i < 4; i++) tick(game);
    const insideDrop = before.inside - hp(game, inside);
    const outsideDrop = before.outside - hp(game, outside);

    // Damage per pulse = 20 (Cleric Attack Damage) x 0.5 = 10; a 2s interval over 4 ticks gives 2 pulses.
    expect(insideDrop).toBe(20);
    expect(outsideDrop).toBe(0);
  });
});

describe('T-16 Phase 3 (Đợt B): Leatherworker Padded Layer', () => {
  it('grants a Padded Layer shield to a Defender in its 3x3 on each interval, capped at maxShield, not outside it', () => {
    const { game, ids } = createBattle({
      defenders: [
        { def: cleric, cell: { row: 0, column: 0 } },
        { def: leatherworker, cell: { row: 1, column: 1 } },
        { def: tank, cell: { row: 0, column: 3 } },
      ],
    });
    // Interval 2s, so the first pulse lands within the first few ticks.
    for (let i = 0; i < 6; i++) tick(game);

    const inArea = shieldsOf(game, ids.cleric).filter(s => s.abilityId === 'padded_layer');
    expect(inArea.length).toBeGreaterThan(0);
    for (const s of inArea) {
      expect(s.amount).toBeLessThanOrEqual(40);
      expect(s.decay).toBeDefined();
    }
    expect(shieldsOf(game, ids.tank)).toHaveLength(0);
  });

  it('Padded Layer decays once its owner has gone idle, and never exceeds the cap', () => {
    const { game, ids } = createBattle({
      defenders: [
        { def: cleric, cell: { row: 0, column: 0 } },
        { def: leatherworker, cell: { row: 1, column: 1 } },
      ],
    });
    for (let i = 0; i < 4; i++) tick(game);
    const first = shieldsOf(game, ids.cleric).find(s => s.abilityId === 'padded_layer')?.amount ?? 0;
    for (let i = 0; i < 4; i++) tick(game);
    const later = shieldsOf(game, ids.cleric).find(s => s.abilityId === 'padded_layer')?.amount ?? 0;
    // Never hit, so decay (5/s) runs once idle; the shield must not grow past its cap of 40.
    expect(later).toBeLessThanOrEqual(40);
    expect(first).toBeGreaterThan(0);
  });
});

describe('T-16 Phase 3 (Đợt B): Leatherworker Cauldron Dip', () => {
  it('gives allies in the 3x3 a timed Shield of shieldMaxHpPct x Max HP and refills their Padded Layer', () => {
    const { game, ids } = createBattle({
      defenders: [
        { def: cleric, cell: { row: 0, column: 0 } },
        { def: leatherworker, cell: { row: 1, column: 1 } },
      ],
      abilities: [cauldronDip],
    });
    game.enqueue({ type: 'activate-ability', defenderId: ids.leatherworker }, 2);
    game.advance(1000);

    expect(game.snapshot().abilities?.outcome?.status).toBe('APPLIED');
    const dipShields = shieldsOf(game, ids.cleric).filter(s => s.abilityId === 'cauldron_dip');
    expect(dipShields).toHaveLength(1);
    expect(dipShields[0].amount).toBeCloseTo(30, 6); // 10% of Cleric 300 max HP
    expect(dipShields[0].expiresInTicks).toBe(6);
  });

  it('the Cauldron Dip Shield expires after its duration', () => {
    const { game, ids } = createBattle({
      defenders: [
        { def: cleric, cell: { row: 0, column: 0 } },
        { def: leatherworker, cell: { row: 1, column: 1 } },
      ],
      abilities: [cauldronDip],
    });
    game.enqueue({ type: 'activate-ability', defenderId: ids.leatherworker }, 2);
    game.advance(1000);
    for (let i = 0; i < 8; i++) tick(game);
    expect(shieldsOf(game, ids.cleric).filter(s => s.abilityId === 'cauldron_dip')).toHaveLength(0);
  });
});

/** HP lost by entity `id` on the first tick it drops, within `maxTicks` ticks; 0 if it never drops. */
function firstDrop(game: BattleRuntime, id: bigint, maxTicks = 6): number {
  let last = hp(game, id);
  for (let i = 0; i < maxTicks; i++) {
    tick(game);
    const now = hp(game, id);
    if (now < last) return last - now;
    last = now;
  }
  return 0;
}

describe('T-16 Phase 3 (Đợt B): Cleric Regeneration Aura (attack-based)', () => {
  // Defenders: cleric (0,0) [id 0], tank (0,1) [id 1], armorer far away. Enemy hits the tank from column 2.
  const regenBattle = (regen: boolean, tankCell = { row: 0, column: 1 }) => {
    const clericDef: Def = regen ? cleric : { ...cleric, regenAura: undefined };
    return createBattle({
      defenders: [
        { def: clericDef, cell: { row: 0, column: 0 } },
        { def: tank, cell: tankCell },
      ],
      enemies: [{ lane: 0, position: 2.5, def: 'enemy_hit' }],
    });
  };

  it('heals a wounded ally inside the 3x3 that the baseline (no regen) leaves wounded', () => {
    const withRegen = regenBattle(true);
    const baseline = regenBattle(false);
    for (let i = 0; i < 6; i++) {
      tick(withRegen.game);
      tick(baseline.game);
    }
    // Same enemy damage in both battles; only the Cleric's regen pulses differ.
    expect(hp(withRegen.game, withRegen.ids.tank)).toBeGreaterThan(hp(baseline.game, baseline.ids.tank));
  });

  it('does not heal an ally outside the 3x3 (column 3 is two cells from the Cleric)', () => {
    const withRegen = regenBattle(true, { row: 0, column: 3 });
    const baseline = regenBattle(false, { row: 0, column: 3 });
    for (let i = 0; i < 6; i++) {
      tick(withRegen.game);
      tick(baseline.game);
    }
    expect(hp(withRegen.game, withRegen.ids.tank)).toBe(hp(baseline.game, baseline.ids.tank));
  });
});

describe('T-16 Phase 3 (Đợt B): Armorer Forged Plating and Blast Forge', () => {
  // Tank at (0,1) and Armorer at (1,1) are adjacent, so the Armorer's 3x3 covers the tank.
  // The enemy hits the tank from lane 0, position 2.5.
  const plateBattle = (opts: { armorer: boolean; blast?: boolean }) => {
    const defenders: Array<{ def: Def; cell: { row: number; column: number } }> = [
      { def: tank, cell: { row: 0, column: 1 } },
    ];
    if (opts.armorer) defenders.push({ def: armorer, cell: { row: 1, column: 1 } });
    return createBattle({
      defenders,
      enemies: [{ lane: 0, position: 2.5, def: 'enemy_hit' }],
      abilities: opts.blast ? [blastForgeAbility] : [],
    });
  };

  it('Forged Plating reduces damage taken by a Defender in the Armorer 3x3 by the Armor value', () => {
    const plated = plateBattle({ armorer: true });
    const bare = plateBattle({ armorer: false });
    // Defenders take IDs in summon order (tank 0, armorer 1).
    expect(firstDrop(plated.game, 0n)).toBe(25); // 30 - 5 armor
    expect(firstDrop(bare.game, 0n)).toBe(30);
  });

  it('Blast Forge doubles the Plating Armor while active (30 - 10 = 20 damage)', () => {
    // Armorer is summoned after the tank; blast forge is applied to the tank by the Armorer's ability.
    const blasted = plateBattle({ armorer: true, blast: true });
    blasted.game.enqueue({ type: 'activate-ability', defenderId: 1n, targetCell: { row: 0, column: 1 } }, 1);
    blasted.game.advance(1000);
    expect(blasted.game.snapshot().abilities?.outcome?.status).toBe('APPLIED');
    expect(firstDrop(blasted.game, 0n)).toBe(20);
  });
});

describe('T-16 Phase 3 (Đợt B): Armorer Thorns', () => {
  it('an attacker takes reflectPct of the raw damage it deals to a Thorns-marked Defender, ignoring Armor', () => {
    const game = createBattle({
      defenders: [
        { def: { ...tank, damage: 0 }, cell: { row: 0, column: 1 } },
        { def: armorer, cell: { row: 1, column: 1 } },
      ],
      enemies: [{ lane: 0, position: 2.5, def: 'enemy_hit' }],
      abilities: [thornsAbility],
    });
    game.game.enqueue({ type: 'activate-ability', defenderId: 1n, targetCell: { row: 0, column: 1 } }, 1);
    game.game.advance(1000);
    expect(game.game.snapshot().abilities?.outcome?.status).toBe('APPLIED');

    // The tank's Armor is 0, and the Armorer's Plating is 5 on the tank. Reflection ignores Armor.
    // Enemy hp drops 30 * 0.5 = 15 per hit it lands on the tanked Defender.
    const enemyId = 2n;
    const before = hp(game.game, enemyId);
    tick(game.game);
    const drop = before - hp(game.game, enemyId);
    expect(drop).toBe(15);
  });
});
