'use client';

import { Card, CardStatus, CardValue, CardSuit } from '@/lib/types';
import { cardValueLabel, suitSymbol, isRedSuit } from '@/lib/deck';

interface Props {
  card: Card;
  className?: string;
}

// viewBox: 0 0 80 120, center: (40, 60)
// Corner label helper — renders top-left label + mirrored bottom-right via rotate(180, 40, 60)
function CornerLabels({ label, sym, color }: { label: string; sym: string; color: string }) {
  return (
    <>
      {/* Top-left */}
      <text x="5" y="14" fontSize="11" fill={color} fontWeight="bold" fontFamily="serif">{label}</text>
      <text x="5" y="24" fontSize="10" fill={color} fontFamily="serif">{sym}</text>
      {/* Bottom-right — exact mirror via rotate 180 around card center */}
      <g transform="rotate(180, 40, 60)">
        <text x="5" y="14" fontSize="11" fill={color} fontWeight="bold" fontFamily="serif">{label}</text>
        <text x="5" y="24" fontSize="10" fill={color} fontFamily="serif">{sym}</text>
      </g>
    </>
  );
}

// Pip positions: [col 0-2, row 0-6]
// col → x: 0=16, 1=40, 2=64   row → y: 0=34, 1=43, 2=52, 3=60, 4=68, 5=77, 6=86
const COL_X = [16, 40, 64];
const ROW_Y = [34, 43, 52, 60, 68, 77, 86];

const PIP_LAYOUTS: Record<number, [number, number][]> = {
  2:  [[1,0],[1,6]],
  3:  [[1,0],[1,3],[1,6]],
  4:  [[0,0],[2,0],[0,6],[2,6]],
  5:  [[0,0],[2,0],[1,3],[0,6],[2,6]],
  6:  [[0,0],[2,0],[0,3],[2,3],[0,6],[2,6]],
  7:  [[0,0],[2,0],[1,2],[0,3],[2,3],[0,6],[2,6]],
  8:  [[0,0],[2,0],[1,2],[0,3],[2,3],[1,4],[0,6],[2,6]],
  9:  [[0,0],[2,0],[0,2],[2,2],[1,3],[0,4],[2,4],[0,6],[2,6]],
  10: [[0,0],[2,0],[1,1],[0,2],[2,2],[0,4],[2,4],[1,5],[0,6],[2,6]],
};

function FaceCard({ value, suit }: { value: CardValue; suit: CardSuit }) {
  const red = isRedSuit(suit);
  const color = red ? '#dc2626' : '#111827';
  const bgColor = red ? '#fef2f2' : '#f0f4ff';
  const accentColor = red ? '#fca5a5' : '#a5b4fc';
  const sym = suitSymbol(suit);
  const label = cardValueLabel(value);

  if (value === CardValue.JACK) {
    return (
      <svg viewBox="0 0 80 120" className="w-full h-full">
        <rect width="80" height="120" fill={bgColor}/>
        <rect x="3" y="3" width="74" height="114" fill="none" stroke={accentColor} strokeWidth="1.5" rx="2"/>
        <CornerLabels label={label} sym={sym} color={color}/>
        {/* Body */}
        <rect x="28" y="58" width="24" height="34" rx="3" fill={color} opacity="0.9"/>
        {/* Head */}
        <ellipse cx="40" cy="44" rx="12" ry="13" fill="#fde68a"/>
        {/* Hair */}
        <ellipse cx="40" cy="34" rx="13" ry="8" fill={color}/>
        {/* Eyes */}
        <circle cx="35" cy="43" r="1.8" fill={color}/>
        <circle cx="45" cy="43" r="1.8" fill={color}/>
        {/* Smile */}
        <path d="M35 49 Q40 53 45 49" stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round"/>
        {/* Collar */}
        <path d="M28 58 L40 65 L52 58" fill={accentColor} stroke={color} strokeWidth="0.8"/>
        {/* Sword */}
        <line x1="57" y1="50" x2="70" y2="98" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
        <rect x="53" y="62" width="10" height="3" rx="1" fill={color}/>
        {/* Epaulettes */}
        <ellipse cx="29" cy="60" rx="5" ry="3" fill={accentColor} stroke={color} strokeWidth="0.5"/>
        <ellipse cx="51" cy="60" rx="5" ry="3" fill={accentColor} stroke={color} strokeWidth="0.5"/>
        {/* Buttons */}
        <circle cx="40" cy="68" r="2" fill={accentColor}/>
        <circle cx="40" cy="76" r="2" fill={accentColor}/>
        {/* Center suit */}
        <text x="40" y="100" textAnchor="middle" fontSize="9" fill={color} opacity="0.4" fontFamily="serif">{sym}</text>
      </svg>
    );
  }

  if (value === CardValue.QUEEN) {
    return (
      <svg viewBox="0 0 80 120" className="w-full h-full">
        <rect width="80" height="120" fill={bgColor}/>
        <rect x="3" y="3" width="74" height="114" fill="none" stroke={accentColor} strokeWidth="1.5" rx="2"/>
        <CornerLabels label={label} sym={sym} color={color}/>
        {/* Crown */}
        <polygon points="20,33 27,19 34,29 40,15 46,29 53,19 60,33" fill="#f59e0b" stroke="#d97706" strokeWidth="1"/>
        <rect x="20" y="31" width="40" height="8" rx="2" fill="#f59e0b" stroke="#d97706" strokeWidth="0.8"/>
        <circle cx="40" cy="23" r="3" fill={red ? '#dc2626' : '#6366f1'}/>
        <circle cx="28" cy="29" r="2" fill="#10b981"/>
        <circle cx="52" cy="29" r="2" fill="#3b82f6"/>
        {/* Face */}
        <ellipse cx="40" cy="49" rx="12" ry="11" fill="#fde68a"/>
        <ellipse cx="28" cy="52" rx="5" ry="9" fill={color} opacity="0.8"/>
        <ellipse cx="52" cy="52" rx="5" ry="9" fill={color} opacity="0.8"/>
        {/* Eyes */}
        <circle cx="35.5" cy="47" r="1.8" fill={color}/>
        <circle cx="44.5" cy="47" r="1.8" fill={color}/>
        <path d="M33 45 L35.5 45.5" stroke={color} strokeWidth="1"/>
        <path d="M47 45 L44.5 45.5" stroke={color} strokeWidth="1"/>
        {/* Lips */}
        <path d="M36 52 Q40 55.5 44 52" stroke={red ? '#dc2626' : '#7c3aed'} strokeWidth="1.5" fill={red ? '#fca5a5' : '#c4b5fd'} strokeLinecap="round"/>
        {/* Dress */}
        <path d="M30 60 L20 100 L60 100 L50 60 Z" fill={color} opacity="0.85"/>
        <path d="M30 60 Q40 67 50 60" fill={accentColor} stroke={color} strokeWidth="0.8"/>
        <circle cx="40" cy="74" r="3" fill={accentColor}/>
        <circle cx="40" cy="84" r="3" fill={accentColor}/>
        <circle cx="60" cy="72" r="6" fill={red ? '#fda4af' : '#c4b5fd'} stroke={color} strokeWidth="0.8"/>
        <text x="60" y="75.5" textAnchor="middle" fontSize="7" fill={color}>{sym}</text>
      </svg>
    );
  }

  // KING
  return (
    <svg viewBox="0 0 80 120" className="w-full h-full">
      <rect width="80" height="120" fill={bgColor}/>
      <rect x="3" y="3" width="74" height="114" fill="none" stroke={accentColor} strokeWidth="1.5" rx="2"/>
      <CornerLabels label={label} sym={sym} color={color}/>
      {/* Crown */}
      <polygon points="18,34 25,18 34,30 40,14 46,30 55,18 62,34" fill="#f59e0b" stroke="#d97706" strokeWidth="1"/>
      <rect x="18" y="32" width="44" height="9" rx="2" fill="#f59e0b" stroke="#d97706" strokeWidth="0.8"/>
      <circle cx="40" cy="21" r="3.5" fill={red ? '#dc2626' : '#6366f1'}/>
      <circle cx="26" cy="28" r="2.5" fill="#10b981"/>
      <circle cx="54" cy="28" r="2.5" fill="#3b82f6"/>
      {/* Face */}
      <ellipse cx="40" cy="50" rx="13" ry="12" fill="#fde68a"/>
      <ellipse cx="40" cy="60" rx="11" ry="7" fill={color} opacity="0.7"/>
      <path d="M32 54 Q36 57 40 54 Q44 57 48 54" fill={color} opacity="0.9"/>
      <circle cx="35" cy="47" r="2" fill={color}/>
      <circle cx="45" cy="47" r="2" fill={color}/>
      <path d="M32 44 Q35 42 38 44" stroke={color} strokeWidth="1.5" fill="none"/>
      <path d="M42 44 Q45 42 48 44" stroke={color} strokeWidth="1.5" fill="none"/>
      {/* Robe */}
      <rect x="24" y="62" width="32" height="40" rx="3" fill={color} opacity="0.9"/>
      <path d="M24 62 L40 70 L56 62" fill={accentColor} stroke={color} strokeWidth="0.8"/>
      <rect x="24" y="62" width="4" height="40" fill={accentColor} opacity="0.5"/>
      <rect x="52" y="62" width="4" height="40" fill={accentColor} opacity="0.5"/>
      {/* Orb */}
      <circle cx="26" cy="77" r="7" fill="#f59e0b" stroke="#d97706" strokeWidth="1"/>
      <circle cx="26" cy="77" r="4" fill={red ? '#fca5a5' : '#a5b4fc'}/>
      <text x="26" y="80" textAnchor="middle" fontSize="6" fill={color}>{sym}</text>
      {/* Scepter */}
      <line x1="60" y1="60" x2="60" y2="100" stroke={color} strokeWidth="3" strokeLinecap="round"/>
      <polygon points="60,54 64,62 56,62" fill="#f59e0b" stroke="#d97706" strokeWidth="0.8"/>
      <circle cx="40" cy="76" r="3" fill="#f59e0b"/>
      <circle cx="40" cy="86" r="3" fill="#f59e0b"/>
    </svg>
  );
}

function AceCard({ suit }: { suit: CardSuit }) {
  const red = isRedSuit(suit);
  const color = red ? '#dc2626' : '#111827';
  const bgColor = red ? '#fef2f2' : '#f0f4ff';
  const accentColor = red ? '#fca5a5' : '#a5b4fc';
  const sym = suitSymbol(suit);

  return (
    <svg viewBox="0 0 80 120" className="w-full h-full">
      <rect width="80" height="120" fill={bgColor}/>
      <rect x="3" y="3" width="74" height="114" fill="none" stroke={accentColor} strokeWidth="1.5" rx="2"/>
      <CornerLabels label="A" sym={sym} color={color}/>
      {/* Large center suit */}
      <text x="40" y="70" textAnchor="middle" fontSize="44" fill={color} opacity="0.9" fontFamily="serif">{sym}</text>
      <circle cx="40" cy="62" r="28" fill="none" stroke={accentColor} strokeWidth="1" opacity="0.4"/>
    </svg>
  );
}

function PipCard({ numericValue, suit }: { numericValue: number; suit: CardSuit }) {
  const red = isRedSuit(suit);
  const color = red ? '#dc2626' : '#111827';
  const bgColor = red ? '#fef2f2' : '#f0f4ff';
  const accentColor = red ? '#fca5a5' : '#a5b4fc';
  const sym = suitSymbol(suit);
  const label = String(numericValue === 10 ? '10' : numericValue);
  const positions = PIP_LAYOUTS[numericValue] ?? [];

  return (
    <svg viewBox="0 0 80 120" className="w-full h-full">
      <rect width="80" height="120" fill={bgColor}/>
      <rect x="3" y="3" width="74" height="114" fill="none" stroke={accentColor} strokeWidth="1.5" rx="2"/>
      <CornerLabels label={label} sym={sym} color={color}/>
      {positions.map(([col, row], i) => {
        const x = COL_X[col];
        const y = ROW_Y[row];
        // Pips in bottom half are drawn upside-down (standard card design)
        const flip = row > 3;
        return (
          <text
            key={i}
            x={x} y={y + 5}
            textAnchor="middle"
            fontSize="14"
            fill={color}
            fontFamily="serif"
            transform={flip ? `rotate(180, ${x}, ${y})` : undefined}
          >
            {sym}
          </text>
        );
      })}
    </svg>
  );
}

function CardBack() {
  return (
    <svg viewBox="0 0 80 120" className="w-full h-full">
      <rect width="80" height="120" rx="6" fill="#1e3a8a"/>
      <rect x="5" y="5" width="70" height="110" rx="4" fill="none" stroke="#3b82f6" strokeWidth="1.5"/>
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={`d1-${i}`} x1={-20 + i*10} y1="0" x2={i*10+20} y2="120"
          stroke="#2563eb" strokeWidth="0.8" opacity="0.5"/>
      ))}
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={`d2-${i}`} x1={20+i*10} y1="0" x2={i*10-20} y2="120"
          stroke="#2563eb" strokeWidth="0.8" opacity="0.5"/>
      ))}
      <rect x="30" y="45" width="20" height="30" rx="2" fill="#1d4ed8" transform="rotate(45 40 60)"/>
      <text x="40" y="64" textAnchor="middle" fontSize="14" fill="#93c5fd" fontFamily="serif">♠</text>
    </svg>
  );
}

export default function PlayingCard({ card, className = '' }: Props) {
  const hidden = card.status === CardStatus.INVISIBLE;

  return (
    <div className={`relative w-16 h-24 rounded-lg overflow-hidden shadow-lg select-none flex-shrink-0 ${className}`}>
      {hidden ? (
        <CardBack/>
      ) : card.value === CardValue.ACE ? (
        <AceCard suit={card.suit}/>
      ) : card.value === CardValue.JACK || card.value === CardValue.QUEEN || card.value === CardValue.KING ? (
        <FaceCard value={card.value} suit={card.suit}/>
      ) : (
        <PipCard numericValue={card.numericValue} suit={card.suit}/>
      )}
    </div>
  );
}
