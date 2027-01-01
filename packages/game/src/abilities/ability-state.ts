import type { Cell } from '../battlefield/grid';
import type { DamageModifier, SpeedModifier } from '../combat/combat-state';
import type { EntityId } from '../entities/runtime-entity';
import type { AbilityDamageType, AttachedStatusSpec } from './ability-session';

export type AbilityCommand = {
  readonly type: 'activate-ability';
  readonly defenderId: EntityId;
  readonly targetCell?: Cell;
  readonly ignoreCooldown?: boolean;
};

export type AbilityValidationReason =
  | 'invalid-owner'
  | 'owner-dead'
  | 'owner-disabled'
  | 'ability-unavailable'
  | 'insufficient-crystals'
  | 'on-cooldown'
  | 'no-target'
  | 'invalid-target-cell';

export interface AbilityOutcome {
  readonly eventId: string;
  readonly status: 'APPLIED' | 'REJECTED';
  readonly reason?: AbilityValidationReason;
  readonly defenderId?: EntityId;
  readonly abilityId?: string;
  readonly activationId?: bigint;
}

export interface ActiveStatusInstance {
  statusId: bigint;
  version: number;
  targetEntityId: EntityId;
  sourceEntityId: EntityId;
  abilityId: string;
  kind:
    | 'slow'
    | 'stun'
    | 'freeze'
    | 'hooked'
    | 'root'
    | 'seeded'
    | 'burn'
    | 'poison'
    | 'volley'
    | 'blast-forge'
    | 'smithing'
    | 'charted'
    | 'thorns'
    | 'buff'
    | 'vulnerable'
    | 'bleed';
  remainingTicks: number;
  /** Thorns only: fraction of raw damage reflected to the attacker. */
  reflectPct?: number;
  /** Bleed only (T-16 Shepherd): current stack count on the target, capped by the spec's maxStacks. */
  bleedStacks?: number;
  /** Bleed only: damage per second contributed by each stack while the target stands still. */
  bleedDamagePerStack?: number;
  /** Bleed only: multiplier applied to the whole Bleed damage tick while the target is moving. */
  bleedMovingMultiplier?: number;
  bleedMaxStacks?: number;
  /** Seeded only: current stack count on the target (0 < stacks < stacksToRoot). */
  seedStacks?: number;
  slowPct?: number;
  damageTakenBonusPct?: number;
  isZoneDerived?: boolean;
  zoneShieldId?: bigint;
  burnDamagePerTick?: number;
  burnTickIntervalTicks?: number;
  burnNextTickRemaining?: number;
  attackSpeedBonusPct?: number;
  attackDamageBonusPct?: number;
}

export interface ActiveShieldInstance {
  shieldId: bigint;
  creationOrder: number;
  ownerId: EntityId;
  abilityId: string;
  amount: number;
  maxAmount: number;
  /** Padded Layer decay (T-16): lose `perTick` once the owner has gone `afterIdleTicks` without being hit. */
  decay?: { readonly afterIdleTicks: number; readonly perTick: number };
  /** Ticks during which decay is suspended (Cauldron Dip). */
  decayPausedTicks?: number;
  /** Ticks until the Shield expires outright (Cauldron Dip). Undefined means it does not expire. */
  expiresInTicks?: number;
  frontSlowZone?: {
    readonly row: number;
    readonly column: number;
    readonly slowPct: number;
    readonly residualDurationTicks: number;
  };
}

export interface ActiveRedirectAura {
  redirectId: bigint;
  ownerId: EntityId;
  abilityId: string;
  radius: number;
  redirectSharePct: number;
  remainingTicks: number;
}

export interface ActiveMultihitCadence {
  activationId: bigint;
  ownerId: EntityId;
  abilityId: string;
  effectIndex: number;
  status: 'ACTIVE' | 'PAUSED';
  remainingShots: number;
  shotIndex: number;
  intervalTicks: number;
  nextShotRemainingTicks: number;
  lockedCenterCell?: Cell;
}

export type ActiveProjectile =
  | {
      projectileId: bigint;
      kind: 'lane';
      sourceId: EntityId;
      abilityId: string;
      lane: number;
      x: number;
      speedPerTick: number;
      damage: number;
      targetMaxHpBonusPct?: number;
      damageType: AbilityDamageType;
      pierce: boolean;
      armorPiercing: boolean;
      shieldPiercing: boolean;
      hitEnemyIds: Set<EntityId>;
      applyStatus?: AttachedStatusSpec;
      applyStatuses?: AttachedStatusSpec[];
    }
  | {
      projectileId: bigint;
      kind: 'falling';
      sourceId: EntityId;
      abilityId: string;
      impactCell: Cell;
      remainingTravelTicks: number;
      damage: number;
      damageType: AbilityDamageType;
      armorPiercing: boolean;
      shieldPiercing: boolean;
      applyStatus?: AttachedStatusSpec;
    };

export interface AbilityState {
  readonly cooldowns: Map<EntityId, number>;
  readonly statuses: ActiveStatusInstance[];
  readonly shields: ActiveShieldInstance[];
  readonly redirects: ActiveRedirectAura[];
  readonly cadences: ActiveMultihitCadence[];
  readonly projectiles: ActiveProjectile[];
  readonly vinePatches: ActiveVinePatch[];
  readonly clouds: ActiveCloud[];
  /** Stone Wall cells (T-16 Mason). Each cell is its own block; they are not entities and not in occupancy. */
  readonly walls: ActiveWall[];
  /**
   * Echo of Knowledge (T-16 Librarian): the latest Special Ability an ally inside a Librarian 3x3 activated, with
   * the activating Defender's Attack Damage at that moment. Undefined until such an activation happens.
   */
  lastEcho?: { abilityId: string; attackDamage: number };
  nextEffectId: bigint;
  nextShieldOrder: number;
  outcome: AbilityOutcome | null;
}

/** Lingering Brew cloud (T-16 Cleric): a 3x3 zone that pulses heal (allies) and damage (enemies). */
export interface ActiveCloud {
  cloudId: bigint;
  ownerId: EntityId;
  abilityId: string;
  lane: number;
  centerColumn: number;
  allyHealPerPulse: number;
  enemyDamageMultiplier: number;
  pulseIntervalTicks: number;
  pulseTicksRemaining: number;
  remainingTicks: number;
}

/**
 * One Stone Wall cell (T-16 Mason). Walls block Enemy movement in their lane, are not targets for Defender
 * attacks, and make the cell unavailable for summon and move. `ownerId` groups the cells of one Mason's wall.
 */
export interface ActiveWall {
  wallId: bigint;
  ownerId: EntityId;
  abilityId: string;
  lane: number;
  column: number;
  hp: number;
  maxHp: number;
  remainingTicks: number;
}

/**
 * Harvest Growth vine patch (T-16 Farmer): a 1-cell zone in one lane that is not an entity and does not
 * block occupancy. Each Enemy entering it is Rooted once per patch; the patch lasts `remainingTicks`.
 */
export interface ActiveVinePatch {
  patchId: bigint;
  ownerId: EntityId;
  abilityId: string;
  lane: number;
  column: number;
  rootSeconds: number;
  remainingTicks: number;
  rootedEnemyIds: EntityId[];
}

/** Create initial structuredClone-safe runtime state for Special Abilities. */
export function createAbilityState(): AbilityState {
  return {
    cooldowns: new Map(),
    statuses: [],
    shields: [],
    redirects: [],
    cadences: [],
    projectiles: [],
    vinePatches: [],
    clouds: [],
    walls: [],
    nextEffectId: 0n,
    nextShieldOrder: 0,
    outcome: null,
  };
}

/** Return true if the unit currently has an active Stun, Freeze or Fishing Hook (`hooked`) status. */
export function isUnitDisabled(abilities: AbilityState | undefined, entityId: EntityId): boolean {
  if (!abilities) return false;
  for (const status of abilities.statuses) {
    if (
      status.targetEntityId === entityId &&
      status.remainingTicks > 0 &&
      (status.kind === 'stun' || status.kind === 'freeze' || status.kind === 'hooked')
    ) {
      return true;
    }
  }
  return false;
}

/** Build movement speed modifiers: an active Root pins the Enemy in place; otherwise the strongest Slow applies. */
export function getEnemySpeedModifiers(abilities: AbilityState | undefined, entityId: EntityId): SpeedModifier[] {
  if (!abilities) return [];
  if (abilities.statuses.some(s => s.targetEntityId === entityId && s.kind === 'root' && s.remainingTicks > 0)) {
    return [() => 0];
  }
  let maxSlowPct = 0;
  for (const status of abilities.statuses) {
    if (status.targetEntityId === entityId && status.kind === 'slow' && status.remainingTicks > 0) {
      const slowPct = status.slowPct ?? 0;
      if (slowPct > maxSlowPct) maxSlowPct = slowPct;
    }
  }
  if (maxSlowPct <= 0) return [];
  const scale = Math.max(0, 1 - maxSlowPct);
  return [speed => speed * scale];
}

/** Build additive damage modifiers across all active Buffs on the Defender. */
export function getDefenderDamageModifiers(abilities: AbilityState | undefined, entityId: EntityId): DamageModifier[] {
  if (!abilities) return [];
  let bonusSum = 0;
  for (const status of abilities.statuses) {
    if (status.targetEntityId === entityId && status.kind === 'buff' && status.remainingTicks > 0) {
      bonusSum += status.attackDamageBonusPct ?? 0;
    }
  }
  if (bonusSum <= 0) return [];
  return [damage => damage * (1 + bonusSum)];
}

/** Return the damage-taken multiplier from the strongest active `'vulnerable'` mark on an Enemy. */
export function getEnemyDamageTakenMultiplier(abilities: AbilityState | undefined, entityId: EntityId): number {
  if (!abilities) return 1;
  let maxBonus = 0;
  for (const status of abilities.statuses) {
    if (status.targetEntityId === entityId && status.kind === 'vulnerable' && status.remainingTicks > 0) {
      const bonus = status.damageTakenBonusPct ?? 0;
      if (bonus > maxBonus) maxBonus = bonus;
    }
  }
  return maxBonus > 0 ? 1 + maxBonus : 1;
}

/** Compute additive Attack Speed multiplier across all active Buffs on the Defender. */
/** True while an Infinity Volley marker is active: every shot of the Defender carries its Enchanted Arrow. */
export function isVolleyActive(abilities: AbilityState | undefined, entityId: EntityId): boolean {
  return (
    abilities?.statuses.some(s => s.kind === 'volley' && s.targetEntityId === entityId && s.remainingTicks > 0) ?? false
  );
}

export function getDefenderAttackSpeedMultiplier(abilities: AbilityState | undefined, entityId: EntityId): number {
  if (!abilities) return 1;
  let bonusSum = 0;
  for (const status of abilities.statuses) {
    if (status.targetEntityId === entityId && status.kind === 'buff' && status.remainingTicks > 0) {
      bonusSum += status.attackSpeedBonusPct ?? 0;
    }
  }
  return 1 + bonusSum;
}
