'use client';

import type { CSSProperties } from 'react';
import type {
  JobSiteBlockCardView,
  PlaytestDefenderConfig,
  PlaytestDefenderMeta,
  PlaytestDefenderView,
} from '@mfd/game';
import type { AbilityDef } from './playtest-ability-editor';

interface PlaytestSelectionInspectorProps {
  readonly selectedDefender: PlaytestDefenderView | null;
  readonly selectedDefenderConfig: PlaytestDefenderConfig | null;
  readonly selectedDefenderMeta: PlaytestDefenderMeta | null;
  readonly selectedAbility: AbilityDef | null;
  readonly activePlaceMeta: PlaytestDefenderMeta | null;
  readonly activePlaceConfig: PlaytestDefenderConfig | null;
  readonly activePlaceAbility: AbilityDef | null;
  readonly activeJobBlock: JobSiteBlockCardView | null;
  readonly activeJobBlockProfessionMeta: PlaytestDefenderMeta | null;
  readonly activeJobBlockProfessionConfig: PlaytestDefenderConfig | null;
  readonly activeJobBlockAbility: AbilityDef | null;
  readonly isFreePlacement: boolean;
  readonly smallBtnStyle: (active?: boolean, activeColor?: string) => CSSProperties;
  readonly onCastAbility: (defenderId: string) => void;
  readonly onClearSelection: () => void;
  readonly onCancelTool: () => void;
  readonly onTuneDefender: (defenderId: string) => void;
  readonly onTuneJobBlocks: () => void;
}

const TARGETING_SHORT: Readonly<Record<string, string>> = {
  CLOSEST_TO_DEFENDER: 'Closest',
  CLOSEST_TO_BASE: 'Base',
  HIGHEST_HP: 'Max HP',
  LOWEST_HP: 'Min HP',
  FASTEST: 'Fastest',
  FIRST_VALID: 'First',
};

function formatStatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(decimals)));
}

/** Extract compact gameplay/passive trait pills for a Defender config + Ability. */
export function summarizeDefenderTraits(
  def: PlaytestDefenderConfig,
  ability?: AbilityDef | null,
): string[] {
  const traits: string[] = [];

  if (def.attackDamageType === 'fire') traits.push('Fire');
  else if (def.attackDamageType === 'ice') traits.push('Ice');

  const st = def.basicAttackStatus;
  if (st) {
    switch (st.kind) {
      case 'slow':
        traits.push(`Slow -${Math.round(st.slowPct * 100)}% ${st.durationSeconds}s`);
        break;
      case 'burn':
        traits.push(`Burn ${Math.round(st.damageMultiplierPerSecond * 100)}% AD/s ${st.durationSeconds}s`);
        break;
      case 'stun':
        traits.push(`Stun ${st.durationSeconds}s`);
        break;
      case 'freeze':
        traits.push(`Freeze ${st.durationSeconds}s`);
        break;
      case 'vulnerable':
        traits.push(`Vuln +${Math.round(st.damageTakenBonusPct * 100)}% ${st.durationSeconds}s`);
        break;
      case 'seeded':
        traits.push(`Seeded ${st.stacksToRoot}→Root ${st.rootDurationSeconds}s`);
        break;
      case 'bleed':
        traits.push(`Bleed ${st.damagePerStackPerSecond}/s (×${st.movingMultiplier} move)`);
        break;
    }
  }

  if (def.economyProduction) {
    const total = def.economyProduction.itemCount * def.economyProduction.amountPerItem;
    traits.push(`+${total} EM / ${def.economyProduction.intervalSeconds}s`);
  }
  if (def.globalFocus) traits.push('Global 5-Lane');
  if (def.enchantedArrow) traits.push(`Arrow: ${def.enchantedArrow}`);
  if (def.basicAttackHook) traits.push(`Hook ${def.basicAttackHook.holdSeconds}s`);
  if (def.enchantingAura) traits.push(`3×3 Status ×${def.enchantingAura.durationMultiplier}`);
  if (def.regenAura) traits.push(`Heal ${def.regenAura.healPerPulse}/${def.regenAura.intervalSeconds}s`);
  if (def.forgedPlatingArmor) traits.push(`3×3 +${def.forgedPlatingArmor} ARM`);
  if (def.cleave) traits.push('Cleave');
  if (def.bloodthirst) {
    traits.push(`+${Math.round(def.bloodthirst.attackSpeedPerStack * 100)}% AS/kill (×${def.bloodthirst.maxStacks})`);
  }
  if (def.toolBelt) traits.push(`Tool Belt ${def.toolBelt.cycleSeconds}s`);
  if (def.primeCut) {
    traits.push(`Exec <${Math.round(def.primeCut.executeThresholdPct * 100)}% · ×${def.primeCut.maxBounces} bounce`);
  }
  if (def.paddedLayer) {
    traits.push(`Shield +${def.paddedLayer.shieldAmount}/${def.paddedLayer.intervalSeconds}s (max ${def.paddedLayer.maxShield})`);
  }
  if (def.explorersMap) traits.push(`Charted ${def.explorersMap.markSeconds}s`);
  if (def.shatter) traits.push(`Col Splash ${Math.round(def.shatter.damageMultiplier * 100)}%`);

  if (ability) {
    for (const eff of ability.effects) {
      if (eff.kind === 'echo-of-knowledge' && eff.echoPowerScale !== undefined) {
        traits.push(`Echo ${Math.round(eff.echoPowerScale * 100)}%`);
      } else if (eff.kind === 'stone-wall') {
        traits.push(`Wall ${eff.maxHp} HP / ${eff.durationSeconds}s`);
      }
    }
  }

  return traits;
}

/** Single-line compact stat summary used on Job Site Block cards. */
export function formatCompactStatsLine(def: PlaytestDefenderConfig): string {
  const hits = def.basicAttackHits ?? 1;
  const dmgText = hits > 1 ? `${def.damage}×${hits}` : String(def.damage);
  const rngText = def.globalFocus ? 'All' : formatStatNumber(def.attackRange);
  return `HP ${def.maxHp} · DMG ${dmgText} · AS ${formatStatNumber(def.attackSpeed)}/s · RNG ${rngText} · ARM ${def.armor}`;
}

function DefenderStatChips({
  def,
  liveView,
  ability,
  abilitySummary,
}: {
  readonly def: PlaytestDefenderConfig;
  readonly liveView?: PlaytestDefenderView | null;
  readonly ability?: AbilityDef | null;
  readonly abilitySummary?: string;
}) {
  const hits = def.basicAttackHits ?? 1;
  const dmgBuffPct = liveView?.buffDamagePct ?? 0;
  const asBuffPct = liveView?.buffAttackSpeedPct ?? 0;
  const effectiveDamage = def.damage * (1 + dmgBuffPct);
  const effectiveSpeed = def.attackSpeed * (1 + asBuffPct);
  const effectiveDps = effectiveDamage * hits * effectiveSpeed;
  const rangeLabel = def.globalFocus ? 'Global' : formatStatNumber(def.attackRange);
  const targetLabel = TARGETING_SHORT[def.targeting] ?? def.targeting;
  const traits = summarizeDefenderTraits(def, ability);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div className="mfd-playtest-inspector-stats" style={{ fontSize: 10.5, lineHeight: 1.2 }}>
        <div style={{ ...statPillStyle('#4ade80'), gridColumn: '1 / -1' }}>
          HP{' '}
          <strong>
            {liveView ? `${Math.ceil(liveView.hp)}/${liveView.maxHp}` : def.maxHp}
          </strong>
          {liveView && liveView.shieldAmount > 0 && (
            <span style={{ color: '#38BDF8', marginLeft: 4 }}>
              +{Math.ceil(liveView.shieldAmount)} SHD
            </span>
          )}
        </div>
        <div style={statPillStyle('#fbbf24')}>
          DMG{' '}
          <strong>
            {hits > 1 ? `${def.damage}×${hits}` : def.damage}
          </strong>
          {dmgBuffPct > 0 && (
            <span style={{ color: '#4ADE80', marginLeft: 3 }}>
              +{Math.round(dmgBuffPct * 100)}%
            </span>
          )}
        </div>
        <div style={statPillStyle('#38bdf8')}>
          AS <strong>{formatStatNumber(effectiveSpeed)}/s</strong>
          {asBuffPct > 0 && (
            <span style={{ color: '#4ADE80', marginLeft: 3 }}>
              (+{Math.round(asBuffPct * 100)}%)
            </span>
          )}
        </div>
        <div style={statPillStyle('#f97316')}>
          DPS <strong>{effectiveDps.toFixed(1)}</strong>
        </div>
        <div style={statPillStyle('#a78bfa')}>
          RNG <strong>{rangeLabel}</strong>
        </div>
        <div style={statPillStyle('#94a3b8')}>
          ARM <strong>{def.armor}</strong>
        </div>
        <div style={statPillStyle('#cbd5e1')}>
          TGT <strong>{targetLabel}</strong>
        </div>
      </div>

      {traits.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'flex-start',
            gap: 4,
            fontSize: 10,
            color: '#CBD5E1',
          }}
        >
          {traits.map(trait => (
            <span
              key={trait}
              style={{
                padding: '2px 6px',
                borderRadius: 4,
                background: 'rgba(30, 41, 59, 0.9)',
                border: '1px solid #475569',
                color: '#E2E8F0',
                fontWeight: 600,
              }}
            >
              {trait}
            </span>
          ))}
        </div>
      )}

      {abilitySummary && (
        <div
          style={{
            padding: '6px 8px',
            borderRadius: 6,
            background: 'rgba(2, 6, 23, 0.65)',
            border: '1px solid #334155',
            fontSize: 10.5,
            lineHeight: 1.35,
            color: '#CBD5E1',
            textAlign: 'left',
          }}
        >
          {abilitySummary}
        </div>
      )}
    </div>
  );
}

function statPillStyle(accent: string): CSSProperties {
  return {
    padding: '4px 7px',
    borderRadius: 5,
    background: 'rgba(2, 6, 23, 0.72)',
    border: `1px solid ${accent}55`,
    color: accent,
    whiteSpace: 'nowrap',
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  };
}

function defenderSpriteUrl(id: string): string {
  return `/assets/sprites/defenders/${id}.png`;
}

export function PlaytestSelectionInspector({
  selectedDefender,
  selectedDefenderConfig,
  selectedDefenderMeta,
  selectedAbility,
  activePlaceMeta,
  activePlaceConfig,
  activePlaceAbility,
  activeJobBlock,
  activeJobBlockProfessionMeta,
  activeJobBlockProfessionConfig,
  activeJobBlockAbility,
  isFreePlacement,
  smallBtnStyle,
  onCastAbility,
  onClearSelection,
  onCancelTool,
  onTuneDefender,
  onTuneJobBlocks,
}: PlaytestSelectionInspectorProps) {
  const isEmpty = !selectedDefender && !activePlaceMeta && !activeJobBlock;

  return (
    <aside
      role="region"
      aria-label="Active Selection & Tool Actions"
      className="mfd-playtest-inspector-rail"
      data-empty={isEmpty ? 'true' : 'false'}
    >
      {isEmpty && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: 6,
              borderBottom: '1px solid #334155',
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 700, color: '#E2E8F0' }}>Inspector</span>
            <span
              style={{
                fontSize: 9.5,
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: 4,
                background: 'rgba(51, 65, 85, 0.5)',
                color: '#94A3B8',
              }}
            >
              IDLE
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 11, lineHeight: 1.4, color: '#94A3B8' }}>
            Click a Defender on the grid, a summon card, or a Job Site Block to inspect live stats &amp; tune balance.
          </p>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              padding: '6px 8px',
              borderRadius: 6,
              background: 'rgba(2, 6, 23, 0.55)',
              border: '1px solid #1E293B',
              fontSize: 10,
              color: '#CBD5E1',
            }}
          >
            <span>
              <strong style={{ color: '#38BDF8' }}>[Space]</strong> Cast Ability
            </span>
            <span>
              <strong style={{ color: '#FACC15' }}>[Esc]</strong> Cancel Tool
            </span>
          </div>
        </div>
      )}

      {/* 1. Selected Defender on the 5x10 grid */}
      {selectedDefender && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <img
              src={defenderSpriteUrl(selectedDefender.definitionId)}
              alt={selectedDefender.name}
              width={28}
              height={28}
              className="mfd-pixel"
              style={{ flexShrink: 0 }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: '#F8FAFC',
                  lineHeight: 1.2,
                  wordBreak: 'break-word',
                }}
              >
                {selectedDefender.name}
              </span>
              <span style={{ fontSize: 10, color: '#94A3B8' }}>
                {selectedDefenderMeta?.isProfession ? 'PROTOTYPE' : `T${selectedDefender.tier}`} · R
                {selectedDefender.row}·C{selectedDefender.column}
              </span>
            </div>
            <button
              type="button"
              aria-label="Clear Defender selection"
              onClick={onClearSelection}
              style={{ ...smallBtnStyle(false), flexShrink: 0, marginLeft: 'auto' }}
              title="Close selection inspector"
            >
              ✕
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <button
              type="button"
              onClick={() => onCastAbility(selectedDefender.id)}
              style={{
                ...smallBtnStyle(true, '#38bdf8'),
                borderColor: '#38bdf8',
                width: '100%',
                justifyContent: 'center',
                whiteSpace: 'normal',
                textAlign: 'center',
                lineHeight: 1.25,
              }}
              title={`Cast ${selectedDefender.abilityName} (1 Crystal)`}
            >
              ⚡ {selectedDefender.name}: {selectedDefender.abilityName} [Space]
            </button>
            <button
              type="button"
              onClick={() => onTuneDefender(selectedDefender.definitionId)}
              style={{ ...smallBtnStyle(false, '#4ade80'), width: '100%', justifyContent: 'center' }}
              title={`Open Balance Editor for ${selectedDefender.name}`}
            >
              ⚙ Tune
            </button>
          </div>

          {selectedDefenderConfig && (
            <DefenderStatChips
              def={selectedDefenderConfig}
              liveView={selectedDefender}
              ability={selectedAbility}
              abilitySummary={selectedDefender.abilitySummary}
            />
          )}
        </div>
      )}

      {/* 2. Selected Defender placement tool (Base T1 card or Free Place T2 / Profession) */}
      {activePlaceMeta && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <img
              src={defenderSpriteUrl(activePlaceMeta.id)}
              alt={activePlaceMeta.name}
              width={28}
              height={28}
              className="mfd-pixel"
              style={{ flexShrink: 0 }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: '#F8FAFC',
                  lineHeight: 1.2,
                  wordBreak: 'break-word',
                }}
              >
                {activePlaceMeta.name}
              </span>
              <span style={{ fontSize: 10, color: '#FACC15' }}>
                {activePlaceMeta.isProfession
                  ? 'PROTOTYPE'
                  : activePlaceMeta.tier === 1
                    ? 'T1 Base'
                    : 'T2 Fusion'}
              </span>
            </div>
            <button
              type="button"
              aria-label="Cancel placement tool"
              onClick={onCancelTool}
              style={{ ...smallBtnStyle(false), flexShrink: 0, marginLeft: 'auto' }}
              title="Cancel placement tool"
            >
              ✕
            </button>
          </div>

          {activePlaceConfig && activePlaceMeta.tier === 1 && (
            <div
              style={{
                padding: '4px 8px',
                borderRadius: 5,
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(52, 211, 153, 0.35)',
                fontSize: 10.5,
                fontWeight: 700,
                color: '#6EE7B7',
              }}
            >
              {isFreePlacement ? 'FREE' : `${activePlaceConfig.summonEnergyCost} EM`} · CD{' '}
              {activePlaceConfig.summonCooldownSeconds ?? 0}s
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <button
              type="button"
              onClick={onCancelTool}
              style={{
                ...smallBtnStyle(true, '#facc15'),
                borderColor: '#facc15',
                width: '100%',
                justifyContent: 'center',
                whiteSpace: 'normal',
                textAlign: 'center',
                lineHeight: 1.25,
              }}
              title="Click to cancel Defender placement tool"
            >
              Placing {activePlaceMeta.isProfession ? 'Prototype' : activePlaceMeta.tier === 1 ? 'T1' : 'T2'}:{' '}
              {activePlaceMeta.name} ✕
            </button>
            <button
              type="button"
              onClick={() => onTuneDefender(activePlaceMeta.id)}
              style={{ ...smallBtnStyle(false, '#4ade80'), width: '100%', justifyContent: 'center' }}
              title={`Open Balance Editor for ${activePlaceMeta.name}`}
            >
              ⚙ Tune
            </button>
          </div>

          {activePlaceConfig && (
            <DefenderStatChips
              def={activePlaceConfig}
              ability={activePlaceAbility}
              abilitySummary={activePlaceMeta.abilitySummary}
            />
          )}
        </div>
      )}

      {/* 3. Selected Job Site Block tool */}
      {activeJobBlock && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <img
              src={activeJobBlock.spriteUrl}
              alt={activeJobBlock.name}
              width={28}
              height={28}
              className="mfd-pixel"
              style={{ flexShrink: 0 }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: '#F8FAFC',
                  lineHeight: 1.2,
                  wordBreak: 'break-word',
                }}
              >
                {activeJobBlock.name}
              </span>
              <span style={{ fontSize: 10, color: '#FACC15' }}>
                Job Site Block → {activeJobBlock.professionName}
              </span>
            </div>
            <button
              type="button"
              aria-label="Cancel Job Site Block tool"
              onClick={onCancelTool}
              style={{ ...smallBtnStyle(false), flexShrink: 0, marginLeft: 'auto' }}
              title="Cancel Job Site Block tool"
            >
              ✕
            </button>
          </div>

          <div
            style={{
              padding: '4px 8px',
              borderRadius: 5,
              background: 'rgba(250, 204, 21, 0.1)',
              border: '1px solid rgba(250, 204, 21, 0.35)',
              fontSize: 10.5,
              fontWeight: 700,
              color: isFreePlacement ? '#38BDF8' : '#FEF08A',
            }}
          >
            {isFreePlacement
              ? 'FREE (0 EM)'
              : `${activeJobBlock.priceEmerald} EM (Total ${50 + activeJobBlock.priceEmerald} EM w/ Villager)`}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <button
              type="button"
              onClick={onCancelTool}
              style={{
                ...smallBtnStyle(true, '#facc15'),
                borderColor: '#facc15',
                width: '100%',
                justifyContent: 'center',
                whiteSpace: 'normal',
                textAlign: 'center',
                lineHeight: 1.25,
              }}
              title="Click to cancel Job Site Block fusion tool"
            >
              ⚒ Block: {activeJobBlock.name} → {activeJobBlock.professionName} ✕
            </button>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              <button
                type="button"
                onClick={onTuneJobBlocks}
                style={{
                  ...smallBtnStyle(false, '#facc15'),
                  flex: '1 1 0',
                  justifyContent: 'center',
                  whiteSpace: 'normal',
                  textAlign: 'center',
                }}
                title="Edit Job Site Block price in Balance Editor"
              >
                ⚙ Block Price
              </button>
              <button
                type="button"
                onClick={() => onTuneDefender(activeJobBlock.professionId)}
                style={{
                  ...smallBtnStyle(false, '#4ade80'),
                  flex: '1 1 0',
                  justifyContent: 'center',
                  whiteSpace: 'normal',
                  textAlign: 'center',
                }}
                title={`Edit ${activeJobBlock.professionName} stats in Balance Editor`}
              >
                ⚙ Tune {activeJobBlock.professionName}
              </button>
            </div>
          </div>

          {activeJobBlockProfessionConfig && (
            <DefenderStatChips
              def={activeJobBlockProfessionConfig}
              ability={activeJobBlockAbility}
              abilitySummary={activeJobBlockProfessionMeta?.abilitySummary}
            />
          )}
        </div>
      )}
    </aside>
  );
}
