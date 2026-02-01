import { getBestHand, compareHands, HAND_RANKS, getRankCounts, isFlush } from './hand.js';

/**
 * Analyze visible cards for potential hands
 */
function analyzeVisibleCards(cards) {
  let score = 0;
  
  // Count suits for flush potential
  const suitCounts = {};
  for (const card of cards) {
    suitCounts[card.suit] = (suitCounts[card.suit] || 0) + 1;
  }
  const maxSuitCount = Math.max(...Object.values(suitCounts));
  
  // 4-flush potential (+400)
  if (maxSuitCount >= 4) {
    score += 400;
  } else if (maxSuitCount === 3) {
    score += 100; // 3 to a flush
  }
  
  // Count ranks for straight potential
  const ranks = cards.map(c => c.rank).sort((a, b) => a - b);
  let maxConsecutive = 1;
  let consecutive = 1;
  for (let i = 1; i < ranks.length; i++) {
    if (ranks[i] === ranks[i-1] + 1) {
      consecutive++;
      maxConsecutive = Math.max(maxConsecutive, consecutive);
    } else if (ranks[i] !== ranks[i-1]) {
      consecutive = 1;
    }
  }
  
  // 4-straight potential (+300)
  if (maxConsecutive >= 4) {
    score += 300;
  } else if (maxConsecutive === 3) {
    score += 75; // 3 to a straight
  }
  
  // Check for pairs/trips
  const rankCounts = getRankCounts(cards);
  const countValues = Object.values(rankCounts).sort((a, b) => b - a);
  
  if (countValues[0] >= 3) {
    score += 200; // Trips visible
  } else if (countValues[0] >= 2) {
    score += 80; // Pair visible
    if (countValues[1] >= 2) {
      score += 60; // Two pair visible
    }
  }
  
  // High card bonus
  const highCard = Math.max(...ranks);
  if (highCard >= 12) score += 20; // Q or higher
  if (highCard >= 14) score += 30; // Ace
  
  return score;
}

/**
 * Calculate AI's hand strength score
 */
function getHandStrength(hand) {
  const bestHand = getBestHand(hand);
  
  // Base score from hand rank (1-10) * 100
  let score = bestHand.rank * 100;
  
  // Bonus for completed strong hands
  if (bestHand.rank >= HAND_RANKS.STRAIGHT) {
    score += 500;
  }
  
  // Add tiebreaker value
  if (bestHand.tiebreaker.length > 0) {
    score += bestHand.tiebreaker[0] * 2;
  }
  
  return score;
}

/**
 * Determine AI action based on game state
 * @param {Object} gameState - Current game state
 * @returns {{type: string, amount?: number}}
 */
function getAIAction(gameState) {
  const { aiHand, playerOpen, currentBet, raiseCount, aiBet, lastAction } = gameState;
  
  // Calculate strengths
  const aiStrength = getHandStrength(aiHand);
  const playerVisibleStrength = playerOpen ? analyzeVisibleCards(playerOpen) : 0;
  
  // Calculate advantage
  const advantage = aiStrength - playerVisibleStrength;
  
  // Check if we need to respond to a bet
  const needToCall = currentBet > (aiBet || 0);
  const callAmount = needToCall ? currentBet - (aiBet || 0) : 0;
  
  // Bluffing logic
  const bluffRoll = Math.random();
  
  // Bluff catch: If player has weak visible cards but raised, they might be bluffing
  if (playerVisibleStrength < 150 && lastAction === 'player' && needToCall) {
    if (bluffRoll < 0.45) {
      // 45% call (bluff catch)
      return { type: 'call' };
    } else if (bluffRoll < 0.70 && raiseCount < 3) {
      // 25% re-raise (squeeze)
      return { type: 'raise', amount: 10 };
    }
  }
  
  // Decision based on advantage
  if (advantage > 400) {
    // Strongly ahead - aggressive
    const roll = Math.random();
    if (roll < 0.70 && raiseCount < 3) {
      return { type: 'raise', amount: 10 };
    } else if (needToCall) {
      return { type: 'call' };
    } else {
      return { type: roll < 0.10 ? 'check' : 'raise', amount: 10 };
    }
  } else if (advantage > 100) {
    // Slightly ahead
    const roll = Math.random();
    if (needToCall) {
      if (roll < 0.80) {
        return { type: 'call' };
      } else if (raiseCount < 3) {
        return { type: 'raise', amount: 10 };
      }
      return { type: 'call' };
    } else {
      if (roll < 0.40) {
        return { type: 'check' };
      } else if (raiseCount < 3) {
        return { type: 'raise', amount: 10 };
      }
      return { type: 'check' };
    }
  } else if (advantage > -100) {
    // Even/close
    const roll = Math.random();
    if (needToCall) {
      if (roll < 0.40) {
        return { type: 'call' };
      } else if (roll < 0.60) {
        return { type: 'check' }; // Actually should fold, but check if possible
      }
      return roll < 0.80 ? { type: 'call' } : { type: 'fold' };
    } else {
      // 14% bluff
      if (roll < 0.14 && raiseCount < 3) {
        return { type: 'raise', amount: 10 };
      }
      return { type: 'check' };
    }
  } else {
    // Behind
    const roll = Math.random();
    if (needToCall) {
      if (roll < 0.20) {
        return { type: 'call' };
      } else if (roll < 0.50) {
        return { type: 'fold' };
      }
      return { type: 'fold' };
    } else {
      // 14% bluff even when behind
      if (roll < 0.14 && raiseCount < 3) {
        return { type: 'raise', amount: 10 };
      }
      return { type: 'check' };
    }
  }
}

/**
 * Get player's visible cards (first 5 of 7)
 */
function getPlayerOpenCards(playerHand) {
  return playerHand.slice(0, 5);
}

// Exports
export {
  getAIAction,
  getHandStrength,
  analyzeVisibleCards,
  getPlayerOpenCards
};

// CommonJS compatibility
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getAIAction,
    getHandStrength,
    analyzeVisibleCards,
    getPlayerOpenCards
  };
}
