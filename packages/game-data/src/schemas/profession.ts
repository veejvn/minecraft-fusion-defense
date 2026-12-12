import { z } from 'zod';
import { nonNegativeIntegerSchema, nonNegativeNumberSchema, positiveNumberSchema, stableIdSchema } from './shared';
import { targetingStrategySchema } from '../mvp-dataset';

/**
 * Post-MVP Villager Profession Defenders (T-16, Phase 1).
 * Every entry is Prototype until the Owner balances it through playtest.
 * These schemas are deliberately separate from the MVP dataset so MVP counts
 * (6 Tier-1 / 16 Tier-2 Defenders, 22 Abilities) stay unchanged (PGD gate G-0).
 */
export const professionStatusSchema = z.literal('prototype');

export const professionDefenderSchema = z.strictObject({
  id: stableIdSchema,
  name: z.string().min(1),
  status: professionStatusSchema,
  jobSiteBlockId: stableIdSchema,
  tier: z.literal(2),
  role: z.string().min(1),
  basicAttackName: z.string().min(1),
  passiveName: z.string().min(1),
  abilityId: stableIdSchema,
  stats: z.strictObject({
    maxHp: positiveNumberSchema,
    damage: nonNegativeNumberSchema,
    hitsPerAttack: z.number().int().positive().default(1),
    attackSpeed: positiveNumberSchema,
    attackRange: z.union([nonNegativeNumberSchema, z.literal('battlefield')]),
    armor: nonNegativeNumberSchema,
  }),
  /** Null when the targeting rule is not a shared engine strategy yet; see targetingNote. */
  targeting: targetingStrategySchema.nullable(),
  targetingNote: z.string().min(1).optional(),
});

export const professionAbilitySchema = z.strictObject({
  id: stableIdSchema,
  ownerDefenderId: stableIdSchema,
  name: z.string().min(1),
  status: professionStatusSchema,
  powerCrystalCost: z.literal(1),
  cooldownSeconds: z.literal(0),
  requiresTarget: z.literal(false),
  /** Free-form scope from the design profile; normalized to the ability engine in Phase 3. */
  targetScope: z.string().min(1),
  summary: z.string().min(1),
});

export const jobSiteBlockSchema = z.strictObject({
  id: stableIdSchema,
  name: z.string().min(1),
  status: professionStatusSchema,
  professionId: stableIdSchema,
  /** Null = price TBD (gate G-1 closed as "buy with Emerald"; amount not yet set). */
  priceEmerald: nonNegativeIntegerSchema.nullable(),
});

export type ProfessionDefender = z.infer<typeof professionDefenderSchema>;
export type ProfessionAbility = z.infer<typeof professionAbilitySchema>;
export type JobSiteBlock = z.infer<typeof jobSiteBlockSchema>;
