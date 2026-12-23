import { X } from 'lucide-react';
import { CardInstance } from '../game/types';
import { CardView } from './CardView';

interface DeckModalProps {
  title: string;
  cards: CardInstance[];
  onClose: () => void;
}

export function DeckModal({ title, cards, onClose }: DeckModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        className="pixel-box w-full max-w-[920px] max-h-[84vh] flex flex-col bg-[#1b1612]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3 border-b-2 border-[#0b0807] bg-[#241d18]">
          <h3 className="font-pixel text-xl text-[#f5e6cf]">
            {title} ({cards.length})
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="pixel-btn p-1.5 bg-[#3a3028] text-[#f2e8d9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto">
          {cards.length === 0 ? (
            <p className="text-center text-sm text-[#a69885] py-10">
              Nenhuma carta nesta pilha.
            </p>
          ) : (
            <div className="flex flex-wrap justify-center gap-4">
              {cards.map((card) => (
                <CardView
                  key={card.uid}
                  defId={card.defId}
                  upgraded={card.upgraded}
                  compact
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
