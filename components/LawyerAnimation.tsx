'use client';

import { useEffect, useState } from 'react';

interface Props {
  totalTopup: number;
  playerTotalWin: number;
  playerMoney: number;
  onComplete: () => void;
}

function FatLawyer({ talking }: { talking: boolean }) {
  return (
    <svg viewBox="0 0 160 260" className="w-32 h-52 drop-shadow-2xl">
      {/* Shoes - shiny black */}
      <ellipse cx="52" cy="248" rx="28" ry="10" fill="#111"/>
      <ellipse cx="108" cy="248" rx="28" ry="10" fill="#111"/>
      <ellipse cx="52" cy="245" rx="26" ry="8" fill="#1a1a1a"/>
      <ellipse cx="108" cy="245" rx="26" ry="8" fill="#1a1a1a"/>
      {/* Shoe shine */}
      <ellipse cx="44" cy="241" rx="8" ry="3" fill="#333" opacity="0.6"/>
      <ellipse cx="100" cy="241" rx="8" ry="3" fill="#333" opacity="0.6"/>

      {/* Suit pants */}
      <rect x="42" y="185" width="28" height="65" rx="6" fill="#1e293b"/>
      <rect x="90" y="185" width="28" height="65" rx="6" fill="#1e293b"/>
      <line x1="80" y1="190" x2="80" y2="248" stroke="#0f172a" strokeWidth="1.5"/>

      {/* Fat belly / suit jacket */}
      <ellipse cx="80" cy="155" rx="58" ry="62" fill="#1e293b"/>

      {/* Shirt & tie area */}
      <rect x="70" y="100" width="20" height="78" fill="white"/>
      {/* Tie - silk red */}
      <polygon points="80,98 73,115 77,165 80,170 83,165 87,115" fill="#dc2626"/>
      <polygon points="80,98 73,115 87,115" fill="#b91c1c"/>
      {/* Tie pin - gold */}
      <rect x="76" y="138" width="8" height="3" rx="1" fill="#f59e0b"/>

      {/* Suit lapels */}
      <polygon points="70,100 30,82 70,158" fill="#263347"/>
      <polygon points="90,100 130,82 90,158" fill="#263347"/>
      {/* Lapel pins */}
      <circle cx="75" cy="118" r="4" fill="#f59e0b"/>

      {/* Suit buttons */}
      <circle cx="80" cy="148" r="3" fill="#94a3b8"/>
      <circle cx="80" cy="160" r="3" fill="#94a3b8"/>

      {/* Left arm - holding briefcase */}
      <ellipse cx="27" cy="158" rx="18" ry="46" fill="#1e293b" transform="rotate(-8, 27, 158)"/>
      {/* Right arm - raised / pointing */}
      <ellipse cx="133" cy="148" rx="18" ry="44" fill="#1e293b"
        transform={talking ? 'rotate(-35, 133, 148)' : 'rotate(10, 133, 148)'}
        style={{ transition: 'transform 0.3s ease' }}
      />

      {/* Briefcase - brown leather */}
      <rect x="2" y="192" width="44" height="32" rx="5" fill="#92400e"/>
      <rect x="16" y="186" width="16" height="10" rx="3" fill="#78350f" stroke="#92400e" strokeWidth="1.5"/>
      <line x1="2" y1="208" x2="46" y2="208" stroke="#78350f" strokeWidth="1.5"/>
      <rect x="20" y="205" width="12" height="6" rx="2" fill="#f59e0b"/>
      {/* Briefcase stitching */}
      <rect x="4" y="194" width="40" height="28" rx="4" fill="none" stroke="#78350f" strokeWidth="1" strokeDasharray="3,2"/>

      {/* Fat neck */}
      <ellipse cx="80" cy="100" rx="28" ry="18" fill="#fde68a"/>
      {/* Double chin */}
      <ellipse cx="80" cy="108" rx="34" ry="16" fill="#fde68a"/>

      {/* Fat face */}
      <ellipse cx="80" cy="65" rx="46" ry="50" fill="#fde68a"/>
      {/* Cheeks */}
      <ellipse cx="45" cy="72" rx="14" ry="10" fill="#fbbf24" opacity="0.4"/>
      <ellipse cx="115" cy="72" rx="14" ry="10" fill="#fbbf24" opacity="0.4"/>

      {/* Ears */}
      <ellipse cx="34" cy="68" rx="9" ry="13" fill="#fde68a"/>
      <ellipse cx="126" cy="68" rx="9" ry="13" fill="#fde68a"/>

      {/* Hair - thinning / comb over */}
      <path d="M 36 40 Q 80 18 124 40 Q 110 28 80 30 Q 50 28 36 40" fill="#3b1f00"/>
      <path d="M 36 40 Q 50 32 80 30" stroke="#3b1f00" strokeWidth="2" fill="none"/>
      <path d="M 124 40 Q 110 32 80 30" stroke="#3b1f00" strokeWidth="2" fill="none"/>

      {/* Eyes - stern */}
      <circle cx="64" cy="62" r="9" fill="white"/>
      <circle cx="96" cy="62" r="9" fill="white"/>
      <circle cx="65" cy="63" r="5.5" fill="#1f2937"/>
      <circle cx="97" cy="63" r="5.5" fill="#1f2937"/>
      <circle cx="63" cy="61" r="1.5" fill="white"/>
      <circle cx="95" cy="61" r="1.5" fill="white"/>
      {/* Glasses */}
      <circle cx="64" cy="62" r="11" fill="none" stroke="#b45309" strokeWidth="2.5"/>
      <circle cx="96" cy="62" r="11" fill="none" stroke="#b45309" strokeWidth="2.5"/>
      <line x1="75" y1="62" x2="85" y2="62" stroke="#b45309" strokeWidth="2"/>
      <line x1="34" y1="60" x2="53" y2="62" stroke="#b45309" strokeWidth="2"/>
      <line x1="107" y1="62" x2="126" y2="60" stroke="#b45309" strokeWidth="2"/>

      {/* Eyebrows - stern furrowed */}
      <path d="M 53 50 Q 64 46 75 51" stroke="#3b1f00" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <path d="M 85 51 Q 96 46 107 50" stroke="#3b1f00" strokeWidth="3" fill="none" strokeLinecap="round"/>

      {/* Mustache - thick */}
      <path d="M 62 82 Q 80 90 98 82" fill="#3b1f00"/>
      <path d="M 62 82 Q 71 86 80 83 Q 89 86 98 82 Q 89 90 80 88 Q 71 90 62 82Z" fill="#3b1f00"/>

      {/* Mouth */}
      <path
        d={talking ? 'M 67 96 Q 80 105 93 96' : 'M 67 97 Q 80 102 93 97'}
        stroke="#92400e" strokeWidth="2" fill={talking ? '#fde68a' : 'none'}
        strokeLinecap="round"
        style={{ transition: 'd 0.2s' }}
      />

      {/* Watch - gold Rolex */}
      <rect x="14" y="196" width="14" height="10" rx="2" fill="#f59e0b"/>
      <rect x="15" y="197" width="12" height="8" rx="1.5" fill="#fef3c7"/>
      <circle cx="21" cy="201" r="3" fill="#f59e0b"/>
    </svg>
  );
}

const LAWYER_SCRIPT = [
  { delay: 500,  text: '*langkah sepatu mahal terdengar*', style: 'italic text-gray-500' },
  { delay: 1400, text: 'Selamat pagi, atau malam, saya tidak peduli.', style: 'text-gray-300' },
  { delay: 2600, text: 'Saya Ardian S.H., M.H., pengacara senior dari firma hukum bergengsi.', style: 'text-gray-300' },
  { delay: 4000, text: 'Klien saya — BANK ini — telah melakukan topup modal secara tidak wajar.', style: 'text-yellow-300' },
  { delay: 5500, text: 'Dengan hormat dan tanpa penyesalan...', style: 'text-white font-bold' },
  { delay: 6500, text: '⚖️ BANK INI DINYATAKAN RESMI PAILIT! ⚖️', style: 'text-red-400 font-black text-lg' },
  { delay: 7800, text: 'Permainan selesai. Player menang telak.', style: 'text-green-400 font-bold' },
];

export default function LawyerAnimation({ totalTopup, playerTotalWin, playerMoney, onComplete }: Props) {
  const [visibleLines, setVisibleLines] = useState<number[]>([]);
  const [talking, setTalking] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [slideIn, setSlideIn] = useState(false);

  useEffect(() => {
    setTimeout(() => setSlideIn(true), 100);

    LAWYER_SCRIPT.forEach((line, i) => {
      setTimeout(() => {
        setVisibleLines(prev => [...prev, i]);
        setTalking(true);
        setTimeout(() => setTalking(false), 400);
      }, line.delay);
    });

    setTimeout(() => setShowStats(true), 8500);
    setTimeout(() => onComplete(), 11500);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/90 backdrop-blur-sm pb-0">
      {/* Dark courtroom atmosphere */}
      <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent pointer-events-none"/>

      {/* Spotlight on lawyer */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-64 h-full bg-gradient-to-t from-yellow-900/20 to-transparent pointer-events-none rounded-full"/>

      <div className="relative w-full max-w-lg mx-4 mb-0">
        {/* Stats panel - slides in after speech */}
        {showStats && (
          <div className="absolute -top-4 left-0 right-0 bg-gray-950 border border-yellow-600 rounded-xl p-4 animate-fade-in mx-2">
            <div className="text-yellow-400 font-black text-center text-sm mb-3 tracking-wider">
              ⚖️ PUTUSAN FINAL ⚖️
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-red-950/60 rounded-lg p-2">
                <div className="text-red-400 font-bold">Total Topup Bank</div>
                <div className="text-red-300 font-black text-sm">${totalTopup.toLocaleString()}</div>
                <div className="text-red-700 text-xs">dari modal $10,000</div>
              </div>
              <div className="bg-green-950/60 rounded-lg p-2">
                <div className="text-green-400 font-bold">Player Menang</div>
                <div className="text-green-300 font-black text-sm">${(playerMoney - 1000).toLocaleString()}</div>
                <div className="text-green-700 text-xs">net profit</div>
              </div>
              <div className="bg-yellow-950/60 rounded-lg p-2">
                <div className="text-yellow-400 font-bold">Saldo Akhir</div>
                <div className="text-yellow-300 font-black text-sm">${playerMoney.toLocaleString()}</div>
                <div className="text-yellow-700 text-xs">dibawa pulang</div>
              </div>
            </div>
            <button
              onClick={onComplete}
              className="w-full mt-3 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-black rounded-lg transition-colors"
            >
              🏆 Terima Kemenangan
            </button>
          </div>
        )}

        {/* Speech bubble */}
        <div className="bg-white rounded-2xl rounded-bl-none p-4 mb-2 mx-6 min-h-[140px] shadow-2xl">
          <div className="space-y-1.5">
            {LAWYER_SCRIPT.map((line, i) => (
              <p
                key={i}
                className={`text-sm transition-all duration-300 ${line.style} ${
                  visibleLines.includes(i) ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'
                }`}
              >
                {line.text}
              </p>
            ))}
          </div>
        </div>

        {/* Fat lawyer character */}
        <div
          className="flex justify-start pl-4 transition-all duration-700"
          style={{ transform: slideIn ? 'translateX(0)' : 'translateX(-120%)' }}
        >
          <FatLawyer talking={talking}/>
        </div>
      </div>
    </div>
  );
}
