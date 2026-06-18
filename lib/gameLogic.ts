import {
  PlayerState, ComputerType, Hierarchy, Action, CardStatus,
  BetAmount, GameState, GameLog, GamePhase, Card, CyfHintState,
} from './types';
import { shuffleDeck, buildCard } from './deck';

const PLAYER_START_MONEY = 1000;
const DEALER_BUDGET_MONEY = 10000;
const BLACKJACK = 21;

// SESSION_TAG changes on every hot-module reload so IDs never collide with stale log state
const SESSION_TAG = Date.now().toString(36);
let logCounter = 0;
function makeLog(message: string, type: GameLog['type'] = 'info'): GameLog {
  return { id: `${SESSION_TAG}-${logCounter++}`, message, type };
}

function hierarchyLabel(h: Hierarchy): string {
  return ['Blackjack!!', 'Below 5!', 'High Card', 'Busted'][h];
}

function actionLabel(a: Action): string {
  return a === Action.HIT ? 'Hit' : 'Stay';
}

function selectBet(level: number): BetAmount {
  const map: Record<number, BetAmount> = {
    1: BetAmount.ZERO, 2: BetAmount.FIFTY, 3: BetAmount.ONE_HUNDRED,
    4: BetAmount.TWO_HUNDRED, 5: BetAmount.FIVE_HUNDRED,
  };
  return map[level] ?? BetAmount.ZERO;
}

function calcTotal(cards: Card[]): number {
  return cards.reduce((sum, c) => {
    if (c.status === CardStatus.VISIBLE) return sum + c.numericValue;
    return sum;
  }, 0);
}

function calcTotalAll(cards: Card[]): number {
  return cards.reduce((sum, c) => sum + c.numericValue, 0);
}

// Mirrors the original C++ playerAI logic
function runPlayerAI(
  player: PlayerState,
  dealer: PlayerState,
  deck: Card[],
  isChoyunfat: boolean,
  logs: GameLog[],
): { player: PlayerState; nextDeckIndex: number } {
  const hand = [...player.cards];
  let deckIdx = 4; // first 4 cards dealt (0=dealer1, 1=player1, 2=dealer2, 3=player2)

  let total = hand[0].numericValue + hand[1].numericValue;

  // Natural blackjack check (ace + 10-value)
  if (
    (hand[0].numericValue === 1 && hand[1].numericValue === 10) ||
    (hand[0].numericValue === 10 && hand[1].numericValue === 1)
  ) {
    total += 10;
  }

  if (total === BLACKJACK) {
    player = { ...player, goal: Hierarchy.BLACKJACK, action: Action.STAY, totalValue: BLACKJACK };
    logs.push(makeLog(`[PLAYER] Total: ${total} → ${hierarchyLabel(Hierarchy.BLACKJACK)} | ${actionLabel(Action.STAY)}`, 'action'));
    return { player: { ...player, cards: hand }, nextDeckIndex: deckIdx };
  }

  // Soft hand (has ace)
  let totalTmp = 0;
  if (hand[0].numericValue === 1 || hand[1].numericValue === 1) {
    total = 11 + (hand[0].numericValue === 1 ? hand[1].numericValue : hand[0].numericValue);
    totalTmp = total;
    if (total >= 15) {
      player = { ...player, goal: Hierarchy.HIGHCARD, action: Action.STAY, totalValue: total };
      logs.push(makeLog(`[PLAYER] Soft hand ${total} → Stay (High Card)`, 'action'));
      return { player: { ...player, cards: hand }, nextDeckIndex: deckIdx };
    } else {
      total -= 10;
      totalTmp = total;
    }
  }

  const dealer1stValue = dealer.cards[0].numericValue;

  // Hit loop — no card limit, patokan selalu 21
  while (deckIdx < deck.length) {
    if (total > BLACKJACK) {
      player = { ...player, goal: Hierarchy.BUSTED, action: Action.STAY, totalValue: total };
      logs.push(makeLog(`[PLAYER] Busted! Total: ${total}`, 'action'));
      return { player: { ...player, cards: hand }, nextDeckIndex: deckIdx };
    }

    if (total >= 15) {
      player = { ...player, goal: Hierarchy.HIGHCARD, action: Action.STAY, totalValue: total };
      logs.push(makeLog(`[PLAYER] Total: ${total} → Stay (High Card)`, 'action'));
      return { player: { ...player, cards: hand }, nextDeckIndex: deckIdx };
    }

    // Decide hit or stay
    if (player.cards[0].numericValue > dealer1stValue) {
      if (total >= 12 && dealer1stValue >= 3 && dealer1stValue <= 5) {
        player = { ...player, goal: Hierarchy.HIGHCARD, action: Action.STAY, totalValue: total };
        logs.push(makeLog(`[PLAYER] Total: ${total} vs Dealer ${dealer1stValue} → Stay`, 'action'));
        return { player: { ...player, cards: hand }, nextDeckIndex: deckIdx };
      }
    }

    const newCard = { ...deck[deckIdx], status: CardStatus.VISIBLE };
    hand.push(newCard);
    total += newCard.numericValue;
    logs.push(makeLog(`[PLAYER] Hit → drew ${newCard.numericValue} | Total now: ${total}`, 'action'));
    deckIdx++;
  }

  if (total > BLACKJACK) {
    player = { ...player, goal: Hierarchy.BUSTED, action: Action.STAY, totalValue: total };
  } else if (total === BLACKJACK) {
    player = { ...player, goal: Hierarchy.BLACKJACK, action: Action.STAY, totalValue: BLACKJACK };
  } else {
    player = { ...player, goal: Hierarchy.HIGHCARD, action: Action.STAY, totalValue: total };
  }

  logs.push(makeLog(`[PLAYER] Final: ${total} → ${hierarchyLabel(player.goal)} | ${actionLabel(player.action)}`, 'action'));
  return { player: { ...player, cards: hand }, nextDeckIndex: deckIdx };
}

// Mirrors the original C++ dealerAI logic
function runDealerAI(
  dealer: PlayerState,
  player: PlayerState,
  deck: Card[],
  startDeckIdx: number,
  logs: GameLog[],
): { dealer: PlayerState } {
  const hand = dealer.cards.map(c => ({ ...c, status: CardStatus.VISIBLE }));
  let deckIdx = startDeckIdx;

  let total = hand[0].numericValue + hand[1].numericValue;

  if (
    (hand[0].numericValue === 1 && hand[1].numericValue === 10) ||
    (hand[0].numericValue === 10 && hand[1].numericValue === 1)
  ) {
    total += 10;
  }

  if (total === BLACKJACK) {
    dealer = { ...dealer, cards: hand, goal: Hierarchy.BLACKJACK, action: Action.STAY, totalValue: BLACKJACK };
    logs.push(makeLog(`[DEALER] Total: ${total} → Blackjack!! | Stay`, 'action'));
    return { dealer };
  }

  // Soft hand
  if (hand[0].numericValue === 1 || hand[1].numericValue === 1) {
    total = 11 + (hand[0].numericValue === 1 ? hand[1].numericValue : hand[0].numericValue);
    if (total >= 15) {
      dealer = { ...dealer, cards: hand, goal: Hierarchy.HIGHCARD, action: Action.STAY, totalValue: total };
      logs.push(makeLog(`[DEALER] Soft hand ${total} → Stay (High Card)`, 'action'));
      return { dealer };
    } else {
      total -= 10;
    }
  }

  // Hit loop — no card limit, patokan selalu 21
  while (deckIdx < deck.length) {
    if (total > BLACKJACK) {
      dealer = { ...dealer, cards: hand, goal: Hierarchy.BUSTED, action: Action.STAY, totalValue: total };
      logs.push(makeLog(`[DEALER] Busted! Total: ${total}`, 'action'));
      return { dealer };
    }

    if (total >= 15) {
      dealer = { ...dealer, cards: hand, goal: Hierarchy.HIGHCARD, action: Action.STAY, totalValue: total };
      logs.push(makeLog(`[DEALER] Total: ${total} → Stay (High Card)`, 'action'));
      return { dealer };
    }

    const newCard = { ...deck[deckIdx], status: CardStatus.VISIBLE };
    hand.push(newCard);
    total += newCard.numericValue;
    logs.push(makeLog(`[DEALER] Hit → drew ${newCard.numericValue} | Total now: ${total}`, 'action'));
    deckIdx++;
  }

  if (total > BLACKJACK) {
    dealer = { ...dealer, cards: hand, goal: Hierarchy.BUSTED, action: Action.STAY, totalValue: total };
  } else if (total === BLACKJACK) {
    dealer = { ...dealer, cards: hand, goal: Hierarchy.BLACKJACK, action: Action.STAY, totalValue: BLACKJACK };
  } else {
    dealer = { ...dealer, cards: hand, goal: Hierarchy.HIGHCARD, action: Action.STAY, totalValue: total };
  }

  logs.push(makeLog(`[DEALER] Final: ${total} → ${hierarchyLabel(dealer.goal)} | ${actionLabel(dealer.action)}`, 'action'));
  return { dealer };
}

function determineResult(
  player: PlayerState,
  dealer: PlayerState,
  logs: GameLog[],
): { player: PlayerState; dealer: PlayerState; resultMessage: string } {
  let resultMessage = '';
  let playerMoney = player.money;
  let dealerMoney = dealer.money;
  const bet = player.bet;

  switch (player.goal) {
    case Hierarchy.BLACKJACK:
      if (dealer.goal === Hierarchy.BLACKJACK) {
        resultMessage = `Dealer wins by Blackjack!! Player loses $${bet}`;
        playerMoney -= bet;
        dealerMoney += bet;
        logs.push(makeLog(resultMessage, 'lose'));
      } else {
        const prize = bet + Math.floor(bet / 2);
        resultMessage = `Player wins by Blackjack!! +$${prize} (1.5× bet bonus!)`;
        playerMoney += prize;
        dealerMoney -= prize;
        logs.push(makeLog(resultMessage, 'win'));
      }
      break;

    case Hierarchy.HIGHCARD:
      if (dealer.goal <= Hierarchy.HIGHCARD) {
        if (dealer.totalValue >= player.totalValue) {
          resultMessage = `Dealer wins by ${hierarchyLabel(dealer.goal)} (${dealer.totalValue} vs ${player.totalValue}). Player -$${bet}`;
          playerMoney -= bet;
          dealerMoney += bet;
          logs.push(makeLog(resultMessage, 'lose'));
        } else {
          resultMessage = `Player wins by High Card (${player.totalValue} vs ${dealer.totalValue})! +$${bet}`;
          playerMoney += bet;
          dealerMoney -= bet;
          logs.push(makeLog(resultMessage, 'win'));
        }
      } else {
        resultMessage = `Player wins! Dealer busted. +$${bet}`;
        playerMoney += bet;
        dealerMoney -= bet;
        logs.push(makeLog(resultMessage, 'win'));
      }
      break;

    case Hierarchy.BUSTED:
      resultMessage = `Player busted! Dealer wins by ${hierarchyLabel(dealer.goal)}. -$${bet}`;
      playerMoney -= bet;
      dealerMoney += bet;
      logs.push(makeLog(resultMessage, 'lose'));
      break;
  }

  return {
    player: { ...player, money: playerMoney },
    dealer: { ...dealer, money: dealerMoney },
    resultMessage,
  };
}

export function createInitialState(playerName: string, isChoyunfat: boolean): GameState {
  const player: PlayerState = {
    type: ComputerType.PLAYER,
    name: playerName || 'PLAYER',
    money: PLAYER_START_MONEY,
    bet: 0, cards: [],
    goal: Hierarchy.HIGHCARD,
    action: Action.STAY,
    totalValue: 0,
    wins: 0, losses: 0,
  };
  const dealer: PlayerState = {
    type: ComputerType.DEALER,
    name: 'DEALER',
    money: DEALER_BUDGET_MONEY,
    bet: 0, cards: [],
    goal: Hierarchy.HIGHCARD,
    action: Action.STAY,
    totalValue: 0,
    wins: 0, losses: 0,
  };
  return {
    phase: 'idle',
    gameNumber: 0,
    deck: [],
    player,
    dealer,
    nextDeckIndex: 4,
    logs: [makeLog('Welcome to Casino de Puting Kahoy! 🃏', 'system')],
    resultMessage: '',
    isChoyunfat,
    dealerTopupCount: 0,
    dealerTotalTopup: 0,
    dealerTopupAmount: 0,
    playerTotalWin: 0,
    playerWinStreak: 0,
    cyfPostTopupHands: 0,
  };
}

const LAWYER_TOPUP_THRESHOLD = 3; // setelah 3x topup, lawyer datang

export function resumeAfterBankrupt(state: GameState): GameState {
  // Dipanggil setelah animasi topup selesai → lanjut ronde berikutnya
  return startNewRound(state);
}

export function startNewRound(state: GameState): GameState {
  const logs: GameLog[] = [...state.logs];

  // Bank bangkrut → topup compounding atau lawyer
  if (state.dealer.money < 500) {
    const topupCount = state.dealerTopupCount + 1;

    if (topupCount > LAWYER_TOPUP_THRESHOLD) {
      // Bank sudah terlalu sering topup → lawyer datang → pailit
      logs.push(makeLog('🏛️ Bank telah melebihi batas topup! Pengacara sedang menuju lokasi...', 'system'));
      return { ...state, phase: 'dealer-pailit', logs };
    }

    // Compounding topup: 10k → 20k → 40k → 80k
    const topupAmount = DEALER_BUDGET_MONEY * Math.pow(2, topupCount);
    const dealerTotalTopup = state.dealerTotalTopup + topupAmount;
    logs.push(makeLog(
      `🔥 BANK BANGKRUT #${topupCount}! Topup compounding: +$${topupAmount.toLocaleString()} | Total topup: $${dealerTotalTopup.toLocaleString()}`,
      'system',
    ));
    return {
      ...state,
      phase: 'dealer-bankrupt',
      dealerTopupCount: topupCount,
      dealerTotalTopup,
      dealerTopupAmount: topupAmount,
      dealer: { ...state.dealer, money: topupAmount },
      logs,
    };
  }

  if (state.player.money < 50) {
    logs.push(makeLog('Player has insufficient funds! Game Over.', 'system'));
    return { ...state, phase: 'gameover', logs };
  }

  const gameNumber = state.gameNumber + 1;
  logs.push(makeLog(`─── Game #${gameNumber} ───`, 'system'));

  // Determine bet
  const money = state.player.money;
  let maxBetLevel = 1;
  if (money >= 500) maxBetLevel = 5;
  else if (money >= 200) maxBetLevel = 4;
  else if (money >= 100) maxBetLevel = 3;
  else if (money >= 50) maxBetLevel = 2;

  let betLevel = Math.floor(Math.random() * maxBetLevel) + 1;

  // Never leave on the very first game
  if (betLevel === 1 && state.gameNumber === 0) betLevel = 2;

  if (state.isChoyunfat) {
    // CYF: selalu bet max, hanya leave kalau surplus besar dan chance kecil
    if (betLevel === 1) {
      const surplus = money - PLAYER_START_MONEY;
      const bigSurplus = surplus > 3000;
      const playedEnough = state.gameNumber >= 5;
      const rareChance = Math.random() < 0.08; // 8% chance leave
      if (!(bigSurplus && playedEnough && rareChance)) betLevel = 5;
    } else {
      betLevel = 5;
    }
  }

  if (betLevel === 1) {
    const surplus = money - PLAYER_START_MONEY;
    let msg = '';
    if (surplus > 0) msg = `Robot decides to leave. Surplus: +$${surplus}`;
    else if (surplus === 0) msg = 'Robot decides to leave. Even (no change).';
    else msg = `Robot decides to leave. Deficit: -$${Math.abs(surplus)}`;
    logs.push(makeLog(msg, 'system'));
    return { ...state, phase: 'gameover', gameNumber, logs };
  }

  // CYF bet — escalating strategy based on win streak and bank topup
  let bet: number;
  let cyfPostTopupHands = state.cyfPostTopupHands;

  if (state.isChoyunfat && state.dealerTopupCount > 0) {
    // Bank sudah pernah topup → 2x lipat setiap tangan yang dimainkan
    cyfPostTopupHands += 1;
    const compoundBet = BetAmount.FIVE_HUNDRED * Math.pow(2, cyfPostTopupHands);
    bet = Math.min(compoundBet, money);
    logs.push(makeLog(
      `⚡ CYF COMPOUND BET: $${bet.toLocaleString()} (tangan ke-${cyfPostTopupHands} sejak topup bank!)`,
      'info'
    ));
  } else if (state.isChoyunfat && gameNumber >= 5 && state.playerWinStreak > 0) {
    // Hand 5+ dengan win streak → semakin bersemangat
    const streakBet = BetAmount.FIVE_HUNDRED * Math.pow(2, state.playerWinStreak);
    bet = Math.min(streakBet, money);
    logs.push(makeLog(
      `🔥 CYF STREAK BET: $${bet.toLocaleString()} (streak ${state.playerWinStreak}x menang berturut-turut!)`,
      'info'
    ));
  } else {
    bet = selectBet(betLevel);
    logs.push(makeLog(`Player money: $${money} | Bet: $${bet}`, 'info'));
  }

  // Shuffle & deal
  const deck = shuffleDeck();
  // Deal: deck[0]=dealer1(visible), deck[1]=player1, deck[2]=dealer2(hidden), deck[3]=player2
  const dealerCards: Card[] = [
    { ...deck[0], status: CardStatus.VISIBLE },
    { ...deck[2], status: CardStatus.INVISIBLE },
  ];
  const playerCards: Card[] = [
    { ...deck[1], status: CardStatus.VISIBLE },
    { ...deck[3], status: CardStatus.VISIBLE },
  ];

  const player: PlayerState = {
    ...state.player, bet, cards: playerCards,
    goal: Hierarchy.HIGHCARD, action: Action.STAY, totalValue: 0,
  };
  const dealer: PlayerState = {
    ...state.dealer, cards: dealerCards,
    goal: Hierarchy.HIGHCARD, action: Action.STAY, totalValue: 0,
  };

  const phase = state.isChoyunfat ? 'cyf-player-turn' : 'player-turn';

  return {
    ...state, phase, gameNumber, deck, player, dealer,
    nextDeckIndex: 4, logs, resultMessage: '', cyfPostTopupHands,
  };
}

export function runPlayerTurn(state: GameState): GameState {
  const logs: GameLog[] = [...state.logs];

  const { player, nextDeckIndex } = runPlayerAI(
    state.player, state.dealer, state.deck, state.isChoyunfat, logs,
  );

  return {
    ...state,
    phase: 'dealer-turn',
    player,
    nextDeckIndex,
    logs,
  };
}

export function runDealerTurn(state: GameState): GameState {
  const logs: GameLog[] = [...state.logs];

  const { dealer } = runDealerAI(
    state.dealer, state.player, state.deck, state.nextDeckIndex, logs,
  );

  const revealed = dealer.cards.map(c => ({ ...c, status: CardStatus.VISIBLE }));
  const dealerRevealed = { ...dealer, cards: revealed };

  const { player, dealer: finalDealer, resultMessage } = determineResult(
    state.player, dealerRevealed, logs,
  );

  const isWin = player.money > state.player.money;
  const updatedPlayer = {
    ...player,
    wins: isWin ? player.wins + 1 : player.wins,
    losses: !isWin ? player.losses + 1 : player.losses,
  };

  logs.push(makeLog(`Player: $${player.money} | Dealer: $${finalDealer.money}`, 'info'));

  const netWin = player.money - state.player.money;
  const playerTotalWin = state.playerTotalWin + (netWin > 0 ? netWin : 0);
  const playerWinStreak = isWin ? state.playerWinStreak + 1 : 0;

  return {
    ...state,
    phase: 'result',
    player: updatedPlayer,
    dealer: finalDealer,
    logs,
    resultMessage,
    playerTotalWin,
    playerWinStreak,
  };
}

// ── Cho Yun Fat — Ilmu Kartu (optimal reorder) ───────────────────────────────

// Exhaustive search (max 5! = 120 permutations): find the card sequence that
// maximizes total ≤ 21, considering all possible orderings — not just greedy local picks.
function greedyOptimalOrder(currentTotal: number, pool: Card[]): Card[] {
  // Returns { chosen: Card[], score: number } — score is the final reachable total ≤ 21
  function search(
    total: number,
    remaining: Card[],
    chosen: Card[],
  ): { chosen: Card[]; score: number } {
    let best = { chosen, score: total };

    for (let i = 0; i < remaining.length; i++) {
      const newTotal = total + remaining[i].numericValue;
      if (newTotal <= BLACKJACK) {
        const rest = remaining.filter((_, j) => j !== i);
        const result = search(newTotal, rest, [...chosen, remaining[i]]);
        if (result.score > best.score) {
          best = result;
          if (best.score === BLACKJACK) return best; // can't do better
        }
      }
    }

    return best;
  }

  const { chosen } = search(currentTotal, pool, []);

  // Append bust cards (not in chosen) preserving their original relative order
  const usedIds = new Set(chosen.map(c => c.id));
  const bust = pool.filter(c => !usedIds.has(c.id));

  return [...chosen, ...bust];
}

export function cyfActivateIlmuKartu(state: GameState): GameState {
  const logs: GameLog[] = [...state.logs];
  const target = state.phase === 'cyf-player-turn' ? 'player' : 'dealer';
  const cards = target === 'player' ? state.player.cards : state.dealer.cards;
  const currentTotal = getVisibleTotal(cards);

  const idx = state.nextDeckIndex;
  const pool = state.deck.slice(idx, idx + 5);
  const tail = state.deck.slice(idx + 5);

  const optimized = greedyOptimalOrder(currentTotal, pool);

  // Calculate what the optimal sequence achieves
  let simTotal = currentTotal;
  for (const card of optimized) {
    const next = simTotal + card.numericValue;
    if (next > 21) break;
    simTotal = next;
  }

  const newDeck = [
    ...state.deck.slice(0, idx),
    ...optimized,
    ...tail,
  ];

  logs.push(makeLog(
    `[CYF ILMU] 🔮 Urutan kartu diatur ulang! Target optimal: ${simTotal}`,
    'action',
  ));

  return { ...state, deck: newDeck, logs };
}

// ── Cho Yun Fat step-by-step helpers ─────────────────────────────────────────

function getVisibleTotal(cards: Card[]): number {
  let total = cards.reduce((s, c) => s + c.numericValue, 0);
  // Treat ace as 11 if it doesn't bust
  const hasAce = cards.some(c => c.numericValue === 1);
  if (hasAce && total + 10 <= BLACKJACK) total += 10;
  return total;
}

export function getCyfHint(state: GameState, target: 'player' | 'dealer'): CyfHintState {
  const cards = target === 'player' ? state.player.cards : state.dealer.cards;
  const total = getVisibleTotal(cards);
  const nextCard = state.deck[state.nextDeckIndex];
  const canHit = total < BLACKJACK;

  // Always show next card analysis — even when already at 21 so player sees "21 + X = 22 → STAY"
  if (!nextCard) {
    return { nextCardValue: 0, nextCardSafe: false, currentTotal: total, canHit: false };
  }

  const nextCardValue = nextCard.numericValue;
  const newTotal = total + nextCardValue;
  const nextCardSafe = canHit && newTotal <= BLACKJACK;

  return { nextCardValue, nextCardSafe, currentTotal: total, canHit };
}

// Draw one card for Cho Yun Fat player — returns updated state
export function cyfPlayerHit(state: GameState): GameState {
  const logs: GameLog[] = [...state.logs];
  const cards = [...state.player.cards];
  const total = getVisibleTotal(cards);

  const nextCard = { ...state.deck[state.nextDeckIndex], status: CardStatus.VISIBLE };
  cards.push(nextCard);
  const newTotal = getVisibleTotal(cards);
  const deckIdx = state.nextDeckIndex + 1;

  logs.push(makeLog(
    `[CYF PLAYER] Hit → drew ${nextCard.numericValue} | Total: ${total} → ${newTotal}`,
    'action',
  ));

  let goal = Hierarchy.HIGHCARD;
  if (newTotal === BLACKJACK) goal = Hierarchy.BLACKJACK;
  else if (newTotal > BLACKJACK) goal = Hierarchy.BUSTED;

  const shouldStay = newTotal >= BLACKJACK;

  if (shouldStay) {
    logs.push(makeLog(
      `[CYF PLAYER] → ${goal === Hierarchy.BUSTED ? 'Busted!' : 'Stay'} | Final: ${newTotal}`,
      'action',
    ));
    return {
      ...state,
      phase: 'cyf-dealer-turn',
      player: { ...state.player, cards, totalValue: newTotal, goal, action: Action.STAY },
      nextDeckIndex: deckIdx,
      logs,
    };
  }

  return {
    ...state,
    player: { ...state.player, cards, totalValue: newTotal, goal },
    nextDeckIndex: deckIdx,
    logs,
  };
}

// Player decides to Stay in CYF mode
export function cyfPlayerStay(state: GameState): GameState {
  const logs: GameLog[] = [...state.logs];
  const total = getVisibleTotal(state.player.cards);
  const goal = total === BLACKJACK ? Hierarchy.BLACKJACK : Hierarchy.HIGHCARD;

  logs.push(makeLog(`[CYF PLAYER] Stay | Final total: ${total}`, 'action'));

  return {
    ...state,
    phase: 'cyf-dealer-turn',
    player: { ...state.player, totalValue: total, goal, action: Action.STAY },
    logs,
  };
}

// Draw one card for Cho Yun Fat dealer
export function cyfDealerHit(state: GameState): GameState {
  const logs: GameLog[] = [...state.logs];
  // Reveal hidden card first if this is first hit
  const rawCards = state.dealer.cards.map(c => ({ ...c, status: CardStatus.VISIBLE }));
  const nextCard = { ...state.deck[state.nextDeckIndex], status: CardStatus.VISIBLE };
  const cards = [...rawCards, nextCard];
  const newTotal = getVisibleTotal(cards);
  const deckIdx = state.nextDeckIndex + 1;

  logs.push(makeLog(
    `[CYF DEALER] Hit → drew ${nextCard.numericValue} | Total now: ${newTotal}`,
    'action',
  ));

  let goal = Hierarchy.HIGHCARD;
  if (newTotal === BLACKJACK) goal = Hierarchy.BLACKJACK;
  else if (newTotal > BLACKJACK) goal = Hierarchy.BUSTED;

  const shouldStay = newTotal >= BLACKJACK;

  if (shouldStay) {
    logs.push(makeLog(
      `[CYF DEALER] → ${goal === Hierarchy.BUSTED ? 'Busted!' : 'Stay'} | Final: ${newTotal}`,
      'action',
    ));
    const dealer = { ...state.dealer, cards, totalValue: newTotal, goal, action: Action.STAY };
    const { player, dealer: finalDealer, resultMessage } = determineResult(state.player, dealer, logs);
    const isWin = player.money > state.player.money;
    const netWin = player.money - state.player.money;
    const playerTotalWin = state.playerTotalWin + (netWin > 0 ? netWin : 0);
    const playerWinStreak = isWin ? state.playerWinStreak + 1 : 0;
    logs.push(makeLog(`Player: $${player.money} | Dealer: $${finalDealer.money}`, 'info'));
    return {
      ...state,
      phase: 'result',
      player: {
        ...player,
        wins: isWin ? player.wins + 1 : player.wins,
        losses: !isWin ? player.losses + 1 : player.losses,
      },
      dealer: finalDealer,
      nextDeckIndex: deckIdx,
      logs,
      resultMessage,
      playerTotalWin,
      playerWinStreak,
    };
  }

  return {
    ...state,
    dealer: { ...state.dealer, cards, totalValue: newTotal, goal },
    nextDeckIndex: deckIdx,
    logs,
  };
}

// Dealer stays in CYF mode
export function cyfDealerStay(state: GameState): GameState {
  const logs: GameLog[] = [...state.logs];
  const cards = state.dealer.cards.map(c => ({ ...c, status: CardStatus.VISIBLE }));
  const total = getVisibleTotal(cards);
  const goal = total === BLACKJACK ? Hierarchy.BLACKJACK : Hierarchy.HIGHCARD;

  logs.push(makeLog(`[CYF DEALER] Stay | Final total: ${total}`, 'action'));

  const dealer = { ...state.dealer, cards, totalValue: total, goal, action: Action.STAY };
  const { player, dealer: finalDealer, resultMessage } = determineResult(state.player, dealer, logs);
  const isWin = player.money > state.player.money;
  const netWin = player.money - state.player.money;
  const playerTotalWin = state.playerTotalWin + (netWin > 0 ? netWin : 0);
  const playerWinStreak = isWin ? state.playerWinStreak + 1 : 0;
  logs.push(makeLog(`Player: $${player.money} | Dealer: $${finalDealer.money}`, 'info'));

  return {
    ...state,
    phase: 'result',
    player: {
      ...player,
      wins: isWin ? player.wins + 1 : player.wins,
      losses: !isWin ? player.losses + 1 : player.losses,
    },
    dealer: finalDealer,
    logs,
    resultMessage,
    playerTotalWin,
    playerWinStreak,
  };
}
