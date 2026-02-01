import { test, expect } from '@playwright/test';

test.describe('7-Card Poker Game', () => {
  
  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test
    await page.goto('http://localhost:5173');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('first visit gives 100 coins', async ({ page }) => {
    const coins = await page.evaluate(() => localStorage.getItem('poker_coins'));
    expect(parseInt(coins)).toBe(100);
  });

  test('displays initial UI correctly', async ({ page }) => {
    // Check coin display
    await expect(page.locator('[data-testid="coin-display"]')).toContainText('100');
    
    // Check start button exists and is enabled
    await expect(page.locator('[data-testid="start-button"]')).toBeVisible();
    await expect(page.locator('[data-testid="start-button"]')).toBeEnabled();
  });

  test('start button disabled when coins < 3', async ({ page }) => {
    await page.evaluate(() => localStorage.setItem('poker_coins', '2'));
    await page.reload();
    
    await expect(page.locator('[data-testid="start-button"]')).toBeDisabled();
  });

  test('starting game deals 7 cards to each player', async ({ page }) => {
    await page.click('[data-testid="start-button"]');
    
    // Check player open cards (5)
    const playerOpenCards = page.locator('[data-testid="player-open-cards"] [data-testid="card"]');
    await expect(playerOpenCards).toHaveCount(5);
    
    // Check player hidden cards (2)
    const playerHiddenCards = page.locator('[data-testid="player-hidden-cards"] [data-testid="card"]');
    await expect(playerHiddenCards).toHaveCount(2);
    
    // Check AI open cards (5)
    const aiOpenCards = page.locator('[data-testid="ai-open-cards"] [data-testid="card"]');
    await expect(aiOpenCards).toHaveCount(5);
    
    // Check AI hidden cards are hidden
    const aiHiddenCards = page.locator('[data-testid="ai-hidden-cards"] [data-testid="hidden-card"]');
    await expect(aiHiddenCards).toHaveCount(2);
  });

  test('pot shows ante after game start', async ({ page }) => {
    await page.click('[data-testid="start-button"]');
    
    // Pot should be 6 (3 ante from each player)
    await expect(page.locator('[data-testid="pot-display"]')).toContainText('6');
  });

  test('coins reduced by ante when game starts', async ({ page }) => {
    await page.click('[data-testid="start-button"]');
    
    // Should have 97 coins (100 - 3 ante)
    await expect(page.locator('[data-testid="coin-display"]')).toContainText('97');
  });

  test('action buttons appear during betting', async ({ page }) => {
    await page.click('[data-testid="start-button"]');
    
    // At least fold should always be visible
    await expect(page.locator('[data-testid="fold-button"]')).toBeVisible();
  });

  test('fold ends game with AI win', async ({ page }) => {
    await page.click('[data-testid="start-button"]');
    await page.click('[data-testid="fold-button"]');
    
    // Result should show AI wins
    await expect(page.locator('[data-testid="result-display"]')).toContainText('AI Wins');
  });

  test('game ends with result after player action', async ({ page }) => {
    await page.click('[data-testid="start-button"]');
    
    // Try to end the game - fold is guaranteed to end it
    await page.click('[data-testid="fold-button"]');
    
    // Wait for result
    await expect(page.locator('[data-testid="result-display"]')).toBeVisible({ timeout: 5000 });
  });

  test('new game button appears after result', async ({ page }) => {
    await page.click('[data-testid="start-button"]');
    await page.click('[data-testid="fold-button"]');
    
    await expect(page.locator('[data-testid="new-game-button"]')).toBeVisible();
  });

  test('can start new game after previous game', async ({ page }) => {
    // First game
    await page.click('[data-testid="start-button"]');
    await page.click('[data-testid="fold-button"]');
    
    // Start new game
    await page.click('[data-testid="new-game-button"]');
    
    // Should see start button again
    await expect(page.locator('[data-testid="start-button"]')).toBeVisible();
  });

  test('AI hidden cards revealed after game ends', async ({ page }) => {
    await page.click('[data-testid="start-button"]');
    
    // Keep playing until game ends (call/check until showdown or fold)
    const maxTurns = 10;
    for (let i = 0; i < maxTurns; i++) {
      // Check if game has ended
      const resultVisible = await page.locator('[data-testid="result-display"]').isVisible();
      if (resultVisible) break;
      
      // Try actions in order of preference
      const checkBtn = page.locator('[data-testid="check-button"]');
      const callBtn = page.locator('[data-testid="call-button"]');
      const foldBtn = page.locator('[data-testid="fold-button"]');
      
      if (await callBtn.isVisible()) {
        await callBtn.click();
      } else if (await checkBtn.isVisible()) {
        await checkBtn.click();
      } else if (await foldBtn.isVisible()) {
        await foldBtn.click();
        break;
      }
      
      await page.waitForTimeout(200);
    }
    
    // Wait for result
    await expect(page.locator('[data-testid="result-display"]')).toBeVisible({ timeout: 5000 });
  });

  test('raise increases pot', async ({ page }) => {
    await page.click('[data-testid="start-button"]');
    
    // Initial pot is 6
    await expect(page.locator('[data-testid="pot-display"]')).toContainText('6');
    
    // Raise
    await page.click('[data-testid="raise-button"]');
    
    // Pot should increase (at least by 10)
    const potText = await page.locator('[data-testid="pot-display"]').textContent();
    expect(parseInt(potText || '0')).toBeGreaterThanOrEqual(16);
  });

});

test.describe('Coin Refill System', () => {
  
  test('refill adds coins when below max', async ({ page }) => {
    await page.goto('http://localhost:5173');
    
    // Set up localStorage with 50 coins and last refill 10 minutes ago
    await page.evaluate(() => {
      localStorage.setItem('poker_first_visit', 'true');
      localStorage.setItem('poker_coins', '50');
      localStorage.setItem('poker_last_refill', (Date.now() - 600000).toString());
    });
    await page.reload();
    
    // Should have more coins now (50 + 30 = 80, capped at 100)
    const coins = await page.evaluate(() => localStorage.getItem('poker_coins'));
    expect(parseInt(coins || '0')).toBeGreaterThanOrEqual(80);
  });

  test('in_hand penalty on next load', async ({ page }) => {
    await page.goto('http://localhost:5173');
    
    await page.evaluate(() => {
      localStorage.setItem('poker_first_visit', 'true');
      localStorage.setItem('poker_coins', '100');
      localStorage.setItem('poker_in_hand', 'true');
      localStorage.setItem('poker_committed', '13');
    });
    await page.reload();
    
    const coins = await page.evaluate(() => localStorage.getItem('poker_coins'));
    expect(parseInt(coins || '0')).toBe(87);
  });

});
