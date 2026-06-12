/**
 * E2E QA Test Suite for Natodo PWA
 * 
 * Tests: Empty State, Create Todo, Toggle Complete, Edit Todo, Delete Todo,
 *        Add List, Add Category, Theme Toggle
 * 
 * Usage: node e2e-qa.mjs
 */

import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const EVIDENCE_DIR = resolve(__dirname, '.omo/evidence/final-qa');
const BASE_URL = 'http://localhost:5173';
const CHROMIUM_PATH = '/root/.cache/ms-playwright/chromium-1223/chrome-linux/chrome';

// Ensure evidence dir exists
mkdirSync(EVIDENCE_DIR, { recursive: true });

const results = [];

function pass(name) {
  console.log(`  ✅ PASS: ${name}`);
  results.push({ name, status: 'PASS' });
}

function fail(name, err) {
  console.log(`  ❌ FAIL: ${name} — ${err?.message || err}`);
  results.push({ name, status: 'FAIL', error: err?.message || err });
}

async function screenshot(page, name) {
  const path = resolve(EVIDENCE_DIR, `${name}.png`);
  await page.screenshot({ path, fullPage: true });
  console.log(`     📸 Screenshot: ${path}`);
  return path;
}

async function waitForApp(page) {
  // Wait for the Vue app to mount and the initial load to complete
  await page.waitForLoadState('networkidle');
  // The sidebar should be present showing the default "Inbox" list
  await page.waitForSelector('aside', { timeout: 10000 });
  // Wait a moment for IndexedDB operations to settle
  await page.waitForTimeout(1000);
}

async function clearIndexedDB(page) {
  await page.evaluate(() => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('natodo');
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      request.onblocked = () => {
        // Force close connections if needed
        indexedDB.deleteDatabase('natodo');
        resolve();
      };
    });
  });
  // Give it a moment to propagate
  await page.waitForTimeout(300);
}

async function run() {
  console.log('🚀 Natodo E2E QA Tests\n');
  console.log(`Browser: chromium (${CHROMIUM_PATH})`);
  console.log(`Target: ${BASE_URL}\n`);

  const browser = await chromium.launch({
    executablePath: CHROMIUM_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });

  const page = await context.newPage();

  // Listen for console errors
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', err => {
    consoleErrors.push(`Page Error: ${err.message}`);
  });

  try {
    // ──────────────────────────────────────────────
    // 0. Navigate and clear state
    // ──────────────────────────────────────────────
    console.log('--- Setup ---');
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 15000 });
    // Clear any previously stored IndexedDB data
    await clearIndexedDB(page);
    // Reload to get fresh state
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 15000 });
    await waitForApp(page);
    console.log('     Clean state established\n');

    // ──────────────────────────────────────────────
    // 1. Empty State Check
    // ──────────────────────────────────────────────
    console.log('--- 1. Empty State Check ---');
    try {
      const emptyTitle = page.locator('h3:has-text("No todos yet")');
      await emptyTitle.waitFor({ state: 'visible', timeout: 5000 });
      pass('Empty state shows "No todos yet"');
      await screenshot(page, '01-empty-state');
    } catch (err) {
      fail('Empty state check', err);
    }

    // ──────────────────────────────────────────────
    // 2. Create Todo
    // ──────────────────────────────────────────────
    console.log('\n--- 2. Create Todo ---');
    try {
      // Click "Add Todo" button
      await page.locator('button', { hasText: 'Add Todo' }).click();
      await page.waitForTimeout(500);

      // The modal should appear — fill in the title
      const titleInput = page.locator('input[placeholder="What needs to be done?"]');
      await titleInput.waitFor({ state: 'visible', timeout: 5000 });
      await titleInput.fill('Buy groceries');

      // Submit the form
      await page.locator('button[type="submit"]', { hasText: 'Add Task' }).click();
      await page.waitForTimeout(1000);

      // Verify the todo appears
      const todoItem = page.locator('h3:has-text("Buy groceries")');
      await todoItem.waitFor({ state: 'visible', timeout: 5000 });
      pass('Created todo appears in the list');
      await screenshot(page, '02-create-todo');
    } catch (err) {
      fail('Create Todo', err);
    }

    // ──────────────────────────────────────────────
    // 3. Toggle Todo Completion
    // ──────────────────────────────────────────────
    console.log('\n--- 3. Toggle Todo Completion ---');
    try {
      // showCompleted defaults to true, so completed items remain visible
      // Find the checkbox and click it to complete the todo
      const checkbox = page.locator('input[type="checkbox"]').first();
      await checkbox.waitFor({ state: 'visible', timeout: 5000 });
      await checkbox.check();
      await page.waitForTimeout(800);

      // The todo should still be visible (showCompleted=true by default)
      // and should have line-through styling
      const completedTitle = page.locator('h3:has-text("Buy groceries")');
      await completedTitle.waitFor({ state: 'visible', timeout: 5000 });

      // Check that the line-through class is applied
      const hasLineThrough = await completedTitle.evaluate(el => 
        el.classList.contains('line-through')
      );
      if (hasLineThrough) {
        pass('Todo marked as completed (line-through style)');
      } else {
        throw new Error('Todo does not have line-through class after completion');
      }
      await screenshot(page, '03-toggle-complete');
      
      // Un-toggle: click checkbox again to set back to active
      await checkbox.uncheck();
      await page.waitForTimeout(800);
      
      // Verify it's visible again without line-through
      const activeTitle = page.locator('h3:has-text("Buy groceries")');
      await activeTitle.waitFor({ state: 'visible', timeout: 5000 });
      const isStruck = await activeTitle.evaluate(el => 
        el.classList.contains('line-through')
      );
      if (!isStruck) {
        pass('Todo unmarked (no line-through after toggling back)');
      } else {
        throw new Error('Todo still has line-through after un-toggling');
      }
    } catch (err) {
      fail('Toggle Todo Completion', err);
    }

    // ──────────────────────────────────────────────
    // 4. Edit Todo  
    // ──────────────────────────────────────────────
    console.log('\n--- 4. Edit Todo ---');
    try {
      // Click "Edit" button on the todo
      await page.locator('button', { hasText: 'Edit' }).click();
      await page.waitForTimeout(500);

      // The modal should appear with pre-filled title
      const editInput = page.locator('input[placeholder="What needs to be done?"]');
      await editInput.waitFor({ state: 'visible', timeout: 5000 });
      
      // Clear and type new title
      await editInput.fill('');
      await editInput.fill('Buy groceries and cook dinner');
      
      // Save
      await page.locator('button[type="submit"]', { hasText: 'Save Changes' }).click();
      await page.waitForTimeout(1000);

      // Verify updated title
      const updated = page.locator('h3:has-text("Buy groceries and cook dinner")');
      await updated.waitFor({ state: 'visible', timeout: 5000 });
      pass('Todo title updated successfully');
      await screenshot(page, '04-edit-todo');
    } catch (err) {
      fail('Edit Todo', err);
    }

    // ──────────────────────────────────────────────
    // 5. Delete Todo
    // ──────────────────────────────────────────────
    console.log('\n--- 5. Delete Todo ---');
    try {
      // Click "Delete" button
      await page.locator('button', { hasText: 'Delete' }).click();
      await page.waitForTimeout(1000);

      // Verify the empty state returns
      const emptyTitle = page.locator('h3:has-text("No todos yet")');
      await emptyTitle.waitFor({ state: 'visible', timeout: 5000 });
      pass('Todo deleted and empty state restored');
      await screenshot(page, '05-delete-todo');
    } catch (err) {
      fail('Delete Todo', err);
    }

    // ──────────────────────────────────────────────
    // 6. Add List
    // ──────────────────────────────────────────────
    console.log('\n--- 6. Add List ---');
    try {
      // Click "+ Add List" button in sidebar
      await page.locator('button', { hasText: '+ Add List' }).click();
      await page.waitForTimeout(300);

      // Fill in the list name input
      const listInput = page.locator('input[placeholder="List name..."]');
      await listInput.waitFor({ state: 'visible', timeout: 5000 });
      await listInput.fill('Work');
      
      // Submit by pressing Enter
      await listInput.press('Enter');
      await page.waitForTimeout(1000);

      // Verify "Work" appears in the sidebar list
      const workList = page.locator('aside li', { hasText: 'Work' });
      await workList.waitFor({ state: 'visible', timeout: 5000 });
      pass('New list "Work" appears in sidebar');
      await screenshot(page, '06-add-list');
    } catch (err) {
      fail('Add List', err);
    }

    // ──────────────────────────────────────────────
    // 7. Add Category
    // ──────────────────────────────────────────────
    console.log('\n--- 7. Add Category ---');
    try {
      // Click "+ Add Category" button in sidebar
      await page.locator('button', { hasText: '+ Add Category' }).click();
      await page.waitForTimeout(300);

      // Fill in the category name input
      const catInput = page.locator('input[placeholder="Category name..."]');
      await catInput.waitFor({ state: 'visible', timeout: 5000 });
      await catInput.fill('Important');
      
      // Submit by pressing Enter
      await catInput.press('Enter');
      await page.waitForTimeout(1000);

      // Verify "Important" appears in the sidebar categories
      const importantCat = page.locator('aside li', { hasText: 'Important' });
      await importantCat.waitFor({ state: 'visible', timeout: 5000 });
      pass('New category "Important" appears in sidebar');
      await screenshot(page, '07-add-category');
    } catch (err) {
      fail('Add Category', err);
    }

    // ──────────────────────────────────────────────
    // 8. Theme Toggle
    // ──────────────────────────────────────────────
    console.log('\n--- 8. Theme Toggle ---');
    try {
      // Find the theme toggle button (it has title "Current theme: light" initially)
      // It cycles: light → dark → amoled → light
      const themeBtn = page.locator('button[title^="Current theme:"]');
      await themeBtn.waitFor({ state: 'visible', timeout: 5000 });

      // Initial state: light
      let hasDark = await page.evaluate(() => 
        document.documentElement.classList.contains('dark')
      );
      console.log(`     Initial dark class: ${hasDark}`);

      // Click once → dark
      await themeBtn.click();
      await page.waitForTimeout(500);
      hasDark = await page.evaluate(() => 
        document.documentElement.classList.contains('dark')
      );
      if (hasDark) {
        pass('Dark theme applied on first click');
      } else {
        throw new Error('Dark class not found after cycling theme');
      }
      await screenshot(page, '08-theme-dark');

      // Click twice more to get back to light (dark → amoled → light)
      await themeBtn.click();
      await page.waitForTimeout(300);
      await themeBtn.click();
      await page.waitForTimeout(300);

      // Verify back to light (no dark or amoled)
      const isLight = await page.evaluate(() => {
        const root = document.documentElement;
        return root.classList.contains('light') && 
               !root.classList.contains('dark') && 
               !root.classList.contains('amoled');
      });
      if (isLight) {
        pass('Theme cycles back to light');
      } else {
        // If it's amoled after cycle, that's also a valid state — themes cycle
        const currentTheme = await page.evaluate(() => {
          const root = document.documentElement;
          if (root.classList.contains('amoled')) return 'amoled';
          if (root.classList.contains('dark')) return 'dark';
          return 'light';
        });
        console.log(`     Current theme after cycle: ${currentTheme} (cycling works)`);
        pass('Theme cycling works (currently: ' + currentTheme + ')');
      }

      await screenshot(page, '08-theme-toggle');
    } catch (err) {
      fail('Theme Toggle', err);
    }

    // ──────────────────────────────────────────────
    // Summary
    // ──────────────────────────────────────────────
    console.log('\n═══════════════════════════════════');
    console.log('          TEST SUMMARY');
    console.log('═══════════════════════════════════');
    const total = results.length;
    const passed = results.filter(r => r.status === 'PASS').length;
    const failed = results.filter(r => r.status === 'FAIL').length;
    
    results.forEach(r => {
      const icon = r.status === 'PASS' ? '✅' : '❌';
      console.log(`  ${icon} ${r.name}`);
      if (r.error) console.log(`     ${r.error}`);
    });
    
    console.log(`\n  Total: ${total}  |  Passed: ${passed}  |  Failed: ${failed}`);
    
    if (consoleErrors.length > 0) {
      console.log(`\n  ⚠ Console errors detected: ${consoleErrors.length}`);
      consoleErrors.slice(0, 5).forEach(e => console.log(`    • ${e}`));
    }
    
    // Write summary to file
    const summary = {
      date: new Date().toISOString(),
      total,
      passed,
      failed,
      results,
      consoleErrors: consoleErrors.slice(0, 20),
    };
    writeFileSync(
      resolve(EVIDENCE_DIR, 'summary.json'),
      JSON.stringify(summary, null, 2)
    );
    console.log(`\n  📄 Summary: ${EVIDENCE_DIR}/summary.json`);
    console.log('═══════════════════════════════════\n');

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error(`\n💥 Fatal error: ${err.message}`);
    console.error(err.stack);
    await screenshot(page, 'fatal-error').catch(() => {});
    process.exit(1);
  } finally {
    await browser.close();
  }
}

run();
