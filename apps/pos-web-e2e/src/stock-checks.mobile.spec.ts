import { test, expect } from './fixtures';
import {
  Material,
  materialCreate,
  materialDeleteById,
  StockCheck,
  stockCheckCreate,
  stockCheckDeleteById,
  stockCheckFindById,
} from '@gatherloop-pos/api-contract';
import * as sel from './utils/selectors';

const TS = Date.now();

test.describe.serial('Stock Check Form (compact / mobile layout)', () => {
  test.describe('Edit — happy path', () => {
    const MATERIAL_NAME = `E2E MobileStockMaterial ${TS}`;

    let testMaterial: Material;
    let testStockCheck: StockCheck;

    test.beforeAll(async () => {
      testMaterial = (await materialCreate({
        name: MATERIAL_NAME,
        price: 1000,
        unit: 'Gram',
        purchaseUnit: 'Dus (24 Pcs)',
        purchaseUnitSize: 24,
        minimumStock: 5,
        normalStock: 20,
        isStockCheckRequired: true,
      })).data;

      testStockCheck = (await stockCheckCreate({
        items: [{ materialId: testMaterial.id, currentStock: 5 }],
      })).data;
    });

    test.afterAll(async () => {
      await stockCheckDeleteById(testStockCheck.id).catch(() => {
        // Ignore — may already be gone
      });
      await materialDeleteById(testMaterial.id).catch(() => {
        // Ignore — may already be gone
      });
    });

    test('should search, edit a count via the input and via +, and submit from the pinned bar', async ({
      page,
    }) => {
      await page.goto(`/stock-checks/${testStockCheck.id}/edit`);

      await expect(sel.stockCheckForm.searchInput(page)).toBeVisible({
        timeout: 15_000,
      });

      await sel.stockCheckForm.searchInput(page).fill(MATERIAL_NAME);

      const materialInput = sel.stockCheckForm.materialInput(
        page,
        MATERIAL_NAME
      );
      await expect(materialInput).toBeVisible({ timeout: 10_000 });
      await expect(materialInput).toHaveValue('5');

      await materialInput.fill('12');
      await expect(materialInput).toHaveValue('12');

      await sel.stockCheckForm.materialIncrementButton(page, MATERIAL_NAME).click();
      await expect(materialInput).toHaveValue('13');

      await sel.stockCheckForm.submitButton(page).click();

      await page.waitForURL('/stock-checks', { timeout: 15_000 });

      const updated = (await stockCheckFindById(testStockCheck.id)).data;
      expect(updated.items.find((i) => i.materialId === testMaterial.id)?.currentStock).toBe(13);
    });
  });

  test.describe('Create — pending path', () => {
    const MATERIAL_NAME = `E2E MobileStockPendingMaterial ${TS}`;

    let testMaterial: Material;

    test.beforeAll(async () => {
      testMaterial = (await materialCreate({
        name: MATERIAL_NAME,
        price: 1000,
        unit: 'Gram',
        purchaseUnit: 'PCS (15 Gram)',
        purchaseUnitSize: 15,
        minimumStock: 5,
        normalStock: 20,
        isStockCheckRequired: true,
      })).data;
    });

    test.afterAll(async () => {
      await materialDeleteById(testMaterial.id).catch(() => {
        // Ignore — may already be gone
      });
    });

    test('should show the pending banner, clear the search and engage the pending filter on a blocked submit', async ({
      page,
    }) => {
      await page.goto('/stock-checks/create');

      await expect(sel.stockCheckForm.searchInput(page)).toBeVisible({
        timeout: 15_000,
      });

      await sel.stockCheckForm.searchInput(page).fill(MATERIAL_NAME);
      await expect(sel.stockCheckForm.pendingBadge(page, MATERIAL_NAME)).toBeVisible({
        timeout: 10_000,
      });

      await expect(sel.stockCheckForm.clearSearchButton(page)).toBeVisible();
      await expect(
        sel.stockCheckForm.pendingFilterButton(page, 'Show only pending')
      ).toBeVisible();

      await sel.stockCheckForm.submitButton(page).click();

      await expect(sel.stockCheckForm.errorBanner(page)).toBeVisible({
        timeout: 10_000,
      });

      await expect(sel.stockCheckForm.searchInput(page)).toHaveValue('');
      await expect(
        sel.stockCheckForm.pendingFilterButton(page, 'Show all materials')
      ).toBeVisible();

      await expect(sel.stockCheckForm.pendingBadge(page, MATERIAL_NAME)).toBeVisible();

      expect(page.url()).toContain('/stock-checks/create');
    });
  });
});
