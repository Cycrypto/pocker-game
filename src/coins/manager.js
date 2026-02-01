// localStorage keys
const KEYS = {
  COINS: 'poker_coins',
  LAST_REFILL: 'poker_last_refill',
  FIRST_VISIT: 'poker_first_visit',
  IN_HAND: 'poker_in_hand',
  COMMITTED: 'poker_committed'
};

// Constants
const INITIAL_COINS = 100;
const REFILL_AMOUNT = 10;
const REFILL_INTERVAL_MS = 180000; // 3 minutes
const MAX_REFILL_COINS = 100;

/**
 * Get current time (with test offset support)
 */
function getCurrentTime() {
  const now = Date.now();
  if (typeof globalThis !== 'undefined' && globalThis.__TEST_TIME_OFFSET__ !== undefined) {
    return now + globalThis.__TEST_TIME_OFFSET__;
  }
  return now;
}

/**
 * Initialize coins on first visit or apply refill
 */
function initCoins() {
  // Check for in-hand penalty from previous session
  const wasInHand = localStorage.getItem(KEYS.IN_HAND) === 'true';
  if (wasInHand) {
    const committed = parseInt(localStorage.getItem(KEYS.COMMITTED) || '0');
    const currentCoins = parseInt(localStorage.getItem(KEYS.COINS) || '0');
    localStorage.setItem(KEYS.COINS, String(Math.max(0, currentCoins - committed)));
    localStorage.setItem(KEYS.IN_HAND, 'false');
    localStorage.setItem(KEYS.COMMITTED, '0');
  }
  
  // First visit - give initial coins
  const firstVisit = localStorage.getItem(KEYS.FIRST_VISIT);
  if (!firstVisit) {
    localStorage.setItem(KEYS.FIRST_VISIT, 'true');
    localStorage.setItem(KEYS.COINS, String(INITIAL_COINS));
    localStorage.setItem(KEYS.LAST_REFILL, String(getCurrentTime()));
    return INITIAL_COINS;
  }
  
  // Apply refill based on elapsed time
  applyRefill();
  
  return getCoins();
}

/**
 * Apply refill based on elapsed time
 */
function applyRefill() {
  const currentCoins = getCoins();
  
  // Only refill if below max
  if (currentCoins >= MAX_REFILL_COINS) {
    localStorage.setItem(KEYS.LAST_REFILL, String(getCurrentTime()));
    return;
  }
  
  const lastRefill = parseInt(localStorage.getItem(KEYS.LAST_REFILL) || String(getCurrentTime()));
  const now = getCurrentTime();
  const elapsed = now - lastRefill;
  
  // Calculate refills earned
  const refillsEarned = Math.floor(elapsed / REFILL_INTERVAL_MS);
  
  if (refillsEarned > 0) {
    const coinsToAdd = refillsEarned * REFILL_AMOUNT;
    const newCoins = Math.min(currentCoins + coinsToAdd, MAX_REFILL_COINS);
    localStorage.setItem(KEYS.COINS, String(newCoins));
    localStorage.setItem(KEYS.LAST_REFILL, String(now));
  }
}

/**
 * Get current coin balance
 */
function getCoins() {
  return parseInt(localStorage.getItem(KEYS.COINS) || '0');
}

/**
 * Add coins (from winning)
 */
function addCoins(amount) {
  const current = getCoins();
  localStorage.setItem(KEYS.COINS, String(current + amount));
  return current + amount;
}

/**
 * Remove coins (from betting)
 */
function removeCoins(amount) {
  const current = getCoins();
  const newAmount = Math.max(0, current - amount);
  localStorage.setItem(KEYS.COINS, String(newAmount));
  return newAmount;
}

/**
 * Set in-hand state (for popup close penalty)
 */
function setInHand(committed) {
  localStorage.setItem(KEYS.IN_HAND, 'true');
  localStorage.setItem(KEYS.COMMITTED, String(committed));
}

/**
 * Clear in-hand state (game completed normally)
 */
function clearInHand() {
  localStorage.setItem(KEYS.IN_HAND, 'false');
  localStorage.setItem(KEYS.COMMITTED, '0');
}

/**
 * Check if player can start a game (has enough coins for ante)
 */
function canStartGame(ante = 3) {
  return getCoins() >= ante;
}

/**
 * Get time until next refill (in seconds)
 */
function getTimeUntilRefill() {
  const currentCoins = getCoins();
  if (currentCoins >= MAX_REFILL_COINS) {
    return null; // Already at max
  }
  
  const lastRefill = parseInt(localStorage.getItem(KEYS.LAST_REFILL) || String(getCurrentTime()));
  const now = getCurrentTime();
  const elapsed = now - lastRefill;
  const remaining = REFILL_INTERVAL_MS - (elapsed % REFILL_INTERVAL_MS);
  
  return Math.ceil(remaining / 1000);
}

// ES Module exports
export {
  initCoins,
  getCoins,
  addCoins,
  removeCoins,
  setInHand,
  clearInHand,
  canStartGame,
  getTimeUntilRefill,
  applyRefill,
  KEYS,
  INITIAL_COINS,
  REFILL_AMOUNT,
  REFILL_INTERVAL_MS,
  MAX_REFILL_COINS
};

// CommonJS compatibility
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    initCoins,
    getCoins,
    addCoins,
    removeCoins,
    setInHand,
    clearInHand,
    canStartGame,
    getTimeUntilRefill,
    applyRefill,
    KEYS,
    INITIAL_COINS,
    REFILL_AMOUNT,
    REFILL_INTERVAL_MS,
    MAX_REFILL_COINS
  };
}
