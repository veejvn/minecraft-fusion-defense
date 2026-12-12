import {
  BASIC_ATTACK_STATUS_ABILITY_ID,
  applyDamagePipeline,
  applyStatusToTarget,
  findWallBlockingEnemy,
  grantBloodthirstStack,
  primeCutChain,
  resolveCombatDeaths,
  resolvePostMoveProjectileCrossings,
  type MovedEnemyStep,
} from '../abilities/ability-engine';
import {
  ticksFromSeconds,
  type AbilityDamageType,
  type AbilitySession,
  type AttachedStatusSpec,
} from '../abilities/ability-session';
import {
  type ActiveWall,
  getDefenderAttackSpeedMultiplier,
  isVolleyActive,
  getDefenderDamageModifiers,
  getEnemySpeedModifiers,
  isUnitDisabled,
} from '../abilities/ability-state';
import { BATTLEFIELD_COLUMNS, cellIndex, type Cell } from '../battlefield/grid';
import type { BattleState } from '../core/battle-state';
import { count } from '../core/resource-session';
import type { EntityId } from '../entities/runtime-entity';
import type { CombatSession, DefenderCombatDefinition } from './combat-session';
import {
  computeDamage,
  computeMoveSpeed,
  type CombatEntityState,
  type CombatState,
} from './combat-state';

export interface BlockingDefender {
  readonly id: EntityId;
  readonly column: number;
  readonly stopX: number;
  readonly inRange: boolean;
}

export interface CombatPhaseContext {
  readonly battle: BattleState;
  readonly combat: CombatState;
  readonly session: CombatSession;
  readonly abilitySession?: AbilitySession;
  readonly tick: number;
  readonly enqueueReward: (enemy: {
    readonly id: EntityId;
    readonly definitionId: string;
    readonly lane: number;
    readonly position: number;
  }) => void;
  readonly enqueueDefeat: () => void;
}

/** Advance attack cooldown using an absolute anchor tick to prevent fractional rounding drift. */
export function nextAttackDeadline(
  tick: number,
  attackSpeed: number,
  rate: number,
  state: CombatEntityState,
): number {
  const speedChanged = state.lastAttackSpeed !== undefined && state.lastAttackSpeed !== attackSpeed;
  if (state.nextAttackTick === null || tick > state.nextAttackTick || speedChanged) {
    state.attackAnchorTick = tick;
    state.attackCount = 1;
  } else {
    state.attackCount = count(state.attackCount + 1);
  }
  state.lastAttackSpeed = attackSpeed;
  const rawOffset = (state.attackCount * rate) / attackSpeed;
  if (!Number.isFinite(rawOffset) || rawOffset <= 0) throw new RangeError('Invalid attack deadline');
  const offset = count(Math.max(1, Math.ceil(rawOffset)));
  const next = Math.max(count(tick + 1), count(state.attackAnchorTick! + offset));
  state.nextAttackTick = next;
  return next;
}

/** An Enemy may strike a Stone Wall only when its attack deadline has passed (T-16 Mason). */
function wallAttackReady(state: CombatEntityState, tick: number): boolean {
  return state.nextAttackTick === null || tick >= state.nextAttackTick;
}

/** Find the rightmost living same-lane Defender ahead of or aligned with the Enemy. */
export function findBlockingDefender(
  battle: BattleState,
  combat: CombatState,
  lane: number,
  enemyX: number,
  attackRange: number,
): BlockingDefender | null {
  for (let column = BATTLEFIELD_COLUMNS - 1; column >= 0; column--) {
    if (column > enemyX) continue;
    const id = battle.occupancy[cellIndex({ row: lane, column })];
    if (id === null) continue;
    const state = combat.entities.get(id);
    if (!state || state.hp <= 0) continue;
    const rightEdge = column + 1;
    const distance = Math.max(0, enemyX - rightEdge);
    return { id, column, stopX: rightEdge + attackRange, inRange: distance <= attackRange };
  }
  return null;
}

/** Living Enemies a Defender can reach in its lane forward of its cell (range-limited; Global Focus excluded). */
function listEnemiesInReach(
  battle: BattleState,
  combat: CombatState,
  defenderCell: Cell,
  def: DefenderCombatDefinition,
): EntityId[] {
  const centerX = defenderCell.column + 0.5;
  const ids: EntityId[] = [];
  for (const [id, entity] of battle.entities) {
    if (entity.kind !== 'enemy' || entity.lane !== defenderCell.row) continue;
    const state = combat.entities.get(id);
    if (!state || state.hp <= 0) continue;
    if (entity.position < defenderCell.column) continue;
    if (Math.abs(entity.position - centerX) > def.attackRange) continue;
    ids.push(id);
  }
  return ids;
}

/** Select a Defender's target in the same lane forward of its cell using its configured strategy. */
export function selectDefenderTarget(
  battle: BattleState,
  combat: CombatState,
  session: CombatSession,
  _defenderId: EntityId,
  defenderCell: Cell,
  def: DefenderCombatDefinition,
): EntityId | null {
  const centerX = defenderCell.column + 0.5;
  interface Candidate {
    id: EntityId;
    position: number;
    distance: number;
    hp: number;
    moveSpeed: number;
  }
  let best: Candidate | null = null;
  // Prime Cut (T-16 Butcher) prefers Enemies below the execute threshold, lowest HP first.
  const threshold = def.primeCut?.executeThresholdPct;
  let bestExecutable: Candidate | null = null;

  for (const [id, entity] of battle.entities) {
    if (entity.kind !== 'enemy') continue;
    // Global Focus (T-16 Fletcher) ignores lane and range; default targeting is lane- and range-limited.
    if (!def.globalFocus && entity.lane !== defenderCell.row) continue;
    const state = combat.entities.get(id);
    if (!state || state.hp <= 0) continue;
    if (!def.globalFocus && entity.position < defenderCell.column) continue;
    const distance = Math.abs(entity.position - centerX);
    if (!def.globalFocus && distance > def.attackRange) continue;
    const enemyDef = session.enemiesById[entity.definitionId];
    const candidate: Candidate = {
      id,
      position: entity.position,
      distance,
      hp: state.hp,
      moveSpeed: enemyDef.moveSpeed,
    };
    if (!best || isBetterTarget(def.targeting, candidate, best)) best = candidate;
    if (
      threshold !== undefined &&
      state.hp < threshold * state.maxHp &&
      (!bestExecutable || state.hp < bestExecutable.hp || (state.hp === bestExecutable.hp && id < bestExecutable.id))
    ) {
      bestExecutable = candidate;
    }
  }

  const chosen = bestExecutable ?? best;
  return chosen ? chosen.id : null;
}

/** Tool Belt (T-16 Toolsmith): 0 Pickaxe, 1 Axe, 2 Shovel; the belt cycles every `cycleTicks`, forever. */
function toolIndexAt(tick: number, cycleTicks: number): number {
  return Math.floor(tick / cycleTicks) % 3;
}

/**
 * Tool index shaping this attacker's basic attacks at `tick`: its own Tool Belt, or the Toolsmith's belt while
 * Smithing Share is active on it. Returns null when no tool applies.
 */
function activeToolFor(battle: BattleState, session: CombatSession, tick: number, attackerId: EntityId): number | null {
  const entity = battle.entities.get(attackerId);
  if (!entity || entity.kind !== 'defender') return null;
  const own = session.defendersById[entity.definitionId]?.toolBelt;
  if (own) return toolIndexAt(tick, ticksFromSeconds(own.cycleSeconds, session.rate));
  const share = battle.abilities?.statuses.find(
    s => s.kind === 'smithing' && s.targetEntityId === attackerId && s.remainingTicks > 0,
  );
  if (!share) return null;
  const smith = battle.entities.get(share.sourceEntityId);
  if (!smith || smith.kind !== 'defender') return null;
  const belt = session.defendersById[smith.definitionId]?.toolBelt;
  if (!belt) return null;
  return toolIndexAt(tick, ticksFromSeconds(belt.cycleSeconds, session.rate));
}

/**
 * Apply the active tool to one basic-attack hit (T-16 Tool Belt):
 * Pickaxe x3 vs a target with any Shield; Axe +50% vs a target at >= 60% Max HP; Shovel stuns 0.4 s on hit.
 */
function shapeBasicHit(
  battle: BattleState,
  combat: CombatState,
  session: CombatSession,
  tick: number,
  attackerId: EntityId,
  targetId: EntityId,
  baseAmount: number,
  onHitStatus: AttachedStatusSpec | undefined,
): { amount: number; onHitStatus: AttachedStatusSpec | undefined } {
  const tool = activeToolFor(battle, session, tick, attackerId);
  if (tool === null) return { amount: baseAmount, onHitStatus };
  if (tool === 0) {
    const shielded = battle.abilities?.shields.some(s => s.ownerId === targetId && s.amount > 0) ?? false;
    return { amount: shielded ? baseAmount * 3 : baseAmount, onHitStatus };
  }
  if (tool === 1) {
    const cs = combat.entities.get(targetId);
    const healthy = cs !== undefined && cs.hp >= 0.6 * cs.maxHp;
    return { amount: healthy ? baseAmount * 1.5 : baseAmount, onHitStatus };
  }
  return { amount: baseAmount, onHitStatus: { kind: 'stun', durationSeconds: 0.4 } };
}

function isBetterTarget(
  strategy: DefenderCombatDefinition['targeting'],
  a: { id: EntityId; position: number; distance: number; hp: number; moveSpeed: number },
  b: { id: EntityId; position: number; distance: number; hp: number; moveSpeed: number },
): boolean {
  let diff = 0;
  switch (strategy) {
    case 'CLOSEST_TO_BASE': diff = b.position - a.position; break;
    case 'FARTHEST_FROM_BASE': diff = a.position - b.position; break;
    case 'CLOSEST_TO_DEFENDER': diff = b.distance - a.distance; break;
    case 'HIGHEST_HP': diff = a.hp - b.hp; break;
    case 'LOWEST_HP': diff = b.hp - a.hp; break;
    case 'FASTEST': diff = a.moveSpeed - b.moveSpeed; break;
    case 'FIRST_VALID': return a.id < b.id;
  }
  if (diff !== 0) return diff > 0;
  return a.id < b.id;
}

export const FISHING_HOOK_ABILITY_ID = 'fishing_hook';

function findHookStatus(battle: BattleState, defenderId: EntityId, targetId: EntityId) {
  return battle.abilities?.statuses.find(
    s => s.kind === 'hooked' && s.sourceEntityId === defenderId && s.targetEntityId === targetId && s.remainingTicks > 0,
  );
}

function findHookedByAnyone(battle: BattleState, targetId: EntityId) {
  return battle.abilities?.statuses.find(s => s.kind === 'hooked' && s.targetEntityId === targetId && s.remainingTicks > 0);
}

function removeStatusInstance(battle: BattleState, status: { readonly kind: string }): void {
  const statuses = battle.abilities?.statuses;
  if (!statuses) return;
  const index = statuses.indexOf(status as (typeof statuses)[number]);
  if (index >= 0) statuses.splice(index, 1);
}

/** Drop `hooked` statuses whose Fisherman is gone or no longer holds that Enemy (e.g. after Fusion). */
function pruneOrphanHooks(battle: BattleState, combat: CombatState): void {
  const statuses = battle.abilities?.statuses;
  if (!statuses) return;
  for (const status of [...statuses]) {
    // Only fishing-line holds are tied to a Fisherman; Deep Sea Catch holds (T-16) are not.
    if (status.kind !== 'hooked' || status.abilityId !== FISHING_HOOK_ABILITY_ID) continue;
    const holder = combat.entities.get(status.sourceEntityId);
    if (!battle.entities.has(status.sourceEntityId) || holder?.hookTargetId !== status.targetEntityId) {
      removeStatusInstance(battle, status);
    }
  }
}

/**
 * Compute start-of-tick movement and attack intents simultaneously, apply together,
 * then resolve deaths and base breaches in ascending EntityId order.
 */
export function runCombatPhase(ctx: CombatPhaseContext): void {
  const { battle, combat, session, tick } = ctx;
  if (combat.terminal || battle.resources?.terminal) return;
  pruneOrphanHooks(battle, combat);

  const livingIds = [...battle.entities.keys()]
    .filter(id => {
      const cState = combat.entities.get(id);
      return cState !== undefined && cState.hp > 0;
    })
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const damageIntents: Array<{
    targetId: EntityId;
    amount: number;
    sourceId?: EntityId;
    damageType?: AbilityDamageType;
    onHitStatus?: AttachedStatusSpec;
    sourceAttackDamage?: number;
    /** Butcher Prime Cut (T-16): resolve as a kill-or-hit chain instead of a plain hit. */
    primeCut?: boolean;
    /** Mason Shatter (T-16): splash damage to adjacent-lane Enemies at the hit Enemy's column, if the hit lands. */
    shatter?: { readonly amount: number; readonly columnTolerance: number };
  }> = [];
  /** Enemy attacks on Stone Wall cells (T-16 Mason), applied after Defender damage. */
  const wallHits: Array<{ readonly wall: ActiveWall; readonly amount: number }> = [];
  const movementIntents = new Map<
    EntityId,
    { x: number; movedTicks: number; moveAnchorX: number; speed: number }
  >();
  const attackUpdates = new Map<EntityId, { attackSpeed: number }>();
  const targetUpdates = new Map<EntityId, EntityId | null>();

  for (const id of livingIds) {
    const entity = battle.entities.get(id)!;
    const cState = combat.entities.get(id)!;
    if (isUnitDisabled(battle.abilities, id)) {
      targetUpdates.set(id, null);
      if (entity.kind === 'enemy') {
        cState.moveAnchorX = entity.position;
        cState.movedTicks = 0;
      }
      continue;
    }

    if (entity.kind === 'defender') {
      const def = session.defendersById[entity.definitionId];
      if (def.basicAttackHook !== undefined) {
        const hook = def.basicAttackHook;
        if (cState.hookTargetId !== undefined && cState.hookTargetId !== null) {
          const heldId = cState.hookTargetId;
          const held = findHookStatus(battle, id, heldId);
          const heldCombat = combat.entities.get(heldId);
          const heldAlive = battle.entities.has(heldId) && heldCombat !== undefined && heldCombat.hp > 0;
          if (held && heldAlive) {
            // Line still taut: the Fisherman neither attacks nor targets anything else.
            targetUpdates.set(id, heldId);
            continue;
          }
          cState.hookTargetId = null;
          if (held) removeStatusInstance(battle, held);
          if (heldAlive) {
            // Hold expired: release for the multiplied damage, then wait one attack interval.
            const baseDamage = computeDamage(def.damage, getDefenderDamageModifiers(battle.abilities, id));
            damageIntents.push({
              targetId: heldId,
              amount: baseDamage * hook.releaseDamageMultiplier,
              sourceId: id,
              damageType: def.attackDamageType ?? 'physical',
              sourceAttackDamage: baseDamage,
            });
            attackUpdates.set(id, {
              attackSpeed: def.attackSpeed * getDefenderAttackSpeedMultiplier(battle.abilities, id),
            });
            targetUpdates.set(id, null);
            continue;
          }
          // Target died or left: the line snapped; fall through to pick a new target.
        }
      }

      const targetId =
        def.damage <= 0 && def.attackRange <= 0
          ? null
          : selectDefenderTarget(battle, combat, session, id, entity.cell, def);
      targetUpdates.set(id, targetId);
      if (def.basicAttackHook !== undefined) {
        // Hook defenders never use the normal basic attack; they only cast the hook.
        if (targetId !== null && (cState.nextAttackTick === null || tick >= cState.nextAttackTick)) {
          if (!battle.abilities) throw new Error('Fishing Hook requires ability state');
          // An Enemy carries at most one line at a time (other Fishermen wait).
          if (findHookedByAnyone(battle, targetId) === undefined) {
            battle.abilities.statuses.push({
              statusId: battle.abilities.nextEffectId++,
              version: 1,
              targetEntityId: targetId,
              sourceEntityId: id,
              abilityId: FISHING_HOOK_ABILITY_ID,
              kind: 'hooked',
              remainingTicks: ticksFromSeconds(def.basicAttackHook.holdSeconds, session.rate),
            });
            cState.hookTargetId = targetId;
          }
        }
        continue;
      }
      if (targetId !== null && (cState.nextAttackTick === null || tick >= cState.nextAttackTick)) {
        const effectiveDamage = computeDamage(
          def.damage,
          getDefenderDamageModifiers(battle.abilities, id),
        );
        const effectiveAttackSpeed =
          def.attackSpeed * getDefenderAttackSpeedMultiplier(battle.abilities, id);
        if (!Number.isFinite(effectiveAttackSpeed) || effectiveAttackSpeed <= 0) {
          throw new RangeError('Invalid effective attack speed');
        }
        // Fletcher Enchanted Arrow (T-16): every 4th shot, or every shot during Infinity Volley.
        const shotNumber = (cState.shotCount ?? 0) + 1;
        cState.shotCount = shotNumber;
        let amount = effectiveDamage;
        let onHitStatus: AttachedStatusSpec | undefined = def.basicAttackStatus;
        if (def.enchantedArrow !== undefined && (shotNumber % 4 === 0 || isVolleyActive(battle.abilities, id))) {
          if (def.enchantedArrow === 'harming') {
            amount = effectiveDamage * 2; // +100% Attack Damage
          } else if (def.enchantedArrow === 'poison') {
            onHitStatus = { kind: 'poison', damageMultiplierPerSecond: 0.1, durationSeconds: 5, tickIntervalSeconds: 1 };
          } else {
            onHitStatus = { kind: 'slow', slowPct: 0.4, durationSeconds: 3 };
          }
        }
        // Honed Cleave (T-16 Weaponsmith) hits every Enemy in reach; otherwise only the chosen target.
        const hitIds = def.cleave ? listEnemiesInReach(battle, combat, entity.cell, def) : [targetId];
        // Shear Snip (T-16 Shepherd) repeats the hit `basicAttackHits` times per attack, each applying the status.
        const hitsPerAttack = def.basicAttackHits ?? 1;
        for (let hit = 0; hit < hitsPerAttack; hit++) {
          for (const hitId of hitIds) {
            const shaped = shapeBasicHit(battle, combat, session, tick, id, hitId, amount, onHitStatus);
            damageIntents.push({
              targetId: hitId,
              amount: shaped.amount,
              sourceId: id,
              damageType: def.attackDamageType ?? 'physical',
              onHitStatus: shaped.onHitStatus,
              sourceAttackDamage: effectiveDamage,
              primeCut: def.primeCut !== undefined,
              shatter: def.shatter
                ? { amount: effectiveDamage * def.shatter.damageMultiplier, columnTolerance: def.shatter.columnTolerance }
                : undefined,
            });
          }
        }
        attackUpdates.set(id, { attackSpeed: effectiveAttackSpeed });
      }
      continue;
    }

    const def = session.enemiesById[entity.definitionId];
    const blocker = def.behavior === 'STOP_AND_ATTACK'
      ? findBlockingDefender(battle, combat, entity.lane, entity.position, def.attackRange!)
      : null;

    if (blocker && blocker.inRange) {
      targetUpdates.set(id, blocker.id);
      if (cState.nextAttackTick === null || tick >= cState.nextAttackTick) {
        damageIntents.push({ targetId: blocker.id, amount: computeDamage(def.damage!), sourceId: id });
        attackUpdates.set(id, { attackSpeed: def.attackSpeed! });
      }
      continue;
    }

    targetUpdates.set(id, null);
    const wallBlock = findWallBlockingEnemy(battle.abilities, entity.lane, entity.position);
    const speed = computeMoveSpeed(def.moveSpeed, getEnemySpeedModifiers(battle.abilities, id));
    const speedChanged = cState.lastMoveSpeed !== undefined && cState.lastMoveSpeed !== speed;
    const anchor = speedChanged ? entity.position : (cState.moveAnchorX ?? entity.position);
    const prevMovedTicks = speedChanged ? 0 : (cState.movedTicks ?? 0);
    if (speed === 0) {
      // An Enemy that cannot move but already stands against a wall still attacks it.
      if (
        wallBlock !== undefined &&
        entity.position - wallBlock.stopX < 1e-9 &&
        def.behavior === 'STOP_AND_ATTACK' &&
        wallAttackReady(cState, tick)
      ) {
        wallHits.push({ wall: wallBlock.wall, amount: computeDamage(def.damage!) });
        attackUpdates.set(id, { attackSpeed: def.attackSpeed! });
      }
      movementIntents.set(id, {
        x: entity.position,
        moveAnchorX: entity.position,
        movedTicks: 0,
        speed,
      });
      continue;
    }
    const nextMovedTicks = count(prevMovedTicks + 1);
    const rawX = anchor - (nextMovedTicks * speed) / session.rate;
    if (!Number.isFinite(rawX)) throw new RangeError('Non-finite enemy position');

    const wallStopX = wallBlock !== undefined && rawX < wallBlock.stopX ? wallBlock.stopX : undefined;
    if (wallStopX !== undefined && (blocker === null || wallStopX >= blocker.stopX)) {
      // A standing wall is the nearest obstacle: stop at its edge; STOP_AND_ATTACK Enemies break it.
      movementIntents.set(id, { x: wallStopX, moveAnchorX: wallStopX, movedTicks: 0, speed });
      if (def.behavior === 'STOP_AND_ATTACK' && wallAttackReady(cState, tick)) {
        wallHits.push({ wall: wallBlock!.wall, amount: computeDamage(def.damage!) });
        attackUpdates.set(id, { attackSpeed: def.attackSpeed! });
      }
    } else if (blocker && rawX < blocker.stopX) {
      movementIntents.set(id, { x: blocker.stopX, moveAnchorX: blocker.stopX, movedTicks: 0, speed });
    } else {
      movementIntents.set(id, { x: rawX, moveAnchorX: anchor, movedTicks: nextMovedTicks, speed });
    }
  }

  for (const [id, targetId] of targetUpdates) combat.entities.get(id)!.targetId = targetId;
  for (const [id, { attackSpeed }] of attackUpdates) {
    nextAttackDeadline(tick, attackSpeed, session.rate, combat.entities.get(id)!);
  }
  const movedEnemies: MovedEnemyStep[] = [];
  for (const [id, move] of movementIntents) {
    const enemy = battle.entities.get(id)!;
    if (enemy.kind !== 'enemy') continue;
    const oldX = enemy.position;
    const cState = combat.entities.get(id)!;
    cState.moveAnchorX = move.moveAnchorX;
    cState.movedTicks = move.movedTicks;
    cState.lastMoveSpeed = move.speed;
    battle.entities.set(id, { ...enemy, position: move.x });
    if (move.x < oldX) {
      movedEnemies.push({ id, lane: enemy.lane, oldX, newX: move.x });
    }
  }
  if (battle.abilities && movedEnemies.length > 0) {
    resolvePostMoveProjectileCrossings(
      { battle, combat, session, abilitySession: ctx.abilitySession },
      movedEnemies,
    );
  }
  for (const intent of damageIntents) {
    if (intent.primeCut && intent.sourceId !== undefined) {
      primeCutChain({ battle, combat, session }, intent.sourceId, intent.targetId, intent.amount);
      continue;
    }
    const res = applyDamagePipeline(
      { battle, combat, session },
      intent.targetId,
      intent.amount,
      { damageType: intent.damageType ?? 'physical' },
    );
    // Bloodthirst (T-16 Weaponsmith): a basic hit that kills the target counts toward the stacks.
    if (res.hitConfirmed && intent.sourceId !== undefined && (combat.entities.get(intent.targetId)?.hp ?? 1) <= 0) {
      grantBloodthirstStack(battle, session, intent.sourceId);
    }
    if (
      res.hitConfirmed &&
      intent.onHitStatus &&
      intent.sourceId !== undefined &&
      battle.abilities
    ) {
      applyStatusToTarget(
        { battle, combat, session, abilitySession: ctx.abilitySession },
        intent.targetId,
        intent.sourceId,
        BASIC_ATTACK_STATUS_ABILITY_ID,
        intent.onHitStatus,
        intent.sourceAttackDamage ?? intent.amount,
      );
    }
    // Thorns (T-16): a Defender with an active Thorns mark reflects a share of raw Enemy damage back, armor-piercing.
    if (
      res.hitConfirmed &&
      intent.sourceId !== undefined &&
      battle.entities.get(intent.sourceId)?.kind === 'enemy' &&
      battle.entities.get(intent.targetId)?.kind === 'defender'
    ) {
      const thorns = battle.abilities?.statuses.find(
        s => s.kind === 'thorns' && s.targetEntityId === intent.targetId && s.remainingTicks > 0,
      );
      if (thorns && thorns.reflectPct && intent.amount > 0) {
        applyDamagePipeline(
          { battle, combat, session },
          intent.sourceId,
          intent.amount * thorns.reflectPct,
          { damageType: intent.damageType ?? 'physical', armorPiercing: true, indirect: true },
        );
      }
    }
    // Shatter (T-16 Mason): a landed hit splashes the two adjacent lanes at the hit Enemy's column.
    const hitEntity = battle.entities.get(intent.targetId);
    if (res.hitConfirmed && intent.shatter !== undefined && hitEntity?.kind === 'enemy') {
      for (const [splashId, splashEntity] of battle.entities) {
        if (splashEntity.kind !== 'enemy' || splashId === intent.targetId) continue;
        if (Math.abs(splashEntity.lane - hitEntity.lane) !== 1) continue;
        if (Math.abs(splashEntity.position - hitEntity.position) > intent.shatter.columnTolerance) continue;
        if ((combat.entities.get(splashId)?.hp ?? 0) <= 0) continue;
        applyDamagePipeline({ battle, combat, session }, splashId, intent.shatter.amount, {
          damageType: intent.damageType ?? 'physical',
        });
      }
    }
  }

  for (const hit of wallHits) {
    if (hit.wall.hp > 0) hit.wall.hp = Math.max(0, hit.wall.hp - hit.amount);
  }

  resolveCombatDeaths(battle, combat, ctx.enqueueReward);

  for (const id of livingIds) {
    const entity = battle.entities.get(id);
    if (!entity || entity.kind !== 'enemy') continue;
    if (entity.position < 0) ctx.enqueueDefeat();
  }
}
