import { test, expect } from '@playwright/test';

test.describe('Trip Management Flow', () => {
  const testUser = {
    name: 'Trip E2E User',
    email: `trip_${Date.now()}@test.com`,
    password: 'password123'
  };

  test.beforeEach(async ({ page }) => {
    // Register before each test
    await page.goto('/register');
    await page.fill('input[type="text"]', testUser.name);
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('should create a new trip and view it', async ({ page }) => {
    // Navigate to create trip
    await page.click('text=Create New Trip');
    await expect(page).toHaveURL(/\/create-trip/);

    // Fill the trip creation form
    await page.fill('input[placeholder="e.g., Tokyo, Japan"]', 'London, UK');
    
    // Clear and fill number input
    await page.fill('input[type="number"]', '3');
    
    // Select Budget
    await page.selectOption('select', 'High');

    // Add interest
    await page.fill('input[placeholder="e.g., Food, Hiking, Museums"]', 'History');
    await page.click('button:has-text("Add")');

    // Submit
    await page.click('button[type="submit"]');

    // Wait for generation
    // Since this involves AI and can be slow, increase timeout
    test.setTimeout(120000);
    
    // Verify redirection to the trip detail page
    await expect(page).toHaveURL(/\/trips\//, { timeout: 60000 });
    
    // Verify trip details are displayed
    await expect(page.locator('text=London')).toBeVisible();
    await expect(page.locator('text=Day 1')).toBeVisible();
    await expect(page.locator('text=History')).toBeVisible();
  });
});
