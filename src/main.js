import './index.css';
import { initCoins } from './coins/manager.js';
import { initUI } from './ui/actions.js';

// Initialize coins (handles first visit, refill, popup penalty)
initCoins();

// Initialize the game UI
initUI();

console.log('7-Card Poker initialized');
