export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14; // 11=J, 12=Q, 13=K, 14=A

export interface Card {
  suit: Suit;
  rank: Rank;
  id: string;
}

export enum HandCategory {
  HighCard = 1,
  Pair = 2,
  Color = 3,
  Sequence = 4,
  PureSequence = 5,
  Trio = 6,
}

export interface HandEvaluation {
  category: HandCategory;
  categoryName: string;
  detailLabel: string;
  /** Primary comparison tuple (descending priority). */
  rankValues: number[];
  /** Suit tie-breaker tuple (Spades=4, Hearts=3, Diamonds=2, Clubs=1). */
  suitValues: number[];
  /** Highest suit in the hand for display when suit tie-breaker decides a tie. */
  highestSuit: Suit;
  /** Normalized strength score in [0, 1] for AI decision-making. */
  strength: number;
}

export type AIPersonality = 'calculated' | 'bold' | 'tricky' | 'steady';

export interface PlayerSeat {
  index: number;
  name: string;
  isHuman: boolean;
  avatarIndex: number;
  personality?: AIPersonality;
  chips: number;
  cards: Card[];
  isSeen: boolean;
  isFolded: boolean;
  isOut: boolean; // Busted (0 chips at start of round)
  isAllIn: boolean;
  currentRoundBet: number;
  lastAction: string;
  lastActionTimer: number;
  /** Elapsed seconds since lastAction was set (drives entrance pop/fade) */
  lastActionAge: number;
  blindTurns: number;
  /** Per-card flip progress: 0 = face-down, 1 = face-up */
  cardFlip: [number, number, number];
  /** Per-card stagger delay before flip starts */
  cardFlipDelay: [number, number, number];
  /** Per-card landing settle animation (1 -> 0 after dealt card lands) */
  cardLandAnim: [number, number, number];
  /** Smooth 0..1 active turn highlight blend */
  turnGlow: number;
  /** Smooth 0..1 folded/out dimming blend */
  foldFade: number;
  /** Smoothly interpolated chip count for rolling display */
  displayChips: number;
}

export type RoundPhase =
  | 'title'
  | 'ante'
  | 'dealing'
  | 'betting'
  | 'sideshow'
  | 'showdown'
  | 'round_over'
  | 'match_over';

export interface ShowdownResult {
  winnerIndex: number;
  winnerName: string;
  potWon: number;
  winningHand: HandEvaluation | null;
  wonByFold: boolean;
  wonBySuitTieBreaker: boolean;
  tieBreakerSuit: Suit | null;
  summaryText: string;
}

export interface PersistentStats {
  schemaVersion: number;
  bestBankroll: number;
  handsWon: number;
  handsPlayed: number;
  muted: boolean;
}

export interface FlyingChip {
  id: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number;
  duration: number;
  denomIndex: number; // 0..3 into chips_4x1.png
  delay: number;
  arcHeight: number;
  curveOffset: number;
  toPot: boolean;
}

export interface DealingCardAnim {
  seatIndex: number;
  cardIndex: number;
  progress: number;
  delay: number;
  duration: number;
  arcHeight: number;
  startRot: number;
}

export interface GameSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  phase: RoundPhase;
  round: number;
  pot: number;
  currentStake: number;
  score: number;
  lives: number;
  activeSeat: number;
  dealerSeat: number;
  player: {
    chips: number;
    isSeen: boolean;
    isFolded: boolean;
    handName: string;
  };
  seats: Array<{
    name: string;
    chips: number;
    isSeen: boolean;
    isFolded: boolean;
    isOut: boolean;
  }>;
  lastWinner: string;
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMatch(): void;
  peek(): void;
  bet(raise?: boolean): void;
  fold(): void;
  show(): void;
  sideShow(): void;
  nextRound(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          provider: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
