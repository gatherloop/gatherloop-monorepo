import { test, expect } from './fixtures';
import {
  Category,
  categoryCreate,
  categoryDeleteById,
  Product,
  productCreate,
  productDeleteById,
  Variant,
  variantCreate,
  variantDeleteById,
} from '@gatherloop-pos/api-contract';
import * as sel from './utils/selectors';
import { formatRupiah } from './utils/format';

const TS = Date.now();
const CATEGORY_NAME = `E2E Kategori Menu ${TS}`;
const PRODUCT_NAME = `E2E Es Teh ${TS}`;
const REGULAR_PRICE = 12000;
const LARGE_PRICE = 15000;

test.describe('Read-only menu', () => {
  let category: Category;
  let product: Product;
  let variantRegular: Variant;
  let variantLarge: Variant;

  test.beforeAll(async () => {
    category = (await categoryCreate({ name: CATEGORY_NAME, station: 'NONE' }))
      .data;
    product = (
      await productCreate({
        categoryId: category.id,
        name: PRODUCT_NAME,
        imageUrl: '',
        saleType: 'purchase',
        status: 'published',
        options: [
          { name: 'Ukuran', values: [{ name: 'Reguler' }, { name: 'Besar' }] },
        ],
      })
    ).data;

    const [regularValue, largeValue] = product.options[0].values;
    variantRegular = (
      await variantCreate({
        productId: product.id,
        name: 'Reguler',
        price: REGULAR_PRICE,
        materials: [],
        values: [{ optionValueId: regularValue.id }],
      })
    ).data;
    variantLarge = (
      await variantCreate({
        productId: product.id,
        name: 'Besar',
        price: LARGE_PRICE,
        materials: [],
        values: [{ optionValueId: largeValue.id }],
      })
    ).data;
  });

  test.afterAll(async () => {
    const cleanup = [
      () => variantDeleteById(variantRegular.id),
      () => variantDeleteById(variantLarge.id),
      () => productDeleteById(product.id),
      () => categoryDeleteById(category.id),
    ];
    for (const step of cleanup) {
      await step().catch(() => {
        // Ignore — the row may not exist if an earlier step failed.
      });
    }
  });

  test('shows the menu with starting prices without a table QR', async ({
    page,
  }) => {
    await page.goto('menu');

    await expect(sel.menuList.productCard(page, PRODUCT_NAME)).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      sel.menuList.startingPrice(
        page,
        PRODUCT_NAME,
        formatRupiah(REGULAR_PRICE)
      )
    ).toBeVisible();
    await expect(page.getByLabel('Pesanan Saya')).toHaveCount(0);
  });

  test('shows the chosen variant price in the item sheet but offers no way to order', async ({
    page,
  }) => {
    await page.goto('menu');
    await sel.menuList.productCard(page, PRODUCT_NAME).click();

    await sel.itemDetail.optionValueChip(page, 'Besar').click();

    await expect(
      page.getByText(formatRupiah(LARGE_PRICE), { exact: true })
    ).toBeVisible();
    await expect(
      page.getByText('Pesan dengan memindai QR di meja')
    ).toBeVisible();
    await expect(sel.itemDetail.addToCartButton(page)).toHaveCount(0);
    await expect(sel.itemDetail.noteInput(page)).toHaveCount(0);
    await expect(sel.itemDetail.increaseAmountButton(page)).toHaveCount(0);
  });

  test('opens the item sheet from a shared product link', async ({ page }) => {
    await page.goto(`menu?product=${product.id}`);

    await expect(sel.itemDetail.optionValueChip(page, 'Reguler')).toBeVisible({
      timeout: 15_000,
    });
    await expect(sel.itemDetail.addToCartButton(page)).toHaveCount(0);
  });

  test('sets no guest session cookie', async ({ page, context }) => {
    await page.goto('menu');
    await expect(sel.menuList.productCard(page, PRODUCT_NAME)).toBeVisible({
      timeout: 15_000,
    });

    const cookies = await context.cookies();
    expect(
      cookies.find(({ name }) => name === 'gl_session_id')
    ).toBeUndefined();
  });
});
