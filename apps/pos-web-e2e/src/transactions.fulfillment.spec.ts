import { test, expect } from './fixtures';
import {
  Category,
  categoryCreate,
  categoryDeleteById,
  Product,
  productCreate,
  productDeleteById,
  Table,
  tableCreate,
  tableDeleteById,
  Variant,
  variantCreate,
  variantDeleteById,
} from '@gatherloop-pos/api-contract';
import { checkoutGuestOrder } from './utils/guestOrder';
import * as sel from './utils/selectors';
import { isDokuStubConfigured, markPaid } from './utils/dokuStub';

const TS = Date.now();
const CATEGORY_NAME = `E2E Fulfil Kategori ${TS}`;
const PRODUCT_NAME = `E2E Fulfil Product ${TS}`;
const TABLE_LABEL = `E2E Fulfil Meja ${TS}`;
const CUSTOMER_NAME = `E2E Fulfil Guest ${TS}`;
const PRICE = 18_000;

test.describe.serial('POS Order Fulfilment', () => {
  test.skip(
    !isDokuStubConfigured,
    'Needs DOKU_STUB_URL: the paid order is created through apps/api/cmd/dokustub'
  );

  let testCategory: Category;
  let testProduct: Product;
  let testVariant: Variant;
  let testTable: Table;

  test.beforeAll(async () => {
    testCategory = (await categoryCreate({ name: CATEGORY_NAME, station: 'NONE' })).data;

    testProduct = (await productCreate({
      categoryId: testCategory.id,
      name: PRODUCT_NAME,
      imageUrl: 'https://placehold.co/400x400.jpg',
      saleType: 'purchase',
      status: 'published',
      options: [{ name: 'Size', values: [{ name: 'Standard' }] }],
    })).data;

    const optionValueId = testProduct.options[0]?.values[0]?.id;
    if (!optionValueId) {
      throw new Error('Product option value ID missing from API response');
    }

    testVariant = (await variantCreate({
      productId: testProduct.id,
      name: 'Standard',
      price: PRICE,
      materials: [],
      values: [{ optionValueId }],
    })).data;

    testTable = (await tableCreate({ label: TABLE_LABEL, floorNumber: 1 })).data;

    const payment = await checkoutGuestOrder({
      tableCode: testTable.code,
      variantId: testVariant.id,
      amount: 1,
      customerName: CUSTOMER_NAME,
    });
    await markPaid(payment.partnerReferenceNo);
  });

  test.afterAll(async () => {
    // The order transaction created in beforeAll is paid, and
    // DeleteTransactionById rejects paid transactions, so — same as
    // order-web-e2e's checkout.spec.ts — it is left behind in the
    // throwaway per-run CI database rather than deleted here.
    await variantDeleteById(testVariant.id).catch(() => {
      // Ignore — may already be gone
    });
    await productDeleteById(testProduct.id).catch(() => {
      // Ignore — may already be gone
    });
    await categoryDeleteById(testCategory.id).catch(() => {
      // Ignore — may already be gone
    });
    await tableDeleteById(testTable.id).catch(() => {
      // Ignore — may already be gone
    });
  });

  test('filters to Preparing, opens the order, marks it ready, and the badge flips', async ({
    page,
  }) => {
    await page.goto('/transactions');
    await sel.transactionList.searchInput(page).fill(CUSTOMER_NAME);

    await sel.transactionList.filterButton(page).click();
    await sel.transactionList.fulfillmentFilterOption(page, 'Preparing').click();

    await expect(
      sel.transactionList.transactionItem(page, CUSTOMER_NAME)
    ).toBeVisible({ timeout: 15_000 });
    await expect(
      sel.transactionList.fulfillmentBadge(page, CUSTOMER_NAME, 'Preparing')
    ).toBeVisible();

    await sel.transactionList.transactionItem(page, CUSTOMER_NAME).click();
    await page.waitForURL(/\/transactions\/\d+\/detail$/, { timeout: 15_000 });

    await expect(sel.transactionDetail.fulfilmentStatus(page)).toHaveText(
      'Preparing'
    );

    await sel.transactionDetail.markReadyButton(page).click();
    await sel.common.confirmButton(page).click();

    await expect(sel.transactionDetail.fulfilmentStatus(page)).toHaveText(
      'Ready',
      { timeout: 10_000 }
    );
    await expect(sel.transactionDetail.markPreparingButton(page)).toBeVisible();

    await page.goto('/transactions');
    await sel.transactionList.searchInput(page).fill(CUSTOMER_NAME);
    await sel.transactionList.filterButton(page).click();
    await sel.transactionList.fulfillmentFilterOption(page, 'Ready').click();

    await expect(
      sel.transactionList.fulfillmentBadge(page, CUSTOMER_NAME, 'Ready')
    ).toBeVisible({ timeout: 15_000 });
  });
});
