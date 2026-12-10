import { test, expect } from './fixtures';
import {
  availabilityUpdate,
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
import * as sel from './utils/selectors';

const TS = Date.now();
const CATEGORY_NAME = `E2E AvailKategori ${TS}`;
const TABLE_LABEL = `E2E AvailMeja ${TS}`;
const SOLD_OUT_PRODUCT_NAME = `E2E SoldOut Kopi ${TS}`;
const CAPPED_PRODUCT_NAME = `E2E Capped Kopi ${TS}`;
const VARIANT_NAME = 'Reguler';
const PRICE = 18_000;
const REMAINING_QUANTITY = 2;

test.describe.serial('Availability (order app)', () => {
  let category: Category;
  let table: Table;

  let soldOutProduct: Product;
  let soldOutVariant: Variant;

  let cappedProduct: Product;
  let cappedVariant: Variant;

  test.beforeAll(async () => {
    category = (await categoryCreate({ name: CATEGORY_NAME, station: 'NONE' })).data;
    table = (await tableCreate({ label: TABLE_LABEL, floorNumber: 1 })).data;

    soldOutProduct = (await productCreate({
      categoryId: category.id,
      name: SOLD_OUT_PRODUCT_NAME,
      imageUrl: '',
      saleType: 'purchase',
      status: 'published',
      options: [{ name: 'Ukuran', values: [{ name: VARIANT_NAME }] }],
    })).data;
    soldOutVariant = (await variantCreate({
      productId: soldOutProduct.id,
      name: VARIANT_NAME,
      price: PRICE,
      materials: [],
      values: [{ optionValueId: soldOutProduct.options[0].values[0].id }],
    })).data;
    await availabilityUpdate({
      variants: [{ variantId: soldOutVariant.id, isAvailable: false }],
    });

    cappedProduct = (await productCreate({
      categoryId: category.id,
      name: CAPPED_PRODUCT_NAME,
      imageUrl: '',
      saleType: 'purchase',
      status: 'published',
      availabilityTracking: 'variant',
      options: [{ name: 'Ukuran', values: [{ name: VARIANT_NAME }] }],
    })).data;
    cappedVariant = (await variantCreate({
      productId: cappedProduct.id,
      name: VARIANT_NAME,
      price: PRICE,
      materials: [],
      values: [{ optionValueId: cappedProduct.options[0].values[0].id }],
    })).data;
    await availabilityUpdate({
      variants: [
        { variantId: cappedVariant.id, availableQuantity: REMAINING_QUANTITY },
      ],
    });
  });

  test.afterAll(async () => {
    const cleanup = [
      () => variantDeleteById(soldOutVariant.id),
      () => productDeleteById(soldOutProduct.id),
      () => variantDeleteById(cappedVariant.id),
      () => productDeleteById(cappedProduct.id),
      () => categoryDeleteById(category.id),
      () => tableDeleteById(table.id),
    ];
    for (const step of cleanup) {
      await step().catch(() => {
        // Ignore — the row may not exist if an earlier step failed.
      });
    }
  });

  test('a sold-out product shows the Habis badge and cannot be opened', async ({
    page,
  }) => {
    await page.goto(`t/${table.code}`);

    const card = sel.menuList.productCard(page, SOLD_OUT_PRODUCT_NAME);
    await expect(card).toBeVisible();
    await expect(sel.menuList.soldOutBadge(page, SOLD_OUT_PRODUCT_NAME)).toBeVisible();

    await card.click();
    await expect(sel.itemDetail.addToCartButton(page)).not.toBeVisible({
      timeout: 2_000,
    });
    await expect(sel.itemDetail.soldOutAddToCartButton(page)).not.toBeVisible({
      timeout: 2_000,
    });
  });

  test('the amount stepper is capped at the remaining quantity', async ({
    page,
  }) => {
    await page.goto(`t/${table.code}`);

    await sel.menuList.productCard(page, CAPPED_PRODUCT_NAME).click();
    await sel.itemDetail.optionValueChip(page, VARIANT_NAME).click();

    await expect(sel.itemDetail.addToCartButton(page)).toBeEnabled();

    for (let i = 1; i < REMAINING_QUANTITY; i++) {
      await sel.itemDetail.increaseAmountButton(page).click();
    }

    await expect(
      sel.itemDetail.remainingQuantityHint(page, REMAINING_QUANTITY)
    ).toBeVisible();
    await expect(sel.itemDetail.increaseAmountButton(page)).toBeDisabled();

    await sel.itemDetail.addToCartButton(page).click();
    await sel.cartBar.openCart(page);
    await expect(sel.cartScreen.lineItemName(page, CAPPED_PRODUCT_NAME)).toBeVisible();
  });

  test('an available cart line carries no Habis badge and allows checkout', async ({
    page,
  }) => {
    await page.goto(`t/${table.code}`);

    await sel.menuList.productCard(page, CAPPED_PRODUCT_NAME).click();
    await sel.itemDetail.optionValueChip(page, VARIANT_NAME).click();
    await sel.itemDetail.addToCartButton(page).click();
    await sel.cartBar.openCart(page);

    await expect(
      sel.cartScreen.lineItemName(page, CAPPED_PRODUCT_NAME)
    ).toBeVisible();
    await expect(
      sel.cartScreen.lineItemSoldOutBadge(page, CAPPED_PRODUCT_NAME)
    ).toBeHidden({ timeout: 2_000 });
    await expect(sel.cartScreen.checkoutDisabledText(page)).toBeHidden({
      timeout: 2_000,
    });
  });

  test('checkout is blocked once a cart line goes sold out', async ({ page }) => {
    await page.goto(`t/${table.code}`);

    await sel.menuList.productCard(page, CAPPED_PRODUCT_NAME).click();
    await sel.itemDetail.optionValueChip(page, VARIANT_NAME).click();
    await sel.itemDetail.addToCartButton(page).click();
    await sel.cartBar.openCart(page);
    await expect(sel.cartScreen.lineItemName(page, CAPPED_PRODUCT_NAME)).toBeVisible();

    await availabilityUpdate({
      variants: [{ variantId: cappedVariant.id, isAvailable: false }],
    });

    await page.reload();

    await expect(sel.cartScreen.lineItemName(page, CAPPED_PRODUCT_NAME)).toBeVisible();
    await expect(
      sel.cartScreen.lineItemSoldOutBadge(page, CAPPED_PRODUCT_NAME)
    ).toBeVisible();
    await expect(sel.cartScreen.checkoutDisabledText(page)).toBeVisible();
  });
});
