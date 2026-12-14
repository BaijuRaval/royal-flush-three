import { AudioManager } from './audio';
import { PokerTableGame, UIStateView } from './game';
import { TableRenderer } from './renderer';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing DOM element #${id}`);
  return el as T;
}

async function boot(): Promise<void> {
  // Wait briefly for offline @font-face display font so canvas text renders cleanly immediately
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  const canvas = byId<HTMLCanvasElement>('table-canvas');
  const titleOverlay = byId<HTMLDivElement>('title-overlay');
  const hudRoot = byId<HTMLDivElement>('hud-root');
  const rulesModal = byId<HTMLDivElement>('rules-modal');
  const showdownBanner = byId<HTMLDivElement>('showdown-banner');
  const showdownTitle = byId<HTMLDivElement>('showdown-title');
  const showdownDetail = byId<HTMLDivElement>('showdown-detail');
  const actionBar = byId<HTMLDivElement>('action-bar');
  const roundOverBar = byId<HTMLDivElement>('round-over-bar');
  const matchOverModal = byId<HTMLDivElement>('match-over-modal');
  const matchOverHeading = byId<HTMLHeadingElement>('match-over-heading');
  const matchOverBody = byId<HTMLParagraphElement>('match-over-body');

  const btnStart = byId<HTMLButtonElement>('btn-start');
  const btnRules = byId<HTMLButtonElement>('btn-rules');
  const btnCloseRules = byId<HTMLButtonElement>('btn-close-rules');
  const btnMute = byId<HTMLButtonElement>('btn-mute');

  const btnBet = byId<HTMLButtonElement>('btn-bet');
  const btnRaise = byId<HTMLButtonElement>('btn-raise');
  const btnShow = byId<HTMLButtonElement>('btn-show');
  const btnSideShow = byId<HTMLButtonElement>('btn-sideshow');
  const btnFold = byId<HTMLButtonElement>('btn-fold');

  const btnNextRound = byId<HTMLButtonElement>('btn-next-round');
  const btnRebuy = byId<HTMLButtonElement>('btn-rebuy');
  const btnNewMatch = byId<HTMLButtonElement>('btn-new-match');
  const btnModalRebuy = byId<HTMLButtonElement>('btn-modal-rebuy');
  const btnModalNewMatch = byId<HTMLButtonElement>('btn-modal-new-match');

  const statBest = byId<HTMLSpanElement>('stat-best');
  const statWins = byId<HTMLSpanElement>('stat-wins');

  const renderer = new TableRenderer(canvas);
  const audio = new AudioManager();

  // Load raster assets without blocking initial title frame
  renderer.loadAssets().catch(() => {});

  const updateUI = (v: UIStateView): void => {
    const onTitle = v.phase === 'title';
    titleOverlay.classList.toggle('hidden', !onTitle);
    if (!onTitle && (history.state as { root?: boolean } | null)?.root) {
      history.pushState({ app: true }, '');
    }
    hudRoot.classList.toggle('hidden', onTitle);

    statBest.textContent = v.stats.bestBankroll.toLocaleString();
    statWins.textContent = `${v.stats.handsWon}`;
    btnMute.textContent = v.stats.muted ? 'Muted' : 'Sound';
    btnMute.setAttribute('aria-pressed', String(v.stats.muted));

    if (onTitle) return;

    const isRoundOver = v.phase === 'round_over';
    const isMatchOver = v.phase === 'match_over';

    // Showdown banner
    const showResult = isRoundOver && v.showdown !== null;
    showdownBanner.classList.toggle('hidden', !showResult);
    if (showResult && v.showdown) {
      const playerWon = v.showdown.winnerIndex === 0;
      showdownBanner.classList.toggle('player-won', playerWon);
      showdownTitle.textContent = playerWon
        ? `You Win +${v.showdown.potWon.toLocaleString()} Chips!`
        : `${v.showdown.winnerName} Wins +${v.showdown.potWon.toLocaleString()} Chips`;
      showdownDetail.textContent = v.showdown.wonByFold
        ? 'All other players folded'
        : v.showdown.wonBySuitTieBreaker && v.showdown.tieBreakerSuit
          ? `${v.showdown.winningHand?.detailLabel ?? ''} • Suit Tie-Breaker!`
          : v.showdown.winningHand?.detailLabel ?? '';
    }

    // Betting action bar vs Round-Over bar
    actionBar.classList.toggle('hidden', isRoundOver || isMatchOver);
    actionBar.classList.toggle('is-my-turn', v.isPlayerTurn && !isRoundOver && !isMatchOver);
    actionBar.classList.toggle('is-waiting', !v.isPlayerTurn && !isRoundOver && !isMatchOver);
    roundOverBar.classList.toggle('hidden', !isRoundOver);
    matchOverModal.classList.toggle('hidden', !isMatchOver);

    if (isMatchOver) {
      if (v.allOpponentsBusted) {
        matchOverHeading.textContent = 'Table Cleared!';
        matchOverBody.textContent = `You swept every opponent off the table with ${v.playerChips.toLocaleString()} chips.`;
        btnModalRebuy.classList.add('hidden');
      } else {
        matchOverHeading.textContent = 'Out of Chips';
        matchOverBody.textContent = 'Your stack ran dry. Rebuy 1,000 chips to continue or start a fresh match.';
        btnModalRebuy.classList.remove('hidden');
      }
    }

    if (isRoundOver) {
      btnNextRound.classList.toggle('hidden', v.playerBusted || v.allOpponentsBusted);
      btnRebuy.classList.toggle('hidden', !v.playerBusted);
      btnNewMatch.classList.toggle('hidden', !(v.playerBusted || v.allOpponentsBusted));
    }

    // Contextual action buttons
    btnBet.disabled = !v.canBet;
    btnBet.innerHTML = `<span class="btn-main">${v.betLabel}</span><span class="btn-sub">${v.betCost}</span>`;

    btnRaise.disabled = !v.canRaise;
    btnRaise.innerHTML = `<span class="btn-main">Raise 2×</span><span class="btn-sub">${v.raiseCost}</span>`;

    btnShow.classList.toggle('hidden', !v.canShow);
    btnShow.disabled = !v.canShow;
    btnShow.innerHTML = `<span class="btn-main">Show</span><span class="btn-sub">${v.showCost}</span>`;

    btnSideShow.classList.toggle('hidden', !v.canSideShow);
    btnSideShow.disabled = !v.canSideShow;
    btnSideShow.innerHTML = `<span class="btn-main">Side Show</span><span class="btn-sub">${v.sideShowCost}</span>`;

    btnFold.disabled = !v.canFold;
  };

  const game = new PokerTableGame(renderer, audio, updateUI);
  updateUI(game.getUIState());

  // Button bindings
  btnStart.addEventListener('click', () => game.startNewMatch());
  btnBet.addEventListener('click', () => game.humanBet(false));
  btnRaise.addEventListener('click', () => game.humanBet(true));
  btnFold.addEventListener('click', () => game.humanFold());
  btnShow.addEventListener('click', () => game.humanShow());
  btnSideShow.addEventListener('click', () => game.humanSideShow());
  btnNextRound.addEventListener('click', () => game.startNextRound());
  btnRebuy.addEventListener('click', () => game.rebuyPlayer());
  btnNewMatch.addEventListener('click', () => game.startNewMatch());
  btnModalRebuy.addEventListener('click', () => game.rebuyPlayer());
  btnModalNewMatch.addEventListener('click', () => game.startNewMatch());

  btnMute.addEventListener('click', () => game.toggleMute());
  btnRules.addEventListener('click', () => {
    audio.unlock();
    audio.play('button_click');
    rulesModal.classList.toggle('hidden');
  });
  btnCloseRules.addEventListener('click', () => {
    audio.play('button_click');
    rulesModal.classList.add('hidden');
  });
  rulesModal.addEventListener('click', (e) => {
    if (e.target === rulesModal) {
      rulesModal.classList.add('hidden');
    }
  });


  // Android/browser Back button: never exit straight from a match
  const leaveModal = byId<HTMLDivElement>('leave-modal');
  let skipPop = false;
  history.replaceState({ root: true }, '');
  window.addEventListener('popstate', () => {
    if (skipPop) {
      skipPop = false;
      return;
    }
    if (game.getSnapshot().phase === 'title') return;
    if (!rulesModal.classList.contains('hidden')) {
      rulesModal.classList.add('hidden');
    } else if (leaveModal.classList.contains('hidden')) {
      leaveModal.classList.remove('hidden');
      game.setPaused(true);
    } else {
      leaveModal.classList.add('hidden');
      game.setPaused(false);
    }
    history.pushState({ app: true }, '');
  });
  byId<HTMLButtonElement>('btn-keep-playing').addEventListener('click', () => {
    audio.play('button_click');
    leaveModal.classList.add('hidden');
    game.setPaused(false);
  });
  byId<HTMLButtonElement>('btn-quit-title').addEventListener('click', () => {
    leaveModal.classList.add('hidden');
    rulesModal.classList.add('hidden');
    game.goToTitle();
    if ((history.state as { app?: boolean } | null)?.app) {
      skipPop = true;
      history.back();
    }
  });

  // Tap/Click directly on human's face-down cards to Peek
  canvas.addEventListener('pointerdown', (e) => {
    audio.unlock();
    if (renderer.isPointOnPlayerCards(e.clientX, e.clientY)) {
      game.peekHumanCards();
    }
  });

  // Keyboard shortcuts for desktop players
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const key = e.key.toLowerCase();
    if (key === 'escape' && !rulesModal.classList.contains('hidden')) {
      rulesModal.classList.add('hidden');
      return;
    }
    const snap = game.getSnapshot();
    if (snap.phase === 'title' && (key === 'enter' || key === ' ')) {
      e.preventDefault();
      game.startNewMatch();
      return;
    }
    if (key === 'm') {
      game.toggleMute();
      return;
    }
    if (snap.phase === 'betting') {
      if (key === 'p') game.peekHumanCards();
      else if (key === 'c' || key === ' ') {
        e.preventDefault();
        game.humanBet(false);
      } else if (key === 'r') game.humanBet(true);
      else if (key === 'f') game.humanFold();
      else if (key === 's') {
        const ui = game.getUIState();
        if (ui.canShow) game.humanShow();
        else if (ui.canSideShow) game.humanSideShow();
      }
    } else if (snap.phase === 'round_over' && (key === 'enter' || key === 'n' || key === ' ')) {
      e.preventDefault();
      const ui = game.getUIState();
      if (ui.playerBusted) game.rebuyPlayer();
      else if (ui.allOpponentsBusted) game.startNewMatch();
      else game.startNextRound();
    }
  });

  // Resize handler
  const onResize = () => renderer.resize();
  window.addEventListener('resize', onResize);

  // Main animation loop
  let lastTime = performance.now();
  const loop = (now: number) => {
    const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    game.tick(dt);
    game.render();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // Expose deterministic window.game handle for playtesting & debugging
  window.game = {
    get state() {
      return game.getSnapshot();
    },
    sim(seconds: number) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(step, remaining);
        game.tick(dt);
        remaining -= dt;
      }
      game.render();
    },
    pause() {
      game.setPaused(true);
    },
    resume() {
      game.setPaused(false);
    },
    startMatch() {
      game.startNewMatch();
    },
    peek() {
      game.peekHumanCards();
    },
    bet(raise = false) {
      game.humanBet(raise);
    },
    fold() {
      game.humanFold();
    },
    show() {
      game.humanShow();
    },
    sideShow() {
      game.humanSideShow();
    },
    nextRound() {
      game.startNextRound();
    },
  };
}

boot().catch((err) => {
  console.error('Royal Flush Three failed to boot:', err);
});
