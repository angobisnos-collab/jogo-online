import {
  CARDS,
  describeCardEffect,
  getCardEffectiveCost,
  getCardRarityLabel,
  getCardTypeLabel,
} from '../game/data';
import { CardType } from '../game/types';
import { PixelSprite } from './PixelSprite';

interface CardViewProps {
  defId: string;
  upgraded?: boolean;
  canPlay?: boolean;
  selected?: boolean;
  shortcut?: number;
  heroStrength?: number;
  heroWeak?: number;
  heroBlock?: number;
  relicBonusFirstAttack?: number;
  price?: number;
  compact?: boolean;
  onClick?: () => void;
  onHover?: () => void;
}

const TYPE_STYLES: Record<CardType, { header: string; frame: string; accent: string }> = {
  ataque: {
    header: 'bg-[#5c1c18] text-[#ffdfd6]',
    frame: 'border-[#9e3429]',
    accent: 'text-[#f27c6e]',
  },
  defesa: {
    header: 'bg-[#1a3458] text-[#d9ecff]',
    frame: 'border-[#3b78c2]',
    accent: 'text-[#7db8f5]',
  },
  tecnica: {
    header: 'bg-[#4f3415] text-[#ffebcc]',
    frame: 'border-[#c48225]',
    accent: 'text-[#f5be58]',
  },
  poder: {
    header: 'bg-[#194029] text-[#d6fae2]',
    frame: 'border-[#3ea364]',
    accent: 'text-[#78db98]',
  },
};

const RARITY_COLOR: Record<string, string> = {
  comum: 'text-[#b5a795]',
  incomum: 'text-[#7db8f5]',
  rara: 'text-[#f5be58]',
};

export function CardView({
  defId,
  upgraded = false,
  canPlay = true,
  selected = false,
  shortcut,
  heroStrength = 0,
  heroWeak = 0,
  heroBlock = 0,
  relicBonusFirstAttack = 0,
  price,
  compact = false,
  onClick,
  onHover,
}: CardViewProps) {
  const def = CARDS[defId];
  if (!def) return null;

  const cost = getCardEffectiveCost(def, upgraded);
  const style = TYPE_STYLES[def.type];
  const desc = describeCardEffect(
    def,
    upgraded,
    heroStrength,
    heroWeak,
    heroBlock,
    def.type === 'ataque' ? relicBonusFirstAttack : 0
  );

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onHover}
      disabled={!onClick || (!canPlay && price === undefined)}
      className={[
        'group relative flex flex-col text-left select-none transition-transform duration-150 ease-out focus-visible:outline-2 focus-visible:outline-[#f5b038] focus-visible:outline-offset-2',
        compact ? 'w-[146px] min-h-[200px]' : 'w-[152px] sm:w-[162px] min-h-[214px]',
        'bg-[#221c17] border-2',
        selected
          ? 'border-[#ffe066] -translate-y-4 shadow-[0_12px_20px_rgba(0,0,0,0.75)]'
          : canPlay
            ? `${style.frame} hover:-translate-y-3 hover:shadow-[0_10px_18px_rgba(0,0,0,0.72)] cursor-pointer shadow-[0_4px_0_rgba(0,0,0,0.65)]`
            : 'border-[#3a3129] opacity-50 cursor-not-allowed shadow-[0_3px_0_rgba(0,0,0,0.5)]',
      ].join(' ')}
    >
      {/* Inner pixel bevel */}
      <div className="pointer-events-none absolute inset-[1px] border border-white/10" />

      {/* Energy Cost Gem (top-left) */}
      <div
        className={[
          'absolute -top-2.5 -left-2.5 z-10 w-8 h-8 flex items-center justify-center font-pixel text-base font-bold border-2 border-[#0b0807] shadow-[0_2px_0_#080605] tabular-nums',
          canPlay
            ? 'bg-[#e59a2a] text-[#171109]'
            : 'bg-[#4d433b] text-[#c7bbb0]',
        ].join(' ')}
        aria-label={`Custo ${cost} de energia`}
      >
        {cost}
      </div>

      {/* Shortcut key */}
      {typeof shortcut === 'number' && (
        <span className="absolute -top-2 right-1.5 z-10 px-1 bg-[#0f0c0a] border border-[#4a3d31] text-[10px] font-pixel text-[#b8a996]">
          {shortcut}
        </span>
      )}

      {/* Header strip */}
      <div className={`px-2 pt-3 pb-1.5 pl-6 border-b-2 border-[#0b0807] ${style.header}`}>
        <div
          className={`font-pixel text-[13px] leading-tight font-semibold truncate ${
            upgraded ? 'text-[#ffe066]' : ''
          }`}
        >
          {def.name}
          {upgraded ? '+' : ''}
        </div>
      </div>

      {/* Pixel-art card frame */}
      <div className="mx-2 mt-2 py-2.5 flex items-center justify-center bg-[#14100d] border-2 border-[#0b0807] shadow-[inset_0_2px_0_rgba(255,255,255,0.06)] relative">
        <PixelSprite
          spriteKey={def.icon}
          scale={compact ? 3.2 : 3.6}
          alt={def.name}
          className="transition-transform duration-150 group-hover:scale-110"
        />
      </div>

      {/* Type · Rarity unboxed metadata */}
      <div className="px-2 pt-1.5 flex items-center justify-center gap-1.5 text-[11px] leading-none">
        <span className={`font-medium ${style.accent}`}>{getCardTypeLabel(def.type)}</span>
        <span className="text-[#5e5144]" aria-hidden="true">·</span>
        <span className={RARITY_COLOR[def.rarity]}>{getCardRarityLabel(def.rarity)}</span>
      </div>

      {/* Effect text */}
      <div className="flex-1 px-2.5 pt-2 pb-2.5 flex items-center justify-center text-center">
        <p className="text-[12px] leading-snug text-[#f2e8d9]">{desc}</p>
      </div>

      {/* Optional shop price strip */}
      {typeof price === 'number' && (
        <div className="px-2 py-1 bg-[#14100d] border-t-2 border-[#0b0807] text-center font-pixel text-xs text-[#f5b038] tabular-nums">
          {price} ouro
        </div>
      )}
    </button>
  );
}
