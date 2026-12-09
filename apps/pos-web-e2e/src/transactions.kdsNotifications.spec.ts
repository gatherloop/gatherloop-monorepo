import { test, expect } from './fixtures';
import {
  Category,
  categoryCreate,
  categoryDeleteById,
  Product,
  productCreate,
  productDeleteById,
  transactionCreate,
  transactionPayById,
  Variant,
  variantCreate,
  variantDeleteById,
  Wallet,
  walletCreate,
  walletDeleteById,
} from '@gatherloop-pos/api-contract';
import { getKdsNotificationStatuses, isDatabaseConfigured } from './utils/db';

const TS = Date.now();
const NONE_CATEGORY_NAME = `E2E Kds None Kategori ${TS}`;
const BAR_CATEGORY_NAME = `E2E Kds Bar Kategori ${TS}`;
const NONE_PRODUCT_NAME = `E2E Kds None Product ${TS}`;
const BAR_PRODUCT_NAME = `E2E Kds Bar Product ${TS}`;
const WALLET_NAME = `E2E Kds Wallet ${TS}`;
const PRICE = 20_000;

test.describe.serial('KDS notification enqueue on payment', () => {
  test.skip(
    !isDatabaseConfigured,
    'Needs DB_* pointing at the API database: kds_notifications has no endpoint'
  );

  let noneCategory: Category;
  let barCategory: Category;
  let noneVariant: Variant;
  let barVariant: Variant;
  let wallet: Wallet;

  let noneProduct: Product;
  let barProduct: Product;

  test.beforeAll(async () => {
    noneCategory = (
      await categoryCreate({
        name: NONE_CATEGORY_NAME,
        station: 'NONE',
      })
    ).data;
    barCategory = (
      await categoryCreate({
        name: BAR_CATEGORY_NAME,
        station: 'BAR',
      })
    ).data;

    noneProduct = (
      await productCreate({
        categoryId: noneCategory.id,
        name: NONE_PRODUCT_NAME,
        imageUrl: 'https://placehold.co/400x400.jpg',
        saleType: 'purchase',
        status: 'published',
        options: [{ name: 'Size', values: [{ name: 'Standard' }] }],
      })
    ).data;
    barProduct = (
      await productCreate({
        categoryId: barCategory.id,
        name: BAR_PRODUCT_NAME,
        imageUrl: 'https://placehold.co/400x400.jpg',
        saleType: 'purchase',
        status: 'published',
        options: [{ name: 'Size', values: [{ name: 'Standard' }] }],
      })
    ).data;

    const noneOptionValueId = noneProduct.options[0]?.values[0]?.id;
    const barOptionValueId = barProduct.options[0]?.values[0]?.id;
    if (!noneOptionValueId || !barOptionValueId) {
      throw new Error('Product option value ID missing from API response');
    }

    noneVariant = (
      await variantCreate({
        productId: noneProduct.id,
        name: 'Standard',
        price: PRICE,
        materials: [],
        values: [{ optionValueId: noneOptionValueId }],
      })
    ).data;
    barVariant = (
      await variantCreate({
        productId: barProduct.id,
        name: 'Standard',
        price: PRICE,
        materials: [],
        values: [{ optionValueId: barOptionValueId }],
      })
    ).data;

    wallet = (
      await walletCreate({
        name: WALLET_NAME,
        balance: 0,
        paymentCostPercentage: 0,
        isCashless: true,
        isPaymentTarget: true,
      })
    ).data;
  });

  test.afterAll(async () => {
    // Both transactions created below get paid, and DeleteTransactionById
    // rejects paid transactions (same as transactions.fulfillment.spec.ts),
    // so they are left behind in the throwaway per-run CI database.
    await variantDeleteById(noneVariant.id).catch(() => {
      // Ignore — may already be gone
    });
    await variantDeleteById(barVariant.id).catch(() => {
      // Ignore — may already be gone
    });
    await productDeleteById(noneProduct.id).catch(() => {
      // Ignore — may already be gone
    });
    await productDeleteById(barProduct.id).catch(() => {
      // Ignore — may already be gone
    });
    await categoryDeleteById(noneCategory.id).catch(() => {
      // Ignore — may already be gone
    });
    await categoryDeleteById(barCategory.id).catch(() => {
      // Ignore — may already be gone
    });
    await walletDeleteById(wallet.id).catch(() => {
      // Ignore — may already be gone
    });
  });

  test('paying a transaction whose only item is in a NONE-station category enqueues no row', async ({
    request,
  }) => {
    const transaction = (
      await transactionCreate({
        name: `E2E Kds None Customer ${TS}`,
        pagerNumber: 1,
        transactionItems: [
          { variantId: noneVariant.id, amount: 1, discountAmount: 0, note: '' },
        ],
        transactionCoupons: [],
      })
    ).data;

    await transactionPayById(transaction.id, {
      walletId: wallet.id,
      paidAmount: transaction.total,
    });

    const statuses = await getKdsNotificationStatuses(transaction.id);
    expect(statuses).toHaveLength(0);
  });

  test('paying a transaction with a BAR-station item enqueues exactly one row', async ({
    request,
  }) => {
    const transaction = (
      await transactionCreate({
        name: `E2E Kds Bar Customer ${TS}`,
        pagerNumber: 2,
        transactionItems: [
          { variantId: barVariant.id, amount: 1, discountAmount: 0, note: '' },
        ],
        transactionCoupons: [],
      })
    ).data;

    await transactionPayById(transaction.id, {
      walletId: wallet.id,
      paidAmount: transaction.total,
    });

    const statuses = await getKdsNotificationStatuses(transaction.id);
    expect(statuses).toHaveLength(1);
  });
});
