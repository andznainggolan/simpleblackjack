export enum CardValue {
  ACE = 0, TWO, THREE, FOUR, FIVE, SIX, SEVEN, EIGHT, NINE, TEN,
  JACK, QUEEN, KING
}

export enum CardSuit {
  CLUB = 'club',
  SPADE = 'spade',
  HEART = 'heart',
  DIAMOND = 'diamond',
}

export enum ComputerType {
  DEALER = 'DEALER',
  PLAYER = 'PLAYER',
}

export enum Hierarchy {
  BLACKJACK = 0,
  BELOW5 = 1,
  HIGHCARD = 2,
  BUSTED = 3,
}

export enum Action {
  HIT = 'HIT',
  STAY = 'STAY',
}

export enum CardStatus {
  VISIBLE = 'visible',
  INVISIBLE = 'invisible',
}

export enum BetAmount {
  ZERO = 0,
  FIFTY = 50,
  ONE_HUNDRED = 100,
  TWO_HUNDRED = 200,
  FIVE_HUNDRED = 500,
}

export interface Card {
  id: number;          // 1–52
  value: CardValue;
  suit: CardSuit;
  numericValue: number; // 1–10 (face cards = 10, ace = 1)
  status: CardStatus;
}

export interface PlayerState {
  type: ComputerType;
  name: string;
  money: number;
  bet: number;
  cards: Card[];
  goal: Hierarchy;
  action: Action;
  totalValue: number;
  wins: number;
  losses: number;
}

export type GamePhase =
  | 'idle'
  | 'betting'
  | 'player-turn'
  | 'cyf-player-turn'
  | 'cyf-dealer-turn'
  | 'dealer-turn'
  | 'result'
  | 'dealer-bankrupt'   // bank bangkrut → topup compounding
  | 'dealer-pailit'     // bank terlalu sering topup → lawyer datang
  | 'gameover';

export interface CyfHintState {
  nextCardValue: number;
  nextCardSafe: boolean;  // true = hit won't bust
  currentTotal: number;
  canHit: boolean;        // false = already at 5 cards or busted
}

export interface GameLog {
  id: string;
  message: string;
  type: 'info' | 'win' | 'lose' | 'action' | 'system';
}

export interface GameState {
  phase: GamePhase;
  gameNumber: number;
  deck: Card[];
  player: PlayerState;
  dealer: PlayerState;
  nextDeckIndex: number;
  logs: GameLog[];
  resultMessage: string;
  isChoyunfat: boolean;
  dealerTopupCount: number;    // berapa kali bank sudah topup
  dealerTotalTopup: number;    // total uang yang sudah ditopup bank
  dealerTopupAmount: number;   // topup terakhir (untuk animasi)
  playerTotalWin: number;      // total kemenangan player dari awal
  playerWinStreak: number;     // berapa ronde berturut-turut CYF menang
  cyfPostTopupHands: number;   // berapa tangan dimainkan sejak bank pertama topup (untuk compound bet per hand)
}
