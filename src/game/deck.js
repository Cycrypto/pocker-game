// Mulberry32 seeded random number generator
function mulberry32(seed) {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Get random function (seeded if __TEST_SEED__ is set)
function getRandom() {
  if (typeof globalThis !== 'undefined' && globalThis.__TEST_SEED__ !== undefined) {
    return mulberry32(globalThis.__TEST_SEED__);
  }
  return Math.random;
}

// Card suits and ranks
const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; // 11=J, 12=Q, 13=K, 14=A

// Rank display conversion
const RANK_DISPLAY = {
  14: 'A',
  13: 'K',
  12: 'Q',
  11: 'J',
  10: '10',
  9: '9',
  8: '8',
  7: '7',
  6: '6',
  5: '5',
  4: '4',
  3: '3',
  2: '2'
};

// Suit symbols
const SUIT_SYMBOLS = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠'
};

/**
 * Create a standard 52-card deck
 * @returns {Array<{suit: string, rank: number}>}
 */
function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank });
    }
  }
  return deck;
}

/**
 * Fisher-Yates shuffle algorithm
 * @param {Array} deck - The deck to shuffle
 * @returns {Array} - A new shuffled deck
 */
function shuffle(deck) {
  const shuffled = [...deck];
  const random = getRandom();
  
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  return shuffled;
}

/**
 * Deal cards to player and AI
 * @param {Array} deck - The shuffled deck
 * @returns {{player: Array, ai: Array}} - 7 cards each
 */
function deal(deck) {
  return {
    player: deck.slice(0, 7),
    ai: deck.slice(7, 14)
  };
}

/**
 * Get display string for a card
 * @param {{suit: string, rank: number}} card
 * @returns {string}
 */
function getCardDisplay(card) {
  return RANK_DISPLAY[card.rank] + SUIT_SYMBOLS[card.suit];
}

/**
 * Check if card is red (hearts/diamonds)
 * @param {{suit: string}} card
 * @returns {boolean}
 */
function isRedCard(card) {
  return card.suit === 'hearts' || card.suit === 'diamonds';
}

// ES Module exports
export { 
  createDeck, 
  shuffle, 
  deal, 
  getCardDisplay, 
  isRedCard,
  SUITS, 
  RANKS, 
  RANK_DISPLAY, 
  SUIT_SYMBOLS 
};

// CommonJS compatibility for Node testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { 
    createDeck, 
    shuffle, 
    deal, 
    getCardDisplay, 
    isRedCard,
    SUITS, 
    RANKS, 
    RANK_DISPLAY, 
    SUIT_SYMBOLS 
  };
}
