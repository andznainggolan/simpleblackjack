'use client';

import { useState, useEffect, useCallback } from 'react';
import { GameState, CardStatus } from '@/lib/types';
import {
  createInitialState, startNewRound, runPlayerTurn, runDealerTurn,
  getCyfHint, cyfPlayerHit, cyfPlayerStay, cyfDealerHit, cyfDealerStay,
  cyfActivateIlmuKartu, resumeAfterBankrupt,
} from '@/lib/gameLogic';
import BankruptAnimation from '@/components/BankruptAnimation';
import LawyerAnimation from '@/components/LawyerAnimation';
import BetAnimation from '@/components/BetAnimation';
import PlayerHand from '@/components/PlayerHand';
import GameLogPanel from '@/components/GameLog';
import ResultBanner from '@/components/ResultBanner';
import CheatPanel from '@/components/CheatPanel';
import IlmuKartuAnimation from '@/components/IlmuKartuAnimation';

type SetupForm = { name: string; choyunfat: boolean };
type BetAnimState = { amount: number; type: 'normal' | 'streak' | 'compound'; streakCount: number; topupCount: number };

export default function Home() {
  const [setup, setSetup] = useState<SetupForm | null>(null);
  const [form, setForm] = useState({ name: '', choyunfat: false });
  const [game, setGame] = useState<GameState | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showIlmuKartu, setShowIlmuKartu] = useState(false);
  const [ilmuUsed, setIlmuUsed] = useState(false);
  const [betAnim, setBetAnim] = useState<BetAnimState | null>(null);

  const startGame = () => {
    const s = { name: form.name.trim() || 'PLAYER', choyunfat: form.choyunfat };
    setSetup(s);
    const initial = createInitialState(s.choyunfat ? 'choyunfat' : s.name, s.choyunfat);
    setGame(initial);
  };

  const handleDeal = useCallback(() => {
    if (!game || isAnimating) return;
    const nextState = startNewRound(game);
    setGame(nextState);
    setIlmuUsed(false);
    // Show bet animation
    if (nextState.phase !== 'gameover') {
      const type: BetAnimState['type'] =
        nextState.dealerTopupCount > 0 ? 'compound'
        : game.playerWinStreak > 0 && nextState.gameNumber >= 5 ? 'streak'
        : 'normal';
      setBetAnim({
        amount: nextState.player.bet,
        type,
        streakCount: game.playerWinStreak,
        topupCount: nextState.cyfPostTopupHands,
      });
    }
  }, [game, isAnimating]);

  useEffect(() => {
    if (!game) return;

    // Normal AI auto-play (non-CYF)
    if (game.phase === 'player-turn') {
      setIsAnimating(true);
      const t = setTimeout(() => {
        setGame(prev => prev ? runPlayerTurn(prev) : prev);
        setIsAnimating(false);
      }, 1200);
      return () => clearTimeout(t);
    }

    if (game.phase === 'dealer-turn') {
      setIsAnimating(true);
      const t = setTimeout(() => {
        setGame(prev => prev ? runDealerTurn(prev) : prev);
        setIsAnimating(false);
      }, 1200);
      return () => clearTimeout(t);
    }

    // CYF dealer: reveal hidden card then auto-play AI
    if (game.phase === 'cyf-dealer-turn') {
      setGame(prev => {
        if (!prev) return prev;
        const cards = prev.dealer.cards.map(c => ({ ...c, status: CardStatus.VISIBLE }));
        return { ...prev, dealer: { ...prev.dealer, cards } };
      });
      setIsAnimating(true);
      const t = setTimeout(() => {
        setGame(prev => prev ? runDealerTurn(prev) : prev);
        setIsAnimating(false);
      }, 1400);
      return () => clearTimeout(t);
    }
  }, [game?.phase]);

  const handleNext = () => {
    if (!game) return;
    handleDeal();
  };

  const handleReset = () => {
    setGame(null);
    setSetup(null);
    setForm({ name: '', choyunfat: false });
  };

  if (!setup) {
    return (
      <main className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="text-6xl mb-3">♠ ♣ ♥ ♦</div>
            <h1 className="text-3xl font-bold text-yellow-400">Simple Blackjack</h1>
            <p className="text-gray-400 text-sm mt-1">ver. 1.1 — by Andrew S. Nainggolan</p>
            <p className="text-gray-500 text-xs mt-1">Originally C++ (2005) · Ported to Next.js (2026)</p>
          </div>

          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700 space-y-5">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Robot Player Name</label>
              <input
                type="text"
                placeholder="Enter your robot's name..."
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && startGame()}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500 transition-colors"
              />
            </div>

            <label className="flex items-start gap-3 cursor-pointer group">
              <div className="relative mt-0.5">
                <input
                  type="checkbox"
                  checked={form.choyunfat}
                  onChange={e => {
                    const checked = e.target.checked;
                    setForm(f => ({
                      ...f,
                      choyunfat: checked,
                      name: checked ? 'choyunfat' : (f.name === 'choyunfat' ? '' : f.name),
                    }));
                  }}
                  className="sr-only"
                />
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${form.choyunfat ? 'bg-yellow-500 border-yellow-500' : 'border-gray-500 group-hover:border-gray-400'}`}>
                  {form.choyunfat && <span className="text-black text-xs font-bold">✓</span>}
                </div>
              </div>
              <div>
                <div className="text-white font-medium">🎰 Cho Yun Fat Mode</div>
                <div className="text-gray-400 text-xs mt-0.5">
                  AI knows the dealer&apos;s hidden card and all future cards. Always bets maximum.<br />
                  <span className="text-yellow-600">Inspired by &quot;God of Gamblers&quot; (1989)</span>
                </div>
              </div>
            </label>

            <button
              onClick={startGame}
              className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-3 rounded-xl transition-colors text-lg"
            >
              Enter the Casino →
            </button>
          </div>

          <p className="text-center text-gray-600 text-xs mt-4">
            Two AI robots play Blackjack automatically. You just watch. 🤖 vs 🤖
          </p>
        </div>
      </main>
    );
  }

  if (!game) return null;

  const isIdle = game.phase === 'idle';
  const isResult = game.phase === 'result';
  const isGameOver = game.phase === 'gameover';
  const isBankrupt = game.phase === 'dealer-bankrupt';
  const isPailit = game.phase === 'dealer-pailit';
  const isPlaying = game.phase === 'player-turn' || game.phase === 'dealer-turn';
  const isCyfPlayer = game.phase === 'cyf-player-turn';
  const isCyfDealer = game.phase === 'cyf-dealer-turn';
  const isCyf = isCyfPlayer || isCyfDealer;

  const cyfHint = isCyf
    ? getCyfHint(game, isCyfPlayer ? 'player' : 'dealer')
    : null;

  return (
    <main className="min-h-screen bg-gray-950 text-white p-4">
      <div className="max-w-2xl mx-auto space-y-4">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-yellow-400">♠ Simple Blackjack</h1>
            {game.gameNumber > 0 && (
              <p className="text-gray-400 text-xs">Game #{game.gameNumber}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {setup.choyunfat && (
              <span className="text-xs bg-yellow-900 text-yellow-300 px-2 py-1 rounded-full border border-yellow-700">
                🎰 Cho Yun Fat
              </span>
            )}
            <button onClick={handleReset} className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
              ↩ Restart
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[game.dealer, game.player].map(p => (
            <div key={p.type} className={`rounded-xl p-3 border ${p.type === 'DEALER' ? 'bg-purple-950/50 border-purple-800' : 'bg-cyan-950/50 border-cyan-800'}`}>
              <div className="text-xs text-gray-400 uppercase">{p.type === 'DEALER' ? '🤖 Dealer' : '🎮 Player'}</div>
              <div className="text-lg font-bold text-white">${p.money.toLocaleString()}</div>
              <div className="text-xs text-gray-500">W:{p.wins} L:{p.losses}</div>
            </div>
          ))}
        </div>

        <div className="bg-gray-900/60 rounded-2xl p-4 border border-purple-900/50">
          <PlayerHand player={game.dealer} showStats={false} />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-gray-800" />
          <div className="text-gray-600 text-xs">
            {isPlaying ? (
              <span className="animate-pulse text-yellow-500">
                {game.phase === 'player-turn' ? '🎮 Player thinking...' : '🤖 Dealer thinking...'}
              </span>
            ) : isCyfPlayer ? (
              <span className="text-yellow-400 font-bold">🎰 Player Turn</span>
            ) : isCyfDealer ? (
              <span className="text-purple-400 font-bold">🤖 Dealer Turn</span>
            ) : isResult ? '📋 Result' : isGameOver ? '🏁 Game Over' : 'VS'}
          </div>
          <div className="flex-1 h-px bg-gray-800" />
        </div>

        <div className="bg-gray-900/60 rounded-2xl p-4 border border-cyan-900/50">
          <PlayerHand player={game.player} showStats={false} />
        </div>

        {/* Current bet display — shown whenever a bet is active */}
        {(isCyf || isPlaying || isResult) && game.player.bet > 0 && (
          <div className={`flex items-center justify-center gap-3 rounded-xl px-5 py-3 border animate-fade-in ${
            game.dealerTopupCount > 0
              ? 'bg-red-950/70 border-red-700'
              : game.playerWinStreak > 0 && game.gameNumber >= 5
                ? 'bg-orange-950/70 border-orange-700'
                : 'bg-yellow-950/60 border-yellow-800'
          }`}>
            <span className="text-2xl">
              {game.dealerTopupCount > 0 ? '⚡' : game.playerWinStreak > 0 && game.gameNumber >= 5 ? '🔥' : '💰'}
            </span>
            <div className="text-center">
              <div className="text-xs text-gray-400 uppercase tracking-widest">Taruhan Ronde Ini</div>
              <div className={`font-black text-3xl tracking-tight ${
                game.dealerTopupCount > 0 ? 'text-red-300'
                : game.playerWinStreak > 0 && game.gameNumber >= 5 ? 'text-orange-300'
                : 'text-yellow-300'
              }`}>
                ${game.player.bet.toLocaleString()}
              </div>
              {game.dealerTopupCount > 0 && (
                <div className="text-xs text-red-500 font-semibold">
                  tangan ke-{game.cyfPostTopupHands} sejak bank topup
                </div>
              )}
              {game.dealerTopupCount === 0 && game.playerWinStreak > 0 && game.gameNumber >= 5 && (
                <div className="text-xs text-orange-500 font-semibold">
                  streak {game.playerWinStreak}x menang
                </div>
              )}
            </div>
            <span className="text-2xl">
              {game.dealerTopupCount > 0 ? '⚡' : game.playerWinStreak > 0 && game.gameNumber >= 5 ? '🔥' : '💰'}
            </span>
          </div>
        )}

        {/* Cho Yun Fat step-by-step action panel — player turn only */}
        {isCyfPlayer && cyfHint && (
          <div className="bg-gray-900 border border-yellow-700/60 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-yellow-400 font-bold text-sm">🎰 Player — Choose Action</span>
              <span className="text-gray-500 text-xs">Current total: {cyfHint.currentTotal}</span>
            </div>

            {/* Next card preview — always shown, even when already at 21 */}
            {cyfHint.nextCardValue > 0 && (
              <div className={`flex items-center gap-3 px-3 py-2 rounded-lg border ${
                !cyfHint.canHit
                  ? 'bg-yellow-950/50 border-yellow-700/50'
                  : cyfHint.nextCardSafe
                    ? 'bg-green-950/50 border-green-700/50'
                    : 'bg-red-950/50 border-red-700/50'
              }`}>
                <span className="text-xs text-gray-400">Next card:</span>
                <span className={`font-bold text-lg ${
                  !cyfHint.canHit ? 'text-yellow-300' : cyfHint.nextCardSafe ? 'text-green-300' : 'text-red-300'
                }`}>
                  {cyfHint.nextCardValue} pts
                </span>
                <span className="text-xs">→</span>
                <span className={`font-bold ${
                  !cyfHint.canHit ? 'text-yellow-300' : cyfHint.nextCardSafe ? 'text-green-300' : 'text-red-300'
                }`}>
                  {cyfHint.currentTotal} + {cyfHint.nextCardValue} = {cyfHint.currentTotal + cyfHint.nextCardValue}
                </span>
                <span className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full ${
                  !cyfHint.canHit
                    ? 'bg-yellow-900 text-yellow-300'
                    : cyfHint.nextCardSafe
                      ? 'bg-green-900 text-green-300'
                      : 'bg-red-900 text-red-300'
                }`}>
                  {!cyfHint.canHit ? '⚠ Sudah 21 — STAY!' : cyfHint.nextCardSafe ? '✓ Safe to Hit' : '✗ Will Bust!'}
                </span>
              </div>
            )}

            {/* 🔮 Ilmu Kartu special power button */}
            {cyfHint.canHit && (
              <button
                disabled={ilmuUsed}
                onClick={() => {
                  if (ilmuUsed) return;
                  setShowIlmuKartu(true);
                }}
                className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all active:scale-95 flex items-center justify-center gap-2 border-2 ${
                  ilmuUsed
                    ? 'bg-gray-800 border-gray-700 text-gray-600 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-900 to-yellow-900 border-yellow-600 text-yellow-300 hover:from-purple-800 hover:to-yellow-800 shadow-lg shadow-yellow-900/30 hover:shadow-yellow-700/40'
                }`}
              >
                {ilmuUsed ? (
                  <>☯ Ilmu Kartu sudah digunakan</>
                ) : (
                  <>
                    <span className="animate-spin-slow inline-block">☯</span>
                    🔮 Aktifkan Ilmu Kartu — Susun Urutan Terbaik
                    <span className="animate-spin-slow inline-block" style={{ animationDirection: 'reverse' }}>☯</span>
                  </>
                )}
              </button>
            )}

            {/* Action buttons */}
            <div className="flex gap-3">
              {cyfHint.canHit && (
                <button
                  onClick={() => setGame(prev => prev ? cyfPlayerHit(prev) : prev)}
                  className={`flex-1 py-3 rounded-xl font-bold text-lg transition-all active:scale-95 ${
                    cyfHint.nextCardSafe
                      ? 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-900/50'
                      : 'bg-red-700 hover:bg-red-600 text-white shadow-lg shadow-red-900/50 animate-pulse'
                  }`}
                >
                  {cyfHint.nextCardSafe ? '👊 HIT!' : '💀 HIT (Risky!)'}
                </button>
              )}
              <button
                onClick={() => setGame(prev => prev ? cyfPlayerStay(prev) : prev)}
                className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-bold text-lg transition-all active:scale-95"
              >
                ✋ STAY ({cyfHint.currentTotal})
              </button>
            </div>
          </div>
        )}

        {/* Dealer auto-play indicator */}
        {isCyfDealer && (
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-4 flex items-center gap-3">
            <span className="text-2xl animate-pulse">🤖</span>
            <div>
              <div className="text-gray-300 font-bold text-sm">Dealer sedang bermain...</div>
              <div className="text-gray-600 text-xs">AI dealer menjalankan gilirannya secara otomatis</div>
            </div>
            <div className="ml-auto flex gap-1">
              {[0,1,2].map(i => (
                <div key={i} className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}

        {/* Ilmu Kartu animation overlay */}
        {showIlmuKartu && (
          <IlmuKartuAnimation
            onComplete={() => {
              setShowIlmuKartu(false);
              setIlmuUsed(true);
              setGame(prev => prev ? cyfActivateIlmuKartu(prev) : prev);
            }}
          />
        )}

        {/* Bet animation overlay */}
        {betAnim && (
          <BetAnimation
            amount={betAnim.amount}
            type={betAnim.type}
            streakCount={betAnim.streakCount}
            topupCount={betAnim.topupCount}
            onComplete={() => setBetAnim(null)}
          />
        )}

        {/* Bank Bangkrut animation */}
        {isBankrupt && (
          <BankruptAnimation
            topupCount={game.dealerTopupCount}
            topupAmount={game.dealerTopupAmount}
            totalTopup={game.dealerTotalTopup}
            onComplete={() => setGame(prev => prev ? resumeAfterBankrupt(prev) : prev)}
          />
        )}

        {/* Lawyer / Pailit animation */}
        {isPailit && (
          <LawyerAnimation
            totalTopup={game.dealerTotalTopup}
            playerTotalWin={game.playerTotalWin}
            playerMoney={game.player.money}
            onComplete={() => setGame(prev => prev ? { ...prev, phase: 'gameover' } : prev)}
          />
        )}

        {isResult && game.resultMessage && (
          <ResultBanner message={game.resultMessage} onNext={handleNext} />
        )}

        {isGameOver && (
          <div className={`rounded-xl p-5 text-center border ${
            game.dealerTopupCount > 0
              ? 'bg-yellow-950/40 border-yellow-600'
              : 'bg-gray-900 border-gray-700'
          }`}>
            <div className="text-4xl mb-2">
              {game.dealerTopupCount > 0 ? '🏆' : '🏁'}
            </div>
            <h2 className={`text-xl font-bold mb-1 ${game.dealerTopupCount > 0 ? 'text-yellow-400' : 'text-white'}`}>
              {game.dealerTopupCount > 0 ? 'PLAYER MENANG TELAK!' : 'Game Over'}
            </h2>
            {game.dealerTopupCount > 0 && (
              <div className="grid grid-cols-2 gap-2 my-3 text-xs">
                <div className="bg-red-950/50 rounded-lg p-2">
                  <div className="text-red-400">Bank Topup</div>
                  <div className="text-red-300 font-bold">{game.dealerTopupCount}x compounding</div>
                  <div className="text-red-500">${game.dealerTotalTopup.toLocaleString()}</div>
                </div>
                <div className="bg-green-950/50 rounded-lg p-2">
                  <div className="text-green-400">Player Profit</div>
                  <div className="text-green-300 font-bold">${(game.player.money - 1000).toLocaleString()}</div>
                  <div className="text-green-500">dari modal $1,000</div>
                </div>
              </div>
            )}
            {game.logs.slice(-2).map(l => (
              <p key={l.id} className="text-gray-400 text-sm">{l.message}</p>
            ))}
            <div className="mt-2 text-xs text-gray-500">
              Saldo akhir — Player: <span className="text-white">${game.player.money.toLocaleString()}</span>
              {' | '}Dealer: <span className="text-white">${game.dealer.money.toLocaleString()}</span>
            </div>
            <button
              onClick={handleReset}
              className="mt-4 px-6 py-2 bg-yellow-500 hover:bg-yellow-400 text-black rounded-lg font-semibold transition-colors"
            >
              Play Again
            </button>
          </div>
        )}

        {(isIdle) && (
          <button
            onClick={handleDeal}
            className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl transition-colors text-lg"
          >
            🃏 Deal Cards
          </button>
        )}

        {game.isChoyunfat && game.deck.length > 0 && (
          <CheatPanel deck={game.deck} nextIndex={game.nextDeckIndex} />
        )}

        <GameLogPanel logs={game.logs} />

        <p className="text-center text-gray-700 text-xs pb-2">
          Simple Blackjack v1.1 · Originally C++ (AUP, 2005) · Ported to Next.js (2026)
        </p>
      </div>
    </main>
  );
}
