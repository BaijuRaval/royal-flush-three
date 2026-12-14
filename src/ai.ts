import { evaluateHand } from './rules';
import { AIPersonality, PlayerSeat } from './types';

export type AIActionType = 'peek_and_act' | 'call' | 'raise' | 'fold' | 'show' | 'sideshow';

export interface AIDecision {
  peekFirst: boolean;
  action: 'call' | 'raise' | 'fold' | 'show' | 'sideshow';
}

interface PersonalityProfile {
  blindMaxTurns: number;
  blindRaiseChance: number;
  foldThreshold: number;
  raiseThreshold: number;
  bluffChance: number;
  showAggression: number;
}

const PROFILES: Record<AIPersonality, PersonalityProfile> = {
  calculated: {
    blindMaxTurns: 1,
    blindRaiseChance: 0.12,
    foldThreshold: 0.27,
    raiseThreshold: 0.62,
    bluffChance: 0.08,
    showAggression: 0.45,
  },
  bold: {
    blindMaxTurns: 3,
    blindRaiseChance: 0.34,
    foldThreshold: 0.19,
    raiseThreshold: 0.50,
    bluffChance: 0.22,
    showAggression: 0.60,
  },
  tricky: {
    blindMaxTurns: 2,
    blindRaiseChance: 0.24,
    foldThreshold: 0.23,
    raiseThreshold: 0.56,
    bluffChance: 0.30,
    showAggression: 0.50,
  },
  steady: {
    blindMaxTurns: 2,
    blindRaiseChance: 0.16,
    foldThreshold: 0.25,
    raiseThreshold: 0.58,
    bluffChance: 0.14,
    showAggression: 0.52,
  },
};

export function decideAIAction(
  seat: PlayerSeat,
  context: {
    currentStake: number;
    maxStake: number;
    pot: number;
    activePlayersCount: number;
    canSideShow: boolean;
    bettingRound: number;
  }
): AIDecision {
  const profile = PROFILES[seat.personality ?? 'calculated'];
  const roll = Math.random();

  // Decide whether to stay Blind or Peek first
  let peekFirst = false;
  if (!seat.isSeen) {
    const stakePressure = context.currentStake / Math.max(1, seat.chips);
    if (
      seat.blindTurns >= profile.blindMaxTurns ||
      stakePressure > 0.18 ||
      (context.activePlayersCount === 2 && context.bettingRound >= 3 && roll < 0.65)
    ) {
      peekFirst = true;
    } else {
      // Stay blind!
      if (context.activePlayersCount === 2 && context.bettingRound >= 4 && roll < 0.35) {
        return { peekFirst: false, action: 'show' };
      }
      if (
        context.currentStake * 2 <= context.maxStake &&
        seat.chips >= context.currentStake &&
        roll < profile.blindRaiseChance
      ) {
        return { peekFirst: false, action: 'raise' };
      }
      return { peekFirst: false, action: 'call' };
    }
  }

  // Evaluate actual hand now that AI is Seen (or about to peek)
  const evalHand = evaluateHand(seat.cards);
  const s = evalHand.strength;
  const stakeRatio = context.currentStake / Math.max(1, seat.chips);

  // If 2 players remain, consider calling Show
  if (context.activePlayersCount === 2) {
    const showChance =
      context.bettingRound >= 3
        ? profile.showAggression + (s > 0.45 ? 0.25 : 0.05)
        : s > 0.35 && context.bettingRound >= 2
          ? 0.28
          : 0.08;
    if (context.pot >= 120 && roll < showChance) {
      return { peekFirst, action: 'show' };
    }
  }

  // Consider Side Show when 3+ players remain and previous active player is Seen
  if (
    context.canSideShow &&
    context.bettingRound >= 2 &&
    s >= 0.30 &&
    s <= 0.68 &&
    roll < 0.32
  ) {
    return { peekFirst, action: 'sideshow' };
  }

  // Strong hand -> Raise or Call
  if (s >= profile.raiseThreshold) {
    const canRaise =
      context.currentStake * 2 <= context.maxStake && seat.chips >= context.currentStake * 2;
    if (canRaise && roll < 0.58) {
      return { peekFirst, action: 'raise' };
    }
    return { peekFirst, action: 'call' };
  }

  // Medium hand -> Call (occasionally bluff-raise)
  if (s >= profile.foldThreshold) {
    if (stakeRatio > 0.38 && s < 0.40 && roll < 0.55) {
      return { peekFirst, action: 'fold' };
    }
    const canRaise =
      context.currentStake * 2 <= context.maxStake && seat.chips >= context.currentStake * 2;
    if (canRaise && roll < profile.bluffChance * 0.5) {
      return { peekFirst, action: 'raise' };
    }
    return { peekFirst, action: 'call' };
  }

  // Weak hand -> Fold or occasional bluff
  if (roll < profile.bluffChance && stakeRatio < 0.20 && context.bettingRound <= 2) {
    return { peekFirst, action: 'call' };
  }
  return { peekFirst, action: 'fold' };
}
