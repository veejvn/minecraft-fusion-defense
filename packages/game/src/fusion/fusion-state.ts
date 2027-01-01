import type { Cell } from '../battlefield/grid';
import type { EntityId } from '../entities/runtime-entity';

export type FusionFailureReason =
  | 'same-instance'
  | 'source-not-found'
  | 'target-not-found'
  | 'invalid-source'
  | 'invalid-target'
  | 'entity-dead'
  | 'no-recipe'
  | 'recipe-unavailable'
  | 'glove-on-cooldown'
  | 'defender-unavailable'
  | 'summon-on-cooldown'
  | 'insufficient-energy'
  | 'no-item-recipe'
  | 'item-unavailable';

export type FusionOutcome =
  | {
      readonly eventId: string;
      readonly status: 'APPLIED';
      readonly recipeId: string;
      readonly outputEntityId: EntityId;
      readonly targetCell: Cell;
    }
  | {
      readonly eventId: string;
      readonly status: 'REJECTED';
      readonly reason: FusionFailureReason;
    };

export type FusionState = {
  outcome: FusionOutcome | null;
  /** Remaining Item counts for this battle (T-16 Phase 2). Absent when the session has no item recipes. */
  itemStock?: Record<string, number>;
};

export type FusionCommand =
  | {
      readonly type: 'fuse';
      readonly sourceId: EntityId;
      readonly targetId: EntityId;
      readonly ignoreCooldown?: boolean;
    }
  | {
      readonly type: 'summon-fuse';
      readonly definitionId: string;
      readonly targetId: EntityId;
      readonly ignoreCooldown?: boolean;
    }
  | {
      readonly type: 'fuse-item';
      readonly itemId: string;
      readonly targetId: EntityId;
      /** Direct Emerald purchase fusion for /playtest (T-16 Phase 6): deducts energyCost instead of itemStock. */
      readonly energyCost?: number;
      /** Free sandbox fusion for /playtest (T-16 Phase 6): skips itemStock, energyCost, and glove cooldown. */
      readonly freeSandbox?: boolean;
    };

/** Create initial per-battle fusion outcome tracking state. */
export function createFusionState(initialItemStock?: Readonly<Record<string, number>>): FusionState {
  if (initialItemStock === undefined) return { outcome: null };
  return { outcome: null, itemStock: { ...initialItemStock } };
}
