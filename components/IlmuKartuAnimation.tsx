'use client';

import { useEffect, useState } from 'react';

interface Props {
  onComplete: () => void;
}

const STEPS = [
  { text: 'Cho Yun Fat memejamkan mata...', icon: '🙏', delay: 0 },
  { text: 'Mengalirkan chi ke seluruh tubuh...', icon: '✨', delay: 700 },
  { text: 'Membaca aura setiap kartu...', icon: '👁️', delay: 1400 },
  { text: 'Menukar urutan kartu dengan pikiran...', icon: '🔮', delay: 2100 },
  { text: 'Ilmu selesai! Kartu telah diatur ulang!', icon: '🃏', delay: 2800 },
];

export default function IlmuKartuAnimation({ onComplete }: Props) {
  const [visibleSteps, setVisibleSteps] = useState<number[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    STEPS.forEach((step, i) => {
      setTimeout(() => {
        setVisibleSteps(prev => [...prev, i]);
      }, step.delay);
    });

    setTimeout(() => {
      setDone(true);
    }, 3300);

    setTimeout(() => {
      onComplete();
    }, 3900);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-sm mx-4">
        {/* Outer glow ring */}
        <div className="absolute inset-0 rounded-2xl bg-yellow-500/10 animate-ping" />
        <div className="absolute inset-0 rounded-2xl border-2 border-yellow-500/30 animate-pulse" />

        <div className="relative bg-gray-950 border border-yellow-600 rounded-2xl p-6 overflow-hidden">
          {/* Animated background particles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-yellow-400 rounded-full animate-float opacity-60"
                style={{
                  left: `${(i * 37 + 10) % 90}%`,
                  top: `${(i * 53 + 5) % 90}%`,
                  animationDelay: `${i * 0.2}s`,
                  animationDuration: `${1.5 + (i % 3) * 0.5}s`,
                }}
              />
            ))}
          </div>

          {/* Title */}
          <div className="text-center mb-5">
            <div className="text-4xl mb-2 animate-spin-slow">☯</div>
            <h2 className="text-yellow-400 font-bold text-lg tracking-wider">
              ILMU KARTU CHO YUN FAT
            </h2>
            <div className="text-yellow-700 text-xs mt-0.5 tracking-widest">
              ✦ ✦ ✦ SPECIAL POWER ✦ ✦ ✦
            </div>
          </div>

          {/* Steps */}
          <div className="space-y-2.5 min-h-[140px]">
            {STEPS.map((step, i) => (
              <div
                key={i}
                className={`flex items-center gap-3 transition-all duration-500 ${
                  visibleSteps.includes(i)
                    ? 'opacity-100 translate-x-0'
                    : 'opacity-0 -translate-x-4'
                }`}
              >
                <span className="text-xl w-8 text-center flex-shrink-0">{step.icon}</span>
                <span className={`text-sm ${
                  i === STEPS.length - 1
                    ? 'text-yellow-300 font-bold'
                    : 'text-gray-300'
                }`}>
                  {step.text}
                </span>
                {visibleSteps.includes(i) && i < STEPS.length - 1 && (
                  <span className="ml-auto text-green-500 text-xs">✓</span>
                )}
              </div>
            ))}
          </div>

          {/* Progress bar */}
          <div className="mt-5 bg-gray-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-yellow-600 to-yellow-400 rounded-full transition-all duration-300"
              style={{ width: `${(visibleSteps.length / STEPS.length) * 100}%` }}
            />
          </div>

          {/* Done flash */}
          {done && (
            <div className="absolute inset-0 rounded-2xl bg-yellow-400/10 animate-ping pointer-events-none" />
          )}
        </div>
      </div>
    </div>
  );
}
