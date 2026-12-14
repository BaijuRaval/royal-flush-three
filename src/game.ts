import { AIDecision, decideAIAction } from './ai';
import { AudioManager } from './audio';
import { DEFAULT_STATS, loadStats, registerAutoSave, saveStats } from './platform';
import { RenderState, TableRenderer } from './renderer';
import {
  compareHands,
  createDeck,
  evaluateHand,
  shuffleDeck,
  SUIT_LABEL,
  SUIT_SYMBOL,
} from './rules';
import {
  AIPersonality,
  DealingCardAnim,
  FlyingChip,
  GameSnapshot,
  HandEvaluation,
  PersistentStats,
  PlayerSeat,
  RoundPhase,
  ShowdownResult,
  Suit,
} from './types';

const STARTING_CHIPS = 1000;
const ANTE_AMOUNT = 10;
const INITIAL_STAKE = 20; // Seen bet; Blind pays half (10)
const MAX_STAKE = 320;
const POT_AUTO_SHOWDOWN_LIMIT = 2400;

export interface UIStateView {
  phase: RoundPhase;
  round: number;
  pot: number;
  currentStake: number;
  playerChips: number;
  playerIsSeen: boolean;
  playerIsFolded: boolean;
  playerHandLabel: string;
  isPlayerTurn: boolean;
  activeSeatName: string;
  lastEventMessage: string;
  canPeek: boolean;
  canBet: boolean;
  betCost: number;
  betLabel: string;
  canRaise: boolean;
  raiseCost: number;
  canFold: boolean;
  canShow: boolean;
  showCost: number;
  canSideShow: boolean;
  sideShowCost: number;
  showdown: ShowdownResult | null;
  playerBusted: boolean;
  allOpponentsBusted: boolean;
  statusMessage: string;
  stats: PersistentStats;
}

export class PokerTableGame {
  private renderer: TableRenderer;
  private audio: AudioManager;
  private onUIChange: (view: UIStateView) => void;

  private phase: RoundPhase = 'title';
  private seats: PlayerSeat[] = [];
  private pot = 0;
  private displayPot = 0;
  private potPulse = 0;
  private currentStake = INITIAL_STAKE;
  private activeSeat = 0;
  private dealerSeat = 0;
  private round = 0;
  private bettingTurnsInRound = 0;
  private lastActorSeat = -1;

  private flyingChips: FlyingChip[] = [];
  private nextChipId = 1;
  private dealingCards: DealingCardAnim[] = [];
  private showdown: ShowdownResult | null = null;
  private pendingShowdownWinner: PlayerSeat | null = null;
  private pendingShowdownResult: ShowdownResult | null = null;
  private showdownStage: 'none' | 'revealing' | 'payout' = 'none';
  private sideShowBanner: string | null = null;
  private sideShowTimer = 0;

  private aiTimer = 0;
  private aiTurnDuration = 1.25;
  private pendingAIDecision: AIDecision | null = null;
  private turnTransitionTimer = 0;
  private phaseTimer = 0;
  private peekPromptAlpha = 0;
  private elapsed = 0;
  private paused = false;
  private statusMessage = '';
  private lastEventMessage = '';
  private stats: PersistentStats = { ...DEFAULT_STATS };
  private isTouchDevice = false;

  constructor(
    renderer: TableRenderer,
    audio: AudioManager,
    onUIChange: (view: UIStateView) => void
  ) {
    this.renderer = renderer;
    this.audio = audio;
    this.onUIChange = onUIChange;
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);
    this.initSeats();
    this.hydrateStats();
  }

  private async hydrateStats(): Promise<void> {
    this.stats = await loadStats();
    this.audio.init(this.stats.muted);
    registerAutoSave(() => this.stats);
    this.emitUI();
  }

  private createSeat(
    index: number,
    name: string,
    isHuman: boolean,
    avatarIndex: number,
    personality?: AIPersonality
  ): PlayerSeat {
    return {
      index,
      name,
      isHuman,
      avatarIndex,
      personality,
      chips: STARTING_CHIPS,
      cards: [],
      isSeen: false,
      isFolded: false,
      isOut: false,
      isAllIn: false,
      currentRoundBet: 0,
      lastAction: '',
      lastActionTimer: 0,
      lastActionAge: 0,
      blindTurns: 0,
      cardFlip: [0, 0, 0],
      cardFlipDelay: [0, 0, 0],
      cardLandAnim: [0, 0, 0],
      turnGlow: 0,
      foldFade: 0,
      displayChips: STARTING_CHIPS,
    };
  }

  private initSeats(): void {
    // Clockwise around the table: Bottom (You) -> Left (Evelyn) -> Top-Left (Marcus) -> Top-Right (Julian) -> Right (Nadia)
    this.seats = [
      this.createSeat(0, 'You', true, 0),
      this.createSeat(1, 'Evelyn', false, 1, 'calculated'),
      this.createSeat(2, 'Marcus', false, 2, 'bold'),
      this.createSeat(3, 'Julian', false, 4, 'steady'),
      this.createSeat(4, 'Nadia', false, 3, 'tricky'),
    ];
  }

  private setSeatAction(seat: PlayerSeat, label: string, duration: number): void {
    seat.lastAction = label;
    seat.lastActionTimer = duration;
    seat.lastActionAge = 0;
  }

  public startNewMatch(): void {
    this.audio.unlock();
    this.audio.play('button_click');
    this.initSeats();
    this.round = 0;
    this.dealerSeat = this.seats.length - 1; // Advances to 0 on round 1
    this.startNextRound();
  }

  public goToTitle(): void {
    this.phase = 'title';
    this.paused = false;
    this.emitUI();
  }

  public rebuyPlayer(): void {
    this.audio.unlock();
    this.audio.play('chip_stack');
    const human = this.seats[0];
    human.chips = STARTING_CHIPS;
    human.displayChips = STARTING_CHIPS;
    human.isOut = false;
    // Also top up any busted AIs if all opponents were busted
    if (this.seats.slice(1).every((s) => s.chips < ANTE_AMOUNT)) {
      this.seats.slice(1).forEach((s) => {
        s.chips = STARTING_CHIPS;
        s.displayChips = STARTING_CHIPS;
        s.isOut = false;
      });
    }
    this.startNextRound();
  }

  public startNextRound(): void {
    this.audio.unlock();
    const human = this.seats[0];
    const activeOpponents = this.seats.slice(1).filter((s) => s.chips >= ANTE_AMOUNT);

    if (human.chips < ANTE_AMOUNT || activeOpponents.length === 0) {
      this.phase = 'match_over';
      this.emitUI();
      return;
    }

    this.round += 1;
    this.pot = 0;
    this.displayPot = 0;
    this.potPulse = 0;
    this.currentStake = INITIAL_STAKE;
    this.bettingTurnsInRound = 0;
    this.lastActorSeat = -1;
    this.showdown = null;
    this.pendingShowdownWinner = null;
    this.pendingShowdownResult = null;
    this.showdownStage = 'none';
    this.pendingAIDecision = null;
    this.turnTransitionTimer = 0;
    this.peekPromptAlpha = 0;
    this.sideShowBanner = null;
    this.sideShowTimer = 0;
    this.flyingChips = [];
    this.dealingCards = [];

    const seatCount = this.seats.length;

    // Advance dealer to next eligible seat
    for (let step = 1; step <= seatCount; step++) {
      const candidate = (this.dealerSeat + step) % seatCount;
      if (this.seats[candidate].chips >= ANTE_AMOUNT) {
        this.dealerSeat = candidate;
        break;
      }
    }

    const deck = shuffleDeck(createDeck());
    let deckIdx = 0;
    let anteSeatOrder = 0;

    for (const seat of this.seats) {
      seat.cards = [];
      seat.isSeen = false;
      seat.isFolded = false;
      seat.isAllIn = false;
      seat.currentRoundBet = 0;
      seat.lastAction = '';
      seat.lastActionTimer = 0;
      seat.lastActionAge = 0;
      seat.blindTurns = 0;
      seat.cardFlip = [0, 0, 0];
      seat.cardFlipDelay = [0, 0, 0];
      seat.cardLandAnim = [0, 0, 0];
      seat.turnGlow = 0;
      seat.displayChips = seat.chips;

      if (seat.chips < ANTE_AMOUNT) {
        seat.isOut = true;
        seat.isFolded = true;
        seat.foldFade = 1;
      } else {
        seat.isOut = false;
        seat.foldFade = 0;
        // Collect ante
        seat.chips -= ANTE_AMOUNT;
        seat.currentRoundBet += ANTE_AMOUNT;
        this.pot += ANTE_AMOUNT;
        this.setSeatAction(seat, `ANTE ${ANTE_AMOUNT}`, 1.65);
        this.spawnChipFlight(seat.index, 'to_pot', ANTE_AMOUNT, anteSeatOrder * 0.08);
        anteSeatOrder += 1;

        // Deal 3 cards
        seat.cards = [deck[deckIdx++], deck[deckIdx++], deck[deckIdx++]];
      }
    }

    this.audio.play('chip_clink');
    this.audio.play('card_shuffle');

    // Queue deliberate one-by-one staggered dealing animations after the ante & shuffle beat
    const dealStartDelay = 0.56;
    const cardStagger = 0.12;
    const cardFlightDuration = 0.42;
    let order = 0;
    for (let cardIdx = 0; cardIdx < 3; cardIdx++) {
      for (let step = 1; step <= seatCount; step++) {
        const sIdx = (this.dealerSeat + step) % seatCount;
        const seat = this.seats[sIdx];
        if (!seat.isOut) {
          this.dealingCards.push({
            seatIndex: sIdx,
            cardIndex: cardIdx,
            progress: 0,
            delay: dealStartDelay + order * cardStagger,
            duration: cardFlightDuration,
            arcHeight: 28 + (order % 3) * 5,
            startRot: -0.42 + (order % 2 === 0 ? -0.08 : 0.08),
          });
          order += 1;
        }
      }
    }

    this.phase = 'dealing';
    this.phaseTimer =
      dealStartDelay + Math.max(0, order - 1) * cardStagger + cardFlightDuration + 0.36;
    this.activeSeat = this.findNextActiveSeat(this.dealerSeat);
    this.lastEventMessage = `Ante ${ANTE_AMOUNT} posted • Dealing cards`;
    this.statusMessage = `Round ${this.round} — Dealing cards...`;
    this.emitUI();
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    this.stats.muted = muted;
    saveStats(this.stats);
    this.emitUI();
    return muted;
  }

  public peekHumanCards(): void {
    this.audio.unlock();
    const human = this.seats[0];
    if (this.phase !== 'betting' || human.isSeen || human.isFolded || human.isOut) return;
    human.isSeen = true;
    human.cardFlipDelay = [0, 0.11, 0.22];
    this.setSeatAction(human, 'PEEKED', 1.8);
    this.lastEventMessage = 'You peeked at your cards (now playing Seen)';
    this.audio.play('card_peek');
    this.emitUI();
  }

  public humanBet(raise = false): void {
    this.audio.unlock();
    if (this.phase !== 'betting' || this.activeSeat !== 0 || this.turnTransitionTimer > 0) return;
    this.executeBetAction(0, raise);
  }

  public humanFold(): void {
    this.audio.unlock();
    if (this.phase !== 'betting' || this.activeSeat !== 0 || this.turnTransitionTimer > 0) return;
    this.executeFoldAction(0);
  }

  public humanShow(): void {
    this.audio.unlock();
    if (this.phase !== 'betting' || this.activeSeat !== 0 || this.turnTransitionTimer > 0) return;
    if (this.getActiveSeats().length !== 2) return;
    this.executeShowAction(0);
  }

  public humanSideShow(): void {
    this.audio.unlock();
    if (this.phase !== 'betting' || this.activeSeat !== 0 || this.turnTransitionTimer > 0) return;
    if (!this.canSeatRequestSideShow(0)) return;
    this.executeSideShowAction(0);
  }

  private getCallCost(seat: PlayerSeat): number {
    const raw = seat.isSeen ? this.currentStake : Math.max(ANTE_AMOUNT, Math.floor(this.currentStake / 2));
    return Math.min(seat.chips, raw);
  }

  private getRaiseCost(seat: PlayerSeat): number {
    const nextStake = Math.min(MAX_STAKE, this.currentStake * 2);
    const raw = seat.isSeen ? nextStake : Math.max(ANTE_AMOUNT, Math.floor(nextStake / 2));
    return Math.min(seat.chips, raw);
  }

  private canSeatRaise(seat: PlayerSeat): boolean {
    if (this.currentStake >= MAX_STAKE) return false;
    const nextStake = Math.min(MAX_STAKE, this.currentStake * 2);
    const required = seat.isSeen ? nextStake : Math.floor(nextStake / 2);
    return seat.chips >= required;
  }

  private getPreviousActiveSeat(seatIndex: number): number {
    const n = this.seats.length;
    for (let step = 1; step < n; step++) {
      const prev = (seatIndex - step + n) % n;
      const s = this.seats[prev];
      if (!s.isFolded && !s.isOut) return prev;
    }
    return -1;
  }

  private canSeatRequestSideShow(seatIndex: number): boolean {
    const active = this.getActiveSeats();
    if (active.length < 3) return false;
    const seat = this.seats[seatIndex];
    if (!seat.isSeen || seat.isFolded || seat.isOut) return false;
    const prevIdx = this.getPreviousActiveSeat(seatIndex);
    if (prevIdx < 0 || prevIdx === seatIndex) return false;
    return this.seats[prevIdx].isSeen;
  }

  private executeBetAction(seatIndex: number, raise: boolean): void {
    const seat = this.seats[seatIndex];
    const actuallyRaise = raise && this.canSeatRaise(seat);

    if (actuallyRaise) {
      this.currentStake = Math.min(MAX_STAKE, this.currentStake * 2);
    }

    const cost = this.getCallCost(seat);
    seat.chips -= cost;
    seat.currentRoundBet += cost;
    this.pot += cost;
    if (!seat.isSeen) seat.blindTurns += 1;
    if (seat.chips === 0) seat.isAllIn = true;

    const prefix = actuallyRaise ? 'RAISE' : seat.isSeen ? 'BET' : 'BLIND';
    this.setSeatAction(seat, seat.isAllIn ? `ALL-IN ${cost}` : `${prefix} ${cost}`, 2.35);
    this.lastActorSeat = seatIndex;
    this.bettingTurnsInRound += 1;

    if (seat.isAllIn) {
      this.lastEventMessage = `${seat.name} went All-In (${cost})`;
    } else if (actuallyRaise) {
      this.lastEventMessage = `${seat.name} raised to ${cost}`;
    } else {
      this.lastEventMessage = seat.isSeen
        ? `${seat.name} bet ${cost}`
        : `${seat.name} bet ${cost} Blind`;
    }

    this.spawnChipFlight(seatIndex, 'to_pot', cost);
    this.audio.play(actuallyRaise ? 'chip_stack' : 'chip_clink');

    // Check pot limit or all-in auto-showdown
    const active = this.getActiveSeats();
    const nonAllIn = active.filter((s) => !s.isAllIn);
    if (this.pot >= POT_AUTO_SHOWDOWN_LIMIT || nonAllIn.length <= 1) {
      this.triggerShowdown();
      return;
    }

    this.scheduleNextTurn(seat.isHuman ? 0.65 : 0.95);
  }

  private executeFoldAction(seatIndex: number): void {
    const seat = this.seats[seatIndex];
    seat.isFolded = true;
    this.setSeatAction(seat, 'FOLD', 2.3);
    this.lastEventMessage = `${seat.name} folded`;
    this.audio.play('fold');

    const active = this.getActiveSeats();
    if (active.length === 1) {
      this.awardByFold(active[0]);
      return;
    }
    this.scheduleNextTurn(seat.isHuman ? 0.6 : 0.88);
  }

  private executeShowAction(seatIndex: number): void {
    const seat = this.seats[seatIndex];
    const cost = this.getCallCost(seat);
    seat.chips -= cost;
    seat.currentRoundBet += cost;
    this.pot += cost;
    if (seat.chips === 0) seat.isAllIn = true;
    this.setSeatAction(seat, `SHOW ${cost}`, 2.6);
    this.lastEventMessage = `${seat.name} called Show (${cost})`;

    this.spawnChipFlight(seatIndex, 'to_pot', cost);
    this.audio.play('chip_stack');
    this.triggerShowdown();
  }

  private executeSideShowAction(seatIndex: number): void {
    const challenger = this.seats[seatIndex];
    const targetIdx = this.getPreviousActiveSeat(seatIndex);
    if (targetIdx < 0) return;
    const target = this.seats[targetIdx];

    const cost = this.getCallCost(challenger);
    challenger.chips -= cost;
    challenger.currentRoundBet += cost;
    this.pot += cost;
    if (challenger.chips === 0) challenger.isAllIn = true;
    this.spawnChipFlight(seatIndex, 'to_pot', cost);
    this.audio.play('chip_clink');

    const evalA = evaluateHand(challenger.cards);
    const evalB = evaluateHand(target.cards);
    const cmp = compareHands(evalA, evalB);

    // Loser of Side Show folds immediately
    const loser = cmp.winner >= 0 ? target : challenger;
    const winner = cmp.winner >= 0 ? challenger : target;
    loser.isFolded = true;
    this.setSeatAction(loser, 'LOST SHOW', 2.6);
    this.setSeatAction(winner, 'WON SHOW', 2.6);

    const tieNote = cmp.decidedBySuit && cmp.winningSuit
      ? ` (${SUIT_SYMBOL[cmp.winningSuit]} tie-break)`
      : '';
    this.sideShowBanner = `Side Show: ${winner.name} defeats ${loser.name}${tieNote}`;
    this.sideShowTimer = 2.6;
    this.lastEventMessage = this.sideShowBanner;
    this.audio.play('fold');

    const active = this.getActiveSeats();
    if (active.length === 1) {
      this.awardByFold(active[0]);
      return;
    }

    this.phase = 'sideshow';
    this.phaseTimer = 2.0;
    this.statusMessage = this.sideShowBanner;
    this.emitUI();
  }

  private awardByFold(winner: PlayerSeat): void {
    const wonPot = this.pot;
    this.pendingShowdownWinner = winner;
    this.pendingShowdownResult = {
      winnerIndex: winner.index,
      winnerName: winner.name,
      potWon: wonPot,
      winningHand: null,
      wonByFold: true,
      wonBySuitTieBreaker: false,
      tieBreakerSuit: null,
      summaryText: `${winner.name} won ${wonPot.toLocaleString()} chips — all opponents folded`,
    };

    // Brief deliberate beat so the player clearly sees the final FOLD before pot sweeps to winner
    this.phase = 'showdown';
    this.showdownStage = 'payout';
    this.phaseTimer = 0.68;
    this.turnTransitionTimer = 0;
    this.pendingAIDecision = null;
    this.emitUI();
  }

  private triggerShowdown(): void {
    const active = this.getActiveSeats();
    if (active.length === 0) return;

    // Evaluate all active hands and determine winner (including suit tie-breaker)
    let bestSeat = active[0];
    let bestEval: HandEvaluation = evaluateHand(bestSeat.cards);
    let wonBySuitTieBreaker = false;
    let tieBreakerSuit: Suit | null = null;

    for (let i = 1; i < active.length; i++) {
      const candidate = active[i];
      const candEval = evaluateHand(candidate.cards);
      const cmp = compareHands(candEval, bestEval);
      if (cmp.winner === 1) {
        bestSeat = candidate;
        bestEval = candEval;
        wonBySuitTieBreaker = cmp.decidedBySuit;
        tieBreakerSuit = cmp.winningSuit;
      } else if (cmp.winner === -1 && cmp.decidedBySuit) {
        wonBySuitTieBreaker = true;
        tieBreakerSuit = cmp.winningSuit;
      }
    }

    const wonPot = this.pot;
    const tieClause =
      wonBySuitTieBreaker && tieBreakerSuit
        ? ` • Suit Tie-Breaker (${SUIT_SYMBOL[tieBreakerSuit]} ${SUIT_LABEL[tieBreakerSuit]})`
        : '';

    this.pendingShowdownWinner = bestSeat;
    this.pendingShowdownResult = {
      winnerIndex: bestSeat.index,
      winnerName: bestSeat.name,
      potWon: wonPot,
      winningHand: bestEval,
      wonByFold: false,
      wonBySuitTieBreaker,
      tieBreakerSuit,
      summaryText: `${bestSeat.name} won ${wonPot.toLocaleString()} chips with ${bestEval.detailLabel}${tieClause}`,
    };

    // Stage 1: Wait briefly for any SHOW/bet chips to arrive, then reveal each unrevealed hand sequentially
    let revealDelay = 0.45;
    let maxFlipEnd = 0.55;
    for (const s of active) {
      s.isSeen = true;
      const needsFlip = s.cardFlip[0] < 0.99 || s.cardFlip[1] < 0.99 || s.cardFlip[2] < 0.99;
      if (needsFlip) {
        s.cardFlipDelay = [revealDelay, revealDelay + 0.11, revealDelay + 0.22];
        maxFlipEnd = revealDelay + 0.22 + 0.48;
        revealDelay += 0.44;
      }
    }

    this.phase = 'showdown';
    this.showdownStage = 'revealing';
    this.phaseTimer = maxFlipEnd + 0.65;
    this.turnTransitionTimer = 0;
    this.pendingAIDecision = null;
    this.statusMessage = 'Showdown — Revealing hands...';
    this.emitUI();
  }

  private finalizeShowdownPayout(): void {
    const winner = this.pendingShowdownWinner;
    const result = this.pendingShowdownResult;
    if (!winner || !result) {
      this.phase = 'round_over';
      this.showdownStage = 'none';
      this.emitUI();
      return;
    }

    const wonPot = result.potWon;
    winner.chips += wonPot;
    this.setSeatAction(winner, `WON ${wonPot}`, 4.2);
    this.potPulse = 0.9;
    this.spawnChipFlight(winner.index, 'from_pot', wonPot);
    this.renderer.spawnWinSparkles(winner.index);

    this.showdown = result;
    this.pendingShowdownWinner = null;
    this.pendingShowdownResult = null;
    this.showdownStage = 'none';

    this.finishRoundStats(winner.index === 0);
    this.audio.play(winner.index === 0 ? 'win_chime' : 'lose_tone');
    this.phase = 'round_over';
    this.lastEventMessage = result.summaryText;
    this.statusMessage = result.summaryText;
    this.emitUI();
  }

  private finishRoundStats(playerWon: boolean): void {
    this.stats.handsPlayed += 1;
    if (playerWon) this.stats.handsWon += 1;
    if (this.seats[0].chips > this.stats.bestBankroll) {
      this.stats.bestBankroll = this.seats[0].chips;
    }
    saveStats(this.stats);
  }

  private scheduleNextTurn(delaySeconds: number): void {
    this.turnTransitionTimer = delaySeconds;
    this.pendingAIDecision = null;
    this.emitUI();
  }

  private advanceTurn(): void {
    const next = this.findNextActiveSeat(this.activeSeat);
    if (next < 0) {
      this.triggerShowdown();
      return;
    }
    this.activeSeat = next;
    this.pendingAIDecision = null;
    const seat = this.seats[next];
    if (seat.isHuman) {
      this.statusMessage = 'Your turn';
      this.audio.play('turn_chime');
    } else {
      this.statusMessage = `${seat.name}'s turn`;
      this.aiTurnDuration = 1.15 + Math.random() * 0.42;
      this.aiTimer = this.aiTurnDuration;
    }
    this.emitUI();
  }

  private findNextActiveSeat(fromIndex: number): number {
    const n = this.seats.length;
    for (let step = 1; step <= n; step++) {
      const idx = (fromIndex + step) % n;
      const s = this.seats[idx];
      if (!s.isFolded && !s.isOut && !s.isAllIn) {
        return idx;
      }
    }
    return -1;
  }

  private getActiveSeats(): PlayerSeat[] {
    return this.seats.filter((s) => !s.isFolded && !s.isOut);
  }

  private spawnChipFlight(
    seatIndex: number,
    direction: 'to_pot' | 'from_pot',
    amount: number,
    baseDelay = 0
  ): void {
    const seatPos = this.renderer.getSeatChipOrigin(seatIndex);
    const potPos = this.renderer.getPotPosition();
    const from = direction === 'to_pot' ? seatPos : potPos;
    const to = direction === 'to_pot' ? potPos : seatPos;

    const primaryDenom = amount >= 500 ? 3 : amount >= 100 ? 2 : amount >= 25 ? 1 : 0;
    const count = direction === 'from_pot' ? 10 : amount >= 80 ? 4 : amount >= 25 ? 3 : 2;
    const stagger = direction === 'from_pot' ? 0.055 : 0.075;
    const baseDur = direction === 'from_pot' ? 0.72 : 0.56;

    for (let i = 0; i < count; i++) {
      const spreadFrac = count > 1 ? i / (count - 1) - 0.5 : 0;
      const denomIndex =
        direction === 'from_pot'
          ? Math.max(0, Math.min(3, primaryDenom - (i % 2)))
          : primaryDenom;
      this.flyingChips.push({
        id: this.nextChipId++,
        fromX: from.x + (Math.random() - 0.5) * 14,
        fromY: from.y + (Math.random() - 0.5) * 12,
        toX: to.x + (Math.random() - 0.5) * 20,
        toY: to.y + (Math.random() - 0.5) * 12,
        progress: 0,
        duration: baseDur + Math.random() * 0.1,
        denomIndex,
        delay: baseDelay + i * stagger,
        arcHeight: (direction === 'from_pot' ? 46 : 36) + Math.random() * 14,
        curveOffset: spreadFrac * (direction === 'from_pot' ? 52 : 28),
        toPot: direction === 'to_pot',
      });
    }
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public tick(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    this.elapsed += clampedDt;

    // Update particles
    this.renderer.updateParticles(clampedDt);

    // Smoothly interpolate pot display value and decay pot landing pulse
    const potDiff = this.pot - this.displayPot;
    if (Math.abs(potDiff) < 0.5) {
      this.displayPot = this.pot;
    } else {
      this.displayPot += potDiff * Math.min(1, clampedDt * 8.5);
    }
    if (this.potPulse > 0) {
      this.potPulse = Math.max(0, this.potPulse - clampedDt * 3.2);
    }

    // Smoothly fade TAP TO PEEK prompt in/out
    const human = this.seats[0];
    const wantPeekPrompt =
      human &&
      !human.isSeen &&
      !human.isFolded &&
      !human.isOut &&
      this.phase === 'betting' &&
      this.dealingCards.length === 0;
    const peekTarget = wantPeekPrompt ? 1 : 0;
    this.peekPromptAlpha += (peekTarget - this.peekPromptAlpha) * Math.min(1, clampedDt * 7.5);
    if (Math.abs(this.peekPromptAlpha - peekTarget) < 0.01) {
      this.peekPromptAlpha = peekTarget;
    }

    // Update seat action callouts, smooth highlights, fold dimming, rolling chips, & 3D card flips
    for (const seat of this.seats) {
      if (seat.lastActionTimer > 0) {
        seat.lastActionTimer = Math.max(0, seat.lastActionTimer - clampedDt);
        seat.lastActionAge += clampedDt;
      }

      // Smooth turn highlight fade (0..1)
      const isTurnActive =
        this.phase === 'betting' &&
        this.turnTransitionTimer <= 0 &&
        this.activeSeat === seat.index &&
        !seat.isFolded &&
        !seat.isOut;
      const glowTarget = isTurnActive ? 1 : 0;
      const glowRate = isTurnActive ? 4.2 : 3.6;
      if (seat.turnGlow < glowTarget) {
        seat.turnGlow = Math.min(glowTarget, seat.turnGlow + clampedDt * glowRate);
      } else if (seat.turnGlow > glowTarget) {
        seat.turnGlow = Math.max(glowTarget, seat.turnGlow - clampedDt * glowRate);
      }

      // Smooth fold dimming (0..1)
      const foldTarget = seat.isFolded || seat.isOut ? 1 : 0;
      if (seat.foldFade < foldTarget) {
        seat.foldFade = Math.min(foldTarget, seat.foldFade + clampedDt * 3.4);
      } else if (seat.foldFade > foldTarget) {
        seat.foldFade = Math.max(foldTarget, seat.foldFade - clampedDt * 4.5);
      }

      // Smooth rolling chip display
      const chipDiff = seat.chips - seat.displayChips;
      if (Math.abs(chipDiff) < 0.5) {
        seat.displayChips = seat.chips;
      } else {
        seat.displayChips += chipDiff * Math.min(1, clampedDt * 8.0);
      }

      // Card landing settle decay
      for (let c = 0; c < 3; c++) {
        if (seat.cardLandAnim[c] > 0) {
          seat.cardLandAnim[c] = Math.max(0, seat.cardLandAnim[c] - clampedDt * 4.2);
        }
      }

      // Staggered 3D card flip animations
      const isRevealedShowdown =
        (this.phase === 'showdown' && this.showdownStage === 'revealing') ||
        (this.phase === 'round_over' && !this.showdown?.wonByFold);
      const shouldShowFace =
        (seat.isHuman && seat.isSeen) ||
        (isRevealedShowdown && !seat.isFolded && !seat.isOut);

      for (let c = 0; c < 3; c++) {
        const target = shouldShowFace ? 1 : 0;
        if (target === 1 && seat.cardFlipDelay[c] > 0) {
          const prevDelay = seat.cardFlipDelay[c];
          seat.cardFlipDelay[c] = Math.max(0, seat.cardFlipDelay[c] - clampedDt);
          if (prevDelay > 0 && seat.cardFlipDelay[c] === 0 && c === 0) {
            this.audio.play('card_flip');
          }
          continue;
        }
        // ~0.46s per card for a deliberate, readable 3D flip
        const speed = 2.18;
        if (seat.cardFlip[c] < target) {
          seat.cardFlip[c] = Math.min(target, seat.cardFlip[c] + clampedDt * speed);
        } else if (seat.cardFlip[c] > target) {
          seat.cardFlip[c] = Math.max(target, seat.cardFlip[c] - clampedDt * speed);
        }
      }
    }

    // Update dealing card animations
    let anyDealing = false;
    for (const anim of this.dealingCards) {
      if (anim.delay > 0) {
        const prev = anim.delay;
        anim.delay = Math.max(0, anim.delay - clampedDt);
        if (prev > 0 && anim.delay === 0) {
          this.audio.play('card_deal');
        }
        anyDealing = true;
      } else if (anim.progress < 1) {
        const prevProg = anim.progress;
        anim.progress = Math.min(1, anim.progress + clampedDt / anim.duration);
        if (prevProg < 1 && anim.progress >= 1) {
          const seat = this.seats[anim.seatIndex];
          if (seat) {
            seat.cardLandAnim[anim.cardIndex] = 1;
          }
        } else {
          anyDealing = true;
        }
      }
    }
    if (!anyDealing && this.dealingCards.length > 0) {
      this.dealingCards = [];
    }

    // Update flying chips
    for (let i = this.flyingChips.length - 1; i >= 0; i--) {
      const c = this.flyingChips[i];
      if (c.delay > 0) {
        c.delay = Math.max(0, c.delay - clampedDt);
      } else {
        c.progress += clampedDt / c.duration;
        if (c.progress >= 1) {
          if (c.toPot) {
            this.potPulse = Math.max(this.potPulse, 0.72);
          }
          this.flyingChips.splice(i, 1);
        }
      }
    }

    // Side show banner timer
    if (this.sideShowTimer > 0) {
      this.sideShowTimer = Math.max(0, this.sideShowTimer - clampedDt);
      if (this.sideShowTimer === 0) {
        this.sideShowBanner = null;
      }
    }

    // Phase state machine timers
    if (this.phase === 'dealing') {
      this.phaseTimer -= clampedDt;
      if (this.phaseTimer <= 0) {
        this.phase = 'betting';
        const seat = this.seats[this.activeSeat];
        if (seat.isHuman) {
          this.statusMessage = 'Your turn';
          this.lastEventMessage = 'Cards dealt • Play Blind (½×) or Peek';
          this.audio.play('turn_chime');
        } else {
          this.statusMessage = `${seat.name}'s turn`;
          this.lastEventMessage = `Cards dealt • ${seat.name} opens`;
          this.aiTurnDuration = 1.15;
          this.aiTimer = this.aiTurnDuration;
        }
        this.emitUI();
      }
    } else if (this.phase === 'sideshow') {
      this.phaseTimer -= clampedDt;
      if (this.phaseTimer <= 0) {
        this.phase = 'betting';
        this.advanceTurn();
      }
    } else if (this.phase === 'showdown') {
      this.phaseTimer -= clampedDt;
      if (this.phaseTimer <= 0) {
        this.finalizeShowdownPayout();
      }
    } else if (this.phase === 'betting') {
      if (this.turnTransitionTimer > 0) {
        this.turnTransitionTimer = Math.max(0, this.turnTransitionTimer - clampedDt);
        if (this.turnTransitionTimer === 0) {
          this.advanceTurn();
        }
      } else {
        const seat = this.seats[this.activeSeat];
        if (seat && !seat.isHuman) {
          this.aiTimer -= clampedDt;
          if (this.aiTimer <= 0) {
            this.runAITurn(seat);
          }
        }
      }
    }
  }

  private runAITurn(seat: PlayerSeat): void {
    const active = this.getActiveSeats();

    // If AI already peeked on the first beat, execute its stored decision now
    const decision =
      this.pendingAIDecision ??
      decideAIAction(seat, {
        currentStake: this.currentStake,
        maxStake: MAX_STAKE,
        pot: this.pot,
        activePlayersCount: active.length,
        canSideShow: this.canSeatRequestSideShow(seat.index),
        bettingRound: Math.floor(this.bettingTurnsInRound / Math.max(1, active.length)) + 1,
      });

    if (decision.peekFirst && !seat.isSeen) {
      seat.isSeen = true;
      this.setSeatAction(seat, 'PEEKED', 1.7);
      this.lastEventMessage = `${seat.name} peeked at their cards`;
      this.audio.play('card_peek');
      this.pendingAIDecision = { ...decision, peekFirst: false };
      this.aiTurnDuration = 0.85;
      this.aiTimer = this.aiTurnDuration;
      this.emitUI();
      return;
    }

    this.pendingAIDecision = null;

    switch (decision.action) {
      case 'fold':
        this.executeFoldAction(seat.index);
        break;
      case 'raise':
        this.executeBetAction(seat.index, true);
        break;
      case 'show':
        if (active.length === 2) {
          this.executeShowAction(seat.index);
        } else {
          this.executeBetAction(seat.index, false);
        }
        break;
      case 'sideshow':
        if (this.canSeatRequestSideShow(seat.index)) {
          this.executeSideShowAction(seat.index);
        } else {
          this.executeBetAction(seat.index, false);
        }
        break;
      case 'call':
      default:
        this.executeBetAction(seat.index, false);
        break;
    }
  }

  public render(): void {
    const activeSeatObj = this.seats[this.activeSeat];
    const turnTransitioning = this.turnTransitionTimer > 0;
    const turnProgress =
      this.phase === 'betting' && !turnTransitioning && activeSeatObj && !activeSeatObj.isHuman
        ? Math.max(0, Math.min(1, 1 - this.aiTimer / Math.max(0.1, this.aiTurnDuration)))
        : -1;

    const state: RenderState = {
      phase: this.phase,
      seats: this.seats,
      pot: this.pot,
      displayPot: this.displayPot,
      potPulse: this.potPulse,
      currentStake: this.currentStake,
      activeSeat: this.activeSeat,
      dealerSeat: this.dealerSeat,
      round: this.round,
      flyingChips: this.flyingChips,
      dealingCards: this.dealingCards,
      showdown: this.showdown,
      sideShowBanner: this.sideShowBanner,
      lastEventMessage: this.lastEventMessage,
      elapsed: this.elapsed,
      isTouchDevice: this.isTouchDevice,
      turnProgress,
      turnTransitioning,
      peekPromptAlpha: this.peekPromptAlpha,
    };
    this.renderer.render(state);
  }

  public getUIState(): UIStateView {
    const human = this.seats[0];
    const activeSeatObj = this.seats[this.activeSeat];
    const isPlayerTurn =
      this.phase === 'betting' &&
      this.turnTransitionTimer <= 0 &&
      this.activeSeat === 0 &&
      !human.isFolded &&
      !human.isOut;
    const activeCount = this.getActiveSeats().length;
    const betCost = this.getCallCost(human);
    const raiseCost = this.getRaiseCost(human);
    const handEval =
      human.cards.length === 3 && (human.isSeen || this.phase === 'round_over')
        ? evaluateHand(human.cards)
        : null;

    return {
      phase: this.phase,
      round: this.round,
      pot: this.pot,
      currentStake: this.currentStake,
      playerChips: human.chips,
      playerIsSeen: human.isSeen,
      playerIsFolded: human.isFolded,
      playerHandLabel: handEval ? handEval.detailLabel : human.isSeen ? '' : 'Blind (½×)',
      isPlayerTurn,
      activeSeatName: activeSeatObj?.name ?? 'You',
      lastEventMessage: this.lastEventMessage,
      canPeek: this.phase === 'betting' && !human.isSeen && !human.isFolded && !human.isOut,
      canBet: isPlayerTurn && human.chips > 0,
      betCost,
      betLabel: human.isSeen ? 'Bet' : 'Blind',
      canRaise: isPlayerTurn && this.canSeatRaise(human),
      raiseCost,
      canFold: isPlayerTurn,
      canShow: isPlayerTurn && activeCount === 2,
      showCost: betCost,
      canSideShow: isPlayerTurn && this.canSeatRequestSideShow(0),
      sideShowCost: betCost,
      showdown: this.showdown,
      playerBusted: human.chips < ANTE_AMOUNT,
      allOpponentsBusted: this.seats.slice(1).every((s) => s.chips < ANTE_AMOUNT),
      statusMessage: this.statusMessage,
      stats: { ...this.stats },
    };
  }

  public getSnapshot(): GameSnapshot {
    const human = this.seats[0];
    const handName =
      human.cards.length === 3 && (human.isSeen || this.phase === 'round_over')
        ? evaluateHand(human.cards).categoryName
        : 'Blind';
    const screen =
      this.phase === 'title'
        ? 'title'
        : this.phase === 'match_over'
          ? 'gameover'
          : 'playing';
    return {
      screen,
      phase: this.phase,
      round: this.round,
      pot: this.pot,
      currentStake: this.currentStake,
      score: human.chips,
      lives: human.chips >= ANTE_AMOUNT ? 1 : 0,
      activeSeat: this.activeSeat,
      dealerSeat: this.dealerSeat,
      player: {
        chips: human.chips,
        isSeen: human.isSeen,
        isFolded: human.isFolded,
        handName,
      },
      seats: this.seats.map((s) => ({
        name: s.name,
        chips: s.chips,
        isSeen: s.isSeen,
        isFolded: s.isFolded,
        isOut: s.isOut,
      })),
      lastWinner: this.showdown?.winnerName ?? '',
    };
  }

  private emitUI(): void {
    this.onUIChange(this.getUIState());
  }
}
