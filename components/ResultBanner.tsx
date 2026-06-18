'use client';

interface Props {
  message: string;
  onNext: () => void;
}

export default function ResultBanner({ message, onNext }: Props) {
  const isWin = message.toLowerCase().includes('player wins') || message.toLowerCase().includes('wins by');
  const isBlackjack = message.toLowerCase().includes('blackjack');

  return (
    <div className={`
      rounded-xl p-4 text-center border-2 animate-fade-in
      ${isBlackjack ? 'bg-yellow-900/50 border-yellow-500' :
        isWin ? 'bg-green-900/50 border-green-500' : 'bg-red-900/50 border-red-500'}
    `}>
      <div className="text-2xl mb-1">
        {isBlackjack ? '🃏' : isWin ? '🎉' : '😔'}
      </div>
      <p className={`font-bold text-sm ${isBlackjack ? 'text-yellow-300' : isWin ? 'text-green-300' : 'text-red-300'}`}>
        {message}
      </p>
      <button
        onClick={onNext}
        className="mt-3 px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-semibold transition-colors"
      >
        Next Hand →
      </button>
    </div>
  );
}
