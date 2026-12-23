import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { RELICS } from '../game/data';
import { CardInstance, ShopItemCard, ShopItemRelic } from '../game/types';
import { CardView } from './CardView';
import { PixelSprite } from './PixelSprite';

interface ShopViewProps {
  gold: number;
  cardsForSale: ShopItemCard[];
  relicsForSale: ShopItemRelic[];
  removePrice: number;
  removedThisVisit: boolean;
  deck: CardInstance[];
  onBuyCard: (itemId: string) => void;
  onBuyRelic: (itemId: string) => void;
  onRemoveCard: (uid: string) => void;
  onLeave: () => void;
}

export function ShopView({
  gold,
  cardsForSale,
  relicsForSale,
  removePrice,
  removedThisVisit,
  deck,
  onBuyCard,
  onBuyRelic,
  onRemoveCard,
  onLeave,
}: ShopViewProps) {
  const [removingMode, setRemovingMode] = useState(false);

  return (
    <div className="w-full max-w-[1000px] mx-auto px-4 py-6 flex flex-col gap-6 animate-pop-in">
      {/* Header + Merchant Portrait */}
      <div className="pixel-box p-4 bg-[#1a1412] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <PixelSprite spriteKey="prop_mercador" scale={3.6} alt="Mercador" />
          <div>
            <h2 className="font-pixel text-2xl sm:text-3xl text-[#f5b038]">
              Mercador Errante
            </h2>
            <p className="text-sm text-[#b8a996]">
              "Ouro brilha mais no fundo da cripta. Escolha suas armas."
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="font-pixel text-lg text-[#ffe066] tabular-nums">
            {gold} ouro
          </div>
          <button
            type="button"
            onClick={onLeave}
            className="pixel-btn px-4 py-2 bg-[#3d3228] font-pixel text-sm text-[#f2e8d9] cursor-pointer whitespace-nowrap"
          >
            Continuar
          </button>
        </div>
      </div>

      {removingMode ? (
        <div className="flex flex-col gap-4 items-center">
          <div className="w-full flex items-center justify-between">
            <h3 className="font-pixel text-lg text-[#f06e60]">
              Escolha uma carta para remover ({removePrice} ouro)
            </h3>
            <button
              type="button"
              onClick={() => setRemovingMode(false)}
              className="pixel-btn px-3 py-1.5 bg-[#2e261f] font-pixel text-xs text-[#f2e8d9] cursor-pointer"
            >
              Cancelar
            </button>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {deck.map((c) => (
              <CardView
                key={c.uid}
                defId={c.defId}
                upgraded={c.upgraded}
                compact
                onClick={() => {
                  onRemoveCard(c.uid);
                  setRemovingMode(false);
                }}
              />
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Cards Section */}
          <div>
            <h3 className="font-pixel text-lg text-[#f2e8d9] mb-3">Cartas à Venda</h3>
            <div className="flex flex-wrap gap-4 justify-center sm:justify-start">
              {cardsForSale.map((item) => {
                const canAfford = !item.sold && gold >= item.price;
                return (
                  <div
                    key={item.id}
                    className={item.sold ? 'opacity-25 pointer-events-none' : ''}
                  >
                    <CardView
                      defId={item.defId}
                      price={item.price}
                      canPlay={canAfford}
                      compact
                      onClick={() => {
                        if (canAfford) onBuyCard(item.id);
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Relics + Remove Service */}
          <div className="grid grid-cols-1 md:grid-cols-[1fr_260px] gap-4">
            <div className="pixel-box-subtle p-4 flex flex-col gap-3">
              <h3 className="font-pixel text-lg text-[#f2e8d9]">Relíquias</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relicsForSale.length === 0 ? (
                  <p className="text-xs text-[#a69885]">Sem relíquias disponíveis.</p>
                ) : (
                  relicsForSale.map((item) => {
                    const relic = RELICS[item.relicId];
                    if (!relic) return null;
                    const canAfford = !item.sold && gold >= item.price;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyRelic(item.id)}
                        className="flex items-start gap-3 p-3 text-left bg-[#221c17] border-2 border-[#3d3228] hover:border-[#f5b038] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                      >
                        <PixelSprite spriteKey={relic.icon} scale={3} alt={relic.name} />
                        <div className="flex-1 min-w-0">
                          <div className="font-pixel text-sm text-[#f2e8d9] flex items-center justify-between gap-2">
                            <span className="truncate">{relic.name}</span>
                            <span className="text-[#f5b038] tabular-nums shrink-0">
                              {item.sold ? 'Vendido' : `${item.price}`}
                            </span>
                          </div>
                          <p className="text-xs text-[#b8a996] mt-0.5 leading-snug">
                            {relic.description}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="pixel-box-subtle p-4 flex flex-col justify-between gap-3">
              <div>
                <h3 className="font-pixel text-lg text-[#f2e8d9]">Purificar Baralho</h3>
                <p className="text-xs text-[#b8a996] mt-1 leading-relaxed">
                  Remova permanentemente uma carta fraca para comprar suas melhores jogadas com mais frequência.
                </p>
              </div>
              <button
                type="button"
                disabled={removedThisVisit || gold < removePrice || deck.length <= 5}
                onClick={() => setRemovingMode(true)}
                className="pixel-btn px-3 py-2.5 bg-[#5c1c18] text-[#ffdfd6] font-pixel text-sm inline-flex items-center justify-center gap-2 cursor-pointer tabular-nums"
              >
                <Trash2 className="w-4 h-4" />
                {removedThisVisit ? 'Já utilizado' : `Remover (${removePrice} ouro)`}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
