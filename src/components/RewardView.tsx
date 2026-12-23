import { Coins, Sparkles } from 'lucide-react';
import { RELICS } from '../game/data';
import { RewardState } from '../game/types';
import { CardView } from './CardView';
import { PixelSprite } from './PixelSprite';

interface RewardViewProps {
  reward: RewardState;
  onClaimGold: () => void;
  onClaimRelic: () => void;
  onPickCard: (defId: string) => void;
  onContinue: () => void;
}

export function RewardView({
  reward,
  onClaimGold,
  onClaimRelic,
  onPickCard,
  onContinue,
}: RewardViewProps) {
  const relic = reward.relicId ? RELICS[reward.relicId] : undefined;
  const isTreasure = reward.sourceNodeType === 'tesouro';

  return (
    <div className="w-full max-w-[920px] mx-auto px-4 py-8 flex flex-col items-center gap-6 animate-pop-in">
      <div className="text-center">
        <h2 className="font-pixel text-3xl text-[#ffe066]">
          {isTreasure ? 'Tesouro da Cripta' : 'Vitória na Câmara!'}
        </h2>
        <p className="text-sm text-[#b8a996] mt-1">
          {isTreasure
            ? 'Você encontrou um baú selado nas sombras.'
            : 'Recolha seus espólios e fortaleça seu baralho.'}
        </p>
      </div>

      {/* Gold & Relic Claims */}
      <div className="flex flex-wrap justify-center gap-4 w-full max-w-[680px]">
        <button
          type="button"
          disabled={reward.goldClaimed}
          onClick={onClaimGold}
          className="pixel-box px-5 py-3.5 flex items-center gap-3 cursor-pointer disabled:opacity-45 disabled:cursor-default hover:border-[#f5b038] transition-colors"
        >
          <Coins className="w-6 h-6 text-[#f5b038]" />
          <div className="text-left">
            <div className="font-pixel text-base text-[#ffe066] tabular-nums">
              {reward.goldClaimed ? 'Ouro coletado' : `+${reward.gold} Ouro`}
            </div>
            <div className="text-xs text-[#a69885]">
              Para gastar no Mercador
            </div>
          </div>
        </button>

        {relic && (
          <button
            type="button"
            disabled={reward.relicClaimed}
            onClick={onClaimRelic}
            className="pixel-box px-5 py-3.5 flex items-center gap-3 cursor-pointer disabled:opacity-45 disabled:cursor-default hover:border-[#78db98] transition-colors max-w-[340px]"
          >
            <PixelSprite spriteKey={relic.icon} scale={3} alt={relic.name} />
            <div className="text-left">
              <div className="font-pixel text-base text-[#f2e8d9] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#f5b038]" />
                {reward.relicClaimed ? 'Relíquia equipada' : relic.name}
              </div>
              <div className="text-xs text-[#b8a996] leading-snug">
                {relic.description}
              </div>
            </div>
          </button>
        )}
      </div>

      {/* Card Draft */}
      {reward.cards.length > 0 && !reward.cardClaimed && (
        <div className="w-full flex flex-col items-center gap-4">
          <h3 className="font-pixel text-lg text-[#f2e8d9]">
            Escolha 1 carta para adicionar ao baralho
          </h3>
          <div className="flex flex-wrap justify-center gap-5">
            {reward.cards.map((defId) => (
              <CardView
                key={defId}
                defId={defId}
                onClick={() => onPickCard(defId)}
              />
            ))}
          </div>
        </div>
      )}

      {reward.cardClaimed && reward.cards.length > 0 && (
        <p className="text-sm text-[#78db98] font-pixel">
          Carta adicionada ao seu baralho!
        </p>
      )}

      <button
        type="button"
        onClick={onContinue}
        className="pixel-btn px-7 py-2.5 bg-[#e59a2a] text-[#171109] font-pixel text-base font-bold cursor-pointer"
      >
        Avançar no Mapa
      </button>
    </div>
  );
}
