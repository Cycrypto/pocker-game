import { 
  startGame, 
  playerAction, 
  processAIAction, 
  resetGame, 
  getState, 
  setOnStateChange,
  isAITurn,
  getAvailableActions
} from '../game/state.js';
import { getAIAction, getPlayerOpenCards } from '../game/ai.js';
import { render } from './render.js';

const app = document.getElementById('app');

/**
 * Update the UI
 */
function updateUI() {
  const state = getState();
  const availableActions = getAvailableActions();
  app.innerHTML = render(state, availableActions);
  bindEvents();
}

/**
 * Handle AI turn
 */
function handleAITurn() {
  const state = getState();
  
  if (!isAITurn()) return;
  
  // Get player's open cards for AI analysis
  const playerOpen = getPlayerOpenCards(state.playerHand);
  
  // Get AI decision
  const aiAction = getAIAction({
    aiHand: state.aiHand,
    playerOpen,
    currentBet: state.currentBet,
    raiseCount: state.raiseCount,
    aiBet: state.aiBet,
    lastAction: state.lastAction
  });
  
  // Process AI action
  processAIAction(aiAction);
  
  // UI will update via state change callback
}

/**
 * Handle button clicks
 */
function handleAction(action) {
  switch (action) {
    case 'start':
      if (startGame()) {
        // Game started successfully
      }
      break;
      
    case 'check':
    case 'call':
    case 'fold':
    case 'raise':
      if (playerAction(action)) {
        // Player action successful, check if AI should respond
        setTimeout(() => {
          if (isAITurn()) {
            handleAITurn();
          }
        }, 100);
      }
      break;
      
    case 'reset':
      resetGame();
      break;
  }
}

/**
 * Bind event listeners
 */
function bindEvents() {
  const buttons = app.querySelectorAll('[data-action]');
  buttons.forEach(button => {
    button.addEventListener('click', (e) => {
      const action = e.currentTarget.dataset.action;
      handleAction(action);
    });
  });
}

/**
 * Initialize the game UI
 */
function initUI() {
  // Set up state change listener
  setOnStateChange(() => {
    updateUI();
  });
  
  // Initial render
  updateUI();
}

export { initUI, updateUI, handleAction, handleAITurn };
