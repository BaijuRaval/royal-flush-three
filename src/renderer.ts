import { evaluateHand, rankToLabel, SUIT_SYMBOL } from './rules';
import {
  Card,
  DealingCardAnim,
  FlyingChip,
  PlayerSeat,
  RoundPhase,
  ShowdownResult,
} from './types';

export interface TableAssets {
  feltMatte: HTMLImageElement | null;
  cardBack: HTMLImageElement | null;
  chips: HTMLImageElement | null;
  avatars: HTMLImageElement | null;
  avatarExtra: HTMLImageElement | null;
}

export interface SeatAnchor {
  /** Center X/Y of the entire self-contained player pod */
  podX: number;
  podY: number;
  podW: number;
  podH: number;
  /** 'side-vertical' stacks Pic/Name/Chips -> Cards -> Status; 'vertical' puts info top & cards bottom; 'horizontal' puts info left & cards right */
  layout: 'vertical' | 'side-vertical' | 'horizontal';
  /** Divider split coordinate (Y offset from pod top for vertical/side-vertical, X offset from pod left for horizontal) */
  splitPos: number;
  /** Bottom status strip height for 'side-vertical' pods */
  statusH?: number;
  /** Center of the 3-card fan */
  cardsX: number;
  cardsY: number;
  cardW: number;
  cardH: number;
  cardScale: number;
  cardSpacing: number;
  avatarR: number;
}

export interface RenderState {
  phase: RoundPhase;
  seats: PlayerSeat[];
  pot: number;
  displayPot: number;
  potPulse: number;
  currentStake: number;
  activeSeat: number;
  dealerSeat: number;
  round: number;
  flyingChips: FlyingChip[];
  dealingCards: DealingCardAnim[];
  showdown: ShowdownResult | null;
  sideShowBanner: string | null;
  lastEventMessage: string;
  elapsed: number;
  isTouchDevice: boolean;
  /** 0..1 progress of current AI thinking timer (or -1 for human turn / transitioning) */
  turnProgress: number;
  /** True while waiting for post-action beat before next turn begins */
  turnTransitioning: boolean;
  /** Smooth 0..1 fade for TAP TO PEEK prompt */
  peekPromptAlpha: number;
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutBack(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function easeOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - (1 - c) * (1 - c);
}

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: number;
}

// Exact opaque trim of assets/sprites/card_back.png (256x512 with vertical padding)
const CARD_BACK_SRC = { x: 4, y: 83, w: 248, h: 345 };

// Unified crisp typography stacks matching index.html CSS custom properties
const UI_FONT = '"Avenir Next", "Segoe UI", "Roboto", "Helvetica Neue", "Liberation Sans", sans-serif';
const DISPLAY_FONT = '"Spectral", Georgia, serif';

export class TableRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private assets: TableAssets = {
    feltMatte: null,
    cardBack: null,
    chips: null,
    avatars: null,
    avatarExtra: null,
  };
  private feltPattern: CanvasPattern | null = null;
  private width = 390;
  private height = 844;
  private dpr = 1;
  private seatAnchors: SeatAnchor[] = [];
  private potPos = { x: 195, y: 420 };
  private potMaxW = 144;
  private potCaptionY = 510;
  private deckPos = { x: 195, y: 360 };
  private showDeckStub = false;
  private isPortrait = true;
  private isCompact = true;
  private sparkles: Sparkle[] = [];
  private playerCardRect = { x: 0, y: 0, w: 0, h: 0 };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context');
    }
    this.ctx = ctx;
    this.resize();
  }

  public async loadAssets(): Promise<void> {
    const loadImg = (src: string): Promise<HTMLImageElement | null> =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    const [feltMatte, cardBack, chips, avatars, avatarExtra] = await Promise.all([
      loadImg('assets/backgrounds/felt_matte.png'),
      loadImg('assets/sprites/card_back.png'),
      loadImg('assets/sprites/chips_4x1.png'),
      loadImg('assets/sprites/avatars_4x1.png'),
      loadImg('assets/sprites/avatar_julian.png'),
    ]);
    this.assets = { feltMatte, cardBack, chips, avatars, avatarExtra };
    if (feltMatte) {
      this.feltPattern = this.ctx.createPattern(feltMatte, 'repeat');
    }
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width || window.innerWidth));
    const h = Math.max(240, Math.round(rect.height || window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.computeLayout();
  }

  private computeLayout(): void {
    const w = this.width;
    const h = this.height;
    const portrait = h > w * 1.02;
    const compact = h < 500 || w < 700;
    this.isPortrait = portrait;
    this.isCompact = compact;

    const cx = w * 0.5;

    if (portrait) {
      // Mobile-First 5-Player Portrait Layout:
      // - Top Pair (centered, not stuck to edges): Marcus (top-left) & Julian (top-right) — vertical stack pods
      // - Mid-Left & Mid-Right: Evelyn (left) & Nadia (right) — same vertical stack pods
      // - Dead-Center: Vertically stacked Pot (Round / Stake / Pot / Chip Stack) + Event Caption below
      // - Bottom-Center: You (unified horizontal pod) + single-row Action Bar below
      const topSafe = Math.max(52, Math.min(64, h * 0.065));
      const bottomDockH = Math.max(82, Math.min(94, h * 0.11));
      const playTop = topSafe + 4;
      const playBot = h - bottomDockH;
      const playH = Math.max(400, playBot - playTop);
      const vScale = Math.max(0.76, Math.min(1.04, playH / 660));
      const outerPad = Math.max(8, Math.round(w * 0.022));

      // Shared vertical pod dimensions for all 4 AI bots (Pic/Name/Chips -> Cards -> Status)
      const botPodW = Math.min(114, Math.max(92, Math.floor(w * 0.268)));
      const botAvatarR = Math.round(15 * vScale);
      const botInfoH = Math.round(72 * vScale);
      const botCardScale = Math.min(0.49, Math.max(0.38, (botPodW / 214) * vScale));
      const botCardW = 68 * botCardScale;
      const botCardH = 96 * botCardScale;
      const botTrayH = Math.round(botCardH + 12 * vScale);
      const botStatusH = Math.round(25 * vScale);
      const botPodH = botInfoH + botTrayH + botStatusH;
      const botCardSpacing = Math.max(14, Math.min(25 * botCardScale, (botPodW - botCardW - 14) * 0.5));

      // Top pair symmetrically positioned from center (comfortable gap, clear of left/right edges)
      const topGap = Math.max(14, Math.min(28, Math.round(w * 0.052)));
      const topOffsetX = (botPodW + topGap) * 0.5;
      const topPodY = playTop + botPodH * 0.5 + 8;

      // Human (Bottom unified horizontal pod)
      const huPodW = Math.min(376, w - outerPad * 2);
      const huCardScale = Math.min(0.84, Math.max(0.64, (huPodW / 445) * vScale));
      const huCardW = 68 * huCardScale;
      const huCardH = 96 * huCardScale;
      const huPodH = Math.max(Math.round(huCardH + 34 * vScale), Math.round(108 * vScale));
      const huSplitX = Math.round(huPodW * 0.48);
      const huAvatarR = Math.round(19 * vScale);
      const huPodY = playBot - huPodH * 0.5 - Math.round(8 * vScale);

      // Middle band between Top Pair and You
      const topBottom = topPodY + botPodH * 0.5;
      const huTop = huPodY - huPodH * 0.5;
      const midBandH = Math.max(170, huTop - topBottom);
      const midCenterY = topBottom + midBandH * 0.45;

      const sideCenterX = outerPad + botPodW * 0.5;
      const sidePodY = midCenterY;

      // Center Pot right between Evelyn & Nadia
      const centerOpenW = w - 2 * (outerPad + botPodW);
      this.potMaxW = Math.min(156, Math.max(114, centerOpenW - 14));
      this.potPos = { x: cx, y: midCenterY };
      this.potCaptionY = Math.min(
        huTop - Math.round(22 * vScale),
        sidePodY + botPodH * 0.5 + Math.round(24 * vScale)
      );
      this.deckPos = { x: cx, y: midCenterY };
      this.showDeckStub = false;

      const huLeftX = cx - huPodW * 0.5;
      const huRightTrayCenterX = huLeftX + huSplitX + (huPodW - huSplitX) * 0.5;
      const huCardSpacing = Math.min(44 * huCardScale, (huPodW - huSplitX - huCardW - 18) * 0.5);

      const makeBotAnchor = (podX: number, podY: number): SeatAnchor => ({
        podX,
        podY,
        podW: botPodW,
        podH: botPodH,
        layout: 'side-vertical',
        splitPos: botInfoH,
        statusH: botStatusH,
        cardsX: podX,
        cardsY: podY - botPodH * 0.5 + botInfoH + botTrayH * 0.5,
        cardW: botCardW,
        cardH: botCardH,
        cardScale: botCardScale,
        cardSpacing: botCardSpacing,
        avatarR: botAvatarR,
      });

      this.seatAnchors = [
        {
          // 0: You (Bottom Unified Horizontal Pod)
          podX: cx,
          podY: huPodY,
          podW: huPodW,
          podH: huPodH,
          layout: 'horizontal',
          splitPos: huSplitX,
          cardsX: huRightTrayCenterX,
          cardsY: huPodY - 4,
          cardW: huCardW,
          cardH: huCardH,
          cardScale: huCardScale,
          cardSpacing: Math.max(24, huCardSpacing),
          avatarR: huAvatarR,
        },
        // 1: Evelyn (Mid-Left Vertical Stack Pod)
        makeBotAnchor(sideCenterX, sidePodY),
        // 2: Marcus (Top-Left-of-Center Vertical Stack Pod)
        makeBotAnchor(cx - topOffsetX, topPodY),
        // 3: Julian (Top-Right-of-Center Vertical Stack Pod)
        makeBotAnchor(cx + topOffsetX, topPodY),
        // 4: Nadia (Mid-Right Vertical Stack Pod)
        makeBotAnchor(w - sideCenterX, sidePodY),
      ];
      return;
    }

    // Landscape Layout (Mobile Landscape 844x390, Editor ~820px, Desktop 1280x720)
    const isShort = h < 460;
    const bottomDockH = isShort ? 66 : 88;
    const playH = h - bottomDockH;

    // Shared vertical pod dimensions for all 4 AI bots (Pic/Name/Chips -> Cards -> Status)
    const aiCardScale = isShort
      ? Math.min(0.38, h / 960)
      : Math.min(0.56, Math.min(w / 1280, h / 720) * 0.62);
    const aiCardW = 68 * aiCardScale;
    const aiCardH = 96 * aiCardScale;
    const aiAvatarR = isShort ? 11 : 17;

    const botPodW = isShort ? 110 : Math.min(144, Math.max(122, Math.floor(w * 0.125)));
    const botInfoH = isShort ? 52 : 80;
    const botTrayH = Math.round(aiCardH + (isShort ? 10 : 14));
    const botStatusH = isShort ? 20 : 28;
    const botPodH = botInfoH + botTrayH + botStatusH;
    const botCardSpacing = Math.max(14, Math.min(25 * aiCardScale, (botPodW - aiCardW - 14) * 0.5));

    // Top pair symmetrically positioned from center (comfortable gap, clear of edges)
    const topGap = isShort ? 24 : Math.max(28, Math.min(64, Math.round(w * 0.048)));
    const topOffsetX = (botPodW + topGap) * 0.5;
    const topPodY = (isShort ? 8 : 14) + botPodH * 0.5;

    // Human (Bottom-Center Unified Horizontal Pod)
    const huCardScale = isShort
      ? Math.min(0.56, h / 650)
      : Math.min(0.9, Math.min(w / 1280, h / 720) * 0.94);
    const huCardW = 68 * huCardScale;
    const huCardH = 96 * huCardScale;
    const huAvatarR = isShort ? 15 : 22;
    const huInfoW = isShort ? 172 : 214;
    const huCardsW = isShort ? 142 : 214;
    const huPodW = Math.min(w - 28, huInfoW + huCardsW);
    const huPodH = Math.max(Math.round(huCardH + (isShort ? 18 : 26)), isShort ? 70 : 108);
    const huPodY = playH - huPodH * 0.5 - (isShort ? 4 : 10);

    // Middle band between Top Pair and You
    const potTop = topPodY + botPodH * 0.5;
    const potBot = huPodY - huPodH * 0.5;
    const midCenterY = potTop + (potBot - potTop) * 0.48;

    // Side Pods (Evelyn Left & Nadia Right)
    const sideCenterX = Math.max(botPodW * 0.5 + 14, Math.min(w * 0.13, 152));
    const sidePodY = Math.max(
      botPodH * 0.5 + 14,
      Math.min(playH - botPodH * 0.5 - 10, midCenterY)
    );

    // Centered vertical Pot between Evelyn & Nadia and between Top Pair & You
    this.potMaxW = isShort ? 150 : 186;
    this.potPos = { x: cx, y: midCenterY };
    this.potCaptionY = isShort
      ? Math.min(potBot - 12, midCenterY + 56)
      : Math.min(potBot - 20, midCenterY + 102);
    this.showDeckStub = w >= 1040 && !isShort;
    this.deckPos = {
      x: cx - 170,
      y: this.potPos.y,
    };

    const huLeftX = cx - huPodW * 0.5;
    const huSplitX = Math.round(huPodW * (huInfoW / (huInfoW + huCardsW)));

    const makeBotAnchor = (podX: number, podY: number): SeatAnchor => ({
      podX,
      podY,
      podW: botPodW,
      podH: botPodH,
      layout: 'side-vertical',
      splitPos: botInfoH,
      statusH: botStatusH,
      cardsX: podX,
      cardsY: podY - botPodH * 0.5 + botInfoH + botTrayH * 0.5,
      cardW: aiCardW,
      cardH: aiCardH,
      cardScale: aiCardScale,
      cardSpacing: botCardSpacing,
      avatarR: aiAvatarR,
    });

    this.seatAnchors = [
      {
        // 0: You
        podX: cx,
        podY: huPodY,
        podW: huPodW,
        podH: huPodH,
        layout: 'horizontal',
        splitPos: huSplitX,
        cardsX: huLeftX + huSplitX + (huPodW - huSplitX) * 0.5,
        cardsY: huPodY - (isShort ? 2 : 3),
        cardW: huCardW,
        cardH: huCardH,
        cardScale: huCardScale,
        cardSpacing: Math.min(46 * huCardScale, (huPodW - huSplitX - huCardW - 18) * 0.5),
        avatarR: huAvatarR,
      },
      // 1: Evelyn (Left Vertical Stack Pod)
      makeBotAnchor(sideCenterX, sidePodY),
      // 2: Marcus (Top-Left-of-Center Vertical Stack Pod)
      makeBotAnchor(cx - topOffsetX, topPodY),
      // 3: Julian (Top-Right-of-Center Vertical Stack Pod)
      makeBotAnchor(cx + topOffsetX, topPodY),
      // 4: Nadia (Right Vertical Stack Pod)
      makeBotAnchor(w - sideCenterX, sidePodY),
    ];
  }

  public getSeatChipOrigin(seatIndex: number): { x: number; y: number } {
    const a = this.seatAnchors[seatIndex] ?? this.seatAnchors[0];
    return { x: a.podX, y: a.podY };
  }

  public getPotPosition(): { x: number; y: number } {
    return { ...this.potPos };
  }

  public spawnWinSparkles(seatIndex: number): void {
    const anchor = this.seatAnchors[seatIndex];
    if (!anchor) return;
    for (let i = 0; i < 36; i++) {
      const angle = (Math.PI * 2 * i) / 36 + Math.random() * 0.3;
      const speed = 45 + Math.random() * 145;
      this.sparkles.push({
        x: anchor.cardsX + (Math.random() - 0.5) * 70,
        y: anchor.cardsY + (Math.random() - 0.5) * 36,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.65,
        size: 2.5 + Math.random() * 4,
        hue: 40 + Math.random() * 16,
      });
    }
  }

  public updateParticles(dt: number): void {
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparkles.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 120 * dt;
      s.vx *= 0.985;
    }
  }

  public isPointOnPlayerCards(clientX: number, clientY: number): boolean {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const r = this.playerCardRect;
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }

  public render(state: RenderState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackground(ctx, state.elapsed);

    if (state.phase !== 'title') {
      this.drawCenterPot(ctx, state);
      if (this.showDeckStub) {
        this.drawDeckStub(ctx, state);
      }
      this.drawSeats(ctx, state);
      this.drawDealingCards(ctx, state);
      this.drawFlyingChips(ctx, state.flyingChips);
      this.drawSparkles(ctx);
    } else {
      this.drawTitleTableProps(ctx, state.elapsed);
    }

    ctx.restore();
  }

  private drawBackground(ctx: CanvasRenderingContext2D, elapsed: number): void {
    const w = this.width;
    const h = this.height;

    // 1. Full-screen edge-to-edge emerald green matte felt (zero wood borders!)
    if (this.feltPattern) {
      ctx.save();
      ctx.fillStyle = this.feltPattern;
      // Scale pattern gently so felt weave stays fine and matte on both mobile and desktop
      const scale = 0.5;
      ctx.scale(scale, scale);
      ctx.fillRect(0, 0, w / scale, h / scale);
      ctx.restore();
    } else {
      const baseGrad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.45,
        30,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72
      );
      baseGrad.addColorStop(0, '#13603e');
      baseGrad.addColorStop(0.65, '#0d4a30');
      baseGrad.addColorStop(1, '#083321');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Soft matte overhead spotlight centered on the pot (no harsh specular glare)
    const pulse = 0.055 + Math.sin(elapsed * 1.0) * 0.012;
    const spot = ctx.createRadialGradient(
      this.potPos.x,
      this.potPos.y,
      12,
      this.potPos.x,
      this.potPos.y,
      Math.max(w, h) * 0.52
    );
    spot.addColorStop(0, `rgba(116, 224, 168, ${pulse.toFixed(3)})`);
    spot.addColorStop(0.6, 'rgba(18, 96, 62, 0.04)');
    spot.addColorStop(1, 'rgba(4, 22, 14, 0.34)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    // 3. Subtle edge matte shading (deep emerald, never black/brown wood)
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.48,
      Math.min(w, h) * 0.38,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.78
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(3, 18, 12, 0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  private drawTitleTableProps(ctx: CanvasRenderingContext2D, elapsed: number): void {
    const cx = this.width * 0.5;
    const cy = this.height * 0.54;
    const fanCards: Card[] = [
      { suit: 'spades', rank: 14, id: 't1' },
      { suit: 'spades', rank: 13, id: 't2' },
      { suit: 'spades', rank: 12, id: 't3' },
    ];
    const scale = Math.min(1.0, Math.min(this.width, this.height) / 520);
    const bob = Math.sin(elapsed * 1.4) * 3.5;

    fanCards.forEach((card, idx) => {
      const offset = idx - 1;
      ctx.save();
      ctx.translate(cx + offset * 48 * scale, cy + 95 * scale + Math.abs(offset) * 7 + bob);
      ctx.rotate(offset * 0.13);
      this.drawSingleCard(ctx, card, 1, 72 * scale, 102 * scale, false);
      ctx.restore();
    });

    this.drawChipStackVisual(ctx, cx - 135 * scale, cy + 88 * scale, 4, 2, 30 * scale);
    this.drawChipStackVisual(ctx, cx + 135 * scale, cy + 92 * scale, 5, 0, 30 * scale);
  }

  private drawDeckStub(ctx: CanvasRenderingContext2D, state: RenderState): void {
    if (state.phase === 'title') return;
    const cw = 40;
    const ch = cw * 1.4;
    const x = this.deckPos.x;
    const y = this.deckPos.y;

    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(x - i * 1.5, y - i * 2);
      this.drawCardBack(ctx, cw, ch);
      ctx.restore();
    }
  }

  private drawCenterPot(ctx: CanvasRenderingContext2D, state: RenderState): void {
    const { x, y } = this.potPos;
    const isShortLand = !this.isPortrait && this.height < 460;
    const compact = this.isCompact || this.isPortrait;

    const plaqueW = Math.min(this.potMaxW, compact ? 148 : 182);
    const plaqueH = isShortLand ? 78 : compact ? 104 : 118;
    const chipSize = isShortLand ? 18 : compact ? 21 : 26;
    const px = x - plaqueW * 0.5;
    const py = y - plaqueH * 0.5 - (isShortLand ? 10 : 14);
    const pulseScale = 1 + easeOutQuad(state.potPulse) * 0.045;
    const shownPot = Math.max(0, Math.round(state.displayPot));

    // Soft centered vertical-oval felt halo framing the central pot
    const ringRx = plaqueW * 0.5 + (compact ? 10 : 18);
    const ringRy = plaqueH * 0.5 + (isShortLand ? 20 : 30);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y + (isShortLand ? 2 : 6), ringRx, ringRy, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(5, 24, 15, 0.24)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(226, 190, 106, 0.22)';
    ctx.stroke();
    ctx.restore();

    // Vertical Pot Plaque (Round -> Stake -> Divider -> POT -> Amount)
    ctx.save();
    ctx.translate(x, py + plaqueH * 0.5);
    ctx.scale(pulseScale, pulseScale);
    ctx.translate(-x, -(py + plaqueH * 0.5));
    this.roundRectPath(ctx, px, py, plaqueW, plaqueH, 14);
    const plaqueGrad = ctx.createLinearGradient(px, py, px, py + plaqueH);
    plaqueGrad.addColorStop(0, 'rgba(8, 30, 20, 0.94)');
    plaqueGrad.addColorStop(1, 'rgba(5, 19, 13, 0.95)');
    ctx.fillStyle = plaqueGrad;
    ctx.fill();
    ctx.lineWidth = 1.4 + state.potPulse * 0.9;
    ctx.strokeStyle = `rgba(246, 208, 112, ${(0.65 + state.potPulse * 0.35).toFixed(3)})`;
    if (state.potPulse > 0.05) {
      ctx.shadowColor = `rgba(246, 208, 112, ${(state.potPulse * 0.45).toFixed(3)})`;
      ctx.shadowBlur = 14 * state.potPulse;
    }
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Row 1: ROUND
    ctx.fillStyle = '#d7c38a';
    ctx.font = `700 ${isShortLand ? 9.5 : compact ? 10.5 : 11.5}px ${UI_FONT}`;
    ctx.fillText(
      `ROUND ${state.round}`,
      x,
      py + plaqueH * 0.16,
      plaqueW - 14
    );

    // Row 2: STAKE
    ctx.fillStyle = '#f5dc93';
    ctx.font = `700 ${isShortLand ? 10.5 : compact ? 11.5 : 12.5}px ${UI_FONT}`;
    ctx.fillText(
      `STAKE ${state.currentStake.toLocaleString()}`,
      x,
      py + plaqueH * 0.34,
      plaqueW - 14
    );

    // Subtle hairline divider
    const divY = py + plaqueH * 0.48;
    ctx.strokeStyle = 'rgba(226, 190, 106, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + 14, divY);
    ctx.lineTo(px + plaqueW - 14, divY);
    ctx.stroke();

    // Row 3: POT label
    ctx.fillStyle = '#b9d4c4';
    ctx.font = `700 ${isShortLand ? 9 : compact ? 10 : 11}px ${UI_FONT}`;
    ctx.fillText('POT', x, py + plaqueH * 0.62, plaqueW - 14);

    // Row 4: Big crisp pot total
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${isShortLand ? 20 : compact ? 24 : 28}px ${UI_FONT}`;
    ctx.fillText(
      shownPot.toLocaleString(),
      x,
      py + plaqueH * 0.83,
      plaqueW - 12
    );
    ctx.restore();

    // Visual chip stacks neatly centered directly below the vertical plaque
    const denoms = [
      { value: 500, idx: 3 },
      { value: 100, idx: 2 },
      { value: 25, idx: 1 },
      { value: 10, idx: 0 },
    ];
    let rem = state.pot;
    const stacks: Array<{ idx: number; count: number }> = [];
    for (const d of denoms) {
      const cnt = Math.min(5, Math.floor(rem / d.value));
      if (cnt > 0) {
        stacks.push({ idx: d.idx, count: cnt });
        rem -= cnt * d.value;
      }
    }
    if (stacks.length === 0 && state.pot > 0) {
      stacks.push({ idx: 0, count: 1 });
    }

    const totalW = stacks.length * (chipSize * 0.94);
    const startX = x - totalW * 0.5 + chipSize * 0.47;
    const chipBaseY = py + plaqueH + (isShortLand ? 16 : compact ? 22 : 26);
    stacks.forEach((st, i) => {
      this.drawChipStackVisual(
        ctx,
        startX + i * (chipSize * 0.94),
        chipBaseY,
        st.count,
        st.idx,
        chipSize
      );
    });

    // Clean 1-line action feed/banner centered below the pot
    const caption = state.sideShowBanner || (state.phase !== 'round_over' ? state.lastEventMessage : '');
    if (caption) {
      const capY = Math.max(chipBaseY + (isShortLand ? 18 : 24), this.potCaptionY);
      ctx.save();
      ctx.font = `600 ${isShortLand ? 11.5 : compact ? 12 : 13}px ${UI_FONT}`;
      const maxW = Math.min(this.width - 36, compact ? 300 : 390);
      const measured = Math.min(maxW, Math.ceil(ctx.measureText(caption).width) + 22);
      const capH = isShortLand ? 20 : 22;
      this.roundRectPath(ctx, x - measured * 0.5, capY - capH * 0.5, measured, capH, 11);
      ctx.fillStyle = 'rgba(5, 22, 14, 0.78)';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(216, 178, 92, 0.32)';
      ctx.stroke();

      ctx.fillStyle = '#e8f5ed';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, x, capY + 0.5, measured - 14);
      ctx.restore();
    }
  }

  private drawChipStackVisual(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    count: number,
    denomIndex: number,
    size: number
  ): void {
    const stepY = Math.max(2.2, size * 0.1);
    for (let i = 0; i < count; i++) {
      const y = cy - i * stepY;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetY = 2;
      this.drawSingleChip(ctx, cx, y, size, denomIndex);
      ctx.restore();
    }
  }

  private drawSingleChip(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    size: number,
    denomIndex: number
  ): void {
    const idx = Math.max(0, Math.min(3, denomIndex));
    if (this.assets.chips) {
      const cellW = this.assets.chips.width / 4;
      const cellH = this.assets.chips.height;
      ctx.drawImage(
        this.assets.chips,
        idx * cellW,
        0,
        cellW,
        cellH,
        cx - size * 0.5,
        cy - size * 0.5,
        size,
        size
      );
    } else {
      const colors = ['#1b8a5a', '#1e5ba8', '#b42334', '#1f1f24'];
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
      ctx.fillStyle = colors[idx];
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#e8c775';
      ctx.stroke();
    }
  }

  private drawSeats(ctx: CanvasRenderingContext2D, state: RenderState): void {
    for (let i = 0; i < state.seats.length; i++) {
      const seat = state.seats[i];
      const anchor = this.seatAnchors[i];
      if (!anchor) continue;

      const isActiveTurn =
        state.phase === 'betting' &&
        !state.turnTransitioning &&
        state.activeSeat === i &&
        !seat.isFolded &&
        !seat.isOut;
      const isWinner =
        state.phase === 'round_over' && state.showdown?.winnerIndex === i;

      // 1. Self-contained pod container + player info (avatar, name, chips, status, hand)
      this.drawSeatPod(ctx, seat, anchor, state, isActiveTurn, isWinner);

      // 2. Player's 3 cards neatly inside the pod's integrated card tray
      this.drawSeatCards(ctx, seat, anchor, state, isWinner);

      // 3. Docked top ribbon (smoothly animated action badge or TURN pill — never stacked!)
      if (seat.lastAction && seat.lastActionTimer > 0) {
        const enterT = Math.min(1, seat.lastActionAge / 0.24);
        const exitT = Math.min(1, seat.lastActionTimer / 0.36);
        const alpha = easeOutQuad(enterT) * exitT;
        const scale =
          enterT < 1
            ? 0.72 + 0.28 * easeOutBack(enterT)
            : 0.94 + 0.06 * exitT;
        const offsetY =
          enterT < 1
            ? (1 - easeOutCubic(enterT)) * 6
            : -(1 - exitT) * 4;
        this.drawTopRibbon(
          ctx,
          anchor,
          seat.lastAction,
          this.getActionRibbonStyle(seat.lastAction),
          alpha,
          scale,
          offsetY
        );
      } else if (seat.turnGlow > 0.02) {
        const g = easeOutCubic(seat.turnGlow);
        const label = seat.isHuman ? 'YOUR TURN' : 'TURN';
        const style = seat.isHuman
          ? { bg: '#c88c1a', border: '#ffe588' }
          : { bg: '#166440', border: '#8eeab8' };
        this.drawTopRibbon(
          ctx,
          anchor,
          label,
          style,
          g,
          0.84 + 0.16 * g,
          (1 - g) * 5
        );
      }
    }
  }

  private drawSeatPod(
    ctx: CanvasRenderingContext2D,
    seat: PlayerSeat,
    anchor: SeatAnchor,
    state: RenderState,
    isActiveTurn: boolean,
    isWinner: boolean
  ): void {
    const { podX, podY, podW, podH, layout, splitPos, avatarR } = anchor;
    const px = podX - podW * 0.5;
    const py = podY - podH * 0.5;
    const glow = isWinner ? 1 : easeOutQuad(seat.turnGlow);

    ctx.save();
    if (seat.foldFade > 0.01) {
      ctx.globalAlpha = 1 - seat.foldFade * 0.5;
    }

    // Smoothly animated active turn or winner soft gold halo
    if (glow > 0.01) {
      const pulse = 0.5 + Math.sin(state.elapsed * 4.2) * 0.32;
      ctx.save();
      this.roundRectPath(ctx, px - 3, py - 3, podW + 6, podH + 6, 16);
      const haloAlpha = isWinner
        ? 0.85 + pulse * 0.15
        : (0.48 + pulse * 0.38) * glow;
      ctx.strokeStyle = isWinner
        ? `rgba(255, 226, 114, ${haloAlpha.toFixed(3)})`
        : `rgba(248, 212, 98, ${haloAlpha.toFixed(3)})`;
      ctx.lineWidth = isWinner ? 3 : 2.5;
      ctx.shadowColor = `rgba(248, 206, 92, ${(0.62 * glow).toFixed(3)})`;
      ctx.shadowBlur = 12 * glow;
      ctx.stroke();
      ctx.restore();
    }

    // Main self-contained pod surface (matte deep emerald-slate)
    this.roundRectPath(ctx, px, py, podW, podH, 14);
    const bgGrad = ctx.createLinearGradient(px, py, px, py + podH);
    if (isWinner) {
      bgGrad.addColorStop(0, 'rgba(24, 72, 46, 0.94)');
      bgGrad.addColorStop(1, 'rgba(10, 34, 22, 0.96)');
    } else if (glow > 0.05) {
      const r0 = Math.round(7 + 7 * glow);
      const g0 = Math.round(28 + 18 * glow);
      const b0 = Math.round(19 + 12 * glow);
      bgGrad.addColorStop(0, `rgba(${r0}, ${g0}, ${b0}, ${(0.86 + 0.08 * glow).toFixed(3)})`);
      bgGrad.addColorStop(1, `rgba(6, ${Math.round(20 + 6 * glow)}, ${Math.round(14 + 3 * glow)}, ${(0.9 + 0.06 * glow).toFixed(3)})`);
    } else {
      bgGrad.addColorStop(0, 'rgba(7, 28, 19, 0.86)');
      bgGrad.addColorStop(1, 'rgba(5, 20, 14, 0.9)');
    }
    ctx.fillStyle = bgGrad;
    ctx.fill();

    // Subtle recessed card tray background inside the pod
    ctx.save();
    this.roundRectPath(ctx, px, py, podW, podH, 14);
    ctx.clip();
    ctx.fillStyle = 'rgba(3, 14, 9, 0.36)';
    const statusH = anchor.statusH ?? 0;
    if (layout === 'side-vertical') {
      ctx.fillRect(px, py + splitPos, podW, Math.max(0, podH - splitPos - statusH));
    } else if (layout === 'vertical') {
      ctx.fillRect(px, py + splitPos, podW, podH - splitPos);
    } else {
      ctx.fillRect(px + splitPos, py, podW - splitPos, podH);
    }
    // Hairline divider(s) separating info, card tray, and status
    ctx.strokeStyle = 'rgba(220, 186, 102, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (layout === 'side-vertical') {
      ctx.moveTo(px + 8, py + splitPos + 0.5);
      ctx.lineTo(px + podW - 8, py + splitPos + 0.5);
      if (statusH > 0) {
        const botDivY = py + podH - statusH + 0.5;
        ctx.moveTo(px + 8, botDivY);
        ctx.lineTo(px + podW - 8, botDivY);
      }
    } else if (layout === 'vertical') {
      ctx.moveTo(px + 8, py + splitPos + 0.5);
      ctx.lineTo(px + podW - 8, py + splitPos + 0.5);
    } else {
      ctx.moveTo(px + splitPos + 0.5, py + 8);
      ctx.lineTo(px + splitPos + 0.5, py + podH - 8);
    }
    ctx.stroke();
    ctx.restore();

    // Outer pod border smoothly transitioning to gold when active
    this.roundRectPath(ctx, px, py, podW, podH, 14);
    ctx.lineWidth = 1.1 + 0.75 * glow;
    ctx.strokeStyle =
      glow > 0.05
        ? `rgba(${Math.round(208 + 38 * glow)}, ${Math.round(174 + 37 * glow)}, ${Math.round(96 + 10 * glow)}, ${(0.36 + 0.64 * glow).toFixed(3)})`
        : 'rgba(208, 174, 96, 0.36)';
    ctx.stroke();

    // Animated turn timer bar along the bottom edge of the active pod
    if (seat.turnGlow > 0.05 && (isActiveTurn || state.turnProgress >= 0)) {
      const barPad = 12;
      const barW = podW - barPad * 2;
      const fillFrac =
        state.turnProgress >= 0
          ? Math.max(0.05, 1 - state.turnProgress)
          : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(state.elapsed * 3.4));
      ctx.save();
      ctx.globalAlpha *= easeOutQuad(seat.turnGlow);
      this.roundRectPath(ctx, px + barPad, py + podH - 4, barW * fillFrac, 2.5, 2);
      ctx.fillStyle = '#f8d36a';
      ctx.fill();
      ctx.restore();
    }

    // --- Player Info Section ---
    const infoBoxX = px;
    const infoBoxY = py;
    const infoBoxW = layout === 'horizontal' ? splitPos : podW;
    const infoBoxH = layout === 'horizontal' ? podH : splitPos;

    if (seat.isHuman) {
      this.drawHumanPodInfo(ctx, seat, state, infoBoxX, infoBoxY, infoBoxW, infoBoxH, avatarR, isActiveTurn, isWinner);
    } else if (layout === 'side-vertical') {
      this.drawSideVerticalPodInfo(
        ctx,
        seat,
        state,
        px,
        py,
        podW,
        podH,
        splitPos,
        statusH,
        avatarR,
        isActiveTurn,
        isWinner
      );
    } else {
      this.drawAIPodInfo(ctx, seat, state, infoBoxX, infoBoxY, infoBoxW, infoBoxH, avatarR, isActiveTurn, isWinner);
    }

    ctx.restore();
  }

  private drawSideVerticalPodInfo(
    ctx: CanvasRenderingContext2D,
    seat: PlayerSeat,
    state: RenderState,
    px: number,
    py: number,
    podW: number,
    podH: number,
    infoH: number,
    statusH: number,
    avatarR: number,
    isActiveTurn: boolean,
    isWinner: boolean
  ): void {
    const cx = px + podW * 0.5;
    const ultraCompact = infoH < 64;
    const compact = podW < 120 || infoH < 76;

    // 1. Top: Centered Avatar Picture (with clearance below top action ribbon)
    const topPad = ultraCompact ? 6 : compact ? 9 : 12;
    const avY = py + topPad + avatarR;
    this.drawAvatarMedallion(ctx, seat, state, cx, avY, avatarR, isActiveTurn, isWinner);

    // 2. Below Avatar: Player Name
    const afterAvY = avY + avatarR;
    const remainInfoH = Math.max(22, py + infoH - afterAvY);
    const nameY = afterAvY + remainInfoH * 0.34;
    const chipsY = afterAvY + remainInfoH * 0.77;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isActiveTurn ? '#ffffff' : '#f4efe2';
    ctx.font = `700 ${ultraCompact ? 11.5 : compact ? 12.5 : 14}px ${UI_FONT}`;
    ctx.fillText(seat.name, cx, nameY, podW - 12);

    // 3. Below Name: Rolling Gold Chip Count
    const shownChips = Math.max(0, Math.round(seat.displayChips));
    ctx.fillStyle = '#ffd66b';
    ctx.font = `800 ${ultraCompact ? 11.5 : compact ? 12.5 : 14}px ${UI_FONT}`;
    ctx.fillText(shownChips.toLocaleString(), cx, chipsY, podW - 12);

    // 4. Bottom (below the 3-card tray): Status Badge (or Revealed Hand Rank at Showdown)
    if (statusH > 0) {
      const statusCenterY = py + podH - statusH * 0.5;
      const showHandRank =
        (state.phase === 'showdown' || state.phase === 'round_over') &&
        !seat.isFolded &&
        !seat.isOut &&
        !state.showdown?.wonByFold &&
        seat.cards.length === 3 &&
        seat.cardFlip[1] >= 0.55;

      let label: string;
      let bg: string;
      let border: string;
      if (showHandRank) {
        const ev = evaluateHand(seat.cards);
        label = ev.categoryName.toUpperCase();
        bg = isWinner ? '#a87414' : '#13462f';
        border = isWinner ? '#ffe588' : '#7adba8';
      } else {
        const badge = this.getSeatBadgeStyle(seat, isWinner);
        label = badge.label;
        bg = badge.bg;
        border = badge.border;
      }

      const badgeFontPx = compact ? 9.5 : 10.5;
      ctx.font = `800 ${badgeFontPx}px ${UI_FONT}`;
      const badgeW = Math.min(podW - 12, Math.max(50, Math.ceil(ctx.measureText(label).width) + 14));
      const badgeH = compact ? 17 : 19;
      const badgeX = cx - badgeW * 0.5;
      const badgeY = statusCenterY - badgeH * 0.5;

      this.roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 6);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = border;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cx, statusCenterY + 0.5, badgeW - 6);
    }
  }

  private drawAIPodInfo(
    ctx: CanvasRenderingContext2D,
    seat: PlayerSeat,
    state: RenderState,
    bx: number,
    by: number,
    bw: number,
    bh: number,
    avatarR: number,
    isActiveTurn: boolean,
    isWinner: boolean
  ): void {
    const padX = 8;
    const avX = bx + padX + avatarR;
    const avY = by + bh * 0.5;
    this.drawAvatarMedallion(ctx, seat, state, avX, avY, avatarR, isActiveTurn, isWinner);

    const textLeft = avX + avatarR + 7;
    const textRight = bx + bw - 8;
    const textW = Math.max(48, textRight - textLeft);
    const compactText = bw < 180;

    // Row 1: Name
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isActiveTurn ? '#ffffff' : '#f4efe2';
    ctx.font = `700 ${compactText ? 13.5 : 15}px ${UI_FONT}`;
    ctx.fillText(seat.name, textLeft, by + bh * 0.32, textW);

    // Row 2: Chips (left) + Status Badge (right)
    const row2Y = by + bh * 0.7;
    const badge = this.getSeatBadgeStyle(seat, isWinner);
    const badgeFontPx = compactText ? 9.5 : 10.5;
    ctx.font = `800 ${badgeFontPx}px ${UI_FONT}`;
    const badgeW = Math.min(textW * 0.52, Math.ceil(ctx.measureText(badge.label).width) + 9);
    const badgeH = compactText ? 16 : 18;
    const badgeX = textRight - badgeW;
    const badgeY = row2Y - badgeH * 0.5;

    this.roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 5);
    ctx.fillStyle = badge.bg;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = badge.border;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(badge.label, badgeX + badgeW * 0.5, badgeY + badgeH * 0.5 + 0.5, badgeW - 4);

    // Smoothly interpolated chip count strictly left of badge
    const maxChipW = Math.max(28, badgeX - textLeft - 5);
    const shownChips = Math.max(0, Math.round(seat.displayChips));
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd66b';
    ctx.font = `800 ${compactText ? 13 : 14.5}px ${UI_FONT}`;
    ctx.fillText(`${shownChips.toLocaleString()}`, textLeft, row2Y + 0.5, maxChipW);
  }

  private drawHumanPodInfo(
    ctx: CanvasRenderingContext2D,
    seat: PlayerSeat,
    state: RenderState,
    bx: number,
    by: number,
    bw: number,
    bh: number,
    avatarR: number,
    isActiveTurn: boolean,
    isWinner: boolean
  ): void {
    const compact = bh < 96 || bw < 168;
    const padX = compact ? 8 : 12;
    const topSectionH = bh * 0.62;
    const avX = bx + padX + avatarR;
    const avY = by + topSectionH * 0.54;

    this.drawAvatarMedallion(ctx, seat, state, avX, avY, avatarR, isActiveTurn, isWinner);

    const textLeft = avX + avatarR + 8;
    const textRight = bx + bw - 8;
    const textW = Math.max(52, textRight - textLeft);

    // Top-right: "You" + Status Badge on same clean row
    const row1Y = by + topSectionH * 0.34;
    const badge = this.getSeatBadgeStyle(seat, isWinner);
    ctx.font = `800 ${compact ? 10 : 10.5}px ${UI_FONT}`;
    const badgeW = Math.min(textW * 0.52, Math.ceil(ctx.measureText(badge.label).width) + 10);
    const badgeH = compact ? 17 : 19;
    const badgeX = textRight - badgeW;
    const badgeY = row1Y - badgeH * 0.5;

    this.roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 5);
    ctx.fillStyle = badge.bg;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = badge.border;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge.label, badgeX + badgeW * 0.5, badgeY + badgeH * 0.5 + 0.5, badgeW - 4);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${compact ? 14.5 : 16}px ${UI_FONT}`;
    ctx.fillText('You', textLeft, row1Y + 0.5, Math.max(28, badgeX - textLeft - 4));

    // Row 2: Smoothly rolling Gold Chips
    const row2Y = by + topSectionH * 0.74;
    const shownChips = Math.max(0, Math.round(seat.displayChips));
    ctx.fillStyle = '#ffd66b';
    ctx.font = `800 ${compact ? 15 : 17}px ${UI_FONT}`;
    ctx.fillText(`${shownChips.toLocaleString()}`, textLeft, row2Y + 0.5, textW);

    // Bottom Strip inside Human Info: Hand evaluation or Blind rate
    const handEval =
      seat.cards.length === 3 && (seat.isSeen || state.phase === 'round_over')
        ? evaluateHand(seat.cards)
        : null;
    const subText = seat.isFolded
      ? 'Folded this round'
      : handEval
        ? handEval.detailLabel
        : 'Blind • ½× bet';
    const pillY = by + bh - (compact ? 16 : 20);
    const pillH = compact ? 20 : 23;
    const pillW = bw - padX * 2;

    this.roundRectPath(ctx, bx + padX, pillY - pillH * 0.5, pillW, pillH, 7);
    ctx.fillStyle = handEval ? 'rgba(18, 74, 48, 0.72)' : 'rgba(12, 38, 26, 0.72)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = handEval ? 'rgba(116, 232, 174, 0.42)' : 'rgba(218, 180, 96, 0.28)';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = seat.isFolded ? '#e8a2a8' : handEval ? '#aef8d2' : '#f2d994';
    ctx.font = `700 ${compact ? 11.5 : 12.5}px ${UI_FONT}`;
    ctx.fillText(subText, bx + bw * 0.5, pillY + 0.5, pillW - 12);
  }

  private drawAvatarMedallion(
    ctx: CanvasRenderingContext2D,
    seat: PlayerSeat,
    state: RenderState,
    avX: number,
    avY: number,
    avatarR: number,
    isActiveTurn: boolean,
    isWinner: boolean
  ): void {
    ctx.save();
    ctx.beginPath();
    ctx.arc(avX, avY, avatarR, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = '#122219';
    ctx.fill();
    ctx.clip();

    if (seat.avatarIndex === 4 && this.assets.avatarExtra) {
      const img = this.assets.avatarExtra;
      const pad = Math.round(img.width * 0.04);
      ctx.drawImage(
        img,
        pad,
        pad,
        img.width - pad * 2,
        img.height - pad * 2,
        avX - avatarR,
        avY - avatarR,
        avatarR * 2,
        avatarR * 2
      );
    } else if (this.assets.avatars) {
      const cellW = this.assets.avatars.width / 4;
      const cellH = this.assets.avatars.height;
      const pad = 4;
      ctx.drawImage(
        this.assets.avatars,
        seat.avatarIndex * cellW + pad,
        pad,
        cellW - pad * 2,
        cellH - pad * 2,
        avX - avatarR,
        avY - avatarR,
        avatarR * 2,
        avatarR * 2
      );
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(avX, avY, avatarR, 0, Math.PI * 2);
    ctx.lineWidth = isActiveTurn || isWinner ? 2 : 1.3;
    ctx.strokeStyle = isActiveTurn || isWinner ? '#f8d36a' : '#b78e46';
    ctx.stroke();

    // Dealer button ("D") tucked cleanly on top-left rim of avatar
    if (state.dealerSeat === seat.index) {
      const dx = avX - avatarR * 0.72;
      const dy = avY - avatarR * 0.72;
      const dr = Math.max(8, Math.round(avatarR * 0.48));
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fillStyle = '#f8e6b5';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#6b4715';
      ctx.stroke();
      ctx.fillStyle = '#241608';
      ctx.font = `800 ${Math.max(9.5, dr)}px ${UI_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('D', dx, dy + 0.5);
    }
  }

  private getSeatBadgeStyle(
    seat: PlayerSeat,
    isWinner: boolean
  ): { label: string; bg: string; border: string } {
    if (seat.isOut) {
      return { label: 'OUT', bg: '#2b2525', border: '#8e8080' };
    }
    if (seat.isFolded) {
      return { label: 'FOLD', bg: '#681e25', border: '#e37e86' };
    }
    if (isWinner) {
      return { label: 'WIN', bg: '#a87414', border: '#ffe588' };
    }
    if (seat.isAllIn) {
      return { label: 'ALL-IN', bg: '#8a235d', border: '#f8a2d2' };
    }
    if (seat.isSeen) {
      return { label: 'SEEN', bg: '#146642', border: '#75e8b0' };
    }
    return { label: 'BLIND', bg: '#925d12', border: '#f7cf6a' };
  }

  private getActionRibbonStyle(text: string): { bg: string; border: string } {
    if (text.includes('FOLD') || text.includes('LOST')) {
      return { bg: 'rgba(136, 28, 36, 0.96)', border: '#f09ba2' };
    }
    if (text.includes('RAISE') || text.includes('SHOW') || text.includes('WON')) {
      return { bg: 'rgba(170, 108, 16, 0.97)', border: '#ffe588' };
    }
    return { bg: 'rgba(16, 84, 54, 0.96)', border: '#9cf0c5' };
  }

  private drawTopRibbon(
    ctx: CanvasRenderingContext2D,
    anchor: SeatAnchor,
    label: string,
    style: { bg: string; border: string },
    alpha: number,
    scale = 1,
    offsetY = 0
  ): void {
    if (alpha <= 0.01) return;
    const compact = this.isCompact || this.isPortrait;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = `800 ${compact ? 11 : 12}px ${UI_FONT}`;
    const tw = Math.ceil(ctx.measureText(label).width) + 16;
    const th = 20;
    const rawX = anchor.podX;
    const rawY = anchor.podY - anchor.podH * 0.5 - 2 + offsetY;
    const cx = Math.max(tw * 0.5 + 8, Math.min(this.width - tw * 0.5 - 8, rawX));
    const cy = Math.max(th * 0.5 + 4, Math.min(this.height - th * 0.5 - 4, rawY));

    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    this.roundRectPath(ctx, -tw * 0.5, -th * 0.5, tw, th, 10);
    ctx.fillStyle = style.bg;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = style.border;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 0.5);
    ctx.restore();
  }

  private drawSeatCards(
    ctx: CanvasRenderingContext2D,
    seat: PlayerSeat,
    anchor: SeatAnchor,
    state: RenderState,
    isWinner: boolean
  ): void {
    if (seat.cards.length === 0) return;

    const { cardW, cardH, cardSpacing: spacing } = anchor;

    if (seat.isHuman) {
      // Generous tap target covering the entire right card tray of your pod
      const podLeft = anchor.podX - anchor.podW * 0.5;
      const podTop = anchor.podY - anchor.podH * 0.5;
      this.playerCardRect = {
        x: podLeft + anchor.splitPos,
        y: podTop,
        w: anchor.podW - anchor.splitPos,
        h: anchor.podH,
      };
    }

    for (let c = 0; c < seat.cards.length; c++) {
      const stillDealing = state.dealingCards.some(
        (d) => d.seatIndex === seat.index && d.cardIndex === c && d.progress < 1
      );
      if (stillDealing) continue;

      const offset = c - 1;
      const cx = anchor.cardsX + offset * spacing;
      const cy = anchor.cardsY + Math.abs(offset) * (seat.isHuman ? 3 : 1.5);
      const rot = offset * (seat.isHuman ? 0.055 : 0.045);
      const landAnim = seat.cardLandAnim[c] ?? 0;
      const landScale = landAnim > 0 ? 1 + Math.sin(landAnim * Math.PI) * 0.065 : 1;
      const landLift = landAnim > 0 ? -Math.sin(landAnim * Math.PI) * 3.5 : 0;

      ctx.save();
      if (seat.foldFade > 0.01) {
        ctx.globalAlpha = 1 - seat.foldFade * 0.72;
      }
      ctx.translate(cx, cy + landLift);
      ctx.rotate(rot);
      if (landScale !== 1) {
        ctx.scale(landScale, landScale);
      }

      const flip = seat.cardFlip[c];
      this.drawSingleCard(ctx, seat.cards[c], flip, cardW, cardH, isWinner);
      ctx.restore();
    }

    // Showdown hand category pill cleanly docked along bottom border of revealed non-side AI pod (e.g., Marcus)
    if (
      !seat.isHuman &&
      anchor.layout !== 'side-vertical' &&
      (state.phase === 'showdown' || state.phase === 'round_over') &&
      !seat.isFolded &&
      !seat.isOut &&
      !state.showdown?.wonByFold &&
      seat.cards.length === 3 &&
      seat.cardFlip[1] >= 0.55
    ) {
      const pillT = easeOutCubic((seat.cardFlip[1] - 0.55) / 0.45);
      const ev = evaluateHand(seat.cards);
      const label = ev.categoryName.toUpperCase();
      ctx.save();
      ctx.globalAlpha = pillT;
      ctx.font = `800 10.5px ${UI_FONT}`;
      const tw = Math.ceil(ctx.measureText(label).width) + 14;
      const th = 19;
      const ly = anchor.podY + anchor.podH * 0.5 + 1 + (1 - pillT) * 5;
      const lx = Math.max(tw * 0.5 + 6, Math.min(this.width - tw * 0.5 - 6, anchor.cardsX));
      ctx.translate(lx, ly);
      const pillScale = 0.85 + 0.15 * pillT;
      ctx.scale(pillScale, pillScale);
      this.roundRectPath(ctx, -tw * 0.5, -th * 0.5, tw, th, 9.5);
      ctx.fillStyle = isWinner ? 'rgba(166, 112, 16, 0.98)' : 'rgba(9, 28, 19, 0.95)';
      ctx.fill();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = isWinner ? '#ffe588' : 'rgba(208, 170, 96, 0.55)';
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 0.5);
      ctx.restore();
    }

    // Smoothly fading "TAP TO PEEK" tag tucked cleanly inside the bottom of your card tray while blind
    if (seat.isHuman && state.peekPromptAlpha > 0.02) {
      const label = state.isTouchDevice ? 'TAP TO PEEK' : 'CLICK TO PEEK';
      const th = 20;
      const pulse = 1 + Math.sin(state.elapsed * 3.0) * 0.025;
      const py = anchor.podY + anchor.podH * 0.5 - 14 + (1 - state.peekPromptAlpha) * 4;
      ctx.save();
      ctx.globalAlpha = easeOutQuad(state.peekPromptAlpha);
      ctx.font = `800 10.5px ${UI_FONT}`;
      const tw = Math.ceil(ctx.measureText(label).width) + 16;
      const lx = anchor.cardsX;
      ctx.translate(lx, py);
      ctx.scale(pulse, pulse);
      this.roundRectPath(ctx, -tw * 0.5, -th * 0.5, tw, th, 10);
      ctx.fillStyle = 'rgba(7, 26, 17, 0.92)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(248, 206, 102, 0.8)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = '#ffeaa8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 0.5);
      ctx.restore();
    }
  }

  private drawDealingCards(ctx: CanvasRenderingContext2D, state: RenderState): void {
    for (const anim of state.dealingCards) {
      if (anim.progress <= 0 || anim.progress >= 1) continue;
      const anchor = this.seatAnchors[anim.seatIndex];
      const seat = state.seats[anim.seatIndex];
      if (!anchor || !seat) continue;

      const offset = anim.cardIndex - 1;
      const targetX = anchor.cardsX + offset * anchor.cardSpacing;
      const targetY = anchor.cardsY + Math.abs(offset) * (seat.isHuman ? 3 : 1.5);
      const targetRot = offset * (seat.isHuman ? 0.055 : 0.045);

      const t = easeOutCubic(anim.progress);
      const lift = Math.sin(anim.progress * Math.PI);
      const startX = this.showDeckStub ? this.deckPos.x : this.potPos.x;
      const startY = this.showDeckStub ? this.deckPos.y : this.potPos.y - 6;

      // Gentle quadratic arc from center/deck to seat tray
      const x = startX + (targetX - startX) * t;
      const y = startY + (targetY - startY) * t - lift * anim.arcHeight;
      const rot = anim.startRot * (1 - t) + targetRot * t;
      const scale = 0.62 + 0.38 * easeOutQuad(anim.progress) + lift * 0.07;
      const alpha = Math.min(1, anim.progress * 7);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      ctx.shadowColor = `rgba(0, 0, 0, ${(0.28 + lift * 0.2).toFixed(3)})`;
      ctx.shadowBlur = 5 + lift * 12;
      ctx.shadowOffsetY = 2 + lift * 10;
      this.drawCardBack(ctx, anchor.cardW, anchor.cardH);
      ctx.restore();
    }
  }

  private drawSingleCard(
    ctx: CanvasRenderingContext2D,
    card: Card,
    flipProgress: number,
    w: number,
    h: number,
    highlightGold: boolean
  ): void {
    const clamped = Math.max(0, Math.min(1, flipProgress));
    const eased = easeInOutCubic(clamped);
    const angle = eased * Math.PI;
    const showFace = eased >= 0.5;
    const scaleX = Math.max(0.03, Math.abs(Math.cos(angle)));
    const lift = Math.sin(angle); // 0 at rest, 1 at 90-degree midpoint
    const scaleY = 1 + lift * 0.075;
    const skewY = Math.sin(angle * 2) * -0.055;

    ctx.save();
    if (lift > 0.002) {
      ctx.translate(0, -lift * h * 0.14);
      ctx.transform(1, skewY, 0, 1, 0, 0);
    }
    ctx.scale(scaleX, scaleY);

    ctx.shadowColor = highlightGold
      ? 'rgba(255, 214, 92, 0.72)'
      : `rgba(0, 0, 0, ${(0.4 + lift * 0.14).toFixed(3)})`;
    ctx.shadowBlur = highlightGold ? 14 : 6 + lift * 12;
    ctx.shadowOffsetY = highlightGold ? 0 : 3 + lift * 11;

    if (!showFace) {
      this.drawCardBack(ctx, w, h);
    } else {
      this.drawCardFace(ctx, card, w, h, highlightGold);
      // Subtle specular sheen sweep as the card face turns into the light
      if (eased > 0.5 && eased < 0.92) {
        const sheenT = (eased - 0.5) / 0.42;
        const sheenAlpha = Math.sin(sheenT * Math.PI) * 0.24;
        const r = Math.max(3.5, w * 0.09);
        ctx.save();
        this.roundRectPath(ctx, -w * 0.5, -h * 0.5, w, h, r);
        ctx.clip();
        const grad = ctx.createLinearGradient(-w * 0.6, -h * 0.5, w * 0.6, h * 0.5);
        grad.addColorStop(0, 'rgba(255, 252, 232, 0)');
        grad.addColorStop(Math.min(0.95, Math.max(0.05, sheenT)), `rgba(255, 252, 232, ${sheenAlpha.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 252, 232, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  private drawCardBack(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const r = Math.max(3.5, w * 0.09);
    ctx.save();
    this.roundRectPath(ctx, -w * 0.5, -h * 0.5, w, h, r);
    ctx.clip();

    if (this.assets.cardBack) {
      ctx.drawImage(
        this.assets.cardBack,
        CARD_BACK_SRC.x,
        CARD_BACK_SRC.y,
        CARD_BACK_SRC.w,
        CARD_BACK_SRC.h,
        -w * 0.5,
        -h * 0.5,
        w,
        h
      );
    } else {
      ctx.fillStyle = '#7c1222';
      ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
      ctx.strokeStyle = '#e5c16a';
      ctx.lineWidth = 2;
      ctx.strokeRect(-w * 0.5 + 4, -h * 0.5 + 4, w - 8, h - 8);
    }
    ctx.restore();

    this.roundRectPath(ctx, -w * 0.5, -h * 0.5, w, h, r);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(248, 236, 206, 0.85)';
    ctx.stroke();
  }

  private drawCardFace(
    ctx: CanvasRenderingContext2D,
    card: Card,
    w: number,
    h: number,
    highlightGold: boolean
  ): void {
    const r = Math.max(3.5, w * 0.09);
    const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
    const ink = isRed ? '#b81d2a' : '#181c24';
    const rankStr = rankToLabel(card.rank);
    const suitSym = SUIT_SYMBOL[card.suit];

    this.roundRectPath(ctx, -w * 0.5, -h * 0.5, w, h, r);
    const grad = ctx.createLinearGradient(-w * 0.5, -h * 0.5, w * 0.5, h * 0.5);
    grad.addColorStop(0, '#fffdf7');
    grad.addColorStop(1, '#f3ebd8');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.lineWidth = highlightGold ? 2.2 : 1.1;
    ctx.strokeStyle = highlightGold ? '#eab93b' : '#c6b797';
    ctx.stroke();

    this.roundRectPath(ctx, -w * 0.5 + 2.5, -h * 0.5 + 2.5, w - 5, h - 5, Math.max(2, r - 2));
    ctx.lineWidth = 0.7;
    ctx.strokeStyle = 'rgba(182, 152, 92, 0.32)';
    ctx.stroke();

    const cornerFont = Math.round(w * 0.28);
    const cornerSuit = Math.round(w * 0.22);
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = `700 ${cornerFont}px ${DISPLAY_FONT}`;
    ctx.fillText(rankStr, -w * 0.5 + w * 0.21, -h * 0.5 + h * 0.06);
    ctx.font = `${cornerSuit}px Georgia, serif`;
    ctx.fillText(suitSym, -w * 0.5 + w * 0.21, -h * 0.5 + h * 0.28);

    ctx.save();
    ctx.rotate(Math.PI);
    ctx.font = `700 ${cornerFont}px ${DISPLAY_FONT}`;
    ctx.fillText(rankStr, -w * 0.5 + w * 0.21, -h * 0.5 + h * 0.06);
    ctx.font = `${cornerSuit}px Georgia, serif`;
    ctx.fillText(suitSym, -w * 0.5 + w * 0.21, -h * 0.5 + h * 0.28);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (card.rank >= 11 && card.rank <= 13) {
      ctx.beginPath();
      ctx.arc(0, 0, w * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = isRed ? 'rgba(184, 29, 42, 0.09)' : 'rgba(24, 28, 36, 0.08)';
      ctx.fill();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = 'rgba(198, 154, 68, 0.75)';
      ctx.stroke();

      ctx.fillStyle = ink;
      ctx.font = `700 ${Math.round(w * 0.35)}px ${DISPLAY_FONT}`;
      ctx.fillText(rankStr, 0, -h * 0.02);
      ctx.font = `${Math.round(w * 0.22)}px Georgia, serif`;
      ctx.fillText(suitSym, 0, h * 0.16);
    } else if (card.rank === 14) {
      ctx.fillStyle = ink;
      ctx.font = `${Math.round(w * 0.56)}px Georgia, serif`;
      ctx.fillText(suitSym, 0, 2);
    } else {
      ctx.fillStyle = ink;
      ctx.font = `${Math.round(w * 0.44)}px Georgia, serif`;
      ctx.fillText(suitSym, 0, 2);
    }
  }

  private drawFlyingChips(ctx: CanvasRenderingContext2D, chips: FlyingChip[]): void {
    const baseSize = this.isCompact || this.isPortrait ? 21 : 27;
    for (const c of chips) {
      if (c.progress <= 0 || c.progress >= 1) continue;
      const t = easeOutCubic(c.progress);
      const lift = Math.sin(c.progress * Math.PI);

      // Compute perpendicular normal for gentle lateral fan-out curve
      const dx = c.toX - c.fromX;
      const dy = c.toY - c.fromY;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = -dy / dist;
      const ny = dx / dist;

      const groundX = c.fromX + dx * t + nx * c.curveOffset * lift;
      const groundY = c.fromY + dy * t + ny * c.curveOffset * lift;
      const chipY = groundY - lift * c.arcHeight;
      const scale = 0.86 + lift * 0.22 + (1 - lift) * 0.12;
      const alpha = Math.min(1, c.progress * 8) * Math.min(1, (1 - c.progress) * 9);
      const size = baseSize * scale;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Ground shadow ellipse directly on the felt below the arced chip
      ctx.beginPath();
      ctx.ellipse(
        groundX,
        groundY + 4,
        baseSize * (0.42 - lift * 0.1),
        baseSize * (0.24 - lift * 0.06),
        0,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = `rgba(0, 0, 0, ${(0.34 - lift * 0.14).toFixed(3)})`;
      ctx.fill();

      // Flying chip
      this.drawSingleChip(ctx, groundX, chipY, size, c.denomIndex);
      ctx.restore();
    }
  }

  private drawSparkles(ctx: CanvasRenderingContext2D): void {
    for (const s of this.sparkles) {
      const alpha = Math.max(0, 1 - s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = `hsl(${s.hue}, 92%, 68%)`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private roundRectPath(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
}
