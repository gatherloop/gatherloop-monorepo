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
import { formatRupiah } from './utils/format';
import { isDokuStubConfigured, markPaid } from './utils/dokuStub';

const TS = Date.now();
const CATEGORY_NAME = `E2E Checkout Kategori ${TS}`;
const PRODUCT_NAME = `E2E Checkout Kopi ${TS}`;
const TABLE_LABEL = `E2E Checkout Meja ${TS}`;
const CUSTOMER_NAME = `E2E Tamu ${TS}`;
const PRICE = 22000;

test.describe.serial('QRIS Checkout', () => {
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

  test('a guest builds a cart, pays with QRIS and lands on the prepared-order screen, in one navigation', async ({
    page,
  }) => {
    test.skip(!isWhatsappNumberConfigured, whatsappNumberMissingReason);
    test.skip(
      !isDokuStubConfigured,
      'Needs DOKU_STUB_URL: the payment is marked paid through apps/api/cmd/dokustub'
    );
    const balanceBeforePayment = wallet.balance;

    await page.goto(`t/${table.code}`);
    await sel.menuList.productCard(page, PRODUCT_NAME).click();
    await sel.itemDetail.optionValueChip(page, 'Reguler').click();
    await sel.itemDetail.addToCartButton(page).click();
    await sel.cartBar.openCart(page);
    await expect(sel.cartScreen.lineItemName(page, PRODUCT_NAME)).toBeVisible();

    await expect(sel.cartScreen.total(page, formatRupiah(PRICE))).toBeVisible();
    const payButton = sel.cartScreen.checkoutButton(page);
    await expect(payButton).toBeVisible();
    await payButton.click();

    await expect(sel.cartScreen.nameInput(page)).toBeVisible();
    await sel.cartScreen.fillCustomerDetails(page, CUSTOMER_NAME);

    const checkoutResponsePromise = page.waitForResponse(
      (response) =>
        response.url().includes('/carts/current/checkout') &&
        response.request().method() === 'POST'
    );
    await sel.cartScreen.submitButton(page).click();
    const checkoutResponse = await checkoutResponsePromise;
    const { data: payment } = await checkoutResponse.json();
    const partnerReferenceNo: string = payment.partnerReferenceNo;
    expect(partnerReferenceNo).toBeTruthy();

    await expect(page).toHaveURL(
      new RegExp(`/orders/${partnerReferenceNo}$`),
      { timeout: 5_000 }
    );
    await expect(sel.orderStatus.saveQrButton(page)).toBeVisible();
    await expect(sel.orderStatus.waitingForPaymentText(page)).toBeVisible();

    await markPaid(partnerReferenceNo);

    await expect(sel.orderStatus.preparingTitle(page)).toBeVisible({
      timeout: 10_000,
    });
    await expect(page).toHaveURL(
      new RegExp(`/orders/${partnerReferenceNo}$`)
    );

    await expect(sel.orderStatus.tableLabel(page, TABLE_LABEL)).toBeVisible();
    await expect(
      sel.orderStatus.transactionNumberBadge(page, payment.transactionNumber)
    ).toBeVisible();

    await page.reload();
    await expect(sel.orderStatus.preparingTitle(page)).toBeVisible({
      timeout: 15_000,
    });
    await expect(sel.orderStatus.tableLabel(page, TABLE_LABEL)).toBeVisible();

    const walletAfterPayment = (await walletFindById(wallet.id)).data;
    expect(walletAfterPayment.balance).toBeGreaterThan(balanceBeforePayment);
  });

  test('choosing Bawa pulang at checkout creates a takeaway transaction, keeping its table', async ({
    page,
  }) => {
    test.skip(!isWhatsappNumberConfigured, whatsappNumberMissingReason);
    const customerName = `${CUSTOMER_NAME} Takeaway`;

    await page.goto(`t/${table.code}`);
    await sel.menuList.productCard(page, PRODUCT_NAME).click();
    await sel.itemDetail.optionValueChip(page, 'Reguler').click();
    await sel.itemDetail.addToCartButton(page).click();
    await sel.cartBar.openCart(page);
    await expect(sel.cartScreen.lineItemName(page, PRODUCT_NAME)).toBeVisible();

    await sel.cartScreen.checkoutButton(page).click();
    await sel.cartScreen.fillCustomerDetails(page, customerName);

    await expect(sel.cartScreen.dineInButton(page)).toBeVisible();
    await sel.cartScreen.takeawayButton(page).click();

    const checkoutResponsePromise = page.waitForResponse(
      (response) =>
        response.url().includes('/carts/current/checkout') &&
        response.request().method() === 'POST'
    );
    await sel.cartScreen.submitButton(page).click();
    const checkoutResponse = await checkoutResponsePromise;
    const { data: payment } = await checkoutResponse.json();
    const partnerReferenceNo: string = payment.partnerReferenceNo;
    expect(partnerReferenceNo).toBeTruthy();

    await expect(page).toHaveURL(
      new RegExp(`/orders/${partnerReferenceNo}$`),
      { timeout: 5_000 }
    );
    await expect(sel.orderStatus.tableLabel(page, TABLE_LABEL)).toBeVisible();

    const [transaction] = (await transactionList({ query: customerName })).data;
    expect(transaction.diningOption).toBe('takeaway');
  });

  test('reloading while the QR is on screen keeps showing the QR', async ({
    page,
  }) => {
    test.skip(!isWhatsappNumberConfigured, whatsappNumberMissingReason);
    await page.goto(`t/${table.code}`);
    await sel.menuList.productCard(page, PRODUCT_NAME).click();
    await sel.itemDetail.optionValueChip(page, 'Reguler').click();
    await sel.itemDetail.addToCartButton(page).click();
    await sel.cartBar.openCart(page);
    await expect(sel.cartScreen.lineItemName(page, PRODUCT_NAME)).toBeVisible();

    await sel.cartScreen.checkoutButton(page).click();
    await sel.cartScreen.fillCustomerDetails(page, CUSTOMER_NAME);
    await sel.cartScreen.submitButton(page).click();

    await expect(sel.orderStatus.saveQrButton(page)).toBeVisible();
    await expect(sel.orderStatus.waitingForPaymentText(page)).toBeVisible();
    const statusUrl = page.url();

    await page.reload();

    await expect(page).toHaveURL(statusUrl);
    await expect(sel.orderStatus.saveQrButton(page)).toBeVisible();
    await expect(sel.orderStatus.waitingForPaymentText(page)).toBeVisible();
  });

  test('the retired /checkout route redirects to the cart', async ({
    page,
  }) => {
    await page.goto(`t/${table.code}/checkout`);
    await expect(page).toHaveURL(new RegExp(`/t/${table.code}/cart$`));
  });

  test('the retired /t/{code}/status?ref= route redirects to /orders/{ref}', async ({
    page,
  }) => {
    await page.goto(`t/${table.code}/status?ref=SOME-REFERENCE`);
    await expect(page).toHaveURL(/\/orders\/SOME-REFERENCE$/);
  });
});
