'use client';

import { useEffect, useState } from 'react';

interface Props {
  amount: number;
  type: 'normal' | 'streak' | 'compound';
  streakCount: number;
  topupCount: number;
  onComplete: () => void;
}

const COINS = ['🪙', '💵', '💴', '🪙', '💵', '🪙', '💰'];

export default function BetAnimation({ amount, type, streakCount, topupCount, onComplete }: Props) {
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('hold'), 500);
    const t2 = setTimeout(() => setPhase('out'), 1600);
    const t3 = setTimeout(() => onComplete(), 1950);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  const config = {
    normal: {
      icon: '💰',
      label: 'BET',
      sub: null,
      amountColor: 'text-yellow-300',
      border: 'border-yellow-600',
      bg: 'bg-yellow-950/90',
      glow: 'shadow-yellow-900/60',
    },
    streak: {
      icon: '🔥',
      label: 'STREAK BET',
      sub: `${streakCount}x menang berturut-turut!`,
      amountColor: 'text-orange-300',
      border: 'border-orange-500',
      bg: 'bg-orange-950/90',
      glow: 'shadow-orange-900/60',
    },
    compound: {
      icon: '⚡',
      label: 'COMPOUND BET',
      sub: `Balas topup bank #${topupCount}!`,
      amountColor: 'text-red-300',
      border: 'border-red-500',
      bg: 'bg-red-950/90',
      glow: 'shadow-red-900/60',
    },
  }[type];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center pointer-events-none">
      <div className={`relative flex flex-col items-center gap-2 ${
        phase === 'out' ? 'animate-bet-out' : ''
      }`}>

        {/* Flying coins */}
        <div className="flex gap-2 mb-1">
          {COINS.map((coin, i) => (
            <span
              key={i}
              className="text-2xl animate-coin-fly"
              style={{ animationDelay: `${i * 55}ms` }}
            >
              {coin}
            </span>
          ))}
        </div>

        {/* Main bet card */}
        <div className={`animate-bet-pop ${config.bg} border-2 ${config.border} rounded-2xl px-8 py-4 text-center shadow-2xl ${config.glow}`}>
          <div className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-1">
            {config.icon} {config.label}
          </div>
          <div className={`font-black text-5xl tracking-tight ${config.amountColor}`}
            style={{ animationDelay: '120ms' }}>
            ${amount.toLocaleString()}
          </div>
          {config.sub && (
            <div className="text-xs text-gray-400 mt-1">{config.sub}</div>
          )}
        </div>

      </div>
    </div>
  );
}
