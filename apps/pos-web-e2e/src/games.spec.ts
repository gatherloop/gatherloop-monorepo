import { test, expect } from './fixtures';
import {
  gameCategoryDeleteById,
  gameCategoryList,
  gameDeleteById,
  gameList,
} from '@gatherloop-pos/api-contract';
import * as sel from './utils/selectors';

const TS = Date.now();
const CATEGORY_NAME = `E2E GameCategory ${TS}`;
const GAME_TITLE = `E2E Game ${TS}`;
const UPDATED_GAME_TITLE = `E2E Game Updated ${TS}`;

test.describe.serial('Board Game Library', () => {
  test.afterAll(async () => {
    const { data: games } = await gameList({ query: `${TS}` }).catch(() => ({
      data: [],
    }));
    for (const game of games) {
      await gameDeleteById(game.id).catch(() => {
        // Ignore — game may already be gone
      });
    }

    const { data: categories } = await gameCategoryList().catch(() => ({
      data: [],
    }));
    for (const category of categories.filter(
      ({ name }) => name === CATEGORY_NAME
    )) {
      await gameCategoryDeleteById(category.id).catch(() => {
        // Ignore — category may already be gone
      });
    }
  });

  test('should create a game category', async ({ page }) => {
    await page.goto('/game-categories/create');

    await expect(sel.gameCategoryForm.submitButton(page)).toBeVisible({
      timeout: 15_000,
    });
    await sel.gameCategoryForm.nameInput(page).fill(CATEGORY_NAME);
    await sel.gameCategoryForm.submitButton(page).click();

    await page.waitForURL('/game-categories', { timeout: 15_000 });
    await expect(
      sel.gameCategoryList.gameCount(page, CATEGORY_NAME, '0 games')
    ).toBeVisible({ timeout: 15_000 });
  });

  test('should refuse invalid values and then create the game', async ({
    page,
  }) => {
    await page.goto('/games/create');

    await expect(sel.gameForm.submitButton(page)).toBeVisible({
      timeout: 15_000,
    });
    await sel.gameForm.titleInput(page).fill(GAME_TITLE);
    await sel.gameForm.categorySelect(page).click();
    await page.getByText(CATEGORY_NAME, { exact: true }).click();
    await sel.gameForm.minPlayersInput(page).fill('3');
    await sel.gameForm.maxPlayersInput(page).fill('2');
    await sel.gameForm.minPlayingTimeInput(page).fill('15');
    await sel.gameForm.maxPlayingTimeInput(page).fill('45');
    await sel.gameForm.minAgeInput(page).fill('10');
    await sel.gameForm.complexityInput(page).fill('2.3');
    await sel.gameForm.submitButton(page).click();

    await expect(
      page.getByText('Must not be below the minimum players')
    ).toBeVisible();

    await sel.gameForm.maxPlayersInput(page).fill('6');
    await sel.gameForm.submitButton(page).click();

    await page.waitForURL('/games', { timeout: 15_000 });
    await expect(sel.gameList.gameItem(page, GAME_TITLE)).toBeVisible({
      timeout: 15_000,
    });
    for (const value of [CATEGORY_NAME, '3–6', '15–45 min', '10+', '2.3 / 5']) {
      await expect(
        sel.gameList.gameDetail(page, GAME_TITLE, value)
      ).toBeVisible();
    }
  });

  test('should find the game by title and edit it', async ({ page }) => {
    await page.goto('/games', { waitUntil: 'domcontentloaded' });

    await sel.gameList.searchInput(page).fill(GAME_TITLE);
    await sel.gameList.menuButton(page, GAME_TITLE).click();
    await sel.gameList.menuOption(page, 'Edit').click();

    await page.waitForURL(/\/games\/\d+$/, { timeout: 15_000 });
    await expect(sel.gameForm.titleInput(page)).toHaveValue(GAME_TITLE);
    await expect(sel.gameForm.complexityInput(page)).toHaveValue('2.3');
    await sel.gameForm.titleInput(page).fill(UPDATED_GAME_TITLE);
    await sel.gameForm.maxPlayersInput(page).fill('8');
    await sel.gameForm.submitButton(page).click();

    await page.waitForURL('/games', { timeout: 15_000 });
    await expect(
      sel.gameList.gameDetail(page, UPDATED_GAME_TITLE, '3–8')
    ).toBeVisible({ timeout: 15_000 });
  });

  test('should not delete a category that still has games', async ({
    page,
  }) => {
    await page.goto('/game-categories', { waitUntil: 'domcontentloaded' });

    await sel.gameCategoryList.menuButton(page, CATEGORY_NAME).click();
    await sel.gameCategoryList.menuOption(page, 'Delete').click();
    await sel.common.confirmButton(page).click();

    await expect(
      page.getByText(/Game category still has 1 game/).first()
    ).toBeVisible();

    await page.reload();
    await expect(
      sel.gameCategoryList.gameCount(page, CATEGORY_NAME, '1 game')
    ).toBeVisible({ timeout: 15_000 });
  });

  test('should delete the game and then its category', async ({ page }) => {
    await page.goto('/games', { waitUntil: 'domcontentloaded' });

    await sel.gameList.menuButton(page, UPDATED_GAME_TITLE).click();
    await sel.gameList.menuOption(page, 'Delete').click();
    await sel.common.confirmButton(page).click();
    await expect(sel.gameList.gameItem(page, UPDATED_GAME_TITLE)).toBeHidden({
      timeout: 10_000,
    });

    await page.goto('/game-categories', { waitUntil: 'domcontentloaded' });
    await sel.gameCategoryList.menuButton(page, CATEGORY_NAME).click();
    await sel.gameCategoryList.menuOption(page, 'Delete').click();
    await sel.common.confirmButton(page).click();
    await expect(
      sel.gameCategoryList.categoryItem(page, CATEGORY_NAME)
    ).toBeHidden({ timeout: 10_000 });
  });
});
