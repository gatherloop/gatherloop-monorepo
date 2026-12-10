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
  transactionCompleteById,
  transactionList,
  Variant,
  variantCreate,
  variantDeleteById,
} from '@gatherloop-pos/api-contract';
import * as sel from './utils/selectors';
import {
  isWhatsappNumberConfigured,
  whatsappNumberMissingReason,
} from './utils/whatsappNumber';
import { isDokuStubConfigured, markPaid } from './utils/dokuStub';

const TS = Date.now();
const CATEGORY_NAME = `E2E Fulfil Kategori ${TS}`;
const PRODUCT_NAME = `E2E Fulfil Kopi ${TS}`;
const TABLE_LABEL = `E2E Fulfil Meja ${TS}`;
const CUSTOMER_NAME = `E2E Fulfil Tamu ${TS}`;
const PRICE = 20000;

test.describe.serial('Order Fulfilment Status', () => {
  test.skip(!isWhatsappNumberConfigured, whatsappNumberMissingReason);
  test.skip(
    !isDokuStubConfigured,
    'Needs DOKU_STUB_URL: the payment is marked paid through apps/api/cmd/dokustub'
  );

  let category: Category;
  let product: Product;
  let variant: Variant;
  let table: Table;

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

  test('the preparing screen shows the pickup number, and flips to ready once the barista marks the order complete', async ({
    page,
  }) => {
    await page.goto(`t/${table.code}`);
    await sel.menuList.productCard(page, PRODUCT_NAME).click();
    await sel.itemDetail.optionValueChip(page, 'Reguler').click();
    await sel.itemDetail.addToCartButton(page).click();
    await sel.cartBar.openCart(page);
    await expect(sel.cartScreen.lineItemName(page, PRODUCT_NAME)).toBeVisible();

    await sel.cartScreen.checkoutButton(page).click();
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

    await markPaid(partnerReferenceNo);

    await expect(sel.orderStatus.preparingTitle(page)).toBeVisible({
      timeout: 10_000,
    });
    await expect(
      sel.orderStatus.transactionNumberBadge(page, payment.transactionNumber)
    ).toBeVisible();

    const [transaction] = (await transactionList({ query: CUSTOMER_NAME })).data;
    expect(transaction).toBeTruthy();

    await transactionCompleteById(transaction.id);

    await expect(sel.orderStatus.readyTitle(page)).toBeVisible({
      timeout: 20_000,
    });
    await expect(
      sel.orderStatus.transactionNumberBadge(page, payment.transactionNumber)
    ).toBeVisible();
    await expect(
      sel.orderStatus.pickupInstructionText(page, payment.transactionNumber)
    ).toBeVisible();
  });
});
