// Hand rankings (higher is better)
const HAND_RANKS = {
  ROYAL_FLUSH: 10,
  STRAIGHT_FLUSH: 9,
  FOUR_OF_A_KIND: 8,
  FULL_HOUSE: 7,
  FLUSH: 6,
  STRAIGHT: 5,
  THREE_OF_A_KIND: 4,
  TWO_PAIR: 3,
  ONE_PAIR: 2,
  HIGH_CARD: 1
};

const HAND_NAMES = {
  10: 'Royal Flush',
  9: 'Straight Flush',
  8: 'Four of a Kind',
  7: 'Full House',
  6: 'Flush',
  5: 'Straight',
  4: 'Three of a Kind',
  3: 'Two Pair',
  2: 'One Pair',
  1: 'High Card'
};

/**
 * Generate all 5-card combinations from 7 cards (7C5 = 21)
 */
function getCombinations(cards) {
  const result = [];
  const n = cards.length;
  
  function combine(start, combo) {
    if (combo.length === 5) {
      result.push([...combo]);
      return;
    }
    for (let i = start; i < n; i++) {
      combo.push(cards[i]);
      combine(i + 1, combo);
      combo.pop();
    }
  }
  
  combine(0, []);
  return result;
}

/**
 * Check if cards form a flush (all same suit)
 */
function isFlush(cards) {
  const suit = cards[0].suit;
  return cards.every(c => c.suit === suit);
}

/**
 * Check if cards form a straight (5 consecutive ranks)
 * Also handles A-2-3-4-5 (wheel)
 */
function isStraight(cards) {
  const ranks = cards.map(c => c.rank).sort((a, b) => a - b);
  
  // Check for wheel (A-2-3-4-5)
  if (ranks[4] === 14 && ranks[0] === 2 && ranks[1] === 3 && ranks[2] === 4 && ranks[3] === 5) {
    return { isStraight: true, highCard: 5 }; // Wheel's high card is 5
  }
  
  // Check normal straight
  for (let i = 1; i < 5; i++) {
    if (ranks[i] !== ranks[i-1] + 1) {
      return { isStraight: false, highCard: 0 };
    }
  }
  
  return { isStraight: true, highCard: ranks[4] };
}

/**
 * Count occurrences of each rank
 */
function getRankCounts(cards) {
  const counts = {};
  for (const card of cards) {
    counts[card.rank] = (counts[card.rank] || 0) + 1;
  }
  return counts;
}

/**
 * Evaluate a 5-card hand
 * @returns {{rank: number, tiebreaker: number[], cards: Array}}
 */
function evaluateHand(cards) {
  if (cards.length !== 5) {
    throw new Error('Must evaluate exactly 5 cards');
  }
  
  const flush = isFlush(cards);
  const straightInfo = isStraight(cards);
  const straight = straightInfo.isStraight;
  const counts = getRankCounts(cards);
  const countValues = Object.values(counts).sort((a, b) => b - a);
  const sortedRanks = cards.map(c => c.rank).sort((a, b) => b - a);
  
  // Royal Flush
  if (flush && straight && straightInfo.highCard === 14) {
    return { rank: HAND_RANKS.ROYAL_FLUSH, tiebreaker: [14], cards };
  }
  
  // Straight Flush
  if (flush && straight) {
    return { rank: HAND_RANKS.STRAIGHT_FLUSH, tiebreaker: [straightInfo.highCard], cards };
  }
  
  // Four of a Kind
  if (countValues[0] === 4) {
    const quadRank = parseInt(Object.keys(counts).find(k => counts[k] === 4));
    const kicker = parseInt(Object.keys(counts).find(k => counts[k] === 1));
    return { rank: HAND_RANKS.FOUR_OF_A_KIND, tiebreaker: [quadRank, kicker], cards };
  }
  
  // Full House
  if (countValues[0] === 3 && countValues[1] === 2) {
    const tripRank = parseInt(Object.keys(counts).find(k => counts[k] === 3));
    const pairRank = parseInt(Object.keys(counts).find(k => counts[k] === 2));
    return { rank: HAND_RANKS.FULL_HOUSE, tiebreaker: [tripRank, pairRank], cards };
  }
  
  // Flush
  if (flush) {
    return { rank: HAND_RANKS.FLUSH, tiebreaker: sortedRanks, cards };
  }
  
  // Straight
  if (straight) {
    return { rank: HAND_RANKS.STRAIGHT, tiebreaker: [straightInfo.highCard], cards };
  }
  
  // Three of a Kind
  if (countValues[0] === 3) {
    const tripRank = parseInt(Object.keys(counts).find(k => counts[k] === 3));
    const kickers = Object.keys(counts).filter(k => counts[k] === 1).map(Number).sort((a, b) => b - a);
    return { rank: HAND_RANKS.THREE_OF_A_KIND, tiebreaker: [tripRank, ...kickers], cards };
  }
  
  // Two Pair
  if (countValues[0] === 2 && countValues[1] === 2) {
    const pairs = Object.keys(counts).filter(k => counts[k] === 2).map(Number).sort((a, b) => b - a);
    const kicker = parseInt(Object.keys(counts).find(k => counts[k] === 1));
    return { rank: HAND_RANKS.TWO_PAIR, tiebreaker: [...pairs, kicker], cards };
  }
  
  // One Pair
  if (countValues[0] === 2) {
    const pairRank = parseInt(Object.keys(counts).find(k => counts[k] === 2));
    const kickers = Object.keys(counts).filter(k => counts[k] === 1).map(Number).sort((a, b) => b - a);
    return { rank: HAND_RANKS.ONE_PAIR, tiebreaker: [pairRank, ...kickers], cards };
  }
  
  // High Card
  return { rank: HAND_RANKS.HIGH_CARD, tiebreaker: sortedRanks, cards };
}

/**
 * Get the best 5-card hand from 7 cards
 */
function getBestHand(sevenCards) {
  if (sevenCards.length !== 7) {
    throw new Error('Must provide exactly 7 cards');
  }
  
  const combinations = getCombinations(sevenCards);
  let bestHand = null;
  
  for (const combo of combinations) {
    const hand = evaluateHand(combo);
    if (!bestHand || compareHands(hand, bestHand) > 0) {
      bestHand = hand;
    }
  }
  
  return bestHand;
}

/**
 * Compare two hands
 * @returns {number} 1 if hand1 wins, -1 if hand2 wins, 0 if tie
 */
function compareHands(hand1, hand2) {
  if (hand1.rank !== hand2.rank) {
    return hand1.rank > hand2.rank ? 1 : -1;
  }
  
  // Same rank, compare tiebreakers
  for (let i = 0; i < hand1.tiebreaker.length; i++) {
    if (hand1.tiebreaker[i] !== hand2.tiebreaker[i]) {
      return hand1.tiebreaker[i] > hand2.tiebreaker[i] ? 1 : -1;
    }
  }
  
  return 0; // Tie
}

// ES Module exports
export { 
  evaluateHand, 
  getBestHand, 
  compareHands, 
  HAND_RANKS, 
  HAND_NAMES,
  getCombinations,
  isFlush,
  isStraight,
  getRankCounts
};

// CommonJS compatibility for Node testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { 
    evaluateHand, 
    getBestHand, 
    compareHands, 
    HAND_RANKS, 
    HAND_NAMES,
    getCombinations,
    isFlush,
    isStraight,
    getRankCounts
  };
}
