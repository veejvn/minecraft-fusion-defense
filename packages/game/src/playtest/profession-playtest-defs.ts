import { PROFESSION_PROTOTYPE_DATA } from '@mfd/game-data';
import type { AbilityDefinition } from '../abilities/ability-session';
import { JOB_SITE_BLOCK_SPRITE_ASSETS } from '../assets/asset-manifest';
import { BATTLEFIELD_COLUMNS } from '../battlefield/grid';
import type { TargetingStrategy } from '../combat/combat-session';
import {
  PLAYTEST_DEFENDER_META,
  clonePlaytestPreset,
  type PlaytestDefenderConfig,
  type PlaytestDefenderMeta,
  type PlaytestJobSiteBlockConfig,
  type PlaytestPresetConfig,
} from './playtest-presets';

/** Fallback Job Site Block price in /playtest when priceEmerald is null. */
export const DEFAULT_JOB_SITE_BLOCK_PRICE_EMERALD = 100;

/** UI metadata for one of the 13 Prototype Job Site Blocks in /playtest. */
export interface PlaytestJobSiteBlockMeta {
  readonly id: string;
  readonly name: string;
  readonly professionId: string;
  readonly professionName: string;
  readonly defaultPriceEmerald: number;
  readonly spriteUrl: string;
}

const PROFESSION_COLORS: Readonly<Record<string, { readonly color: number; readonly accent: number; readonly shortLabel: string }>> = {
  farmer: { color: 0x65a30d, accent: 0xbef264, shortLabel: 'FRM' },
  fisherman: { color: 0x0284c7, accent: 0x7dd3fc, shortLabel: 'FSH' },
  fletcher: { color: 0xca8a04, accent: 0xfde047, shortLabel: 'FLT' },
  librarian: { color: 0x9333ea, accent: 0xd8b4fe, shortLabel: 'LIB' },
  cleric: { color: 0xc026d3, accent: 0xf0abfc, shortLabel: 'CLR' },
  armorer: { color: 0x64748b, accent: 0xcbd5e1, shortLabel: 'ARM' },
  weaponsmith: { color: 0xb45309, accent: 0xfdba74, shortLabel: 'WPN' },
  toolsmith: { color: 0x475569, accent: 0x93c5fd, shortLabel: 'TLS' },
  butcher: { color: 0xdc2626, accent: 0xfca5a5, shortLabel: 'BTC' },
  leatherworker: { color: 0x92400e, accent: 0xfde68a, shortLabel: 'LTR' },
  shepherd: { color: 0xe2e8f0, accent: 0xf8fafc, shortLabel: 'SHP' },
  cartographer: { color: 0x0d9488, accent: 0x5eead4, shortLabel: 'CRT' },
  mason: { color: 0x57534e, accent: 0xd6d3d1, shortLabel: 'MSN' },
};

const PROFESSION_BY_ID = new Map(
  PROFESSION_PROTOTYPE_DATA.professionDefenders.map(d => [d.id, d]),
);
const PROFESSION_ABILITY_BY_ID = new Map(
  PROFESSION_PROTOTYPE_DATA.professionAbilities.map(a => [a.id, a]),
);
const PROFESSION_DEFENDER_IDS = new Set(PROFESSION_PROTOTYPE_DATA.professionDefenders.map(d => d.id));
const PROFESSION_ABILITY_IDS = new Set(PROFESSION_PROTOTYPE_DATA.professionAbilities.map(a => a.id));

/** All 13 Prototype Job Site Blocks derived from @mfd/game-data. */
export const PLAYTEST_JOB_SITE_BLOCKS_META: readonly PlaytestJobSiteBlockMeta[] =
  PROFESSION_PROTOTYPE_DATA.jobSiteBlocks.map(block => {
    const prof = PROFESSION_BY_ID.get(block.professionId);
    return {
      id: block.id,
      name: block.name,
      professionId: block.professionId,
      professionName: prof?.name ?? block.professionId,
      defaultPriceEmerald: block.priceEmerald ?? DEFAULT_JOB_SITE_BLOCK_PRICE_EMERALD,
      spriteUrl: JOB_SITE_BLOCK_SPRITE_ASSETS[block.id]?.url ?? `/assets/sprites/items/block_${block.id}.png`,
    };
  });

/** All 13 Prototype Villager Profession Defenders derived from @mfd/game-data. */
export const PLAYTEST_PROFESSION_DEFENDER_META: readonly PlaytestDefenderMeta[] =
  PROFESSION_PROTOTYPE_DATA.professionDefenders.map(def => {
    const ability = PROFESSION_ABILITY_BY_ID.get(def.abilityId);
    const palette = PROFESSION_COLORS[def.id] ?? { color: 0x64748b, accent: 0xe2e8f0, shortLabel: def.id.slice(0, 3).toUpperCase() };
    return {
      id: def.id,
      name: def.name,
      shortLabel: palette.shortLabel,
      tier: 2,
      color: palette.color,
      accentColor: palette.accent,
      abilityId: def.abilityId,
      abilityName: ability?.name ?? def.abilityId,
      abilitySummary: ability?.summary ?? '',
      requiresTarget: ability?.requiresTarget ?? false,
      isProfession: true,
      jobSiteBlockId: def.jobSiteBlockId,
      status: 'prototype',
    };
  });

/** Combined 35-Defender metadata catalog (22 MVP + 13 Prototype Professions) for /playtest only. */
export const PLAYTEST_ALL_DEFENDER_META: readonly PlaytestDefenderMeta[] = [
  ...PLAYTEST_DEFENDER_META,
  ...PLAYTEST_PROFESSION_DEFENDER_META,
];

function resolveProfessionTargeting(id: string, jsonTargeting: TargetingStrategy | null): TargetingStrategy {
  if (jsonTargeting) return jsonTargeting;
  if (id === 'cartographer') return 'FARTHEST_FROM_BASE';
  return 'CLOSEST_TO_DEFENDER';
}

function buildProfessionPassives(id: string): Partial<PlaytestDefenderConfig> {
  switch (id) {
    case 'farmer':
      return {
        basicAttackStatus: { kind: 'seeded', durationSeconds: 6, stacksToRoot: 3, rootDurationSeconds: 2 },
      };
    case 'fisherman':
      return {
        basicAttackHook: { holdSeconds: 2.2, releaseDamageMultiplier: 1.5 },
      };
    case 'fletcher':
      return {
        globalFocus: true,
        enchantedArrow: 'harming',
      };
    case 'librarian':
      return {
        enchantingAura: { durationMultiplier: 1.5 },
      };
    case 'cleric':
      return {
        regenAura: { intervalSeconds: 2, healPerPulse: 12 },
      };
    case 'armorer':
      return {
        forgedPlatingArmor: 3,
      };
    case 'weaponsmith':
      return {
        cleave: true,
        bloodthirst: { maxStacks: 5, attackSpeedPerStack: 0.12, durationSeconds: 6 },
      };
    case 'toolsmith':
      return {
        toolBelt: { cycleSeconds: 4 },
      };
    case 'butcher':
      return {
        primeCut: { executeThresholdPct: 0.2, maxBounces: 3, bounceRadius: 2 },
      };
    case 'leatherworker':
      return {
        paddedLayer: { intervalSeconds: 3.5, shieldAmount: 18, maxShield: 54, idleSeconds: 4, decayPerSecond: 5 },
      };
    case 'shepherd':
      return {
        basicAttackHits: 2,
        basicAttackStatus: {
          kind: 'bleed',
          maxStacks: 10,
          durationSeconds: 5,
          damagePerStackPerSecond: 3,
          movingMultiplier: 2,
        },
      };
    case 'cartographer':
      return {
        explorersMap: { markSeconds: 4 },
      };
    case 'mason':
      return {
        shatter: { damageMultiplier: 0.5, columnTolerance: 0.5 },
      };
    default:
      return {};
  }
}

/** Build default tunable configs for all 13 Job Site Blocks (50 EM each). */
export function createDefaultJobSiteBlockConfigs(): PlaytestJobSiteBlockConfig[] {
  return PLAYTEST_JOB_SITE_BLOCKS_META.map(block => ({
    id: block.id,
    professionId: block.professionId,
    priceEmerald: block.defaultPriceEmerald,
  }));
}

/** Build full prototype combat & passive definitions for all 13 Profession Defenders. */
export function createProfessionDefenderConfigs(): PlaytestDefenderConfig[] {
  return PROFESSION_PROTOTYPE_DATA.professionDefenders.map(def => {
    const numericRange =
      def.stats.attackRange === 'battlefield' ? BATTLEFIELD_COLUMNS : def.stats.attackRange;
    return {
      id: def.id,
      tier: 2,
      summonEnergyCost: 0,
      summonCooldownSeconds: 0,
      maxHp: def.stats.maxHp,
      damage: def.stats.damage,
      attackSpeed: def.stats.attackSpeed,
      attackRange: numericRange,
      targeting: resolveProfessionTargeting(def.id, def.targeting),
      armor: def.stats.armor,
      ...buildProfessionPassives(def.id),
    };
  });
}

/** Build validated executable AbilityDefinitions for all 13 Profession Special Abilities. */
export function createProfessionAbilityDefinitions(): AbilityDefinition[] {
  return [
    {
      id: 'harvest_growth',
      ownerDefenderId: 'farmer',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'first-enemy-per-lane',
      effects: [{ kind: 'vine-patch', durationSeconds: 6, rootSeconds: 2 }],
    },
    {
      id: 'deep_sea_catch',
      ownerDefenderId: 'fisherman',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'closest-to-base-all-lanes',
      effects: [
        {
          kind: 'pull',
          scope: 'closest-to-base-all-lanes',
          count: 3,
          anchorColumnOffset: 2,
          damageMultiplier: 1.2,
          damageType: 'physical',
          hookedSeconds: 1.5,
        },
      ],
    },
    {
      id: 'infinity_volley',
      ownerDefenderId: 'fletcher',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'self',
      effects: [
        {
          kind: 'status',
          scope: 'self',
          status: { kind: 'buff', attackSpeedBonusPct: 0.6, attackDamageBonusPct: 0, durationSeconds: 10 },
        },
        { kind: 'status', scope: 'self', status: { kind: 'volley', durationSeconds: 10 } },
      ],
    },
    {
      id: 'echo_of_knowledge',
      ownerDefenderId: 'librarian',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'self',
      effects: [{ kind: 'echo-of-knowledge', defaultPages: 6, defaultDamageMultiplier: 1.25, echoPowerScale: 0.75 }],
    },
    {
      id: 'lingering_brew',
      ownerDefenderId: 'cleric',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'area-3x3-two-cells-ahead',
      effects: [
        {
          kind: 'cloud',
          durationSeconds: 6,
          pulseIntervalSeconds: 1,
          forwardCells: 2,
          allyHealPerPulse: 20,
          enemyDamageMultiplier: 0.6,
        },
      ],
    },
    {
      id: 'blast_forge',
      ownerDefenderId: 'armorer',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'ally-3x3',
      effects: [
        { kind: 'status', scope: 'ally-3x3', status: { kind: 'blast-forge', durationSeconds: 8 } },
        { kind: 'status', scope: 'ally-3x3', status: { kind: 'thorns', reflectPct: 0.35, durationSeconds: 8 } },
      ],
    },
    {
      id: 'hunt_and_return',
      ownerDefenderId: 'weaponsmith',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'highest-hp-same-lane',
      effects: [{ kind: 'hunt-strike', damageMultiplier: 4, splashCells: 1 }],
    },
    {
      id: 'smithing_share',
      ownerDefenderId: 'toolsmith',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'ally-3x3',
      effects: [{ kind: 'status', scope: 'ally-3x3', status: { kind: 'smithing', durationSeconds: 8 } }],
    },
    {
      id: 'butchers_return',
      ownerDefenderId: 'butcher',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'same-lane-enemies',
      effects: [{ kind: 'butcher-return', damageMultiplier: 2 }],
    },
    {
      id: 'cauldron_dip',
      ownerDefenderId: 'leatherworker',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'ally-3x3',
      effects: [
        {
          kind: 'cauldron-dip',
          durationSeconds: 8,
          shieldMaxHpPct: 0.25,
          paddedRefill: 54,
          decayPauseSeconds: 8,
        },
      ],
    },
    {
      id: 'wool_avalanche',
      ownerDefenderId: 'shepherd',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'same-lane-enemies-ahead',
      effects: [
        {
          kind: 'wool-avalanche',
          pushCells: 3,
          endColumn: BATTLEFIELD_COLUMNS,
          damageMultiplier: 1.2,
          bossDamageMultiplier: 3,
        },
      ],
    },
    {
      id: 'charted_weakness',
      ownerDefenderId: 'cartographer',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'all-enemies',
      effects: [{ kind: 'status', scope: 'all-enemies', status: { kind: 'charted', durationSeconds: 8 } }],
    },
    {
      id: 'stone_wall',
      ownerDefenderId: 'mason',
      powerCrystalCost: 1,
      cooldownSeconds: 0,
      requiresTarget: false,
      targetScope: 'column-ahead',
      effects: [{ kind: 'stone-wall', maxHp: 320, durationSeconds: 12 }],
    },
  ];
}

/**
 * Append the 13 Prototype Villager Profession Defenders, 13 Abilities, and 13 Job Site Blocks
 * into a PlaytestPresetConfig (idempotent; preserves existing tuned prototype entries if present).
 */
export function withProfessionPrototypes(base: PlaytestPresetConfig): PlaytestPresetConfig {
  const next = clonePlaytestPreset(base);
  const existingDefIds = new Set(next.defenders.map(d => d.id));
  for (const profDef of createProfessionDefenderConfigs()) {
    if (!existingDefIds.has(profDef.id)) {
      next.defenders.push(profDef);
    }
  }

  const existingAbilityIds = new Set(next.abilities.map(a => a.id));
  for (const profAbility of createProfessionAbilityDefinitions()) {
    if (!existingAbilityIds.has(profAbility.id)) {
      next.abilities.push(profAbility);
    }
  }

  const existingBlocks = new Map((next.jobSiteBlocks ?? []).map(b => [b.id, b]));
  next.jobSiteBlocks = createDefaultJobSiteBlockConfigs().map(defBlock => {
    const existing = existingBlocks.get(defBlock.id);
    return existing
      ? {
          id: defBlock.id,
          professionId: defBlock.professionId,
          priceEmerald: existing.priceEmerald,
        }
      : defBlock;
  });

  return next;
}

/**
 * Strip Prototype Profession Defenders, Abilities, and Job Site Blocks before syncing
 * MVP Campaign JSON via /api/dev/sync-game-data (protects Gate G-0).
 */
export function stripProfessionPrototypes(preset: PlaytestPresetConfig): PlaytestPresetConfig {
  const next = clonePlaytestPreset(preset);
  next.defenders = next.defenders.filter(d => !PROFESSION_DEFENDER_IDS.has(d.id));
  next.abilities = next.abilities.filter(a => !PROFESSION_ABILITY_IDS.has(a.id));
  delete next.jobSiteBlocks;
  return next;
}
