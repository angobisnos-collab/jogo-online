import { useState } from 'react';
import { Flame, Hammer } from 'lucide-react';
import { CardInstance } from '../game/types';
import { CardView } from './CardView';
import { PixelSprite } from './PixelSprite';

interface CampfireViewProps {
  hp: number;
  maxHp: number;
  deck: CardInstance[];
  onRest: () => void;
  onUpgradeCard: (uid: string) => void;
}

export function CampfireView({
  hp,
  maxHp,
  deck,
  onRest,
  onUpgradeCard,
}: CampfireViewProps) {
  const [upgrading, setUpgrading] = useState(false);
  const healAmount = Math.round(maxHp * 0.32);
  const upgradeable = deck.filter((c) => !c.upgraded);

  return (
    <div className="w-full max-w-[920px] mx-auto px-4 py-8 flex flex-col items-center gap-6 animate-pop-in">
      <div className="text-center">
        <h2 className="font-pixel text-3xl text-[#ffe066]">Fogueira da Cripta</h2>
        <p className="text-sm text-[#b8a996] mt-1">
          O fogo crepita em silêncio. Escolha uma ação antes de prosseguir.
        </p>
      </div>

      {/* Animated Pixel Campfire */}
      <div className="pixel-box px-10 py-6 bg-[#17110d] flex flex-col items-center relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, rgba(245,140,36,0.28) 0%, rgba(0,0,0,0) 70%)',
          }}
        />
        <PixelSprite
          spriteKey="prop_fogueira"
          scale={5.5}
          alt="Fogueira"
          className="relative z-10 animate-float-slow"
        />
        <div className="mt-3 text-xs font-pixel text-[#f5b038] tabular-nums relative z-10">
          Vida atual: {hp}/{maxHp}
        </div>
      </div>

      {!upgrading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-[600px]">
          <button
            type="button"
            onClick={onRest}
            className="pixel-box p-5 flex flex-col items-center gap-2 text-center hover:border-[#3ea364] hover:bg-[#23211b] cursor-pointer transition-colors"
          >
            <Flame className="w-7 h-7 text-[#f5b038]" />
            <span className="font-pixel text-lg text-[#f2e8d9]">Descansar</span>
            <span className="text-xs text-[#b8a996]">
              Restaura <strong className="text-[#78db98] tabular-nums">+{healAmount}</strong> de Vida (32%).
            </span>
          </button>

          <button
            type="button"
            disabled={upgradeable.length === 0}
            onClick={() => setUpgrading(true)}
            className="pixel-box p-5 flex flex-col items-center gap-2 text-center hover:border-[#e59a2a] hover:bg-[#262018] cursor-pointer transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Hammer className="w-7 h-7 text-[#e59a2a]" />
            <span className="font-pixel text-lg text-[#f2e8d9]">Aprimorar Carta</span>
            <span className="text-xs text-[#b8a996]">
              {upgradeable.length > 0
                ? 'Forje permanentemente uma carta para versão +.'
                : 'Todas as suas cartas já estão aprimoradas.'}
            </span>
          </button>
        </div>
      ) : (
        <div className="w-full flex flex-col items-center gap-4">
          <div className="flex items-center justify-between w-full max-w-[820px]">
            <h3 className="font-pixel text-lg text-[#f5b038]">
              Escolha uma carta para aprimorar
            </h3>
            <button
              type="button"
              onClick={() => setUpgrading(false)}
              className="pixel-btn px-3 py-1.5 bg-[#2e261f] text-xs font-pixel text-[#f2e8d9] cursor-pointer"
            >
              Voltar
            </button>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {upgradeable.map((card) => (
              <CardView
                key={card.uid}
                defId={card.defId}
                upgraded={false}
                compact
                onClick={() => onUpgradeCard(card.uid)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
