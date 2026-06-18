'use client';

import { PlayerState, CardStatus, Hierarchy } from '@/lib/types';
import PlayingCard from './PlayingCard';

interface Props {
  player: PlayerState;
  showStats?: boolean;
}

const hierarchyColors: Record<Hierarchy, string> = {
  [Hierarchy.BLACKJACK]: 'text-yellow-400',
  [Hierarchy.BELOW5]:    'text-blue-400',
  [Hierarchy.HIGHCARD]:  'text-green-400',
  [Hierarchy.BUSTED]:    'text-red-400',
};

const hierarchyLabels: Record<Hierarchy, string> = {
  [Hierarchy.BLACKJACK]: '🃏 Blackjack!!',
  [Hierarchy.BELOW5]:    '5️⃣ Below 5',
  [Hierarchy.HIGHCARD]:  '🎴 High Card',
  [Hierarchy.BUSTED]:    '💥 Busted',
};

export default function PlayerHand({ player, showStats = true }: Props) {
  const visibleTotal = player.cards
    .filter(c => c.status === CardStatus.VISIBLE)
    .reduce((s, c) => s + c.numericValue, 0);

  const isDealer = player.type === 'DEALER';

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className={`text-lg font-bold ${isDealer ? 'text-purple-300' : 'text-cyan-300'}`}>
            {isDealer ? '🤖' : '🎮'} {player.name}
          </span>
          {player.totalValue > 0 && (
            <span className={`text-sm font-semibold px-2 py-0.5 rounded-full ${hierarchyColors[player.goal]} bg-white/10`}>
              {hierarchyLabels[player.goal]}
            </span>
          )}
        </div>
        {showStats && (
          <div className="flex gap-3 text-sm text-gray-400 ml-auto">
            <span>💰 ${player.money}</span>
            {player.bet > 0 && <span>🎯 Bet: ${player.bet}</span>}
            {player.wins + player.losses > 0 && (
              <span>W:{player.wins} L:{player.losses}</span>
            )}
          </div>
        )}
      </div>

      <div className="flex gap-2 flex-wrap min-h-[96px] items-end">
        {player.cards.length === 0 ? (
          <div className="w-16 h-24 rounded-lg border-2 border-dashed border-gray-600 opacity-30" />
        ) : (
          player.cards.map((card, i) => (
            <PlayingCard key={`${card.id}-${i}`} card={card} />
          ))
        )}
      </div>

      {visibleTotal > 0 && (
        <div className="text-sm text-gray-400">
          Visible total: <span className="text-white font-semibold">{visibleTotal}</span>
          {player.totalValue > 0 && player.totalValue !== visibleTotal && (
            <span className="ml-2 text-gray-500">(Final: {player.totalValue})</span>
          )}
        </div>
      )}
    </div>
  );
}
