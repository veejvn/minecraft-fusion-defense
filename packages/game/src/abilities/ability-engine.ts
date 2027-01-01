import { BATTLEFIELD_COLUMNS, BATTLEFIELD_ROWS, cellIndex, isLane, type Cell } from '../battlefield/grid';
import { selectDefenderTarget } from '../combat/combat-engine';
import type { CombatSession, DefenderCombatDefinition } from '../combat/combat-session';
import {
  computeDamage,
  unregisterCombatEntity,
  type CombatState,
} from '../combat/combat-state';
import { applyBattleCommand, type BattleState } from '../core/battle-state';
import { count } from '../core/resource-session';
import type { EntityId } from '../entities/runtime-entity';
import {
  ticksFromSeconds,
  type AbilityDamageType,
  type AbilityDefinition,
  type AbilityEffectDefinition,
  type AbilitySession,
  type AttachedStatusSpec,
} from './ability-session';
import {
  getDefenderDamageModifiers,
  getEnemyDamageTakenMultiplier,
  isUnitDisabled,
  type AbilityCommand,
  type AbilityState,
  type AbilityValidationReason,
  type ActiveCloud,
  type ActiveMultihitCadence,
  type ActiveProjectile,
  type ActiveRedirectAura,
  type ActiveShieldInstance,
  type ActiveWall,
} from './ability-state';

const SHIELD_BREAK_EPSILON = 1e-12;
export const BASIC_ATTACK_STATUS_ABILITY_ID = 'basic_attack';

export type BattleWithAbilities = BattleState & { abilities?: AbilityState };

type CombatMitigationFields = {
  readonly armor?: number;
  readonly fireResistancePct?: number;
  readonly freezeImmune?: boolean;
  readonly freezeResistancePct?: number;
};

export interface AbilityRewardEnemy {
  readonly id: EntityId;
  readonly definitionId: string;
  readonly lane: number;
  readonly position: number;
}

export type EnqueueReward = (enemy: AbilityRewardEnemy) => void;

export interface AbilityDamageContext {
  readonly battle: BattleWithAbilities;
  readonly combat: CombatState;
  readonly session: CombatSession;
}

export interface ProjectileCrossingContext extends AbilityDamageContext {
  readonly abilitySession?: AbilitySession;
}

export interface MovedEnemyStep {
  readonly id: EntityId;
  readonly lane: number;
  readonly oldX: number;
  readonly newX: number;
}

export interface AbilityEngineContext extends AbilityDamageContext {
  readonly abilitySession: AbilitySession;
  readonly spawnResourceBurst?: (
    cell: Cell,
    ownerId: EntityId,
    amount: number,
    itemCount: number,
    spawnAsItems: boolean,
  ) => void;
}

export interface DamagePipelineOptions {
  readonly damageType: AbilityDamageType;
  readonly armorPiercing?: boolean;
  readonly shieldPiercing?: boolean;
  readonly isRedirected?: boolean;
  /**
   * Damage over time, area pulses and reflections (T-16). Charted (+25%) only affects direct hits, so these set this.
   */
  readonly indirect?: boolean;
}

/** Charted (T-16 Cartographer): direct damage taken multiplier while the mark is active. */
const CHARTED_DAMAGE_MULTIPLIER = 1.25;

function hasActiveCharted(abilities: AbilityState | undefined, enemyId: EntityId): boolean {
  return abilities?.statuses.some(s => s.kind === 'charted' && s.targetEntityId === enemyId && s.remainingTicks > 0) ?? false;
}

function compareEntityIds(a: EntityId, b: EntityId): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function clampColumn(column: number): number {
  return Math.max(0, Math.min(BATTLEFIELD_COLUMNS - 1, column));
}

function isValidGridCell(cell: unknown): cell is Cell {
  if (!cell || typeof cell !== 'object') return false;
  const candidate = cell as Cell;
  return (
    isLane(candidate.row) &&
    Number.isInteger(candidate.column) &&
    candidate.column >= 0 &&
    candidate.column < BATTLEFIELD_COLUMNS
  );
}

function filterInPlace<T>(items: T[], keep: (item: T) => boolean): void {
  let write = 0;
  for (let read = 0; read < items.length; read++) {
    if (keep(items[read])) items[write++] = items[read];
  }
  items.length = write;
}

function convertZoneSlowsToResidual(
  abilities: AbilityState,
  shieldId: bigint,
  residualDurationTicks: number,
): void {
  for (const status of abilities.statuses) {
    if (status.isZoneDerived && status.zoneShieldId === shieldId) {
      status.isZoneDerived = false;
      status.zoneShieldId = undefined;
      status.remainingTicks = residualDurationTicks;
    }
  }
}

function absorbShieldsAndApplyHp(
  ctx: AbilityDamageContext,
  targetId: EntityId,
  amount: number,
  shieldPiercing: boolean,
): number {
  let remaining = amount;
  let absorbed = 0;
  const abilities = ctx.battle.abilities;
  if (amount > 0) {
    const hitCombat = ctx.combat.entities.get(targetId);
    if (hitCombat) hitCombat.ticksSinceHit = 0;
  }

  if (!shieldPiercing && abilities && remaining > 0) {
    const targetShields = abilities.shields
      .filter(shield => shield.ownerId === targetId && shield.amount > 0)
      .sort((a, b) => a.creationOrder - b.creationOrder);
    const brokenIds = new Set<bigint>();
    const brokenWithZone: ActiveShieldInstance[] = [];

    for (const shield of targetShields) {
      if (remaining <= 0) break;
      const soak = Math.min(shield.amount, remaining);
      shield.amount -= soak;
      remaining -= soak;
      absorbed += soak;
      if (shield.amount <= SHIELD_BREAK_EPSILON) {
        shield.amount = 0;
        brokenIds.add(shield.shieldId);
        if (shield.frontSlowZone) brokenWithZone.push(shield);
      }
    }

    if (brokenIds.size > 0) {
      filterInPlace(abilities.shields, shield => !brokenIds.has(shield.shieldId));
      for (const shield of brokenWithZone) {
        convertZoneSlowsToResidual(
          abilities,
          shield.shieldId,
          shield.frontSlowZone!.residualDurationTicks,
        );
      }
    }
  }

  const targetCombat = ctx.combat.entities.get(targetId)!;
  const prevHp = targetCombat.hp;
  const nextHp = Math.max(0, prevHp - remaining);
  if (!Number.isFinite(nextHp)) throw new RangeError('Non-finite HP');
  targetCombat.hp = nextHp;
  return absorbed + (prevHp - nextHp);
}

/** True when `cell` lies within `radius` cells (Chebyshev) of `center`. */
function cellWithin(center: { row: number; column: number }, cell: { row: number; column: number }, radius: number): boolean {
  return Math.abs(cell.row - center.row) <= radius && Math.abs(cell.column - center.column) <= radius;
}

/** Living Defenders inside the area around `center`, in ascending EntityId order (owner included). */
function livingDefendersInArea(
  battle: BattleWithAbilities,
  combat: CombatState,
  center: { row: number; column: number },
  radius: number,
): EntityId[] {
  const ids: EntityId[] = [];
  for (const [id, entity] of battle.entities) {
    if (entity.kind !== 'defender' || !cellWithin(center, entity.cell, radius)) continue;
    if ((combat.entities.get(id)?.hp ?? 0) <= 0) continue;
    ids.push(id);
  }
  return ids.sort(compareEntityIds);
}

/**
 * Forged Plating Armor (T-16 Armorer) received by a Defender: the strongest Armorer 3x3 aura covering it,
 * doubled while the Defender has an active Blast Forge.
 */
function getForgedPlatingArmor(ctx: AbilityDamageContext, targetId: EntityId, targetCell: Cell): number {
  let best = 0;
  for (const [id, entity] of ctx.battle.entities) {
    if (entity.kind !== 'defender') continue;
    const value = ctx.session.defendersById[entity.definitionId]?.forgedPlatingArmor ?? 0;
    if (value <= best) continue;
    if ((ctx.combat.entities.get(id)?.hp ?? 0) <= 0) continue;
    if (!cellWithin(entity.cell, targetCell, 1)) continue;
    best = value;
  }
  if (best === 0) return 0;
  const blastForge = ctx.battle.abilities?.statuses.some(
    s => s.kind === 'blast-forge' && s.targetEntityId === targetId && s.remainingTicks > 0,
  ) ?? false;
  return blastForge ? best * 2 : best;
}

function findNearestRedirectAura(
  ctx: AbilityDamageContext,
  targetId: EntityId,
  targetCell: Cell,
): ActiveRedirectAura | null {
  const abilities = ctx.battle.abilities;
  if (!abilities) return null;

  let bestAura: ActiveRedirectAura | null = null;
  let bestDistance = Infinity;

  for (const aura of abilities.redirects) {
    if (aura.remainingTicks <= 0 || aura.ownerId === targetId) continue;
    const ownerEntity = ctx.battle.entities.get(aura.ownerId);
    const ownerCombat = ctx.combat.entities.get(aura.ownerId);
    if (!ownerEntity || ownerEntity.kind !== 'defender' || !ownerCombat || ownerCombat.hp <= 0) continue;

    const dr = Math.abs(targetCell.row - ownerEntity.cell.row);
    const dc = Math.abs(targetCell.column - ownerEntity.cell.column);
    if (dr > aura.radius || dc > aura.radius) continue;

    const manhattan = dr + dc;
    if (
      bestAura === null ||
      manhattan < bestDistance ||
      (manhattan === bestDistance && aura.ownerId < bestAura.ownerId)
    ) {
      bestAura = aura;
      bestDistance = manhattan;
    }
  }

  return bestAura;
}

/**
 * Apply damage using the G09 pipeline: Armor/Resistance -> Redirect -> Shield -> HP.
 * Post-mitigation zero damage still confirms a hit so on-hit statuses can apply.
 */
export function applyDamagePipeline(
  ctx: AbilityDamageContext,
  targetId: EntityId,
  rawDamage: number,
  options: DamagePipelineOptions,
): { hitConfirmed: boolean; damageApplied: number } {
  if (!Number.isFinite(rawDamage) || rawDamage < 0) {
    throw new RangeError('Invalid raw damage');
  }
  const targetEntity = ctx.battle.entities.get(targetId);
  const targetCombat = ctx.combat.entities.get(targetId);
  if (!targetEntity || !targetCombat || targetCombat.hp <= 0) {
    return { hitConfirmed: false, damageApplied: 0 };
  }

  const targetDef = targetEntity.kind === 'defender'
    ? ctx.session.defendersById[targetEntity.definitionId]
    : ctx.session.enemiesById[targetEntity.definitionId];
  const mitigation = targetDef as CombatMitigationFields | undefined;

  let dmg = rawDamage;
  if (!options.armorPiercing) {
    const plating = targetEntity.kind === 'defender'
      ? getForgedPlatingArmor(ctx, targetId, targetEntity.cell)
      : 0;
    dmg = Math.max(0, dmg - (mitigation?.armor ?? 0) - plating);
  }
  if (options.damageType === 'fire') {
    const fireRes = Math.max(0, Math.min(1, mitigation?.fireResistancePct ?? 0));
    dmg = Math.max(0, dmg * (1 - fireRes));
  }
  if (targetEntity.kind === 'enemy') {
    dmg *= getEnemyDamageTakenMultiplier(ctx.battle.abilities, targetId);
    if (!options.indirect && hasActiveCharted(ctx.battle.abilities, targetId)) {
      dmg *= CHARTED_DAMAGE_MULTIPLIER;
    }
  }
  if (!Number.isFinite(dmg)) throw new RangeError('Non-finite mitigated damage');
  if (dmg === 0) return { hitConfirmed: true, damageApplied: 0 };

  if (targetEntity.kind === 'defender' && !options.isRedirected) {
    const redirect = findNearestRedirectAura(ctx, targetId, targetEntity.cell);
    if (redirect) {
      const redirectShare = dmg * redirect.redirectSharePct;
      dmg = Math.max(0, dmg - redirectShare);
      // Redirected damage skips Guardian Armor/Resistance and never chains again.
      absorbShieldsAndApplyHp(ctx, redirect.ownerId, redirectShare, Boolean(options.shieldPiercing));
    }
  }

  const damageApplied = absorbShieldsAndApplyHp(ctx, targetId, dmg, Boolean(options.shieldPiercing));
  return { hitConfirmed: true, damageApplied };
}

/** Remove all entity-owned transient state on death or Fusion while keeping remote statuses and fired projectiles. */
export function cleanupEntityAbilityState(
  battle: BattleWithAbilities,
  entityId: EntityId,
  _reason: 'death' | 'fusion',
): void {
  const abilities = battle.abilities;
  if (!abilities) return;

  abilities.cooldowns.delete(entityId);
  filterInPlace(abilities.statuses, status => status.targetEntityId !== entityId);

  filterInPlace(abilities.shields, shield => {
    if (shield.ownerId !== entityId) return true;
    if (shield.frontSlowZone) {
      convertZoneSlowsToResidual(
        abilities,
        shield.shieldId,
        shield.frontSlowZone.residualDurationTicks,
      );
    }
    return false;
  });

  filterInPlace(abilities.redirects, redirect => redirect.ownerId !== entityId);
  filterInPlace(abilities.cadences, cadence => cadence.ownerId !== entityId);
}

/** Remove all entities with HP <= 0 in ascending EntityId order, cleaning up ability state and queuing rewards. */
export function resolveCombatDeaths(
  battle: BattleWithAbilities,
  combat: CombatState,
  enqueueReward: EnqueueReward,
): void {
  const deadIds: EntityId[] = [];
  for (const [id, cState] of combat.entities) {
    if (cState.hp <= 0) deadIds.push(id);
  }
  deadIds.sort(compareEntityIds);

  for (const id of deadIds) {
    const entity = battle.entities.get(id);
    if (!entity) {
      unregisterCombatEntity(combat, id);
      cleanupEntityAbilityState(battle, id, 'death');
      continue;
    }
    if (entity.kind === 'enemy') {
      const rewardInfo: AbilityRewardEnemy = {
        id,
        definitionId: entity.definitionId,
        lane: entity.lane,
        position: entity.position,
      };
      applyBattleCommand(battle, { type: 'remove', id });
      unregisterCombatEntity(combat, id);
      cleanupEntityAbilityState(battle, id, 'death');
      battle.matchKills = count((battle.matchKills ?? 0) + 1);
      enqueueReward(rewardInfo);
    } else {
      applyBattleCommand(battle, { type: 'remove', id });
      unregisterCombatEntity(combat, id);
      cleanupEntityAbilityState(battle, id, 'death');
      battle.resources?.producerNextTickByEntityId?.delete(id);
    }
  }
}

function getDefenderAttackDamage(
  battle: BattleWithAbilities,
  session: CombatSession,
  defenderId: EntityId,
): number {
  const entity = battle.entities.get(defenderId);
  if (!entity || entity.kind !== 'defender') throw new Error('Unknown defender entity');
  const def = session.defendersById[entity.definitionId];
  if (!def) throw new TypeError(`Unknown defender combat definition: ${entity.definitionId}`);
  return computeDamage(def.damage, getDefenderDamageModifiers(battle.abilities, defenderId));
}

function listLivingEnemyIds(
  battle: BattleWithAbilities,
  combat: CombatState,
  laneFilter?: number,
): EntityId[] {
  const ids: EntityId[] = [];
  for (const [id, entity] of battle.entities) {
    if (entity.kind !== 'enemy') continue;
    if (laneFilter !== undefined && entity.lane !== laneFilter) continue;
    const cState = combat.entities.get(id);
    if (cState && cState.hp > 0) ids.push(id);
  }
  ids.sort(compareEntityIds);
  return ids;
}

function listLivingEnemyIdsAhead(
  battle: BattleWithAbilities,
  combat: CombatState,
  origin: Cell,
): EntityId[] {
  const ids: EntityId[] = [];
  for (const [id, entity] of battle.entities) {
    if (entity.kind !== 'enemy' || entity.lane !== origin.row) continue;
    if (entity.position < origin.column) continue;
    const cState = combat.entities.get(id);
    if (cState && cState.hp > 0) ids.push(id);
  }
  ids.sort(compareEntityIds);
  return ids;
}

function listLivingEnemyIdsInArea(
  battle: BattleWithAbilities,
  combat: CombatState,
  center: Cell,
  radius: number,
): EntityId[] {
  const ids: EntityId[] = [];
  for (const [id, entity] of battle.entities) {
    if (entity.kind !== 'enemy') continue;
    const cState = combat.entities.get(id);
    if (!cState || cState.hp <= 0) continue;
    const col = clampColumn(Math.floor(entity.position));
    if (Math.abs(entity.lane - center.row) <= radius && Math.abs(col - center.column) <= radius) {
      ids.push(id);
    }
  }
  ids.sort(compareEntityIds);
  return ids;
}

function listLivingEnemyIdsInFrontCells(
  battle: BattleWithAbilities,
  combat: CombatState,
  origin: Cell,
  frontCells: number,
): EntityId[] {
  const ids: EntityId[] = [];
  const minX = origin.column;
  const maxX = origin.column + frontCells;
  for (const [id, entity] of battle.entities) {
    if (entity.kind !== 'enemy') continue;
    if (entity.lane !== origin.row) continue;
    const cState = combat.entities.get(id);
    if (!cState || cState.hp <= 0) continue;
    if (entity.position >= minX && entity.position <= maxX) {
      ids.push(id);
    }
  }
  ids.sort(compareEntityIds);
  return ids;
}

function listFirstEnemyPerLane(battle: BattleWithAbilities, combat: CombatState): EntityId[] {
  const byLane = new Map<number, { id: EntityId; position: number }>();
  for (const [id, entity] of battle.entities) {
    if (entity.kind !== 'enemy') continue;
    const cState = combat.entities.get(id);
    if (!cState || cState.hp <= 0) continue;
    const current = byLane.get(entity.lane);
    if (
      !current ||
      entity.position < current.position ||
      (entity.position === current.position && id < current.id)
    ) {
      byLane.set(entity.lane, { id, position: entity.position });
    }
  }
  return Array.from(byLane.entries())
    .sort((a, b) => a[0] - b[0])
    .map(entry => entry[1].id);
}

function findHighestHpEnemyInLane(
  battle: BattleWithAbilities,
  combat: CombatState,
  lane: number,
): EntityId | null {
  let best: { id: EntityId; hp: number; position: number } | null = null;
  for (const [id, entity] of battle.entities) {
    if (entity.kind !== 'enemy' || entity.lane !== lane) continue;
    const cState = combat.entities.get(id);
    if (!cState || cState.hp <= 0) continue;
    if (
      !best ||
      cState.hp > best.hp ||
      (cState.hp === best.hp &&
        (entity.position < best.position || (entity.position === best.position && id < best.id)))
    ) {
      best = { id, hp: cState.hp, position: entity.position };
    }
  }
  return best ? best.id : null;
}

function isEnemyChilled(abilities: AbilityState | undefined, entityId: EntityId): boolean {
  if (!abilities) return false;
  for (const status of abilities.statuses) {
    if (
      status.targetEntityId === entityId &&
      status.remainingTicks > 0 &&
      (status.kind === 'slow' || status.kind === 'freeze')
    ) {
      return true;
    }
  }
  return false;
}

function isEnemyBurnOrFrozen(abilities: AbilityState | undefined, entityId: EntityId): boolean {
  if (!abilities) return false;
  for (const status of abilities.statuses) {
    if (
      status.targetEntityId === entityId &&
      status.remainingTicks > 0 &&
      (status.kind === 'burn' || status.kind === 'freeze')
    ) {
      return true;
    }
  }
  return false;
}

function listLivingAllyIdsInRadius(
  battle: BattleWithAbilities,
  combat: CombatState,
  center: Cell,
  radius: number,
): EntityId[] {
  const ids: EntityId[] = [];
  for (const [id, entity] of battle.entities) {
    if (entity.kind !== 'defender') continue;
    const cState = combat.entities.get(id);
    if (!cState || cState.hp <= 0) continue;
    if (Math.abs(entity.cell.row - center.row) <= radius && Math.abs(entity.cell.column - center.column) <= radius) {
      ids.push(id);
    }
  }
  ids.sort(compareEntityIds);
  return ids;
}

function findClosestLivingEnemy(
  battle: BattleWithAbilities,
  combat: CombatState,
  areaFilter?: { readonly center: Cell; readonly radius: number },
): { id: EntityId; lane: number; position: number; column: number } | null {
  let best: { id: EntityId; lane: number; position: number; column: number } | null = null;
  for (const [id, entity] of battle.entities) {
    if (entity.kind !== 'enemy') continue;
    const cState = combat.entities.get(id);
    if (!cState || cState.hp <= 0) continue;
    const column = clampColumn(Math.floor(entity.position));
    if (areaFilter) {
      if (
        Math.abs(entity.lane - areaFilter.center.row) > areaFilter.radius ||
        Math.abs(column - areaFilter.center.column) > areaFilter.radius
      ) {
        continue;
      }
    }
    if (
      !best ||
      entity.position < best.position ||
      (entity.position === best.position &&
        (entity.lane < best.lane || (entity.lane === best.lane && id < best.id)))
    ) {
      best = { id, lane: entity.lane, position: entity.position, column };
    }
  }
  return best;
}

export function applyStatusToTarget(
  ctx: ProjectileCrossingContext,
  targetId: EntityId,
  sourceId: EntityId,
  abilityId: string,
  spec: AttachedStatusSpec,
  sourceAttackDamage: number,
): void {
  const abilities = ctx.battle.abilities;
  if (!abilities) return;
  const targetEntity = ctx.battle.entities.get(targetId);
  const targetCombat = ctx.combat.entities.get(targetId);
  if (!targetEntity || !targetCombat || targetCombat.hp <= 0) return;

  const rate = ctx.abilitySession?.rate ?? ctx.session.rate;

  if (spec.kind === 'seeded') {
    applySeedStack(ctx, abilities, targetId, sourceId, abilityId, spec, sourceAttackDamage, rate);
    return;
  }

  if (spec.kind === 'bleed') {
    applyBleedStack(abilities, targetId, sourceId, abilityId, spec, rate);
    return;
  }

  let durationTicks = 0;
  let slowPct: number | undefined;
  let damageTakenBonusPct: number | undefined;
  let burnDamagePerTick: number | undefined;
  let burnTickIntervalTicks: number | undefined;
  let attackSpeedBonusPct: number | undefined;
  let attackDamageBonusPct: number | undefined;
  let reflectPct: number | undefined;

  switch (spec.kind) {
    case 'slow':
      durationTicks = ticksFromSeconds(spec.durationSeconds, rate);
      slowPct = spec.slowPct;
      break;
    case 'stun':
    case 'root':
    case 'volley':
    case 'blast-forge':
    case 'smithing':
    case 'charted':
      durationTicks = ticksFromSeconds(spec.durationSeconds, rate);
      break;
    case 'thorns':
      durationTicks = ticksFromSeconds(spec.durationSeconds, rate);
      reflectPct = spec.reflectPct;
      break;
    case 'vulnerable':
      durationTicks = ticksFromSeconds(spec.durationSeconds, rate);
      damageTakenBonusPct = spec.damageTakenBonusPct;
      break;
    case 'freeze': {
      const targetDef = targetEntity.kind === 'defender'
        ? ctx.session.defendersById[targetEntity.definitionId]
        : ctx.session.enemiesById[targetEntity.definitionId];
      const mitigation = targetDef as CombatMitigationFields | undefined;
      if (mitigation?.freezeImmune) return;
      const resistance = Math.max(0, Math.min(1, mitigation?.freezeResistancePct ?? 0));
      durationTicks = ticksFromSeconds(
        spec.durationSeconds * (1 - resistance),
        rate,
      );
      if (durationTicks <= 0) return;
      break;
    }
    case 'burn':
    case 'poison':
      durationTicks = ticksFromSeconds(spec.durationSeconds, rate);
      burnTickIntervalTicks = Math.max(
        1,
        ticksFromSeconds(spec.tickIntervalSeconds, rate),
      );
      burnDamagePerTick =
        sourceAttackDamage * spec.damageMultiplierPerSecond * spec.tickIntervalSeconds;
      if (!Number.isFinite(burnDamagePerTick)) throw new RangeError('Non-finite burn damage');
      break;
    case 'buff':
      durationTicks = ticksFromSeconds(spec.durationSeconds, rate);
      attackSpeedBonusPct = spec.attackSpeedBonusPct;
      attackDamageBonusPct = spec.attackDamageBonusPct;
      break;
  }

  // Enchanting Aura (T-16 Librarian): statuses an ally applies to an Enemy inside a Librarian 3x3 last longer.
  // Hooked (fishing line) never reaches this path; it is applied by the Fisherman's hook directly.
  if (targetEntity.kind === 'enemy' && durationTicks > 0) {
    const multiplier = findEnchantingAuraMultiplier(ctx, sourceId);
    if (multiplier > 1) durationTicks = Math.ceil(durationTicks * multiplier);
  }

  // Charted is one mark per Enemy: any source refreshes it, keeping the longer remaining duration.
  const existing = abilities.statuses.find(
    status =>
      status.targetEntityId === targetId &&
      (spec.kind === 'charted'
        ? status.kind === 'charted'
        : status.sourceEntityId === sourceId &&
          status.abilityId === abilityId &&
          status.kind === spec.kind),
  );

  if (existing) {
    existing.version += 1;
    existing.remainingTicks = spec.kind === 'charted'
      ? Math.max(existing.remainingTicks, durationTicks)
      : durationTicks;
    existing.isZoneDerived = false;
    existing.zoneShieldId = undefined;
    existing.slowPct = slowPct;
    existing.damageTakenBonusPct = damageTakenBonusPct;
    existing.burnDamagePerTick = burnDamagePerTick;
    existing.burnTickIntervalTicks = burnTickIntervalTicks;
    existing.burnNextTickRemaining = burnTickIntervalTicks;
    existing.attackSpeedBonusPct = attackSpeedBonusPct;
    existing.attackDamageBonusPct = attackDamageBonusPct;
    existing.reflectPct = reflectPct;
    return;
  }

  abilities.statuses.push({
    statusId: abilities.nextEffectId++,
    version: 1,
    targetEntityId: targetId,
    sourceEntityId: sourceId,
    abilityId,
    kind: spec.kind,
    remainingTicks: durationTicks,
    ...(slowPct !== undefined ? { slowPct } : {}),
    ...(damageTakenBonusPct !== undefined ? { damageTakenBonusPct } : {}),
    ...(burnDamagePerTick !== undefined ? { burnDamagePerTick } : {}),
    ...(burnTickIntervalTicks !== undefined
      ? { burnTickIntervalTicks, burnNextTickRemaining: burnTickIntervalTicks }
      : {}),
    ...(attackSpeedBonusPct !== undefined ? { attackSpeedBonusPct } : {}),
    ...(attackDamageBonusPct !== undefined ? { attackDamageBonusPct } : {}),
    ...(reflectPct !== undefined ? { reflectPct } : {}),
  });
}

/**
 * Seeded (T-16 Farmer): one shared stack pool per target, independent of source. Each hit adds a stack and
 * refreshes the mark's duration; reaching `stacksToRoot` consumes the pool and applies Root instead.
 */
/**
 * Bleeding Cut (T-16 Shepherd): one stack per application on the target, shared across sources. Every application
 * refreshes the duration; stacks stop at the spec's `maxStacks`.
 */
function applyBleedStack(
  abilities: AbilityState,
  targetId: EntityId,
  sourceId: EntityId,
  abilityId: string,
  spec: Extract<AttachedStatusSpec, { kind: 'bleed' }>,
  rate: number,
): void {
  const durationTicks = ticksFromSeconds(spec.durationSeconds, rate);
  const existing = abilities.statuses.find(s => s.targetEntityId === targetId && s.kind === 'bleed');
  if (existing) {
    existing.version += 1;
    existing.bleedStacks = Math.min(spec.maxStacks, (existing.bleedStacks ?? 0) + 1);
    existing.remainingTicks = durationTicks;
    existing.bleedDamagePerStack = spec.damagePerStackPerSecond;
    existing.bleedMovingMultiplier = spec.movingMultiplier;
    existing.bleedMaxStacks = spec.maxStacks;
    return;
  }
  const intervalTicks = ticksFromSeconds(1, rate);
  abilities.statuses.push({
    statusId: abilities.nextEffectId++,
    version: 1,
    targetEntityId: targetId,
    sourceEntityId: sourceId,
    abilityId,
    kind: 'bleed',
    remainingTicks: durationTicks,
    bleedStacks: 1,
    bleedDamagePerStack: spec.damagePerStackPerSecond,
    bleedMovingMultiplier: spec.movingMultiplier,
    bleedMaxStacks: spec.maxStacks,
    burnTickIntervalTicks: intervalTicks,
    burnNextTickRemaining: intervalTicks,
  });
}

function applySeedStack(
  ctx: ProjectileCrossingContext,
  abilities: AbilityState,
  targetId: EntityId,
  sourceId: EntityId,
  abilityId: string,
  spec: Extract<AttachedStatusSpec, { kind: 'seeded' }>,
  sourceAttackDamage: number,
  rate: number,
): void {
  const seeded = abilities.statuses.find(s => s.targetEntityId === targetId && s.kind === 'seeded');
  const stacks = (seeded?.seedStacks ?? 0) + 1;

  if (stacks >= spec.stacksToRoot) {
    if (seeded) abilities.statuses.splice(abilities.statuses.indexOf(seeded), 1);
    applyStatusToTarget(
      ctx,
      targetId,
      sourceId,
      abilityId,
      { kind: 'root', durationSeconds: spec.rootDurationSeconds },
      sourceAttackDamage,
    );
    return;
  }

  const durationTicks = ticksFromSeconds(spec.durationSeconds, rate);
  if (seeded) {
    seeded.version += 1;
    seeded.remainingTicks = durationTicks;
    seeded.seedStacks = stacks;
    return;
  }
  abilities.statuses.push({
    statusId: abilities.nextEffectId++,
    version: 1,
    targetEntityId: targetId,
    sourceEntityId: sourceId,
    abilityId,
    kind: 'seeded',
    remainingTicks: durationTicks,
    seedStacks: stacks,
  });
}

function syncGlacialSlowZones(battle: BattleWithAbilities, combat: CombatState): void {
  const abilities = battle.abilities;
  if (!abilities) return;

  const activeZones = new Map<bigint, ActiveShieldInstance>();
  for (const shield of abilities.shields) {
    if (shield.amount > 0 && shield.frontSlowZone) {
      activeZones.set(shield.shieldId, shield);
    }
  }

  filterInPlace(abilities.statuses, status => {
    if (!status.isZoneDerived) return true;
    const shield = status.zoneShieldId !== undefined ? activeZones.get(status.zoneShieldId) : undefined;
    if (!shield || !shield.frontSlowZone) return false;
    const enemy = battle.entities.get(status.targetEntityId);
    const enemyCombat = combat.entities.get(status.targetEntityId);
    if (!enemy || enemy.kind !== 'enemy' || !enemyCombat || enemyCombat.hp <= 0) return false;
    const inZone =
      enemy.lane === shield.frontSlowZone.row &&
      Math.floor(enemy.position) === shield.frontSlowZone.column;
    if (!inZone) return false;
    status.slowPct = shield.frontSlowZone.slowPct;
    status.remainingTicks = shield.frontSlowZone.residualDurationTicks;
    return true;
  });

  for (const shield of activeZones.values()) {
    const zone = shield.frontSlowZone!;
    for (const [enemyId, entity] of battle.entities) {
      if (entity.kind !== 'enemy') continue;
      const enemyCombat = combat.entities.get(enemyId);
      if (!enemyCombat || enemyCombat.hp <= 0) continue;
      if (entity.lane !== zone.row || Math.floor(entity.position) !== zone.column) continue;

      const existing = abilities.statuses.find(
        status =>
          status.targetEntityId === enemyId &&
          status.sourceEntityId === shield.ownerId &&
          status.abilityId === shield.abilityId &&
          status.kind === 'slow',
      );
      if (existing) {
        existing.isZoneDerived = true;
        existing.zoneShieldId = shield.shieldId;
        existing.slowPct = zone.slowPct;
        existing.remainingTicks = zone.residualDurationTicks;
      } else {
        abilities.statuses.push({
          statusId: abilities.nextEffectId++,
          version: 1,
          targetEntityId: enemyId,
          sourceEntityId: shield.ownerId,
          abilityId: shield.abilityId,
          kind: 'slow',
          remainingTicks: zone.residualDurationTicks,
          slowPct: zone.slowPct,
          isZoneDerived: true,
          zoneShieldId: shield.shieldId,
        });
      }
    }
  }
}

function getMeleeScopeRange(ability: AbilityDefinition, ownerDef: DefenderCombatDefinition): number {
  const meleeEffect = ability.effects.find(effect => effect.kind === 'multihit-melee');
  return meleeEffect && meleeEffect.range !== undefined ? meleeEffect.range : ownerDef.attackRange;
}

function hasEligibleTarget(
  ctx: AbilityEngineContext,
  defenderId: EntityId,
  defenderCell: Cell,
  ownerDef: DefenderCombatDefinition,
  ability: AbilityDefinition,
): boolean {
  switch (ability.targetScope) {
    case 'self':
    case 'ally-3x3':
    case 'area-3x3-two-cells-ahead':
    case 'column-ahead':
      return true;
    case 'same-lane-enemies':
    case 'highest-hp-same-lane':
      return listLivingEnemyIds(ctx.battle, ctx.combat, defenderCell.row).length > 0;
    case 'same-lane-enemies-ahead':
      return listLivingEnemyIdsAhead(ctx.battle, ctx.combat, defenderCell).length > 0;
    case 'same-lane-enemy-in-range':
      return (
        selectDefenderTarget(
          ctx.battle,
          ctx.combat,
          ctx.session,
          defenderId,
          defenderCell,
          ownerDef,
        ) !== null
      );
    case 'all-enemies':
    case 'area-3x3-closest-enemy':
    case 'first-enemy-per-lane':
    case 'closest-to-base-all-lanes':
      return listLivingEnemyIds(ctx.battle, ctx.combat).length > 0;
    case 'area-3x3-self':
      return listLivingEnemyIdsInArea(ctx.battle, ctx.combat, defenderCell, 1).length > 0;
    case 'front-3-cells':
      return listLivingEnemyIdsInFrontCells(ctx.battle, ctx.combat, defenderCell, 3).length > 0;
    case 'melee-enemy': {
      const range = getMeleeScopeRange(ability, ownerDef);
      const effectiveDef = range === ownerDef.attackRange ? ownerDef : { ...ownerDef, attackRange: range };
      return (
        selectDefenderTarget(
          ctx.battle,
          ctx.combat,
          ctx.session,
          defenderId,
          defenderCell,
          effectiveDef,
        ) !== null
      );
    }
  }
}

function spawnLaneProjectile(
  ctx: AbilityEngineContext,
  sourceId: EntityId,
  abilityId: string,
  lane: number,
  x: number,
  attackDamage: number,
  effect: Extract<AbilityEffectDefinition, { kind: 'projectile' | 'multihit-projectile' }>,
): void {
  const abilities = ctx.battle.abilities!;
  abilities.projectiles.push({
    projectileId: abilities.nextEffectId++,
    kind: 'lane',
    sourceId,
    abilityId,
    lane,
    x,
    speedPerTick: effect.projectileSpeed / ctx.abilitySession.rate,
    damage: attackDamage * effect.damageMultiplier,
    ...(effect.targetMaxHpBonusPct !== undefined
      ? { targetMaxHpBonusPct: effect.targetMaxHpBonusPct }
      : {}),
    damageType: effect.damageType,
    pierce: effect.pierce,
    armorPiercing: Boolean(effect.armorPiercing),
    shieldPiercing: Boolean(effect.shieldPiercing),
    hitEnemyIds: new Set(),
    ...(effect.applyStatus ? { applyStatus: { ...effect.applyStatus } } : {}),
    ...(effect.applyStatuses && effect.applyStatuses.length > 0
      ? { applyStatuses: effect.applyStatuses.map(status => ({ ...status })) }
      : {}),
  });
}

function resolveProjectileBurnSourceDamage(
  ctx: ProjectileCrossingContext,
  proj: ActiveProjectile,
): number {
  const ability = ctx.abilitySession?.abilitiesById[proj.abilityId];
  if (ability) {
    for (const effect of ability.effects) {
      if (
        (effect.kind === 'projectile' ||
          effect.kind === 'multihit-projectile' ||
          effect.kind === 'multihit-falling-area') &&
        effect.damageMultiplier > 0
      ) {
        return proj.damage / effect.damageMultiplier;
      }
    }
  }
  return ctx.battle.entities.has(proj.sourceId)
    ? getDefenderAttackDamage(ctx.battle, ctx.session, proj.sourceId)
    : 0;
}

function resolveFallingImpact(
  ctx: AbilityEngineContext,
  proj: Extract<ActiveProjectile, { kind: 'falling' }>,
): void {
  const targetIds: EntityId[] = [];
  for (const [id, entity] of ctx.battle.entities) {
    if (entity.kind !== 'enemy') continue;
    if (entity.lane !== proj.impactCell.row || Math.floor(entity.position) !== proj.impactCell.column) {
      continue;
    }
    const cState = ctx.combat.entities.get(id);
    if (cState && cState.hp > 0) targetIds.push(id);
  }
  targetIds.sort(compareEntityIds);
  if (targetIds.length === 0) return;

  const sourceAttackDamage = proj.applyStatus?.kind === 'burn'
    ? resolveProjectileBurnSourceDamage(ctx, proj)
    : 0;

  for (const enemyId of targetIds) {
    const res = applyDamagePipeline(ctx, enemyId, proj.damage, {
      damageType: proj.damageType,
      armorPiercing: proj.armorPiercing,
      shieldPiercing: proj.shieldPiercing,
    });
    if (res.hitConfirmed && proj.applyStatus) {
      applyStatusToTarget(
        ctx,
        enemyId,
        proj.sourceId,
        proj.abilityId,
        proj.applyStatus,
        sourceAttackDamage,
      );
    }
  }
}

function fireCadenceShot(
  ctx: AbilityEngineContext,
  ownerId: EntityId,
  abilityId: string,
  effectIndex: number,
  lockedCenterCell?: Cell,
): boolean {
  const ownerEntity = ctx.battle.entities.get(ownerId);
  const ownerCombat = ctx.combat.entities.get(ownerId);
  if (!ownerEntity || ownerEntity.kind !== 'defender' || !ownerCombat || ownerCombat.hp <= 0) {
    return false;
  }
  const ability = ctx.abilitySession.abilitiesById[abilityId];
  const effect = ability?.effects[effectIndex];
  const ownerDef = ctx.session.defendersById[ownerEntity.definitionId];
  if (!ability || !effect || !ownerDef) return false;

  switch (effect.kind) {
    case 'multihit-projectile': {
      const targetId = selectDefenderTarget(
        ctx.battle,
        ctx.combat,
        ctx.session,
        ownerId,
        ownerEntity.cell,
        ownerDef,
      );
      if (targetId === null && ability.requiresTarget) return false;
      const attackDamage = getDefenderAttackDamage(ctx.battle, ctx.session, ownerId);
      spawnLaneProjectile(
        ctx,
        ownerId,
        abilityId,
        ownerEntity.cell.row,
        ownerEntity.cell.column,
        attackDamage,
        effect,
      );
      return true;
    }
    case 'multihit-melee': {
      const effectiveDef = effect.range !== undefined ? { ...ownerDef, attackRange: effect.range } : ownerDef;
      const targetId = selectDefenderTarget(
        ctx.battle,
        ctx.combat,
        ctx.session,
        ownerId,
        ownerEntity.cell,
        effectiveDef,
      );
      if (targetId === null) return false;
      const attackDamage = getDefenderAttackDamage(ctx.battle, ctx.session, ownerId);
      const res = applyDamagePipeline(ctx, targetId, attackDamage * effect.damageMultiplier, {
        damageType: effect.damageType,
        armorPiercing: effect.armorPiercing,
        shieldPiercing: effect.shieldPiercing,
      });
      if (res.hitConfirmed && effect.applyStatus) {
        applyStatusToTarget(
          ctx,
          targetId,
          ownerId,
          abilityId,
          effect.applyStatus,
          attackDamage,
        );
      }
      return true;
    }
    case 'multihit-falling-area': {
      let impactCell: Cell;
      if (effect.sameLaneOnly) {
        let closestSameLane: { lane: number; position: number; id: EntityId } | null = null;
        for (const [id, entity] of ctx.battle.entities) {
          if (entity.kind !== 'enemy' || entity.lane !== ownerEntity.cell.row) continue;
          const cState = ctx.combat.entities.get(id);
          if (!cState || cState.hp <= 0) continue;
          if (
            !closestSameLane ||
            entity.position < closestSameLane.position ||
            (entity.position === closestSameLane.position && id < closestSameLane.id)
          ) {
            closestSameLane = { lane: entity.lane, position: entity.position, id };
          }
        }
        if (!closestSameLane) {
          if (ability.requiresTarget) return false;
          impactCell = {
            row: ownerEntity.cell.row,
            column: clampColumn(ownerEntity.cell.column + 3),
          };
        } else {
          impactCell = { row: closestSameLane.lane, column: clampColumn(Math.floor(closestSameLane.position)) };
        }
      } else {
        const anyEnemy = findClosestLivingEnemy(ctx.battle, ctx.combat);
        if (!anyEnemy) {
          if (ability.requiresTarget) return false;
          impactCell = lockedCenterCell ?? {
            row: ownerEntity.cell.row,
            column: clampColumn(ownerEntity.cell.column + 3),
          };
        } else {
          const center = lockedCenterCell ?? { row: anyEnemy.lane, column: anyEnemy.column };
          const inAreaEnemy = findClosestLivingEnemy(ctx.battle, ctx.combat, {
            center,
            radius: effect.radius,
          });
          impactCell = inAreaEnemy
            ? { row: inAreaEnemy.lane, column: inAreaEnemy.column }
            : { row: center.row, column: center.column };
        }
      }

      const attackDamage = getDefenderAttackDamage(ctx.battle, ctx.session, ownerId);
      const travelTicks = ticksFromSeconds(effect.travelSeconds, ctx.abilitySession.rate);
      const fallingProj: Extract<ActiveProjectile, { kind: 'falling' }> = {
        projectileId: ctx.battle.abilities!.nextEffectId++,
        kind: 'falling',
        sourceId: ownerId,
        abilityId,
        impactCell,
        remainingTravelTicks: travelTicks,
        damage: attackDamage * effect.damageMultiplier,
        damageType: effect.damageType,
        armorPiercing: Boolean(effect.armorPiercing),
        shieldPiercing: Boolean(effect.shieldPiercing),
        ...(effect.applyStatus ? { applyStatus: { ...effect.applyStatus } } : {}),
      };
      if (travelTicks === 0) {
        resolveFallingImpact(ctx, fallingProj);
      } else {
        ctx.battle.abilities!.projectiles.push(fallingProj);
      }
      return true;
    }
    default:
      return false;
  }
}

function scaleAttachedStatus(status: AttachedStatusSpec, scale: number): AttachedStatusSpec {
  if (scale === 1) return status;
  switch (status.kind) {
    case 'buff':
      return {
        ...status,
        attackSpeedBonusPct: status.attackSpeedBonusPct * scale,
        attackDamageBonusPct: status.attackDamageBonusPct * scale,
      };
    case 'thorns':
      return { ...status, reflectPct: status.reflectPct * scale };
    case 'vulnerable':
      return { ...status, damageTakenBonusPct: status.damageTakenBonusPct * scale };
    case 'freeze':
    case 'stun':
    case 'root':
    case 'slow':
    case 'charted':
    case 'blast-forge':
    case 'smithing':
    case 'volley':
      return { ...status, durationSeconds: Math.max(0.1, status.durationSeconds * scale) };
    default:
      return status;
  }
}

function scaleEchoEffect(effect: AbilityEffectDefinition, scale: number): AbilityEffectDefinition {
  if (scale === 1) return effect;
  switch (effect.kind) {
    case 'instant-damage':
      return {
        ...effect,
        ...(effect.applyStatus ? { applyStatus: scaleAttachedStatus(effect.applyStatus, scale) } : {}),
        ...(effect.applyStatuses
          ? { applyStatuses: effect.applyStatuses.map(s => scaleAttachedStatus(s, scale)) }
          : {}),
      };
    case 'projectile':
      return {
        ...effect,
        ...(effect.targetMaxHpBonusPct !== undefined
          ? { targetMaxHpBonusPct: effect.targetMaxHpBonusPct * scale }
          : {}),
        ...(effect.applyStatus ? { applyStatus: scaleAttachedStatus(effect.applyStatus, scale) } : {}),
        ...(effect.applyStatuses
          ? { applyStatuses: effect.applyStatuses.map(s => scaleAttachedStatus(s, scale)) }
          : {}),
      };
    case 'status':
      return { ...effect, status: scaleAttachedStatus(effect.status, scale) };
    case 'stone-wall':
      return {
        ...effect,
        maxHp: Math.max(1, Math.round(effect.maxHp * scale)),
        durationSeconds: Math.max(0.1, effect.durationSeconds * scale),
      };
    case 'cloud':
      return { ...effect, allyHealPerPulse: effect.allyHealPerPulse * scale };
    case 'cauldron-dip':
      return {
        ...effect,
        shieldMaxHpPct: effect.shieldMaxHpPct * scale,
        paddedRefill: effect.paddedRefill * scale,
      };
    case 'vine-patch':
      return {
        ...effect,
        durationSeconds: Math.max(0.1, effect.durationSeconds * scale),
        rootSeconds: Math.max(0.1, effect.rootSeconds * scale),
      };
    case 'redirect':
      return { ...effect, durationSeconds: Math.max(0.1, effect.durationSeconds * scale) };
    default:
      return effect;
  }
}

function executeImmediateEffect(
  ctx: AbilityEngineContext,
  ownerId: EntityId,
  ownerCell: Cell,
  ownerMaxHp: number,
  ability: AbilityDefinition,
  effect: AbilityEffectDefinition,
  effectIndex: number,
  activationId: bigint,
  attackDamage: number,
  targetCell?: Cell,
): void {
  const abilities = ctx.battle.abilities!;

  switch (effect.kind) {
    case 'instant-damage': {
      let targets: EntityId[];
      switch (effect.scope) {
        case 'same-lane-enemies':
          targets = listLivingEnemyIds(ctx.battle, ctx.combat, ownerCell.row);
          break;
        case 'same-lane-enemies-ahead':
          targets = listLivingEnemyIdsAhead(ctx.battle, ctx.combat, ownerCell);
          break;
        case 'all-enemies':
          targets = listLivingEnemyIds(ctx.battle, ctx.combat);
          break;
        case 'area-3x3-self':
          targets = listLivingEnemyIdsInArea(ctx.battle, ctx.combat, ownerCell, effect.radius ?? 1);
          break;
        case 'front-3-cells':
          targets = listLivingEnemyIdsInFrontCells(
            ctx.battle,
            ctx.combat,
            ownerCell,
            effect.frontCells ?? 3,
          );
          break;
        case 'first-enemy-per-lane':
          targets = listFirstEnemyPerLane(ctx.battle, ctx.combat);
          break;
        case 'highest-hp-same-lane': {
          const topId = findHighestHpEnemyInLane(ctx.battle, ctx.combat, ownerCell.row);
          targets = topId !== null ? [topId] : [];
          break;
        }
      }
      const statusesToApply: AttachedStatusSpec[] = [];
      if (effect.applyStatus) statusesToApply.push(effect.applyStatus);
      if (effect.applyStatuses) statusesToApply.push(...effect.applyStatuses);

      for (const enemyId of targets) {
        let multiplier = effect.damageMultiplier;
        if (
          effect.bonusDamageMultiplierIfChilled !== undefined &&
          isEnemyChilled(ctx.battle.abilities, enemyId)
        ) {
          multiplier += effect.bonusDamageMultiplierIfChilled;
        }
        if (
          effect.bonusDamageMultiplierIfBurnOrFreeze !== undefined &&
          isEnemyBurnOrFrozen(ctx.battle.abilities, enemyId)
        ) {
          multiplier += effect.bonusDamageMultiplierIfBurnOrFreeze;
        }
        const rawDamage = attackDamage * multiplier;
        const res = applyDamagePipeline(ctx, enemyId, rawDamage, {
          damageType: effect.damageType,
          armorPiercing: effect.armorPiercing,
          shieldPiercing: effect.shieldPiercing,
        });
        if (res.hitConfirmed && statusesToApply.length > 0) {
          for (const statusSpec of statusesToApply) {
            applyStatusToTarget(
              ctx,
              enemyId,
              ownerId,
              ability.id,
              statusSpec,
              attackDamage,
            );
          }
        }
      }
      return;
    }
    case 'status': {
      let targets: EntityId[];
      switch (effect.scope) {
        case 'self':
          targets = [ownerId];
          break;
        case 'same-lane-enemies':
          targets = listLivingEnemyIds(ctx.battle, ctx.combat, ownerCell.row);
          break;
        case 'same-lane-enemies-ahead':
          targets = listLivingEnemyIdsAhead(ctx.battle, ctx.combat, ownerCell);
          break;
        case 'all-enemies':
          targets = listLivingEnemyIds(ctx.battle, ctx.combat);
          break;
        case 'area-3x3-self':
          targets = listLivingEnemyIdsInArea(ctx.battle, ctx.combat, ownerCell, effect.radius ?? 1);
          break;
        case 'front-3-cells':
          targets = listLivingEnemyIdsInFrontCells(
            ctx.battle,
            ctx.combat,
            ownerCell,
            effect.frontCells ?? 3,
          );
          break;
        case 'first-enemy-per-lane':
          targets = listFirstEnemyPerLane(ctx.battle, ctx.combat);
          break;
        case 'highest-hp-same-lane': {
          const topId = findHighestHpEnemyInLane(ctx.battle, ctx.combat, ownerCell.row);
          targets = topId !== null ? [topId] : [];
          break;
        }
        case 'ally-3x3':
          targets = listLivingAllyIdsInRadius(ctx.battle, ctx.combat, ownerCell, effect.radius ?? 1);
          break;
      }
      for (const targetId of targets) {
        applyStatusToTarget(
          ctx,
          targetId,
          ownerId,
          ability.id,
          effect.status,
          attackDamage,
        );
      }
      return;
    }
    case 'shield': {
      const maxAmount = ownerMaxHp * effect.shieldMaxHpPct;
      if (!Number.isFinite(maxAmount) || maxAmount <= 0) throw new RangeError('Invalid shield amount');
      const frontSlowZone =
        effect.frontSlowZone && ownerCell.column + 1 < BATTLEFIELD_COLUMNS
          ? {
              row: ownerCell.row,
              column: ownerCell.column + 1,
              slowPct: effect.frontSlowZone.slowPct,
              residualDurationTicks: ticksFromSeconds(
                effect.frontSlowZone.residualDurationSeconds,
                ctx.abilitySession.rate,
              ),
            }
          : undefined;
      const existing = abilities.shields.find(
        shield => shield.ownerId === ownerId && shield.abilityId === ability.id,
      );
      if (existing) {
        existing.amount = maxAmount;
        existing.maxAmount = maxAmount;
        existing.frontSlowZone = frontSlowZone;
      } else {
        abilities.shields.push({
          shieldId: abilities.nextEffectId++,
          creationOrder: abilities.nextShieldOrder++,
          ownerId,
          abilityId: ability.id,
          amount: maxAmount,
          maxAmount,
          ...(frontSlowZone ? { frontSlowZone } : {}),
        });
      }
      if (frontSlowZone) syncGlacialSlowZones(ctx.battle, ctx.combat);
      return;
    }
    case 'echo-of-knowledge': {
      // Replay the latest recorded ally ability from the Librarian's cell scaled by echoPowerScale (default 1).
      const last = abilities.lastEcho;
      const replay = last ? ctx.abilitySession.abilitiesById[last.abilityId] : undefined;
      if (last && replay) {
        const powerScale = effect.echoPowerScale ?? 1;
        const scaledOwnerMaxHp = ownerMaxHp * powerScale;
        const scaledAttackDamage = last.attackDamage * powerScale;
        for (let i = 0; i < replay.effects.length; i++) {
          executeImmediateEffect(
            ctx,
            ownerId,
            ownerCell,
            scaledOwnerMaxHp,
            replay,
            scaleEchoEffect(replay.effects[i], powerScale),
            i,
            activationId,
            scaledAttackDamage,
          );
        }
        return;
      }
      // Default: pages fly at the lane's Enemy closest to base.
      let target: EntityId | null = null;
      let targetPosition = Infinity;
      for (const enemyId of listLivingEnemyIds(ctx.battle, ctx.combat, ownerCell.row)) {
        const e = ctx.battle.entities.get(enemyId);
        if (e?.kind === 'enemy' && e.position < targetPosition) {
          targetPosition = e.position;
          target = enemyId;
        }
      }
      if (target === null) return;
      for (let page = 0; page < effect.defaultPages; page++) {
        applyDamagePipeline(ctx, target, attackDamage * effect.defaultDamageMultiplier, { damageType: 'physical' });
      }
      return;
    }
    case 'hunt-strike': {
      const topId = findHighestHpEnemyInLane(ctx.battle, ctx.combat, ownerCell.row);
      if (topId === null) return;
      const top = ctx.battle.entities.get(topId);
      if (!top || top.kind !== 'enemy') return;
      const rawDamage = attackDamage * effect.damageMultiplier;
      const targets = listLivingEnemyIds(ctx.battle, ctx.combat, top.lane).filter(id => {
        const e = ctx.battle.entities.get(id);
        return e?.kind === 'enemy' && Math.abs(e.position - top.position) <= effect.splashCells;
      });
      for (const enemyId of targets) {
        const res = applyDamagePipeline(ctx, enemyId, rawDamage, { damageType: 'physical' });
        if (res.hitConfirmed && (ctx.combat.entities.get(enemyId)?.hp ?? 1) <= 0) {
          grantBloodthirstStack(ctx.battle, ctx.session, ownerId);
        }
      }
      return;
    }
    case 'butcher-return': {
      // Two passes over the lane; a dead Enemy is skipped by primeCutHit, and no bounce happens here.
      const rawDamage = attackDamage * effect.damageMultiplier;
      for (let pass = 0; pass < 2; pass++) {
        for (const enemyId of listLivingEnemyIds(ctx.battle, ctx.combat, ownerCell.row)) {
          primeCutHit(ctx, ownerId, enemyId, rawDamage);
        }
      }
      return;
    }
    case 'wool-avalanche': {
      // Shepherd: Enemies at or ahead of the caster in its lane. The nearest-to-spawn Enemy moves first so
      // pushed Enemies never overlap the ones behind them.
      const ids = listLivingEnemyIdsAhead(ctx.battle, ctx.combat, ownerCell);
      const positionOf = (id: EntityId): number => {
        const entity = ctx.battle.entities.get(id);
        return entity?.kind === 'enemy' ? entity.position : Number.NEGATIVE_INFINITY;
      };
      ids.sort((a, b) => positionOf(b) - positionOf(a));
      for (const enemyId of ids) {
        const enemy = ctx.battle.entities.get(enemyId);
        if (!enemy || enemy.kind !== 'enemy') continue;
        const enemyDef = ctx.session.enemiesById[enemy.definitionId];
        if (enemyDef?.knockbackResistant) {
          applyDamagePipeline(ctx, enemyId, attackDamage * effect.bossDamageMultiplier, { damageType: 'physical' });
          continue;
        }
        applyDamagePipeline(ctx, enemyId, attackDamage * effect.damageMultiplier, { damageType: 'physical' });
        const cState = ctx.combat.entities.get(enemyId);
        if (!cState || cState.hp <= 0) continue;
        // Stops at the lane's end column or in front of the first Stone Wall ahead of it.
        let limit = Math.min(enemy.position + effect.pushCells, effect.endColumn);
        for (const wall of abilities.walls) {
          if (wall.lane === enemy.lane && wall.hp > 0 && wall.column >= enemy.position) {
            limit = Math.min(limit, wall.column);
          }
        }
        if (limit <= enemy.position) continue;
        // A pushed Enemy's fishing line snaps.
        filterInPlace(abilities.statuses, s => !(s.kind === 'hooked' && s.targetEntityId === enemyId));
        ctx.battle.entities.set(enemyId, { ...enemy, position: limit });
        cState.moveAnchorX = limit;
        cState.movedTicks = 0;
        cState.displacedTicks = 1;
      }
      return;
    }
    case 'stone-wall': {
      // Mason: a standing wall is refilled and refreshed instead of placing a new column.
      const standing = abilities.walls.filter(w => w.ownerId === ownerId);
      const lifetimeTicks = ticksFromSeconds(effect.durationSeconds, ctx.abilitySession.rate);
      if (standing.length > 0) {
        for (const wall of standing) {
          wall.maxHp = effect.maxHp;
          wall.hp = effect.maxHp;
          wall.remainingTicks = lifetimeTicks;
        }
        return;
      }
      const column = findFreeWallColumn(ctx.battle, ctx.combat, ownerCell);
      if (column === null) return;
      for (let lane = 0; lane < BATTLEFIELD_ROWS; lane++) {
        if (ctx.battle.occupancy[cellIndex({ row: lane, column })] !== null) continue;
        if (isEnemyStandingIn(ctx.battle, ctx.combat, lane, column)) continue;
        abilities.walls.push({
          wallId: abilities.nextEffectId++,
          ownerId,
          abilityId: ability.id,
          lane,
          column,
          hp: effect.maxHp,
          maxHp: effect.maxHp,
          remainingTicks: lifetimeTicks,
        });
      }
      return;
    }
    case 'cloud': {
      const lifetimeTicks = ticksFromSeconds(effect.durationSeconds, ctx.abilitySession.rate);
      const pulseTicks = ticksFromSeconds(effect.pulseIntervalSeconds, ctx.abilitySession.rate);
      abilities.clouds.push({
        cloudId: abilities.nextEffectId++,
        ownerId,
        abilityId: ability.id,
        lane: ownerCell.row,
        centerColumn: Math.min(BATTLEFIELD_COLUMNS, ownerCell.column + effect.forwardCells),
        allyHealPerPulse: effect.allyHealPerPulse,
        enemyDamageMultiplier: effect.enemyDamageMultiplier,
        pulseIntervalTicks: pulseTicks,
        pulseTicksRemaining: pulseTicks,
        remainingTicks: lifetimeTicks,
      });
      return;
    }
    case 'cauldron-dip': {
      // Leatherworker's own Padded Layer config supplies the decay rule for shields it refills here.
      const ownerEntity = ctx.battle.entities.get(ownerId);
      const paddedCfg = ownerEntity?.kind === 'defender'
        ? ctx.session.defendersById[ownerEntity.definitionId]?.paddedLayer
        : undefined;
      const rate = ctx.abilitySession.rate;
      const pauseTicks = ticksFromSeconds(effect.decayPauseSeconds, rate);
      for (const allyId of livingDefendersInArea(ctx.battle, ctx.combat, ownerCell, 1)) {
        const allyMaxHp = ctx.combat.entities.get(allyId)!.maxHp;
        const dipAmount = allyMaxHp * effect.shieldMaxHpPct;
        abilities.shields.push({
          shieldId: abilities.nextEffectId++,
          creationOrder: abilities.nextShieldOrder++,
          ownerId: allyId,
          abilityId: ability.id,
          amount: dipAmount,
          maxAmount: dipAmount,
          expiresInTicks: ticksFromSeconds(effect.durationSeconds, rate),
        });
        if (!paddedCfg) continue;
        const existing = findPaddedShield(abilities, allyId);
        if (existing) {
          existing.amount = effect.paddedRefill;
          existing.maxAmount = effect.paddedRefill;
          existing.decayPausedTicks = pauseTicks;
          existing.decay = paddedDecayFor(paddedCfg, rate);
        } else if (effect.paddedRefill > 0) {
          abilities.shields.push({
            shieldId: abilities.nextEffectId++,
            creationOrder: abilities.nextShieldOrder++,
            ownerId: allyId,
            abilityId: PADDED_LAYER_ABILITY_ID,
            amount: effect.paddedRefill,
            maxAmount: effect.paddedRefill,
            decayPausedTicks: pauseTicks,
            decay: paddedDecayFor(paddedCfg, rate),
          });
        }
      }
      return;
    }
    case 'vine-patch': {
      // Harvest Growth: one patch per lane, one cell toward base from the lane's first (closest-to-base)
      // Enemy. Lanes without Enemies use column 6. The design's random 0-1 cell offset is not applied
      // because the ability context carries no RNG (deferred; see T-16 plan).
      const lifetimeTicks = ticksFromSeconds(effect.durationSeconds, ctx.abilitySession.rate);
      for (let lane = 0; lane < BATTLEFIELD_ROWS; lane++) {
        let first: { position: number } | null = null;
        for (const entity of ctx.battle.entities.values()) {
          if (entity.kind !== 'enemy' || entity.lane !== lane) continue;
          if ((ctx.combat.entities.get(entity.id)?.hp ?? 0) <= 0) continue;
          if (first === null || entity.position < first.position) first = entity;
        }
        const column = first === null ? 6 : Math.max(0, Math.floor(first.position) - 1);
        abilities.vinePatches.push({
          patchId: abilities.nextEffectId++,
          ownerId,
          abilityId: ability.id,
          lane,
          column,
          rootSeconds: effect.rootSeconds,
          remainingTicks: lifetimeTicks,
          rootedEnemyIds: [],
        });
      }
      return;
    }
    case 'pull': {
      // Deep Sea Catch: closest-to-base Enemies across all lanes, nearest-first (position, then id).
      const candidates = [...ctx.battle.entities.values()]
        .flatMap(entity =>
          entity.kind === 'enemy' && (ctx.combat.entities.get(entity.id)?.hp ?? 0) > 0 ? [entity] : [],
        )
        .sort((a, b) => a.position - b.position || compareEntityIds(a.id, b.id))
        .slice(0, effect.count);
      const lane = ownerCell.row;
      let column = ownerCell.column + effect.anchorColumnOffset;
      for (const enemy of candidates) {
        // Next free cell toward spawn; beyond the grid the pull uses the off-grid column 10.
        // Walls (T-16 Mason) are not valid landing cells either.
        while (
          column < BATTLEFIELD_COLUMNS &&
          (ctx.battle.occupancy[cellIndex({ row: lane, column })] !== null ||
            isCellWalled(abilities, { row: lane, column }))
        ) {
          column++;
        }
        const position = Math.min(column, BATTLEFIELD_COLUMNS) + 0.5;
        ctx.battle.entities.set(enemy.id, { ...enemy, lane, position } as typeof enemy);
        const enemyCombat = ctx.combat.entities.get(enemy.id)!;
        enemyCombat.moveAnchorX = position;
        enemyCombat.movedTicks = 0;
        column++;

        const res = applyDamagePipeline(ctx, enemy.id, attackDamage * effect.damageMultiplier, {
          damageType: effect.damageType,
        });
        if (res.hitConfirmed) {
          abilities.statuses.push({
            statusId: abilities.nextEffectId++,
            version: 1,
            targetEntityId: enemy.id,
            sourceEntityId: ownerId,
            abilityId: ability.id,
            kind: 'hooked',
            remainingTicks: ticksFromSeconds(effect.hookedSeconds, ctx.abilitySession.rate),
          });
        }
      }
      return;
    }
    case 'redirect': {
      const durationTicks = ticksFromSeconds(effect.durationSeconds, ctx.abilitySession.rate);
      const existing = abilities.redirects.find(
        redirect => redirect.ownerId === ownerId && redirect.abilityId === ability.id,
      );
      if (existing) {
        existing.radius = effect.radius;
        existing.redirectSharePct = effect.redirectSharePct;
        existing.remainingTicks = durationTicks;
      } else {
        abilities.redirects.push({
          redirectId: abilities.nextEffectId++,
          ownerId,
          abilityId: ability.id,
          radius: effect.radius,
          redirectSharePct: effect.redirectSharePct,
          remainingTicks: durationTicks,
        });
      }
      return;
    }
    case 'projectile':
      spawnLaneProjectile(
        ctx,
        ownerId,
        ability.id,
        ownerCell.row,
        ownerCell.column,
        attackDamage,
        effect,
      );
      return;
    case 'multihit-projectile':
    case 'multihit-melee':
    case 'multihit-falling-area': {
      let lockedCenterCell: Cell | undefined;
      if (effect.kind === 'multihit-falling-area' && !effect.sameLaneOnly) {
        if (targetCell) {
          lockedCenterCell = { row: targetCell.row, column: targetCell.column };
        } else {
          const anchor = findClosestLivingEnemy(ctx.battle, ctx.combat);
          if (anchor) {
            lockedCenterCell = { row: anchor.lane, column: anchor.column };
          } else if (!ability.requiresTarget) {
            lockedCenterCell = { row: ownerCell.row, column: clampColumn(ownerCell.column + 3) };
          }
        }
      }
      const intervalTicks = Math.max(
        1,
        ticksFromSeconds(effect.intervalSeconds, ctx.abilitySession.rate),
      );
      const fired = fireCadenceShot(ctx, ownerId, ability.id, effectIndex, lockedCenterCell);
      if (fired && effect.count > 1) {
        const cadence: ActiveMultihitCadence = {
          activationId,
          ownerId,
          abilityId: ability.id,
          effectIndex,
          status: 'ACTIVE',
          remainingShots: effect.count - 1,
          shotIndex: 1,
          intervalTicks,
          nextShotRemainingTicks: intervalTicks,
          ...(lockedCenterCell ? { lockedCenterCell } : {}),
        };
        abilities.cadences.push(cadence);
      }
      return;
    }
    case 'resource-burst':
      if (ctx.spawnResourceBurst) {
        ctx.spawnResourceBurst(
          ownerCell,
          ownerId,
          effect.amount,
          effect.itemCount,
          effect.spawnAsItems,
        );
      } else if (ctx.battle.resources) {
        ctx.battle.resources.energy = count(ctx.battle.resources.energy + effect.amount);
      }
      return;
  }
}

function rejectAbility(
  abilities: AbilityState,
  eventId: string,
  reason: AbilityValidationReason,
  defenderId?: EntityId,
  abilityId?: string,
): void {
  abilities.outcome = {
    eventId,
    status: 'REJECTED',
    reason,
    ...(defenderId !== undefined ? { defenderId } : {}),
    ...(abilityId !== undefined ? { abilityId } : {}),
  };
}

/** Validate and execute an `activate-ability` command atomically inside staged transaction state. */
export function applyAbilityCommand(
  ctx: AbilityEngineContext,
  command: AbilityCommand,
  eventId: string,
  enqueueReward: EnqueueReward,
): void {
  const { battle, combat, session, abilitySession } = ctx;
  if (battle.resources?.terminal || combat.terminal) return;

  const abilities = battle.abilities;
  if (!abilities) throw new Error('Ability state unavailable');
  if (!command || command.type !== 'activate-ability') throw new TypeError('Unknown ability command');

  if (typeof command.defenderId !== 'bigint' || command.defenderId < 0n) {
    rejectAbility(abilities, eventId, 'invalid-owner');
    return;
  }

  const ownerEntity = battle.entities.get(command.defenderId);
  if (!ownerEntity || ownerEntity.kind !== 'defender') {
    rejectAbility(abilities, eventId, 'invalid-owner', command.defenderId);
    return;
  }

  const ownerCombat = combat.entities.get(command.defenderId);
  if (!ownerCombat || ownerCombat.hp <= 0) {
    rejectAbility(abilities, eventId, 'owner-dead', command.defenderId);
    return;
  }

  const ability = abilitySession.abilitiesByDefenderId[ownerEntity.definitionId];
  if (!ability) {
    rejectAbility(abilities, eventId, 'ability-unavailable', command.defenderId);
    return;
  }

  if (!ability.allowWhileDisabled && isUnitDisabled(abilities, command.defenderId)) {
    rejectAbility(abilities, eventId, 'owner-disabled', command.defenderId, ability.id);
    return;
  }

  if (!command.ignoreCooldown && (abilities.cooldowns.get(command.defenderId) ?? 0) > 0) {
    rejectAbility(abilities, eventId, 'on-cooldown', command.defenderId, ability.id);
    return;
  }

  if (ability.powerCrystalCost > 0) {
    if (!battle.resources) throw new Error('Resource state unavailable');
    if (battle.resources.crystals < ability.powerCrystalCost) {
      rejectAbility(abilities, eventId, 'insufficient-crystals', command.defenderId, ability.id);
      return;
    }
  }

  if (command.targetCell !== undefined && !isValidGridCell(command.targetCell)) {
    rejectAbility(abilities, eventId, 'invalid-target-cell', command.defenderId, ability.id);
    return;
  }

  const ownerDef = session.defendersById[ownerEntity.definitionId];
  if (!ownerDef) throw new TypeError(`Unknown defender combat definition: ${ownerEntity.definitionId}`);

  if (
    ability.requiresTarget &&
    !hasEligibleTarget(ctx, command.defenderId, ownerEntity.cell, ownerDef, ability)
  ) {
    rejectAbility(abilities, eventId, 'no-target', command.defenderId, ability.id);
    return;
  }

  if (ability.powerCrystalCost > 0) {
    battle.resources!.crystals -= ability.powerCrystalCost;
  }

  const cooldownTicks = abilitySession.cooldownTicksById[ability.id];
  if (!command.ignoreCooldown && cooldownTicks > 0) {
    abilities.cooldowns.set(command.defenderId, cooldownTicks);
  }

  const activationId = abilities.nextEffectId++;
  const attackDamage = getDefenderAttackDamage(battle, session, command.defenderId);
  recordAllyActivation(ctx, command.defenderId, ability.id, attackDamage);

  for (let i = 0; i < ability.effects.length; i++) {
    executeImmediateEffect(
      ctx,
      command.defenderId,
      ownerEntity.cell,
      ownerCombat.maxHp,
      ability,
      ability.effects[i],
      i,
      activationId,
      attackDamage,
      command.targetCell,
    );
  }

  resolveCombatDeaths(battle, combat, enqueueReward);
  abilities.outcome = {
    eventId,
    status: 'APPLIED',
    defenderId: command.defenderId,
    abilityId: ability.id,
    activationId,
  };
}

function advanceCadences(ctx: AbilityEngineContext): void {
  const abilities = ctx.battle.abilities!;
  filterInPlace(abilities.cadences, cadence => {
    const ownerEntity = ctx.battle.entities.get(cadence.ownerId);
    const ownerCombat = ctx.combat.entities.get(cadence.ownerId);
    if (!ownerEntity || ownerEntity.kind !== 'defender' || !ownerCombat || ownerCombat.hp <= 0) {
      return false;
    }
    if (isUnitDisabled(abilities, cadence.ownerId)) {
      cadence.status = 'PAUSED';
      return true;
    }
    cadence.status = 'ACTIVE';
    cadence.nextShotRemainingTicks -= 1;
    if (cadence.nextShotRemainingTicks > 0) return true;

    const fired = fireCadenceShot(
      ctx,
      cadence.ownerId,
      cadence.abilityId,
      cadence.effectIndex,
      cadence.lockedCenterCell,
    );
    if (!fired) return false;

    cadence.remainingShots -= 1;
    cadence.shotIndex += 1;
    if (cadence.remainingShots <= 0) return false;

    cadence.nextShotRemainingTicks = cadence.intervalTicks;
    return true;
  });
}

type LaneProjectile = Extract<ActiveProjectile, { kind: 'lane' }>;

function applyLaneProjectileHits(
  ctx: ProjectileCrossingContext,
  proj: LaneProjectile,
  candidates: readonly { readonly id: EntityId }[],
): boolean {
  if (candidates.length === 0) return true;
  const statusesToApply: AttachedStatusSpec[] = [];
  if (proj.applyStatus) statusesToApply.push(proj.applyStatus);
  if (proj.applyStatuses) statusesToApply.push(...proj.applyStatuses);
  const burnSourceDamage = statusesToApply.some(status => status.kind === 'burn')
    ? resolveProjectileBurnSourceDamage(ctx, proj)
    : 0;

  for (const candidate of candidates) {
    proj.hitEnemyIds.add(candidate.id);
    const targetCombat = ctx.combat.entities.get(candidate.id);
    const bonusMaxHpDamage =
      proj.targetMaxHpBonusPct !== undefined && targetCombat
        ? targetCombat.maxHp * proj.targetMaxHpBonusPct
        : 0;
    const res = applyDamagePipeline(ctx, candidate.id, proj.damage + bonusMaxHpDamage, {
      damageType: proj.damageType,
      armorPiercing: proj.armorPiercing,
      shieldPiercing: proj.shieldPiercing,
    });
    if (res.hitConfirmed && statusesToApply.length > 0) {
      for (const statusSpec of statusesToApply) {
        applyStatusToTarget(
          ctx,
          candidate.id,
          proj.sourceId,
          proj.abilityId,
          statusSpec,
          burnSourceDamage,
        );
      }
    }
    if (!proj.pierce) return false;
  }
  return true;
}

/** Resolve swept crossings when moving Enemies step left across active lane projectiles. */
export function resolvePostMoveProjectileCrossings(
  ctx: ProjectileCrossingContext,
  movedEnemies: readonly MovedEnemyStep[],
): void {
  const abilities = ctx.battle.abilities;
  if (!abilities || abilities.projectiles.length === 0 || movedEnemies.length === 0) return;

  filterInPlace(abilities.projectiles, proj => {
    if (proj.kind !== 'lane') return true;

    const candidates: { id: EntityId; oldX: number }[] = [];
    for (const moved of movedEnemies) {
      if (moved.lane !== proj.lane || proj.hitEnemyIds.has(moved.id)) continue;
      if (!(moved.newX <= proj.x && proj.x < moved.oldX)) continue;
      const cState = ctx.combat.entities.get(moved.id);
      if (cState && cState.hp > 0) candidates.push({ id: moved.id, oldX: moved.oldX });
    }
    candidates.sort((a, b) => a.oldX - b.oldX || compareEntityIds(a.id, b.id));

    return applyLaneProjectileHits(ctx, proj, candidates);
  });
}

function advanceProjectiles(ctx: AbilityEngineContext): void {
  const abilities = ctx.battle.abilities!;
  filterInPlace(abilities.projectiles, proj => {
    if (proj.kind === 'falling') {
      proj.remainingTravelTicks -= 1;
      if (proj.remainingTravelTicks > 0) return true;
      resolveFallingImpact(ctx, proj);
      return false;
    }

    const prevX = proj.x;
    const nextX = prevX + proj.speedPerTick;
    proj.x = nextX;

    const candidates: { id: EntityId; position: number }[] = [];
    for (const [id, entity] of ctx.battle.entities) {
      if (entity.kind !== 'enemy' || entity.lane !== proj.lane || proj.hitEnemyIds.has(id)) continue;
      if (entity.position < prevX || entity.position > nextX) continue;
      const cState = ctx.combat.entities.get(id);
      if (cState && cState.hp > 0) candidates.push({ id, position: entity.position });
    }
    candidates.sort((a, b) => a.position - b.position || compareEntityIds(a.id, b.id));

    if (!applyLaneProjectileHits(ctx, proj, candidates)) return false;

    return nextX <= BATTLEFIELD_COLUMNS;
  });
}

function advanceStatuses(ctx: AbilityEngineContext): void {
  const abilities = ctx.battle.abilities!;
  filterInPlace(abilities.statuses, status => {
    if (status.isZoneDerived) return true;
    status.remainingTicks -= 1;

    if (status.kind === 'bleed') {
      status.burnNextTickRemaining = (status.burnNextTickRemaining ?? 1) - 1;
      if (status.burnNextTickRemaining <= 0) {
        const targetCombat = ctx.combat.entities.get(status.targetEntityId);
        if (targetCombat && targetCombat.hp > 0) {
          // Moving (walking, or just pushed by Wool Avalanche) doubles the whole tick; Armor does not reduce it.
          const moving = (targetCombat.movedTicks ?? 0) > 0 || (targetCombat.displacedTicks ?? 0) > 0;
          const multiplier = moving ? (status.bleedMovingMultiplier ?? 1) : 1;
          const amount = (status.bleedStacks ?? 0) * (status.bleedDamagePerStack ?? 0) * multiplier;
          applyDamagePipeline(ctx, status.targetEntityId, amount, {
            damageType: 'physical',
            armorPiercing: true,
            indirect: true,
          });
        }
        status.burnNextTickRemaining = status.burnTickIntervalTicks ?? 1;
      }
    } else if (status.kind === 'burn' || status.kind === 'poison') {
      status.burnNextTickRemaining = (status.burnNextTickRemaining ?? 1) - 1;
      if (status.burnNextTickRemaining <= 0) {
        const targetCombat = ctx.combat.entities.get(status.targetEntityId);
        if (targetCombat && targetCombat.hp > 0) {
          applyDamagePipeline(
            ctx,
            status.targetEntityId,
            status.burnDamagePerTick ?? 0,
            { damageType: status.kind === 'poison' ? 'physical' : 'fire', indirect: true },
          );
        }
        status.burnNextTickRemaining = status.burnTickIntervalTicks ?? 1;
      }
    }

    return status.remainingTicks > 0;
  });
  // Displacement only counts as "moving" for the tick right after a Wool Avalanche push (see Bleed above).
  for (const cState of ctx.combat.entities.values()) {
    if ((cState.displacedTicks ?? 0) > 0) cState.displacedTicks = (cState.displacedTicks ?? 0) - 1;
  }
}

/**
 * Advance all per-tick Special Ability timers, cadences, projectiles, slow zones,
 * status durations, Burn ticks, redirect auras, and combat deaths in G09 order.
 */
export function stepAbilityTickPhase(
  ctx: AbilityEngineContext,
  enqueueReward: EnqueueReward,
): void {
  const { battle, combat } = ctx;
  if (battle.resources?.terminal || combat.terminal) return;
  const abilities = battle.abilities;
  if (!abilities) return;

  for (const [defenderId, remaining] of abilities.cooldowns) {
    if (remaining <= 1) abilities.cooldowns.delete(defenderId);
    else abilities.cooldowns.set(defenderId, remaining - 1);
  }

  advanceCadences(ctx);
  advanceProjectiles(ctx);
  syncGlacialSlowZones(battle, combat);
  markNewEnemiesCharted(ctx);
  advanceStatuses(ctx);

  filterInPlace(abilities.redirects, redirect => {
    redirect.remainingTicks -= 1;
    return redirect.remainingTicks > 0;
  });

  advanceVinePatches(ctx);
  advanceHitTimers(ctx);
  advanceShieldTimers(ctx);
  advancePassivePulses(ctx);
  advanceClouds(ctx);
  advanceWalls(abilities);

  resolveCombatDeaths(battle, combat, enqueueReward);
}

/** Stone Wall cells (T-16 Mason) last `remainingTicks`, and drop out once their HP is gone or time runs out. */
function advanceWalls(abilities: AbilityState): void {
  filterInPlace(abilities.walls, wall => {
    wall.remainingTicks -= 1;
    return wall.remainingTicks > 0 && wall.hp > 0;
  });
}

/** True when a standing Stone Wall cell occupies `cell`. Walls are not occupancy entries, so summon and move check this. */
export function isCellWalled(abilities: AbilityState | undefined, cell: Cell): boolean {
  return abilities?.walls.some(w => w.lane === cell.row && w.column === cell.column && w.hp > 0) ?? false;
}

/**
 * The stopping X for an Enemy walking toward base: the right edge of the nearest standing wall in its lane that
 * lies behind it (column + 1 <= position). Undefined when no wall blocks it.
 */
export function findWallBlockingEnemy(
  abilities: AbilityState | undefined,
  lane: number,
  position: number,
): { readonly stopX: number; readonly wall: ActiveWall } | undefined {
  let best: ActiveWall | undefined;
  for (const wall of abilities?.walls ?? []) {
    if (wall.lane !== lane || wall.hp <= 0) continue;
    if (wall.column + 1 > position) continue;
    if (best === undefined || wall.column > best.column) best = wall;
  }
  return best === undefined ? undefined : { stopX: best.column + 1, wall: best };
}

/** Column where a Stone Wall would stand: first column ahead of the caster whose lane cell is clear. */
function findFreeWallColumn(battle: BattleWithAbilities, combat: CombatState, ownerCell: Cell): number | null {
  for (let column = ownerCell.column + 1; column < BATTLEFIELD_COLUMNS; column++) {
    if (battle.occupancy[cellIndex({ row: ownerCell.row, column })] !== null) continue;
    if (isEnemyStandingIn(battle, combat, ownerCell.row, column)) continue;
    return column;
  }
  return null;
}

/** True when a living Enemy stands in the cell (lane, floor(position) === column). */
function isEnemyStandingIn(battle: BattleWithAbilities, combat: CombatState, lane: number, column: number): boolean {
  for (const [id, entity] of battle.entities) {
    if (entity.kind !== 'enemy' || entity.lane !== lane) continue;
    if (Math.floor(entity.position) !== column) continue;
    const cState = combat.entities.get(id);
    if (cState && cState.hp > 0) return true;
  }
  return false;
}

/** Ability id used for Padded Layer shields, which come from a passive rather than an activated ability. */
export const PADDED_LAYER_ABILITY_ID = 'padded_layer';

function healCombat(combat: CombatState, id: EntityId, amount: number): void {
  const cs = combat.entities.get(id);
  if (!cs || cs.hp <= 0) return;
  cs.hp = Math.min(cs.maxHp, cs.hp + amount);
}

function findPaddedShield(abilities: AbilityState, allyId: EntityId): ActiveShieldInstance | undefined {
  return abilities.shields.find(s => s.ownerId === allyId && s.abilityId === PADDED_LAYER_ABILITY_ID);
}

function paddedDecayFor(
  cfg: { readonly idleSeconds: number; readonly decayPerSecond: number },
  rate: number,
): { readonly afterIdleTicks: number; readonly perTick: number } {
  return { afterIdleTicks: ticksFromSeconds(cfg.idleSeconds, rate), perTick: cfg.decayPerSecond / rate };
}

/** Regeneration Aura pulse (T-16 Cleric): heal the lowest-% living ally in the 3x3 (owner included). */
function pulseRegenAura(ctx: AbilityEngineContext, ownerCell: Cell, healPerPulse: number): void {
  let best: { id: EntityId; ratio: number } | null = null;
  for (const id of livingDefendersInArea(ctx.battle, ctx.combat, ownerCell, 1)) {
    const cs = ctx.combat.entities.get(id)!;
    if (cs.hp >= cs.maxHp) continue;
    const ratio = cs.hp / cs.maxHp;
    if (best === null || ratio < best.ratio || (ratio === best.ratio && id < best.id)) best = { id, ratio };
  }
  if (best !== null) healCombat(ctx.combat, best.id, healPerPulse);
}

/**
 * Padded Layer pulse (T-16 Leatherworker): one ally in the 3x3 gains `shieldAmount` up to `maxShield`.
 * Priority: recently hit allies, then the least Padded Shield, then the lowest HP %, then lowest id.
 */
function pulsePaddedLayer(
  ctx: AbilityEngineContext,
  ownerCell: Cell,
  cfg: { readonly shieldAmount: number; readonly maxShield: number; readonly idleSeconds: number; readonly decayPerSecond: number },
): void {
  const abilities = ctx.battle.abilities!;
  const rate = ctx.abilitySession.rate;
  const recentWindow = ticksFromSeconds(2, rate);
  const decay = paddedDecayFor(cfg, rate);

  type Candidate = { id: EntityId; hit: boolean; shield: number; ratio: number };
  const candidates: Candidate[] = [];
  for (const id of livingDefendersInArea(ctx.battle, ctx.combat, ownerCell, 1)) {
    const cs = ctx.combat.entities.get(id)!;
    const shield = findPaddedShield(abilities, id)?.amount ?? 0;
    if (shield >= cfg.maxShield) continue;
    candidates.push({
      id,
      hit: cs.ticksSinceHit !== undefined && cs.ticksSinceHit <= recentWindow,
      shield,
      ratio: cs.hp / cs.maxHp,
    });
  }
  if (candidates.length === 0) return;
  candidates.sort((a, b) =>
    Number(b.hit) - Number(a.hit) || a.shield - b.shield || a.ratio - b.ratio || compareEntityIds(a.id, b.id),
  );

  const chosen = candidates[0];
  const grant = Math.min(cfg.shieldAmount, cfg.maxShield - chosen.shield);
  const existing = findPaddedShield(abilities, chosen.id);
  if (existing) {
    existing.amount += grant;
    existing.maxAmount = cfg.maxShield;
    existing.decay = decay;
  } else {
    abilities.shields.push({
      shieldId: abilities.nextEffectId++,
      creationOrder: abilities.nextShieldOrder++,
      ownerId: chosen.id,
      abilityId: PADDED_LAYER_ABILITY_ID,
      amount: grant,
      maxAmount: cfg.maxShield,
      decay,
    });
  }
}

/** Per-defender passive pulses (T-16): Regeneration Aura (Cleric) or Padded Layer (Leatherworker). */
function advancePassivePulses(ctx: AbilityEngineContext): void {
  const rate = ctx.abilitySession.rate;
  for (const [id, entity] of ctx.battle.entities) {
    if (entity.kind !== 'defender') continue;
    const cs = ctx.combat.entities.get(id);
    if (!cs || cs.hp <= 0) continue;
    const def = ctx.session.defendersById[entity.definitionId];
    const interval = def?.regenAura?.intervalSeconds ?? def?.paddedLayer?.intervalSeconds;
    if (interval === undefined) continue;
    const intervalTicks = ticksFromSeconds(interval, rate);
    cs.passiveTicks = (cs.passiveTicks ?? intervalTicks) - 1;
    if (cs.passiveTicks > 0) continue;
    cs.passiveTicks = intervalTicks;
    if (def.regenAura) {
      pulseRegenAura(ctx, entity.cell, def.regenAura.healPerPulse);
    } else if (def.paddedLayer) {
      pulsePaddedLayer(ctx, entity.cell, def.paddedLayer);
    }
  }
}

/** Count ticks since each entity was last hit (undefined stays undefined until the first hit). */
function advanceHitTimers(ctx: AbilityEngineContext): void {
  for (const cs of ctx.combat.entities.values()) {
    if (cs.ticksSinceHit !== undefined) cs.ticksSinceHit += 1;
  }
}

/** Expire timed Shields and apply Padded Layer decay (suspended while Cauldron Dip pauses it). */
function advanceShieldTimers(ctx: AbilityEngineContext): void {
  const abilities = ctx.battle.abilities!;
  filterInPlace(abilities.shields, shield => {
    if (shield.expiresInTicks !== undefined) {
      shield.expiresInTicks -= 1;
      if (shield.expiresInTicks <= 0) return false;
    }
    if (shield.decayPausedTicks !== undefined && shield.decayPausedTicks > 0) {
      shield.decayPausedTicks -= 1;
    } else if (shield.decay) {
      const idle = ctx.combat.entities.get(shield.ownerId)?.ticksSinceHit;
      if (idle === undefined || idle >= shield.decay.afterIdleTicks) {
        shield.amount = Math.max(0, shield.amount - shield.decay.perTick);
      }
    }
    return shield.amount > SHIELD_BREAK_EPSILON;
  });
}

/** Lingering Brew (T-16 Cleric): each pulse heals allies and damages enemies inside the cloud's 3x3. */
function pulseCloud(ctx: AbilityEngineContext, cloud: ActiveCloud): void {
  const center = { row: cloud.lane, column: cloud.centerColumn };
  if (cloud.allyHealPerPulse > 0) {
    for (const id of livingDefendersInArea(ctx.battle, ctx.combat, center, 1)) {
      healCombat(ctx.combat, id, cloud.allyHealPerPulse);
    }
  }
  if (cloud.enemyDamageMultiplier > 0 && ctx.battle.entities.has(cloud.ownerId)) {
    const damage = getDefenderAttackDamage(ctx.battle, ctx.session, cloud.ownerId) * cloud.enemyDamageMultiplier;
    for (const [id, entity] of [...ctx.battle.entities]) {
      if (entity.kind !== 'enemy') continue;
      if (entity.lane < center.row - 1 || entity.lane > center.row + 1) continue;
      if (entity.position < center.column - 1 || entity.position >= center.column + 2) continue;
      if ((ctx.combat.entities.get(id)?.hp ?? 0) <= 0) continue;
      applyDamagePipeline(ctx, id, damage, { damageType: 'physical', indirect: true });
    }
  }
}

function advanceClouds(ctx: AbilityEngineContext): void {
  const abilities = ctx.battle.abilities!;
  filterInPlace(abilities.clouds, cloud => {
    cloud.remainingTicks -= 1;
    cloud.pulseTicksRemaining -= 1;
    if (cloud.pulseTicksRemaining <= 0) {
      cloud.pulseTicksRemaining = cloud.pulseIntervalTicks;
      pulseCloud(ctx, cloud);
    }
    return cloud.remainingTicks > 0;
  });
}

/** Living Librarian (T-16) whose 3x3 covers the defender, with the strongest Enchanting Aura multiplier. */
function findLibrarianCover(ctx: AbilityDamageContext, defenderId: EntityId): { id: EntityId; multiplier: number } | null {
  const source = ctx.battle.entities.get(defenderId);
  if (!source || source.kind !== 'defender') return null;
  let best: { id: EntityId; multiplier: number } | null = null;
  for (const [id, entity] of ctx.battle.entities) {
    if (entity.kind !== 'defender') continue;
    const aura = ctx.session.defendersById[entity.definitionId]?.enchantingAura;
    if (!aura || (ctx.combat.entities.get(id)?.hp ?? 0) <= 0) continue;
    if (!cellWithin(entity.cell, source.cell, 1)) continue;
    if (!best || aura.durationMultiplier > best.multiplier) best = { id, multiplier: aura.durationMultiplier };
  }
  return best;
}

function findEnchantingAuraMultiplier(ctx: AbilityDamageContext, sourceId: EntityId): number {
  return findLibrarianCover(ctx, sourceId)?.multiplier ?? 1;
}

/**
 * Abilities Echo of Knowledge never repeats: itself, and economy abilities (PGD-03 keeps Emerald income intact).
 */
const ECHO_EXCLUDED_ABILITY_IDS = new Set(['echo_of_knowledge', 'emerald_harvest', 'grand_caravan']);

/** Record the latest Special Ability an ally activates inside a Librarian 3x3 (for Echo of Knowledge). */
function recordAllyActivation(ctx: AbilityEngineContext, ownerId: EntityId, abilityId: string, attackDamage: number): void {
  if (ECHO_EXCLUDED_ABILITY_IDS.has(abilityId)) return;
  if (!findLibrarianCover(ctx, ownerId)) return;
  ctx.battle.abilities!.lastEcho = { abilityId, attackDamage };
}

/** Explorer's Map (T-16 Cartographer): every Enemy that enters the battle is Charted once, by the lowest-id Cartographer. */
const EXPLORERS_MAP_ABILITY_ID = 'explorers_map';

function markNewEnemiesCharted(ctx: AbilityEngineContext): void {
  let scout: { id: EntityId; markSeconds: number } | null = null;
  for (const [id, entity] of ctx.battle.entities) {
    if (entity.kind !== 'defender' || (ctx.combat.entities.get(id)?.hp ?? 0) <= 0) continue;
    const cfg = ctx.session.defendersById[entity.definitionId]?.explorersMap;
    if (cfg && (!scout || compareEntityIds(id, scout.id) < 0)) scout = { id, markSeconds: cfg.markSeconds };
  }
  for (const [id, entity] of [...ctx.battle.entities]) {
    if (entity.kind !== 'enemy') continue;
    const cs = ctx.combat.entities.get(id);
    if (!cs || cs.spawnSeen) continue;
    cs.spawnSeen = true;
    if (scout) {
      applyStatusToTarget(ctx, id, scout.id, EXPLORERS_MAP_ABILITY_ID, { kind: 'charted', durationSeconds: scout.markSeconds }, 0);
    }
  }
}

export const BLOODTHIRST_ABILITY_ID = 'bloodthirst';

/**
 * Bloodthirst (T-16 Weaponsmith): one kill adds one attack-speed stack (capped at `maxStacks`) and refreshes
 * the whole stack duration. Stacks are a `buff` status owned by the killer, identified by BLOODTHIRST_ABILITY_ID.
 */
export function grantBloodthirstStack(battle: BattleWithAbilities, session: CombatSession, killerId: EntityId): void {
  const abilities = battle.abilities;
  const entity = battle.entities.get(killerId);
  if (!abilities || !entity || entity.kind !== 'defender') return;
  const cfg = session.defendersById[entity.definitionId]?.bloodthirst;
  if (!cfg) return;
  const remainingTicks = ticksFromSeconds(cfg.durationSeconds, session.rate);
  const existing = abilities.statuses.find(
    s => s.kind === 'buff' && s.abilityId === BLOODTHIRST_ABILITY_ID && s.targetEntityId === killerId,
  );
  const currentStacks = Math.round((existing?.attackSpeedBonusPct ?? 0) / cfg.attackSpeedPerStack);
  const stacks = Math.min(cfg.maxStacks, currentStacks + 1);
  const bonus = stacks * cfg.attackSpeedPerStack;
  if (existing) {
    existing.attackSpeedBonusPct = bonus;
    existing.remainingTicks = remainingTicks;
    return;
  }
  abilities.statuses.push({
    statusId: abilities.nextEffectId++,
    version: 1,
    targetEntityId: killerId,
    sourceEntityId: killerId,
    abilityId: BLOODTHIRST_ABILITY_ID,
    kind: 'buff',
    remainingTicks,
    attackSpeedBonusPct: bonus,
    attackDamageBonusPct: 0,
  });
}

/**
 * Prime Cut strike (T-16 Butcher): an Enemy below the killer's execute threshold dies outright; any other Enemy
 * takes `rawDamage` through the normal pipeline. Returns true if the Enemy died.
 */
export function primeCutHit(ctx: AbilityDamageContext, killerId: EntityId, targetId: EntityId, rawDamage: number): boolean {
  const target = ctx.battle.entities.get(targetId);
  const cs = ctx.combat.entities.get(targetId);
  if (!target || target.kind !== 'enemy' || !cs || cs.hp <= 0) return false;
  const killer = ctx.battle.entities.get(killerId);
  const threshold = killer?.kind === 'defender'
    ? ctx.session.defendersById[killer.definitionId]?.primeCut?.executeThresholdPct ?? 0
    : 0;
  if (threshold > 0 && cs.hp < threshold * cs.maxHp) {
    cs.hp = 0;
  } else {
    applyDamagePipeline(ctx, targetId, rawDamage, { damageType: 'physical' });
  }
  if (cs.hp <= 0) {
    grantBloodthirstStack(ctx.battle as BattleWithAbilities, ctx.session, killerId);
    return true;
  }
  return false;
}

/**
 * Prime Cut bounce chain (T-16 Butcher): after each kill, the blade bounces to the nearest unhit Enemy within
 * `bounceRadius` cells (any lane), at most `maxBounces` times per toss. A bounce that does not kill ends the chain.
 */
export function primeCutChain(ctx: AbilityDamageContext, butcherId: EntityId, firstTargetId: EntityId, rawDamage: number): void {
  const killer = ctx.battle.entities.get(butcherId);
  const cfg = killer?.kind === 'defender' ? ctx.session.defendersById[killer.definitionId]?.primeCut : undefined;
  if (!cfg) {
    primeCutHit(ctx, butcherId, firstTargetId, rawDamage);
    return;
  }
  const hitIds = new Set<EntityId>([firstTargetId]);
  let current = firstTargetId;
  let bounces = 0;
  let killed = primeCutHit(ctx, butcherId, firstTargetId, rawDamage);
  while (killed && bounces < cfg.maxBounces) {
    const origin = ctx.battle.entities.get(current);
    if (!origin || origin.kind !== 'enemy') break;
    let next: EntityId | null = null;
    let bestDistance = Infinity;
    for (const [id, entity] of ctx.battle.entities) {
      if (entity.kind !== 'enemy' || hitIds.has(id)) continue;
      if ((ctx.combat.entities.get(id)?.hp ?? 0) <= 0) continue;
      const laneGap = Math.abs(entity.lane - origin.lane);
      const posGap = Math.abs(entity.position - origin.position);
      if (laneGap > cfg.bounceRadius || posGap > cfg.bounceRadius) continue;
      const distance = Math.max(laneGap, posGap);
      if (distance < bestDistance || (distance === bestDistance && next !== null && id < next)) {
        bestDistance = distance;
        next = id;
      }
    }
    if (next === null) break;
    bounces++;
    hitIds.add(next);
    current = next;
    killed = primeCutHit(ctx, butcherId, next, rawDamage);
  }
}

/** Root each living Enemy standing in a vine patch once per patch; then expire patches (T-16 Farmer). */
function advanceVinePatches(ctx: AbilityEngineContext): void {
  const abilities = ctx.battle.abilities!;
  filterInPlace(abilities.vinePatches, patch => {
    for (const [id, entity] of ctx.battle.entities) {
      if (entity.kind !== 'enemy' || entity.lane !== patch.lane) continue;
      if (patch.rootedEnemyIds.includes(id)) continue;
      if ((ctx.combat.entities.get(id)?.hp ?? 0) <= 0) continue;
      if (entity.position >= patch.column && entity.position < patch.column + 1) {
        patch.rootedEnemyIds.push(id);
        applyStatusToTarget(
          ctx,
          id,
          patch.ownerId,
          patch.abilityId,
          { kind: 'root', durationSeconds: patch.rootSeconds },
          0,
        );
      }
    }
    patch.remainingTicks -= 1;
    return patch.remainingTicks > 0;
  });
}
