'use client';

import { Card } from '@/lib/types';
import { cardValueLabel, suitSymbol, isRedSuit } from '@/lib/deck';

interface Props {
  deck: Card[];
  nextIndex: number;
}

export default function CheatPanel({ deck, nextIndex }: Props) {
  const nextCards = deck.slice(nextIndex, nextIndex + 5);
  if (nextCards.length === 0) return null;

  return (
    <div className="bg-yellow-950/40 border border-yellow-700/50 rounded-xl p-3">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-yellow-400 text-xs font-bold uppercase tracking-wider">
          🎰 Cho Yun Fat — Next {nextCards.length} Cards
        </span>
        <span className="text-yellow-700 text-xs">(cheat visibility)</span>
      </div>
      <div className="flex gap-2">
        {nextCards.map((card, i) => {
          const red = isRedSuit(card.suit);
          return (
            <div key={`${card.id}-${i}`} className="flex flex-col items-center gap-1">
              <div className="text-yellow-600 text-xs">#{i + 1}</div>
              <div className={`
                w-12 h-18 rounded-md border shadow-md bg-white
                flex flex-col items-center justify-center gap-0.5 py-1
                border-yellow-600/40
              `} style={{ minHeight: '72px' }}>
                <div className={`text-sm font-bold ${red ? 'text-red-600' : 'text-gray-900'}`}>
                  {cardValueLabel(card.value)}
                </div>
                <div className={`text-lg leading-none ${red ? 'text-red-600' : 'text-gray-900'}`}>
                  {suitSymbol(card.suit)}
                </div>
                <div className={`text-xs font-semibold ${red ? 'text-red-400' : 'text-gray-500'}`}>
                  {card.numericValue}pts
                </div>
              </div>
            </div>
          );
        })}
        {nextCards.length < 5 && Array.from({ length: 5 - nextCards.length }).map((_, i) => (
          <div key={`empty-${i}`} className="flex flex-col items-center gap-1">
            <div className="text-yellow-800 text-xs">#{nextCards.length + i + 1}</div>
            <div className="w-12 rounded-md border border-dashed border-yellow-800/30 bg-yellow-950/20"
                 style={{ minHeight: '72px' }} />
          </div>
        ))}
      </div>
    </div>
  );
}
