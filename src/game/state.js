import { createDeck, shuffle, deal } from './deck.js';
import { getBestHand, compareHands, HAND_NAMES } from './hand.js';
import { getCoins, removeCoins, addCoins, setInHand, clearInHand, canStartGame } from '../coins/manager.js';

// Game phases
const PHASES = {
  IDLE: 'idle',
  BETTING: 'betting',
  SHOWDOWN: 'showdown',
  RESULT: 'result'
};

// Constants
const ANTE = 3;
const RAISE_AMOUNT = 10;
const MAX_RAISES = 3;

// Game state
let state = {
  phase: PHASES.IDLE,
  pot: 0,
  playerHand: [],
  aiHand: [],
  currentBet: 0,
  playerBet: 0,
  aiBet: 0,
  raiseCount: 0,
  lastAction: null,
  winner: null,
  playerBestHand: null,
  aiBestHand: null,
  message: ''
};

// State change callback
let onStateChange = null;

/**
 * Set callback for state changes
 */
function setOnStateChange(callback) {
  onStateChange = callback;
}

/**
 * Notify state change
 */
function notifyStateChange() {
  if (onStateChange) {
    onStateChange({ ...state });
  }
}

/**
 * Get current state (copy)
 */
function getState() {
  return { ...state };
}

/**
 * Start a new game
 */
function startGame() {
  if (!canStartGame(ANTE)) {
    state.message = 'Not enough coins to start';
    notifyStateChange();
    return false;
  }

  // Collect ante from player
  removeCoins(ANTE);
  
  // Reset state
  state = {
    phase: PHASES.BETTING,
    pot: ANTE * 2, // Player and AI ante
    playerHand: [],
    aiHand: [],
    currentBet: 0,
    playerBet: ANTE,
    aiBet: ANTE,
    raiseCount: 0,
    lastAction: null,
    winner: null,
    playerBestHand: null,
    aiBestHand: null,
    message: 'Your turn - Check, Raise, or Fold'
  };
  
  // Deal cards
  const deck = shuffle(createDeck());
  const { player, ai } = deal(deck);
  state.playerHand = player;
  state.aiHand = ai;
  
  // Calculate best hands
  state.playerBestHand = getBestHand(player);
  state.aiBestHand = getBestHand(ai);
  
  // Set in-hand state for popup close penalty
  setInHand(state.playerBet);
  
  notifyStateChange();
  return true;
}

/**
 * Player action
 */
function playerAction(action) {
  if (state.phase !== PHASES.BETTING) {
    return false;
  }
  
  switch (action) {
    case 'check':
      if (state.currentBet > state.playerBet) {
        state.message = 'Cannot check - must call or fold';
        notifyStateChange();
        return false;
      }
      state.lastAction = 'player';
      state.message = 'You checked';
      break;
      
    case 'call':
      const callAmount = state.currentBet - state.playerBet;
      if (callAmount <= 0) {
        state.message = 'Nothing to call - check instead';
        notifyStateChange();
        return false;
      }
      
      const coins = getCoins();
      const actualCall = Math.min(callAmount, coins);
      removeCoins(actualCall);
      state.playerBet += actualCall;
      state.pot += actualCall;
      state.lastAction = 'player';
      state.message = `You called ${actualCall}`;
      setInHand(state.playerBet);
      break;
      
    case 'fold':
      state.winner = 'ai';
      state.phase = PHASES.RESULT;
      state.message = 'You folded - AI wins';
      clearInHand();
      notifyStateChange();
      return true;
      
    case 'raise':
      if (state.raiseCount >= MAX_RAISES) {
        state.message = 'Maximum raises reached';
        notifyStateChange();
        return false;
      }
      
      const playerCoins = getCoins();
      const toCall = Math.max(0, state.currentBet - state.playerBet);
      const raiseTotal = toCall + RAISE_AMOUNT;
      const actualRaise = Math.min(raiseTotal, playerCoins);
      
      if (actualRaise <= 0) {
        state.message = 'Not enough coins to raise';
        notifyStateChange();
        return false;
      }
      
      removeCoins(actualRaise);
      state.playerBet += actualRaise;
      state.pot += actualRaise;
      state.currentBet = state.playerBet;
      state.raiseCount++;
      state.lastAction = 'player';
      state.message = `You raised to ${state.currentBet}`;
      setInHand(state.playerBet);
      break;
      
    default:
      return false;
  }
  
  notifyStateChange();
  return true;
}

/**
 * Process AI action (called externally by AI module)
 */
function processAIAction(aiAction) {
  if (state.phase !== PHASES.BETTING) {
    return false;
  }
  
  switch (aiAction.type) {
    case 'check':
      state.lastAction = 'ai';
      state.message = 'AI checked';
      // Both checked - go to showdown
      if (state.playerBet === state.aiBet) {
        goToShowdown();
      }
      break;
      
    case 'call':
      const callAmount = state.currentBet - state.aiBet;
      state.aiBet += callAmount;
      state.pot += callAmount;
      state.lastAction = 'ai';
      state.message = `AI called ${callAmount}`;
      // Bets matched - go to showdown
      goToShowdown();
      break;
      
    case 'fold':
      state.winner = 'player';
      state.phase = PHASES.RESULT;
      state.message = 'AI folded - You win!';
      // Award pot to player
      addCoins(state.pot);
      clearInHand();
      break;
      
    case 'raise':
      const raiseAmount = Math.min(aiAction.amount || RAISE_AMOUNT, RAISE_AMOUNT);
      state.aiBet += (state.currentBet - state.aiBet) + raiseAmount;
      state.pot += (state.currentBet - (state.aiBet - raiseAmount)) + raiseAmount;
      state.currentBet = state.aiBet;
      state.raiseCount++;
      state.lastAction = 'ai';
      state.message = `AI raised to ${state.currentBet}`;
      break;
  }
  
  notifyStateChange();
  return true;
}

/**
 * Go to showdown and determine winner
 */
function goToShowdown() {
  state.phase = PHASES.SHOWDOWN;
  
  const result = compareHands(state.playerBestHand, state.aiBestHand);
  
  if (result > 0) {
    // Player wins
    state.winner = 'player';
    addCoins(state.pot);
    state.message = `You win with ${HAND_NAMES[state.playerBestHand.rank]}!`;
  } else if (result < 0) {
    // AI wins
    state.winner = 'ai';
    state.message = `AI wins with ${HAND_NAMES[state.aiBestHand.rank]}`;
  } else {
    // Tie - refund
    state.winner = 'tie';
    addCoins(state.playerBet);
    state.message = `Tie! Both have ${HAND_NAMES[state.playerBestHand.rank]}. Bets refunded.`;
  }
  
  state.phase = PHASES.RESULT;
  clearInHand();
  notifyStateChange();
}

/**
 * Reset game to idle
 */
function resetGame() {
  state = {
    phase: PHASES.IDLE,
    pot: 0,
    playerHand: [],
    aiHand: [],
    currentBet: 0,
    playerBet: 0,
    aiBet: 0,
    raiseCount: 0,
    lastAction: null,
    winner: null,
    playerBestHand: null,
    aiBestHand: null,
    message: ''
  };
  notifyStateChange();
}

/**
 * Check if it's AI's turn
 */
function isAITurn() {
  return state.phase === PHASES.BETTING && state.lastAction === 'player';
}

/**
 * Check if player can act
 */
function canPlayerAct() {
  return state.phase === PHASES.BETTING && state.lastAction !== 'player';
}

/**
 * Get available actions for player
 */
function getAvailableActions() {
  if (!canPlayerAct()) return [];
  
  const actions = [];
  
  // Can always fold
  actions.push('fold');
  
  // Check if can check (no bet to call)
  if (state.currentBet <= state.playerBet) {
    actions.push('check');
  } else {
    // Must call or fold
    actions.push('call');
  }
  
  // Can raise if not at cap
  if (state.raiseCount < MAX_RAISES && getCoins() > 0) {
    actions.push('raise');
  }
  
  return actions;
}

// Exports
export {
  startGame,
  playerAction,
  processAIAction,
  resetGame,
  getState,
  setOnStateChange,
  isAITurn,
  canPlayerAct,
  getAvailableActions,
  goToShowdown,
  PHASES,
  ANTE,
  RAISE_AMOUNT,
  MAX_RAISES
};

// CommonJS compatibility
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    startGame,
    playerAction,
    processAIAction,
    resetGame,
    getState,
    setOnStateChange,
    isAITurn,
    canPlayerAct,
    getAvailableActions,
    goToShowdown,
    PHASES,
    ANTE,
    RAISE_AMOUNT,
    MAX_RAISES
  };
}
