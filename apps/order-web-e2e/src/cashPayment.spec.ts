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
  transactionList,
  transactionPayById,
  Variant,
  variantCreate,
  variantDeleteById,
  Wallet,
  walletFindById,
} from '@gatherloop-pos/api-contract';
import { getOrderPaymentWalletId } from './utils/orderPaymentWallet';
import * as sel from './utils/selectors';
import {
  isWhatsappNumberConfigured,
  whatsappNumberMissingReason,
} from './utils/whatsappNumber';
import {
  cashPaymentDisabledReason,
  isCashPaymentEnabled,
} from './utils/paymentMethods';

const TS = Date.now();
const CATEGORY_NAME = `E2E Cash Kategori ${TS}`;
const PRODUCT_NAME = `E2E Cash Kopi ${TS}`;
const TABLE_LABEL = `E2E Cash Meja ${TS}`;
const CUSTOMER_NAME = `E2E Cash Tamu ${TS}`;
const PRICE = 24000;

test.describe.serial('Cash Payment Checkout', () => {
  test.skip(!isWhatsappNumberConfigured, whatsappNumberMissingReason);
  test.skip(!isCashPaymentEnabled, cashPaymentDisabledReason);

  let category: Category;
  let product: Product;
  let variant: Variant;
  let table: Table;
  let wallet: Wallet;

  test.beforeAll(async () => {
    category = (await categoryCreate({ name: CATEGORY_NAME, station: 'NONE' })).data;
    product = (await productCreate({
      categoryId: category.id,
      name: PRODUCT_NAME,
      imageUrl: '',
      saleType: 'purchase',
      status: 'published',
      options: [{ name: 'Ukuran', values: [{ name: 'Reguler' }] }],
    })).data;
    variant = (await variantCreate({
      productId: product.id,
      name: 'Reguler',
      price: PRICE,
      materials: [],
      values: [{ optionValueId: product.options[0].values[0].id }],
    })).data;
    table = (await tableCreate({ label: TABLE_LABEL, floorNumber: 1 })).data;
    wallet = (await walletFindById(getOrderPaymentWalletId())).data;
  });

  test.afterAll(async () => {
    // The order transaction created below is paid, and DeleteTransactionById
    // rejects paid transactions — same as checkout.spec.ts, it is left behind
    // in the throwaway per-run CI database rather than deleted here.
    const cleanup = [
      () => variantDeleteById(variant.id),
      () => productDeleteById(product.id),
      () => categoryDeleteById(category.id),
      () => tableDeleteById(table.id),
    ];
    for (const step of cleanup) {
      await step().catch(() => {
        // Ignore — the row may not exist if an earlier step failed.
      });
    }
  });

  test('a guest builds a cart, checks out for cash and lands on the prepared-order screen once the cashier collects payment', async ({
    page,
  }) => {
    const balanceBeforePayment = wallet.balance;

    await page.goto(`t/${table.code}`);
    await sel.menuList.productCard(page, PRODUCT_NAME).click();
    await sel.itemDetail.optionValueChip(page, 'Reguler').click();
    await sel.itemDetail.addToCartButton(page).click();
    await sel.cartBar.openCart(page);
    await expect(sel.cartScreen.lineItemName(page, PRODUCT_NAME)).toBeVisible();

    await sel.cartScreen.checkoutButton(page).click();

    await expect(sel.cartScreen.nameInput(page)).toBeVisible();
    await sel.cartScreen.fillCustomerDetails(page, CUSTOMER_NAME);
    await sel.cartScreen.cashMethodButton(page).click();

    const checkoutResponsePromise = page.waitForResponse(
      (response) =>
        response.url().includes('/carts/current/checkout') &&
        response.request().method() === 'POST'
    );
    await sel.cartScreen.submitButton(page).click();
    const checkoutResponse = await checkoutResponsePromise;
    const { data: payment } = await checkoutResponse.json();
    expect(payment.method).toBe('cash');
    const partnerReferenceNo: string = payment.partnerReferenceNo;
    expect(partnerReferenceNo).toBeTruthy();

    await expect(page).toHaveURL(
      new RegExp(`/orders/${partnerReferenceNo}$`),
      { timeout: 5_000 }
    );
    await expect(sel.orderStatus.cashHeading(page, 'Lantai 1')).toBeVisible();
    await expect(
      sel.orderStatus.transactionNumberBadge(page, payment.transactionNumber)
    ).toBeVisible();
    await expect(sel.orderStatus.waitingForCashPaymentText(page)).toBeVisible();

    // The cashier's ordinary POS pay flow is the cash gateway (FR-6) — no separate confirm step.
    const [transaction] = (await transactionList({ query: CUSTOMER_NAME })).data;
    expect(transaction).toBeTruthy();
    await transactionPayById(transaction.id, { walletId: wallet.id, paidAmount: PRICE });

    await expect(sel.orderStatus.preparingTitle(page)).toBeVisible({
      timeout: 10_000,
    });
    await expect(
      sel.orderStatus.transactionNumberBadge(page, payment.transactionNumber)
    ).toBeVisible();

    await page.reload();
    await expect(sel.orderStatus.preparingTitle(page)).toBeVisible({
      timeout: 15_000,
    });

    const walletAfterPayment = (await walletFindById(wallet.id)).data;
    expect(walletAfterPayment.balance).toBeGreaterThan(balanceBeforePayment);
  });
});
