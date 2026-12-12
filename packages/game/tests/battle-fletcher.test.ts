import { describe, expect, it } from 'vitest';
import type { AbilityDefinition } from '../src/abilities/ability-session';
import type { CombatSessionInput, DefenderCombatDefinition } from '../src/combat/combat-session';
import type { ResourceSessionInput } from '../src/core/resource-session';
import { BattleRuntime } from '../src/systems/battle-runtime';

// T-16 Phase 3 (Đợt A, Fletcher): Global Focus, Enchanted Arrow (every 4th shot) and Infinity Volley.
// Only the approved initial arrows are tested (Harming, Poison, Slowness; Owner G-5).
// Test-only values. Never treat them as approved balance.
const resourceFixture = (): ResourceSessionInput => ({
  seed: 1,
  defenders: [{ id: 'fletcher', classification: 'base', summonEnergyCost: 0, unlocked: true }],
  enemies: [{ id: 'enemy_walk', energy: 0, crystals: 0 }],
  waves: [{ id: 'fixture_wave', crystals: 5 }],
  energyItems: {
    amount: 9,
    intervalSeconds: 999,
    region: { min: { x: 0, y: 0 }, max: { x: 1, y: 1 } },
    positions: [{ x: 0.5, y: 0.5 }],
  },
});

const fletcher = (arrow?: DefenderCombatDefinition['enchantedArrow']): DefenderCombatDefinition => ({
  id: 'fletcher',
  maxHp: 300,
  damage: 20,
  attackSpeed: 1,
  attackRange: 1,
  targeting: 'CLOSEST_TO_BASE',
  globalFocus: true,
  ...(arrow ? { enchantedArrow: arrow } : {}),
});

const combatFixture = (arrow?: DefenderCombatDefinition['enchantedArrow']): CombatSessionInput => ({
  spawnX: 10,
  defenders: [fletcher(arrow)],
  enemies: [{ id: 'enemy_walk', maxHp: 10000, moveSpeed: 0.001, behavior: 'IGNORE_DEFENDER' }],
});

const infinityVolley: AbilityDefinition = {
  id: 'infinity_volley',
  ownerDefenderId: 'fletcher',
  powerCrystalCost: 1,
  cooldownSeconds: 0,
  requiresTarget: false,
  targetScope: 'self',
  effects: [
    { kind: 'status', scope: 'self', status: { kind: 'buff', attackSpeedBonusPct: 0.6, attackDamageBonusPct: 0, durationSeconds: 12 } },
    { kind: 'status', scope: 'self', status: { kind: 'volley', durationSeconds: 12 } },
  ],
};

function createBattle(arrow?: DefenderCombatDefinition['enchantedArrow'], enemies = [{ lane: 3, position: 3 }]) {
  const game = new BattleRuntime(
    { ticksPerSecond: 1, maxCatchUpTicks: 250 },
    resourceFixture(),
    combatFixture(arrow),
    undefined,
    undefined,
    { abilities: [infinityVolley] },
  );
  game.enqueue({ type: 'wave-reward', sourceId: 'fixture_wave' }, 1);
  game.enqueue({ type: 'summon', definitionId: 'fletcher', cell: { row: 0, column: 0 } }, 1);
  for (const { lane, position } of enemies) {
    game.enqueue({ type: 'add', entity: { kind: 'enemy', definitionId: 'enemy_walk', lane, position } }, 1);
  }
  game.advance(1000);
  return game;
}

const hp = (game: BattleRuntime, id: bigint) => game.snapshot().combat?.entities.get(id)?.hp ?? Number.NaN;
const tick = (game: BattleRuntime) => game.advance(1000);

/** Per-tick HP lost by enemy `id`, over `ticks` ticks (each Fletcher shot is one tick at attack speed 1). */
function damagePerShot(game: BattleRuntime, id: bigint, ticks: number): number[] {
  const drops: number[] = [];
  let last = hp(game, id);
  for (let i = 0; i < ticks; i++) {
    tick(game);
    const now = hp(game, id);
    if (now < last) drops.push(last - now);
    last = now;
  }
  return drops;
}

describe('T-16 Phase 3: Fletcher Global Focus', () => {
  it('targets the Enemy closest to base across all lanes, ignoring lane and attack range', () => {
    // Lane 0 Enemy at 8 is far from base; lane 3 Enemy at 3 is closest. The Fletcher is in lane 0 with range 1.
    const game = createBattle(undefined, [{ lane: 0, position: 8 }, { lane: 3, position: 3 }]);
    tick(game);

    expect(hp(game, 2n)).toBeLessThan(10000);
    expect(hp(game, 1n)).toBe(10000);
  });
});

describe('T-16 Phase 3: Fletcher Enchanted Arrow (every 4th shot)', () => {
  it('Harming: the 4th shot deals 200% of Attack Damage, the others 100%', () => {
    const game = createBattle('harming');
    const drops = damagePerShot(game, 1n, 4);
    expect(drops).toEqual([20, 20, 20, 40]);
  });

  it('Poison: the 4th shot applies a 5s poison (physical damage-over-time), earlier shots do not', () => {
    const game = createBattle('poison');
    damagePerShot(game, 1n, 3);
    expect((game.snapshot().abilities?.statuses ?? []).filter(s => s.kind === 'poison')).toHaveLength(0);

    tick(game);
    const poison = (game.snapshot().abilities?.statuses ?? []).filter(s => s.kind === 'poison' && s.targetEntityId === 1n);
    expect(poison).toHaveLength(1);
    expect(poison[0].remainingTicks).toBe(5);
  });

  it('Slowness: the 4th shot slows the Enemy by 40% for 3s', () => {
    const game = createBattle('slowness');
    damagePerShot(game, 1n, 3);
    expect((game.snapshot().abilities?.statuses ?? []).filter(s => s.kind === 'slow')).toHaveLength(0);

    tick(game);
    const slow = (game.snapshot().abilities?.statuses ?? []).filter(s => s.kind === 'slow' && s.targetEntityId === 1n);
    expect(slow).toHaveLength(1);
    expect(slow[0].slowPct).toBeCloseTo(0.4, 10);
    expect(slow[0].remainingTicks).toBe(3);
  });

  it('a Fletcher without an Enchanted Arrow only deals normal shots', () => {
    const game = createBattle(undefined);
    expect(damagePerShot(game, 1n, 4)).toEqual([20, 20, 20, 20]);
  });
});

describe('T-16 Phase 3: Fletcher Infinity Volley', () => {
  it('during Volley every shot carries the Enchanted Arrow, not only every 4th', () => {
    const game = createBattle('harming');
    game.enqueue({ type: 'activate-ability', defenderId: 0n }, 2);
    game.advance(1000);

    expect(game.snapshot().abilities?.outcome?.status).toBe('APPLIED');
    const drops = damagePerShot(game, 1n, 3);
    expect(drops).toEqual([40, 40, 40]);
  });
});
