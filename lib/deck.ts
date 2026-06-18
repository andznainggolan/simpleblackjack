import { Card, CardSuit, CardValue, CardStatus } from './types';

const SUIT_RANGES: { suit: CardSuit; min: number; max: number }[] = [
  { suit: CardSuit.CLUB,    min: 1,  max: 13 },
  { suit: CardSuit.SPADE,   min: 14, max: 26 },
  { suit: CardSuit.HEART,   min: 27, max: 39 },
  { suit: CardSuit.DIAMOND, min: 40, max: 52 },
];

export function getSuit(cardId: number): CardSuit {
  for (const range of SUIT_RANGES) {
    if (cardId >= range.min && cardId <= range.max) return range.suit;
  }
  return CardSuit.SPADE;
}

export function getCardValue(cardId: number): CardValue {
  const pos = cardId % 13 === 0 ? 13 : cardId % 13;
  const map: Record<number, CardValue> = {
    1: CardValue.ACE,   2: CardValue.TWO,   3: CardValue.THREE,
    4: CardValue.FOUR,  5: CardValue.FIVE,  6: CardValue.SIX,
    7: CardValue.SEVEN, 8: CardValue.EIGHT, 9: CardValue.NINE,
    10: CardValue.TEN,  11: CardValue.JACK, 12: CardValue.QUEEN,
    13: CardValue.KING,
  };
  return map[pos] ?? CardValue.ACE;
}

export function getNumericValue(value: CardValue): number {
  if (value === CardValue.ACE) return 1;
  if (value >= CardValue.TEN) return 10;
  return value + 1; // TWO=1 in enum → numeric 2
}

export function buildCard(cardId: number, status: CardStatus = CardStatus.VISIBLE): Card {
  const value = getCardValue(cardId);
  return {
    id: cardId,
    value,
    suit: getSuit(cardId),
    numericValue: getNumericValue(value),
    status,
  };
}

export function shuffleDeck(): Card[] {
  const ids = Array.from({ length: 52 }, (_, i) => i + 1);
  // Fisher-Yates
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.map(id => buildCard(id, CardStatus.VISIBLE));
}

export function cardValueLabel(value: CardValue): string {
  const labels: Record<CardValue, string> = {
    [CardValue.ACE]:   'A',
    [CardValue.TWO]:   '2',
    [CardValue.THREE]: '3',
    [CardValue.FOUR]:  '4',
    [CardValue.FIVE]:  '5',
    [CardValue.SIX]:   '6',
    [CardValue.SEVEN]: '7',
    [CardValue.EIGHT]: '8',
    [CardValue.NINE]:  '9',
    [CardValue.TEN]:   '10',
    [CardValue.JACK]:  'J',
    [CardValue.QUEEN]: 'Q',
    [CardValue.KING]:  'K',
  };
  return labels[value];
}

export function suitSymbol(suit: CardSuit): string {
  const symbols: Record<CardSuit, string> = {
    [CardSuit.CLUB]:    '♣',
    [CardSuit.SPADE]:   '♠',
    [CardSuit.HEART]:   '♥',
    [CardSuit.DIAMOND]: '♦',
  };
  return symbols[suit];
}

export function isRedSuit(suit: CardSuit): boolean {
  return suit === CardSuit.HEART || suit === CardSuit.DIAMOND;
}
