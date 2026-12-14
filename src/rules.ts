import { Card, HandCategory, HandEvaluation, Rank, Suit } from './types';

export const SUIT_PRIORITY: Record<Suit, number> = {
  spades: 4,
  hearts: 3,
  diamonds: 2,
  clubs: 1,
};

export const SUIT_SYMBOL: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

export const SUIT_LABEL: Record<Suit, string> = {
  spades: 'Spades',
  hearts: 'Hearts',
  diamonds: 'Diamonds',
  clubs: 'Clubs',
};

export const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
export const RANKS: Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export function rankToLabel(rank: Rank): string {
  switch (rank) {
    case 14:
      return 'A';
    case 13:
      return 'K';
    case 12:
      return 'Q';
    case 11:
      return 'J';
    default:
      return String(rank);
  }
}

export function rankToFullName(rank: Rank): string {
  switch (rank) {
    case 14:
      return 'Ace';
    case 13:
      return 'King';
    case 12:
      return 'Queen';
    case 11:
      return 'Jack';
    default:
      return String(rank);
  }
}

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank, id: `${rank}_${suit}` });
    }
  }
  return deck;
}

export function shuffleDeck(deck: Card[], rng: () => number = Math.random): Card[] {
  const copy = deck.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function getHighestSuit(cards: Card[]): Suit {
  let best = cards[0].suit;
  for (let i = 1; i < cards.length; i++) {
    if (SUIT_PRIORITY[cards[i].suit] > SUIT_PRIORITY[best]) {
      best = cards[i].suit;
    }
  }
  return best;
}

/**
 * Evaluates a 3-card hand under classic three-card poker rankings:
 * 1. Trio (Three of a Kind)
 * 2. Pure Sequence (Straight Flush: A-K-Q > A-2-3 > K-Q-J > ... > 4-3-2)
 * 3. Sequence (Straight: A-K-Q > A-2-3 > K-Q-J > ... > 4-3-2)
 * 4. Color (Flush)
 * 5. Pair
 * 6. High Card
 *
 * Tie-breaker: highest ranking suit (Spades > Hearts > Diamonds > Clubs).
 */
export function evaluateHand(cards: Card[]): HandEvaluation {
  if (cards.length !== 3) {
    throw new Error(`Expected 3 cards, got ${cards.length}`);
  }

  // Sort descending by rank, then by suit priority
  const sorted = cards.slice().sort((a, b) => {
    if (b.rank !== a.rank) return b.rank - a.rank;
    return SUIT_PRIORITY[b.suit] - SUIT_PRIORITY[a.suit];
  });

  const [c0, c1, c2] = sorted;
  const r0 = c0.rank;
  const r1 = c1.rank;
  const r2 = c2.rank;

  const isFlush = c0.suit === c1.suit && c1.suit === c2.suit;
  const isTrio = r0 === r1 && r1 === r2;

  // Traditional 3-card straight ordering: A-K-Q (15) > A-2-3 (14) > K-Q-J (13) > ... > 4-3-2 (4)
  let sequenceRank = 0;
  let isSequence = false;
  if (r0 === 14 && r1 === 13 && r2 === 12) {
    isSequence = true;
    sequenceRank = 15;
  } else if (r0 === 14 && r1 === 3 && r2 === 2) {
    isSequence = true;
    sequenceRank = 14;
  } else if (r0 - 1 === r1 && r1 - 1 === r2) {
    isSequence = true;
    sequenceRank = r0; // 13 for K-Q-J down to 4 for 4-3-2
  }

  // Suit tie-breaker vector: sorted suits descending (highest suit in hand first)
  const sortedSuitsDesc = cards
    .map((c) => SUIT_PRIORITY[c.suit])
    .sort((a, b) => b - a);
  const highestSuit = getHighestSuit(cards);

  if (isTrio) {
    const strength = 0.94 + ((r0 - 2) / 12) * 0.06;
    return {
      category: HandCategory.Trio,
      categoryName: 'Trio',
      detailLabel: `Trio of ${rankToFullName(r0)}s`,
      rankValues: [r0],
      suitValues: sortedSuitsDesc,
      highestSuit,
      strength,
    };
  }

  if (isSequence && isFlush) {
    const seqLabel =
      sequenceRank === 15
        ? 'A-K-Q'
        : sequenceRank === 14
          ? 'A-2-3'
          : `${rankToLabel(r0)}-${rankToLabel(r1)}-${rankToLabel(r2)}`;
    const strength = 0.86 + ((sequenceRank - 4) / 11) * 0.08;
    return {
      category: HandCategory.PureSequence,
      categoryName: 'Pure Sequence',
      detailLabel: `Pure Sequence (${seqLabel} ${SUIT_SYMBOL[c0.suit]})`,
      rankValues: [sequenceRank],
      suitValues: [SUIT_PRIORITY[c0.suit]],
      highestSuit: c0.suit,
      strength,
    };
  }

  if (isSequence) {
    const seqLabel =
      sequenceRank === 15
        ? 'A-K-Q'
        : sequenceRank === 14
          ? 'A-2-3'
          : `${rankToLabel(r0)}-${rankToLabel(r1)}-${rankToLabel(r2)}`;
    const strength = 0.72 + ((sequenceRank - 4) / 11) * 0.13;
    return {
      category: HandCategory.Sequence,
      categoryName: 'Sequence',
      detailLabel: `Sequence (${seqLabel})`,
      rankValues: [sequenceRank],
      suitValues: [SUIT_PRIORITY[c0.suit], SUIT_PRIORITY[c1.suit], SUIT_PRIORITY[c2.suit]],
      highestSuit,
      strength,
    };
  }

  if (isFlush) {
    const strength = 0.56 + ((r0 - 5) / 9) * 0.15;
    return {
      category: HandCategory.Color,
      categoryName: 'Color',
      detailLabel: `Color (${rankToLabel(r0)} High ${SUIT_SYMBOL[c0.suit]})`,
      rankValues: [r0, r1, r2],
      suitValues: [SUIT_PRIORITY[c0.suit]],
      highestSuit: c0.suit,
      strength,
    };
  }

  // Pair check
  if (r0 === r1 || r1 === r2) {
    const pairRank = r0 === r1 ? r0 : r1;
    const kicker = r0 === r1 ? r2 : r0;
    const pairCards = sorted.filter((c) => c.rank === pairRank);
    const kickerCard = sorted.find((c) => c.rank === kicker)!;
    const pairTopSuit = Math.max(SUIT_PRIORITY[pairCards[0].suit], SUIT_PRIORITY[pairCards[1].suit]);
    const strength = 0.32 + ((pairRank - 2) / 12) * 0.22 + ((kicker - 2) / 12) * 0.02;
    return {
      category: HandCategory.Pair,
      categoryName: 'Pair',
      detailLabel: `Pair of ${rankToFullName(pairRank)}s`,
      rankValues: [pairRank, kicker],
      suitValues: [pairTopSuit, SUIT_PRIORITY[kickerCard.suit]],
      highestSuit: pairCards[0].suit,
      strength,
    };
  }

  // High Card
  const strength = 0.05 + ((r0 - 5) / 9) * 0.22 + ((r1 - 3) / 10) * 0.04;
  return {
    category: HandCategory.HighCard,
    categoryName: 'High Card',
    detailLabel: `${rankToFullName(r0)} High`,
    rankValues: [r0, r1, r2],
    suitValues: [SUIT_PRIORITY[c0.suit], SUIT_PRIORITY[c1.suit], SUIT_PRIORITY[c2.suit]],
    highestSuit,
    strength,
  };
}

export interface HandComparison {
  /** 1 if a > b, -1 if b > a, 0 if impossible identical deck tie */
  winner: 1 | -1 | 0;
  decidedBySuit: boolean;
  winningSuit: Suit | null;
}

export function compareHands(a: HandEvaluation, b: HandEvaluation): HandComparison {
  if (a.category !== b.category) {
    return { winner: a.category > b.category ? 1 : -1, decidedBySuit: false, winningSuit: null };
  }
  const len = Math.max(a.rankValues.length, b.rankValues.length);
  for (let i = 0; i < len; i++) {
    const va = a.rankValues[i] ?? 0;
    const vb = b.rankValues[i] ?? 0;
    if (va !== vb) {
      return { winner: va > vb ? 1 : -1, decidedBySuit: false, winningSuit: null };
    }
  }
  // Exact rank tie -> break by highest ranking suit (Spades > Hearts > Diamonds > Clubs)
  const sLen = Math.max(a.suitValues.length, b.suitValues.length);
  for (let i = 0; i < sLen; i++) {
    const sa = a.suitValues[i] ?? 0;
    const sb = b.suitValues[i] ?? 0;
    if (sa !== sb) {
      const winner = sa > sb ? 1 : -1;
      const winSuit = winner === 1 ? a.highestSuit : b.highestSuit;
      return { winner, decidedBySuit: true, winningSuit: winSuit };
    }
  }
  return { winner: 0, decidedBySuit: false, winningSuit: null };
}
