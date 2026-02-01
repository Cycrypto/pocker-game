import { getCardDisplay, isRedCard, SUIT_SYMBOLS } from '../game/deck.js';
import { HAND_NAMES } from '../game/hand.js';
import { getCoins, canStartGame } from '../coins/manager.js';
import { PHASES, ANTE } from '../game/state.js';

/**
 * Render a single card
 */
function renderCard(card, hidden = false) {
  if (hidden) {
    return `
      <div class="card card-hidden" data-testid="hidden-card">
        <span class="text-2xl">??</span>
      </div>
    `;
  }
  
  const display = getCardDisplay(card);
  const colorClass = isRedCard(card) ? 'text-red-500' : 'text-slate-900';
  
  return `
    <div class="card" data-testid="card">
      <span class="text-lg font-bold ${colorClass}">${display}</span>
    </div>
  `;
}

/**
 * Render a hand of cards
 */
function renderHand(cards, hiddenIndices = []) {
  return cards.map((card, i) => 
    renderCard(card, hiddenIndices.includes(i))
  ).join('');
}

/**
 * Render the game header (pot and coins)
 */
function renderHeader(state) {
  const coins = getCoins();
  return `
    <div class="flex justify-between items-center mb-4 px-2" data-testid="game-header">
      <div class="text-poker-text">
        <span class="text-sm opacity-70">Pot:</span>
        <span class="text-xl font-bold text-poker-accent ml-1" data-testid="pot-display">${state.pot}</span>
      </div>
      <div class="text-poker-text">
        <span class="text-sm opacity-70">Coins:</span>
        <span class="text-xl font-bold ml-1" data-testid="coin-display">${coins}</span>
      </div>
    </div>
  `;
}

/**
 * Render AI's hand area
 */
function renderAIHand(state) {
  if (state.phase === PHASES.IDLE) {
    return `
      <div class="hand-area mb-4">
        <div class="text-sm text-poker-text/70 mb-2">AI Hand</div>
        <div class="flex justify-center gap-1" data-testid="ai-cards">
          <div class="text-poker-text/50">Waiting...</div>
        </div>
      </div>
    `;
  }
  
  const showHidden = state.phase === PHASES.RESULT || state.phase === PHASES.SHOWDOWN;
  const openCards = state.aiHand.slice(0, 5);
  const hiddenCards = state.aiHand.slice(5, 7);
  
  let aiHandInfo = '';
  if (showHidden && state.aiBestHand) {
    aiHandInfo = `<div class="text-sm text-poker-accent mt-1">${HAND_NAMES[state.aiBestHand.rank]}</div>`;
  }
  
  return `
    <div class="hand-area mb-4">
      <div class="text-sm text-poker-text/70 mb-2">AI Hand</div>
      <div class="mb-2">
        <div class="text-xs text-poker-text/50 mb-1">Open (5):</div>
        <div class="flex justify-center gap-1 flex-wrap" data-testid="ai-open-cards">
          ${renderHand(openCards)}
        </div>
      </div>
      <div>
        <div class="text-xs text-poker-text/50 mb-1">Hidden (2):</div>
        <div class="flex justify-center gap-1" data-testid="ai-hidden-cards">
          ${showHidden ? renderHand(hiddenCards) : renderHand(hiddenCards, [0, 1])}
        </div>
      </div>
      ${aiHandInfo}
    </div>
  `;
}

/**
 * Render player's hand area
 */
function renderPlayerHand(state) {
  if (state.phase === PHASES.IDLE) {
    return `
      <div class="hand-area mb-4">
        <div class="text-sm text-poker-text/70 mb-2">Your Hand</div>
        <div class="flex justify-center gap-1" data-testid="player-cards">
          <div class="text-poker-text/50">Press Start to play</div>
        </div>
      </div>
    `;
  }
  
  const openCards = state.playerHand.slice(0, 5);
  const hiddenCards = state.playerHand.slice(5, 7);
  
  let playerHandInfo = '';
  if (state.playerBestHand) {
    playerHandInfo = `<div class="text-sm text-poker-accent mt-1">${HAND_NAMES[state.playerBestHand.rank]}</div>`;
  }
  
  return `
    <div class="hand-area mb-4">
      <div class="text-sm text-poker-text/70 mb-2">Your Hand</div>
      <div class="mb-2">
        <div class="text-xs text-poker-text/50 mb-1">Open (5):</div>
        <div class="flex justify-center gap-1 flex-wrap" data-testid="player-open-cards">
          ${renderHand(openCards)}
        </div>
      </div>
      <div>
        <div class="text-xs text-poker-text/50 mb-1">Hidden (2):</div>
        <div class="flex justify-center gap-1" data-testid="player-hidden-cards">
          ${renderHand(hiddenCards)}
        </div>
      </div>
      ${playerHandInfo}
    </div>
  `;
}

/**
 * Render action buttons
 */
function renderActions(state, availableActions) {
  if (state.phase === PHASES.IDLE) {
    const disabled = !canStartGame(ANTE);
    return `
      <div class="actions mt-4">
        <button 
          data-testid="start-button"
          data-action="start"
          class="btn btn-primary w-full ${disabled ? 'opacity-50 cursor-not-allowed' : ''}"
          ${disabled ? 'disabled' : ''}
        >
          Start Game (Ante: ${ANTE})
        </button>
        ${disabled ? '<p class="text-sm text-red-400 mt-2 text-center">Not enough coins</p>' : ''}
      </div>
    `;
  }
  
  if (state.phase === PHASES.RESULT) {
    return `
      <div class="actions mt-4">
        <div class="result-display text-center mb-4 p-4 rounded-lg bg-slate-800" data-testid="result-display">
          <div class="text-xl font-bold ${state.winner === 'player' ? 'text-poker-accent' : state.winner === 'tie' ? 'text-yellow-400' : 'text-red-400'}">
            ${state.winner === 'player' ? 'You Win!' : state.winner === 'tie' ? 'Tie!' : 'AI Wins'}
          </div>
          <div class="text-sm text-poker-text/70 mt-1">${state.message}</div>
        </div>
        <button 
          data-testid="new-game-button"
          data-action="reset"
          class="btn btn-primary w-full"
        >
          New Game
        </button>
      </div>
    `;
  }
  
  if (state.phase === PHASES.BETTING) {
    const canCheck = availableActions.includes('check');
    const canCall = availableActions.includes('call');
    const canRaise = availableActions.includes('raise');
    const canFold = availableActions.includes('fold');
    
    return `
      <div class="actions mt-4">
        <div class="text-sm text-poker-text/70 text-center mb-2">${state.message}</div>
        <div class="grid grid-cols-2 gap-2">
          ${canCheck ? `
            <button data-testid="check-button" data-action="check" class="btn btn-secondary">
              Check
            </button>
          ` : ''}
          ${canCall ? `
            <button data-testid="call-button" data-action="call" class="btn btn-secondary">
              Call ${state.currentBet - state.playerBet}
            </button>
          ` : ''}
          ${canRaise ? `
            <button data-testid="raise-button" data-action="raise" class="btn btn-primary">
              Raise +10
            </button>
          ` : ''}
          ${canFold ? `
            <button data-testid="fold-button" data-action="fold" class="btn btn-danger">
              Fold
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }
  
  return '';
}

/**
 * Main render function
 */
function render(state, availableActions = []) {
  return `
    <div class="poker-game">
      ${renderHeader(state)}
      <div class="divider"></div>
      ${renderAIHand(state)}
      <div class="divider"></div>
      ${renderPlayerHand(state)}
      ${renderActions(state, availableActions)}
    </div>
  `;
}

export { render, renderCard, renderHand, renderHeader, renderAIHand, renderPlayerHand, renderActions };
