import { describe, expect, it } from 'vitest';
import abilitiesJson from '../abilities/profession-abilities.json';
import defendersJson from '../entities/profession-defenders.json';
import jobSiteBlocksJson from '../entities/job-site-blocks.json';
import {
  MVP_GAME_DATA,
  PROFESSION_PROTOTYPE_DATA,
  jobSiteBlockSchema,
  professionAbilitySchema,
  professionDefenderSchema,
} from '../src';

const defenders = defendersJson.map(item => professionDefenderSchema.parse(item));
const abilities = abilitiesJson.map(item => professionAbilitySchema.parse(item));
const jobSiteBlocks = jobSiteBlocksJson.map(item => jobSiteBlockSchema.parse(item));

describe('Villager Profession Defenders (T-16 Phase 1, Prototype data)', () => {
  it('contains exactly 13 Profession Defenders, one Special Ability each, and one Job Site Block each', () => {
    expect(defenders).toHaveLength(13);
    expect(abilities).toHaveLength(13);
    expect(jobSiteBlocks).toHaveLength(13);
  });

  it('keeps every entry at Prototype status', () => {
    for (const item of [...defenders, ...abilities, ...jobSiteBlocks]) {
      expect(item.status).toBe('prototype');
    }
  });

  it('has unique IDs within each group', () => {
    expect(new Set(defenders.map(d => d.id)).size).toBe(13);
    expect(new Set(abilities.map(a => a.id)).size).toBe(13);
    expect(new Set(jobSiteBlocks.map(b => b.id)).size).toBe(13);
  });

  it('links each Defender to its ability and its Job Site Block in both directions', () => {
    const abilityById = new Map(abilities.map(a => [a.id, a]));
    const blockById = new Map(jobSiteBlocks.map(b => [b.id, b]));

    for (const defender of defenders) {
      const ability = abilityById.get(defender.abilityId);
      expect(ability, `ability for ${defender.id}`).toBeDefined();
      expect(ability?.ownerDefenderId).toBe(defender.id);

      const block = blockById.get(defender.jobSiteBlockId);
      expect(block, `Job Site Block for ${defender.id}`).toBeDefined();
      expect(block?.professionId).toBe(defender.id);
    }
  });

  it('matches the Prototype stat table in the design document', () => {
    const byId = new Map(defenders.map(d => [d.id, d]));
    expect(byId.get('farmer')?.stats).toMatchObject({ maxHp: 300, damage: 22, attackSpeed: 1.0, attackRange: 5, armor: 0 });
    expect(byId.get('fisherman')?.stats).toMatchObject({ maxHp: 350, damage: 28, attackSpeed: 0.95, attackRange: 4, armor: 3 });
    expect(byId.get('fletcher')?.stats).toMatchObject({ maxHp: 220, damage: 26, attackSpeed: 1.05, attackRange: 'battlefield', armor: 0 });
    expect(byId.get('armorer')?.stats).toMatchObject({ maxHp: 380, damage: 25, attackSpeed: 0.8, attackRange: 4, armor: 4 });
    expect(byId.get('shepherd')?.stats).toMatchObject({ maxHp: 360, damage: 16, hitsPerAttack: 2, attackRange: 2, armor: 3 });
    expect(byId.get('weaponsmith')?.stats).toMatchObject({ maxHp: 460, damage: 38, attackSpeed: 0.85, attackRange: 1.5, armor: 5 });
    expect(byId.get('mason')?.stats).toMatchObject({ maxHp: 380, damage: 32, armor: 4 });
    expect(
      jobSiteBlocks.every(
        b => typeof b.priceEmerald === 'number' && b.priceEmerald >= 75 && b.priceEmerald <= 150,
      ),
    ).toBe(true);
  });

  it('keeps the MVP roster unchanged (Profession Defenders are post-MVP, gate G-0)', () => {
    const mvpIds = new Set(MVP_GAME_DATA.defenders.map(d => d.id));
    for (const defender of defenders) {
      expect(mvpIds.has(defender.id)).toBe(false);
    }
    expect(PROFESSION_PROTOTYPE_DATA.professionDefenders).toHaveLength(13);
    expect(PROFESSION_PROTOTYPE_DATA.jobSiteBlocks).toHaveLength(13);
    expect(PROFESSION_PROTOTYPE_DATA.professionAbilities).toHaveLength(13);
    expect(MVP_GAME_DATA.defenders).toHaveLength(22);
    expect(MVP_GAME_DATA.abilities).toHaveLength(22);
    expect(MVP_GAME_DATA.fusionRecipes).toHaveLength(16);
  });

  it('rejects a non-Prototype status so Confirmed values cannot slip in unreviewed', () => {
    expect(() => professionDefenderSchema.parse({ ...defendersJson[0], status: 'confirmed' })).toThrow();
    expect(() => jobSiteBlockSchema.parse({ ...jobSiteBlocksJson[0], status: 'approved' })).toThrow();
  });

  it('rejects an ability that breaks the shared Crystal/cooldown convention', () => {
    expect(() => professionAbilitySchema.parse({ ...abilitiesJson[0], powerCrystalCost: 2 })).toThrow();
    expect(() => professionAbilitySchema.parse({ ...abilitiesJson[0], requiresTarget: true })).toThrow();
  });
});
