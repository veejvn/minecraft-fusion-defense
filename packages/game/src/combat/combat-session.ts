import {
  ticksFromSeconds,
  validateAttachedStatus,
  validateDamageType,
  type AbilityDamageType,
  type AttachedStatusSpec,
} from '../abilities/ability-session';
import { count, deadline, type ResourceSession } from '../core/resource-session';

const TARGETING_STRATEGIES = new Set([
  'CLOSEST_TO_BASE',
  'FARTHEST_FROM_BASE',
  'CLOSEST_TO_DEFENDER',
  'HIGHEST_HP',
  'LOWEST_HP',
  'FASTEST',
  'FIRST_VALID',
] as const);

const ENEMY_BEHAVIORS = new Set(['STOP_AND_ATTACK', 'IGNORE_DEFENDER'] as const);

export type TargetingStrategy =
  | 'CLOSEST_TO_BASE'
  | 'FARTHEST_FROM_BASE'
  | 'CLOSEST_TO_DEFENDER'
  | 'HIGHEST_HP'
  | 'LOWEST_HP'
  | 'FASTEST'
  | 'FIRST_VALID';

export type EnemyBehavior = 'STOP_AND_ATTACK' | 'IGNORE_DEFENDER';

export interface DefenderCombatDefinition {
  readonly id: string;
  readonly maxHp: number;
  readonly damage: number;
  readonly attackSpeed: number;
  readonly attackRange: number;
  readonly targeting: TargetingStrategy;
  readonly armor?: number;
  readonly fireResistancePct?: number;
  readonly freezeImmune?: boolean;
  readonly freezeResistancePct?: number;
  readonly attackDamageType?: AbilityDamageType;
  readonly basicAttackStatus?: AttachedStatusSpec;
  /**
   * Fishing Hook (T-16 Fisherman): hold the target `holdSeconds` as `hooked`, then release for
   * `releaseDamageMultiplier` × effective damage. Replaces the normal basic attack.
   */
  readonly basicAttackHook?: { readonly holdSeconds: number; readonly releaseDamageMultiplier: number };
  /**
   * Fletcher Enchanted Arrow (T-16): every 4th shot, or every shot during Infinity Volley, carries
   * this effect. Only the approved initial set (Owner G-5) is implemented: harming, poison, slowness.
   */
  readonly enchantedArrow?: EnchantedArrowType;
  /** Fletcher Global Focus: target across all lanes ignoring attack range (T-16). */
  readonly globalFocus?: boolean;
  /** Armorer Forged Plating (T-16): Armor granted to Defenders in the 3x3 around this one (self included). */
  readonly forgedPlatingArmor?: number;
  /** Cleric Regeneration Aura (T-16): every `intervalSeconds`, heal the lowest-% ally in the 3x3 by `healPerPulse`. */
  readonly regenAura?: { readonly intervalSeconds: number; readonly healPerPulse: number };
  /**
   * Leatherworker Padded Layer (T-16): every `intervalSeconds` grant `shieldAmount` to one ally in the 3x3
   * (prefer recently hit allies, then fewest Shield). Padded Shield per ally caps at `maxShield`, and decays
   * `decayPerSecond` once the ally has gone `idleSeconds` without being hit.
   */
  readonly paddedLayer?: {
    readonly intervalSeconds: number;
    readonly shieldAmount: number;
    readonly maxShield: number;
    readonly idleSeconds: number;
    readonly decayPerSecond: number;
  };
  /** Honed Cleave (T-16 Weaponsmith): the basic attack hits every Enemy in range in the lane. */
  readonly cleave?: boolean;
  /** Bloodthirst (T-16 Weaponsmith): each Enemy this Defender kills adds an attack-speed stack (capped, timed). */
  readonly bloodthirst?: {
    readonly maxStacks: number;
    readonly attackSpeedPerStack: number;
    readonly durationSeconds: number;
  };
  /** Explorer's Map (T-16 Cartographer): each Enemy that enters the battle is Charted for `markSeconds`. */
  readonly explorersMap?: { readonly markSeconds: number };
  /**
   * Enchanting Aura (T-16 Librarian): statuses that allies inside this Defender's 3x3 apply to Enemies last
   * `durationMultiplier` times as long. Multiple Librarians do not stack (the strongest applies).
   */
  readonly enchantingAura?: { readonly durationMultiplier: number };
  /** Tool Belt (T-16 Toolsmith): cycles Pickaxe -> Axe -> Shovel every `cycleSeconds`, forever. */
  readonly toolBelt?: { readonly cycleSeconds: number };
  /**
   * Prime Cut (T-16 Butcher): a basic hit on an Enemy below `executeThresholdPct` of its Max HP kills it and
   * bounces to the nearest unhit Enemy within `bounceRadius` cells (any lane), up to `maxBounces` times.
   */
  readonly primeCut?: {
    readonly executeThresholdPct: number;
    readonly maxBounces: number;
    readonly bounceRadius: number;
  };
  /** Shear Snip (T-16 Shepherd): number of hits per basic attack (default 1). Each hit applies the basic status. */
  readonly basicAttackHits?: number;
  /**
   * Shatter (T-16 Mason): each basic-attack hit that lands also deals `damageMultiplier` x Attack Damage to Enemies
   * in the two adjacent lanes whose position is within `columnTolerance` cells of the hit Enemy.
   */
  readonly shatter?: { readonly damageMultiplier: number; readonly columnTolerance: number };
}

export type EnchantedArrowType = 'harming' | 'poison' | 'slowness';
const ENCHANTED_ARROW_TYPES = new Set<EnchantedArrowType>(['harming', 'poison', 'slowness']);

export interface EnemyCombatDefinition {
  readonly id: string;
  readonly maxHp: number;
  readonly moveSpeed: number;
  readonly behavior: EnemyBehavior;
  readonly damage?: number;
  readonly attackSpeed?: number;
  readonly attackRange?: number;
  /** Large Enemy or Boss: immune to Shepherd's Wool Avalanche push (T-16). */
  readonly knockbackResistant?: boolean;
  readonly armor?: number;
  readonly fireResistancePct?: number;
  readonly freezeImmune?: boolean;
  readonly freezeResistancePct?: number;
}

export interface CombatSessionInput {
  readonly spawnX: number;
  readonly defenders: readonly DefenderCombatDefinition[];
  readonly enemies: readonly EnemyCombatDefinition[];
}

function positiveFinite(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`Expected positive finite ${label}`);
  }
  return value;
}

function nonNegativeFinite(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`Expected nonnegative finite ${label}`);
  }
  return value;
}

function safeIntOne(value: unknown, label: string, min = 1): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < min) {
    throw new RangeError(`Expected integer >= ${min} for ${label}`);
  }
  return value;
}

function unitInterval(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1) {
    throw new RangeError(`Expected finite percentage in [0, 1] for ${label}`);
  }
  return value;
}

function validateMitigationFields(
  entity: {
    readonly armor?: number;
    readonly fireResistancePct?: number;
    readonly freezeImmune?: boolean;
    readonly freezeResistancePct?: number;
  },
  label: string,
): void {
  if (entity.armor !== undefined) nonNegativeFinite(entity.armor, `${label} armor`);
  if (entity.fireResistancePct !== undefined) {
    unitInterval(entity.fireResistancePct, `${label} fireResistancePct`);
  }
  if (entity.freezeResistancePct !== undefined) {
    unitInterval(entity.freezeResistancePct, `${label} freezeResistancePct`);
  }
  if (entity.freezeImmune !== undefined && typeof entity.freezeImmune !== 'boolean') {
    throw new TypeError(`Expected boolean ${label} freezeImmune`);
  }
}

function indexUniqueIds<T extends { readonly id: string }>(entries: unknown, label: string): Record<string, T> {
  if (!Array.isArray(entries)) throw new TypeError(`Expected ${label} array`);
  const byId: Record<string, T> = Object.create(null);
  for (const entry of entries as T[]) {
    if (!entry || typeof entry !== 'object' || typeof entry.id !== 'string' ||
      !/^[a-z][a-z0-9_]*$/.test(entry.id) || entry.id in byId) {
      throw new TypeError(`Invalid or duplicate ${label} definition ID`);
    }
    byId[entry.id] = entry;
  }
  return byId;
}

function freezeData<T extends object>(value: T): T {
  for (const field of Object.values(value)) if (field && typeof field === 'object') freezeData(field);
  return Object.freeze(value);
}

/** Validate and freeze combat definitions before battle start; missing stats or behavior fail closed. */
export function validateCombatSession(
  input: CombatSessionInput,
  rate: number,
  resourceSession?: ResourceSession,
) {
  if (!input || typeof input !== 'object') throw new TypeError('Missing combat session input');
  positiveFinite(rate, 'tick rate');
  const config = structuredClone(input);
  nonNegativeFinite(config.spawnX, 'spawnX');
  count(Math.ceil(rate));

  const defendersById = indexUniqueIds<DefenderCombatDefinition>(config.defenders, 'defender');
  const enemiesById = indexUniqueIds<EnemyCombatDefinition>(config.enemies, 'enemy');

  for (const defender of config.defenders) {
    positiveFinite(defender.maxHp, 'defender maxHp');
    nonNegativeFinite(defender.damage, 'defender damage');
    positiveFinite(defender.attackSpeed, 'defender attackSpeed');
    nonNegativeFinite(defender.attackRange, 'defender attackRange');
    if (!TARGETING_STRATEGIES.has(defender.targeting)) {
      throw new TypeError(`Unsupported targeting strategy: ${String(defender.targeting)}`);
    }
    validateMitigationFields(defender, 'defender');
    if (defender.attackDamageType !== undefined) {
      validateDamageType(defender.attackDamageType);
    }
    if (defender.basicAttackStatus !== undefined) {
      validateAttachedStatus(defender.basicAttackStatus, rate);
    }
    if (defender.enchantedArrow !== undefined && !ENCHANTED_ARROW_TYPES.has(defender.enchantedArrow)) {
      throw new TypeError(`Unsupported enchanted arrow: ${String(defender.enchantedArrow)}`);
    }
    if (defender.globalFocus !== undefined && typeof defender.globalFocus !== 'boolean') {
      throw new TypeError('globalFocus must be boolean');
    }
    if (defender.forgedPlatingArmor !== undefined) {
      nonNegativeFinite(defender.forgedPlatingArmor, 'forgedPlatingArmor');
    }
    if (defender.regenAura !== undefined) {
      ticksFromSeconds(positiveFinite(defender.regenAura.intervalSeconds, 'regenAura intervalSeconds'), rate);
      nonNegativeFinite(defender.regenAura.healPerPulse, 'regenAura healPerPulse');
    }
    if (defender.paddedLayer !== undefined) {
      const padded = defender.paddedLayer;
      ticksFromSeconds(positiveFinite(padded.intervalSeconds, 'paddedLayer intervalSeconds'), rate);
      positiveFinite(padded.shieldAmount, 'paddedLayer shieldAmount');
      positiveFinite(padded.maxShield, 'paddedLayer maxShield');
      ticksFromSeconds(positiveFinite(padded.idleSeconds, 'paddedLayer idleSeconds'), rate);
      nonNegativeFinite(padded.decayPerSecond, 'paddedLayer decayPerSecond');
    }
    if (defender.explorersMap !== undefined) {
      ticksFromSeconds(positiveFinite(defender.explorersMap.markSeconds, 'explorersMap markSeconds'), rate);
    }
    if (defender.enchantingAura !== undefined) {
      const mult = defender.enchantingAura.durationMultiplier;
      if (typeof mult !== 'number' || !Number.isFinite(mult) || mult < 1) {
        throw new RangeError('enchantingAura durationMultiplier must be a finite number >= 1');
      }
    }
    if (defender.cleave !== undefined && typeof defender.cleave !== 'boolean') {
      throw new TypeError('cleave must be boolean');
    }
    if (defender.bloodthirst !== undefined) {
      const bt = defender.bloodthirst;
      safeIntOne(bt.maxStacks, 'bloodthirst maxStacks');
      unitInterval(bt.attackSpeedPerStack, 'bloodthirst attackSpeedPerStack');
      ticksFromSeconds(positiveFinite(bt.durationSeconds, 'bloodthirst durationSeconds'), rate);
    }
    if (defender.toolBelt !== undefined) {
      ticksFromSeconds(positiveFinite(defender.toolBelt.cycleSeconds, 'toolBelt cycleSeconds'), rate);
    }
    if (defender.primeCut !== undefined) {
      const pc = defender.primeCut;
      unitInterval(pc.executeThresholdPct, 'primeCut executeThresholdPct');
      safeIntOne(pc.maxBounces, 'primeCut maxBounces', 0);
      nonNegativeFinite(pc.bounceRadius, 'primeCut bounceRadius');
    }
    if (defender.basicAttackHits !== undefined) {
      safeIntOne(defender.basicAttackHits, 'basicAttackHits');
    }
    if (defender.shatter !== undefined) {
      positiveFinite(defender.shatter.damageMultiplier, 'shatter damageMultiplier');
      nonNegativeFinite(defender.shatter.columnTolerance, 'shatter columnTolerance');
    }
    if (defender.basicAttackHook !== undefined) {
      if (defender.basicAttackStatus !== undefined) {
        throw new TypeError('basicAttackHook and basicAttackStatus are mutually exclusive');
      }
      ticksFromSeconds(positiveFinite(defender.basicAttackHook.holdSeconds, 'hook holdSeconds'), rate);
      positiveFinite(defender.basicAttackHook.releaseDamageMultiplier, 'hook releaseDamageMultiplier');
    }
    deadline(1 / defender.attackSpeed, rate);
  }

  for (const enemy of config.enemies) {
    positiveFinite(enemy.maxHp, 'enemy maxHp');
    positiveFinite(enemy.moveSpeed, 'enemy moveSpeed');
    if (!ENEMY_BEHAVIORS.has(enemy.behavior)) {
      throw new TypeError(`Unsupported enemy behavior: ${String(enemy.behavior)}`);
    }
    validateMitigationFields(enemy, 'enemy');
    if (enemy.knockbackResistant !== undefined && typeof enemy.knockbackResistant !== 'boolean') {
      throw new TypeError('knockbackResistant must be boolean');
    }
    if (enemy.behavior === 'STOP_AND_ATTACK') {
      nonNegativeFinite(enemy.damage, 'enemy damage');
      positiveFinite(enemy.attackSpeed, 'enemy attackSpeed');
      nonNegativeFinite(enemy.attackRange, 'enemy attackRange');
      deadline(1 / enemy.attackSpeed!, rate);
    } else {
      if (enemy.damage !== undefined) nonNegativeFinite(enemy.damage, 'enemy damage');
      if (enemy.attackSpeed !== undefined) {
        positiveFinite(enemy.attackSpeed, 'enemy attackSpeed');
        deadline(1 / enemy.attackSpeed, rate);
      }
      if (enemy.attackRange !== undefined) nonNegativeFinite(enemy.attackRange, 'enemy attackRange');
    }
  }

  if (resourceSession) {
    for (const defender of resourceSession.defenders) {
      if (!(defender.id in defendersById)) {
        throw new TypeError(`Missing combat definition for defender: ${defender.id}`);
      }
    }
    for (const enemy of config.enemies) {
      if (!resourceSession.enemies.some(entry => entry.id === enemy.id)) {
        throw new TypeError(`Missing resource reward definition for enemy: ${enemy.id}`);
      }
    }
  }

  return freezeData({
    spawnX: config.spawnX,
    rate,
    defenders: config.defenders,
    enemies: config.enemies,
    defendersById,
    enemiesById,
  });
}

export type CombatSession = ReturnType<typeof validateCombatSession>;
