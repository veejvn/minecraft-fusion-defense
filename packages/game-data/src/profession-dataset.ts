import { z } from 'zod';
import professionAbilitiesJson from '../abilities/profession-abilities.json';
import professionDefendersJson from '../entities/profession-defenders.json';
import jobSiteBlocksJson from '../entities/job-site-blocks.json';
import {
  jobSiteBlockSchema,
  professionAbilitySchema,
  professionDefenderSchema,
  type JobSiteBlock,
  type ProfessionAbility,
  type ProfessionDefender,
} from './schemas/profession';

export const professionPrototypeDatasetSchema = z.strictObject({
  professionDefenders: z.array(professionDefenderSchema).length(13),
  jobSiteBlocks: z.array(jobSiteBlockSchema).length(13),
  professionAbilities: z.array(professionAbilitySchema).length(13),
});

export interface ProfessionPrototypeDataset {
  readonly professionDefenders: readonly ProfessionDefender[];
  readonly jobSiteBlocks: readonly JobSiteBlock[];
  readonly professionAbilities: readonly ProfessionAbility[];
}

/** Validate the 13 Prototype Villager Profession Defenders, 13 Job Site Blocks, and 13 Abilities. */
export function validateProfessionPrototypeDataset(raw: unknown): ProfessionPrototypeDataset {
  const parsed = professionPrototypeDatasetSchema.parse(raw);

  const defenderById = new Map<string, ProfessionDefender>();
  for (const defender of parsed.professionDefenders) {
    if (defenderById.has(defender.id)) {
      throw new Error(`Duplicate profession defender ID: ${defender.id}`);
    }
    defenderById.set(defender.id, defender);
  }

  const blockById = new Map<string, JobSiteBlock>();
  for (const block of parsed.jobSiteBlocks) {
    if (blockById.has(block.id)) {
      throw new Error(`Duplicate job site block ID: ${block.id}`);
    }
    blockById.set(block.id, block);
  }

  const abilityById = new Map<string, ProfessionAbility>();
  for (const ability of parsed.professionAbilities) {
    if (abilityById.has(ability.id)) {
      throw new Error(`Duplicate profession ability ID: ${ability.id}`);
    }
    abilityById.set(ability.id, ability);
  }

  for (const defender of parsed.professionDefenders) {
    const block = blockById.get(defender.jobSiteBlockId);
    if (!block || block.professionId !== defender.id) {
      throw new Error(
        `Profession defender "${defender.id}" and job site block "${defender.jobSiteBlockId}" must link cleanly`,
      );
    }
    const ability = abilityById.get(defender.abilityId);
    if (!ability || ability.ownerDefenderId !== defender.id) {
      throw new Error(
        `Profession defender "${defender.id}" and ability "${defender.abilityId}" must link cleanly`,
      );
    }
  }

  return parsed;
}

/**
 * Validated singleton Prototype dataset for T-16 (13 Professions, 13 Job Site Blocks, 13 Abilities).
 * Kept strictly separate from MVP_GAME_DATA so Campaign (/) stays at Gate G-0 (22/16/22).
 */
export const PROFESSION_PROTOTYPE_DATA: ProfessionPrototypeDataset =
  validateProfessionPrototypeDataset({
    professionDefenders: professionDefendersJson,
    jobSiteBlocks: jobSiteBlocksJson,
    professionAbilities: professionAbilitiesJson,
  });

export type ProfessionDefenderData = ProfessionDefender;
export type JobSiteBlockData = JobSiteBlock;
export type ProfessionAbilityData = ProfessionAbility;
