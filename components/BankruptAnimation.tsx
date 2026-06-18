'use client';

import { useEffect, useState } from 'react';

interface Props {
  topupCount: number;
  topupAmount: number;
  totalTopup: number;
  onComplete: () => void;
}

const ANGRY_STEPS = [
  { icon: '😤', text: 'Bank kehabisan uang...', delay: 0 },
  { icon: '😡', text: 'TIDAK BISA KALAH TERUS!', delay: 600 },
  { icon: '🔥', text: 'PANGGIL CFO!! SUNTIK DANA SEKARANG!', delay: 1200 },
  { icon: '💸', text: 'TOPUP COMPOUNDING DISETUJUI!', delay: 1900 },
];

export default function BankruptAnimation({ topupCount, topupAmount, totalTopup, onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [showAmount, setShowAmount] = useState(false);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    ANGRY_STEPS.forEach((s, i) => {
      setTimeout(() => setStep(i + 1), s.delay);
    });
    setTimeout(() => setShake(true), 1200);
    setTimeout(() => setShowAmount(true), 2100);
    setTimeout(() => onComplete(), 4200);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm">
      <div className={`relative w-full max-w-sm mx-4 ${shake ? 'animate-shake' : ''}`}>
        {/* Fire background */}
        <div className="absolute -inset-4 opacity-30 pointer-events-none">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="absolute text-4xl animate-float"
              style={{
                left: `${10 + i * 12}%`,
                bottom: '0',
                animationDelay: `${i * 0.15}s`,
                animationDuration: `${0.8 + (i % 3) * 0.3}s`,
              }}
            >🔥</div>
          ))}
        </div>

        <div className="relative bg-gray-950 border-2 border-red-600 rounded-2xl p-6 overflow-hidden">
          {/* Red flicker overlay */}
          <div className="absolute inset-0 bg-red-900/20 animate-pulse pointer-events-none rounded-2xl" />

          {/* Bank logo / character */}
          <div className="text-center mb-4">
            <div className="text-6xl mb-1 inline-block" style={{
              animation: shake ? 'spin 0.2s linear infinite' : undefined,
              display: 'inline-block',
            }}>
              {step >= 4 ? '🏦💥' : step >= 3 ? '🏦😡' : step >= 2 ? '🏦😤' : '🏦'}
            </div>
            <div className="text-red-400 font-black text-xl tracking-widest">
              CASINO DE PUTING KAHOY
            </div>
            <div className="text-red-600 text-xs font-bold">— BANK DEPARTMENT —</div>
          </div>

          {/* Topup badge */}
          <div className="text-center mb-4">
            <span className="inline-block bg-red-900 border border-red-500 text-red-300 text-xs font-bold px-3 py-1 rounded-full">
              BANGKRUT KE-{topupCount} KALI
            </span>
          </div>

          {/* Steps */}
          <div className="space-y-2 min-h-[100px]">
            {ANGRY_STEPS.map((s, i) => (
              <div
                key={i}
                className={`flex items-center gap-2 transition-all duration-400 ${
                  step > i ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
                }`}
              >
                <span className="text-xl">{s.icon}</span>
                <span className={`text-sm font-bold ${i >= 2 ? 'text-red-400' : 'text-gray-300'}`}>
                  {s.text}
                </span>
              </div>
            ))}
          </div>

          {/* Topup amount reveal */}
          {showAmount && (
            <div className="mt-4 bg-red-950 border border-red-700 rounded-xl p-4 text-center animate-fade-in">
              <div className="text-gray-400 text-xs mb-1">TOPUP COMPOUNDING #{topupCount}</div>
              <div className="text-green-400 font-black text-3xl">
                +${topupAmount.toLocaleString()}
              </div>
              <div className="text-gray-500 text-xs mt-2">
                Total dana sudah disuntik: <span className="text-red-400 font-bold">${totalTopup.toLocaleString()}</span>
              </div>
              <div className="text-gray-600 text-xs mt-1">
                Modal awal hanya $10,000 😬
              </div>
            </div>
          )}

          {/* Progress bar */}
          <div className="mt-4 bg-gray-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-red-700 to-orange-500 rounded-full transition-all duration-300"
              style={{ width: `${(step / ANGRY_STEPS.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          0%, 100% { transform: rotate(-5deg); }
          50% { transform: rotate(5deg); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.4s ease infinite; }
      `}</style>
    </div>
  );
}
