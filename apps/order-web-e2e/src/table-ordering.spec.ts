import { type BrowserContext, type Page } from '@playwright/test';
import { test as base, expect } from './fixtures';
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
import * as sel from './utils/selectors';
import { formatRupiah } from './utils/format';

const TS = Date.now();
const CATEGORY_NAME = `E2E Kategori ${TS}`;
const DECOY_CATEGORY_NAME = `E2E Kategori Lain ${TS}`;
const PRODUCT_NAME = `E2E Es Kopi Susu ${TS}`;
const DECOY_PRODUCT_NAME = `E2E Produk Lain ${TS}`;
const TABLE_LABEL = `E2E Meja ${TS}`;
const REGULAR_PRICE = 18000;
const LARGE_PRICE = 25000;
const NOTE = 'less sugar, tanpa es';

const cartItemWriteFinished = (page: Page, method: 'PUT' | 'DELETE') =>
  page.waitForResponse(
    (response) =>
      response.url().includes('/carts/current/items/') &&
      response.request().method() === method &&
      response.ok()
  );

// The spec builds one cart across tests, so every test shares one guest session.
const test = base.extend<{ page: Page }, { guestSession: BrowserContext }>({
  guestSession: [
    async ({ browser }, provide) => {
      const context = await browser.newContext();
      await provide(context);
      await context.close();
    },
    { scope: 'worker' },
  ],
  page: async ({ guestSession }, provide) => {
    const page = await guestSession.newPage();
    await provide(page);
    await page.close();
  },
});

test.describe.serial('Table Ordering', () => {
  let category: Category;
  let decoyCategory: Category;
  let product: Product;
  let decoyProduct: Product;
  let variantRegular: Variant;
  let variantLarge: Variant;
  let table: Table;

  test.beforeAll(async () => {
    category = (await categoryCreate({ name: CATEGORY_NAME, station: 'NONE' })).data;
    decoyCategory = (await categoryCreate({
      name: DECOY_CATEGORY_NAME,
      station: 'NONE',
    })).data;

    product = (await productCreate({
      categoryId: category.id,
      name: PRODUCT_NAME,
      description: 'Kopi susu dingin dengan es batu',
      imageUrl: '',
      saleType: 'purchase',
      status: 'published',
      options: [
        {
          name: 'Ukuran',
          values: [{ name: 'Reguler' }, { name: 'Besar' }],
          showOnMenuCard: true,
        },
      ],
    })).data;
    decoyProduct = (await productCreate({
      categoryId: decoyCategory.id,
      name: DECOY_PRODUCT_NAME,
      imageUrl: '',
      saleType: 'purchase',
      status: 'published',
      options: [{ name: 'Ukuran', values: [{ name: 'Reguler' }] }],
    })).data;

    const [regularValue, largeValue] = product.options[0].values;
    variantRegular = (await variantCreate({
      productId: product.id,
      name: 'Reguler',
      price: REGULAR_PRICE,
      materials: [],
      values: [{ optionValueId: regularValue.id }],
    })).data;
    variantLarge = (await variantCreate({
      productId: product.id,
      name: 'Besar',
      price: LARGE_PRICE,
      materials: [],
      values: [{ optionValueId: largeValue.id }],
    })).data;

    table = (await tableCreate({ label: TABLE_LABEL, floorNumber: 1 })).data;
  });

  test.afterAll(async () => {
    const cleanup = [
      () => variantDeleteById(variantRegular.id),
      () => variantDeleteById(variantLarge.id),
      () => productDeleteById(product.id),
      () => productDeleteById(decoyProduct.id),
      () => categoryDeleteById(category.id),
      () => categoryDeleteById(decoyCategory.id),
      () => tableDeleteById(table.id),
    ];
    for (const step of cleanup) {
      await step().catch(() => {
        // Ignore — the row may not exist if an earlier step failed.
      });
    }
  });

  test('scanning the table QR shows the table label and the menu', async ({
    page,
  }) => {
    await page.goto(`t/${table.code}`);

    await expect(sel.tableResolve.tableLabel(page, TABLE_LABEL)).toBeVisible({
      timeout: 15_000,
    });
    await expect(sel.menuList.productCard(page, PRODUCT_NAME)).toBeVisible();
    await expect(
      sel.menuList.startingPrice(page, PRODUCT_NAME, formatRupiah(REGULAR_PRICE))
    ).toBeVisible();
  });

  test('the product card lists the values of options shown on the menu card', async ({
    page,
  }) => {
    await page.goto(`t/${table.code}`);

    const card = sel.menuList.productCard(page, PRODUCT_NAME);
    await expect(card).toBeVisible();
    await expect(card.getByText('Ukuran', { exact: true })).toBeVisible();
    await expect(card.getByText('Reguler', { exact: true })).toBeVisible();
    await expect(card.getByText('Besar', { exact: true })).toBeVisible();

    const decoyCard = sel.menuList.productCard(page, DECOY_PRODUCT_NAME);
    await expect(decoyCard).toBeVisible();
    await expect(decoyCard.getByText('Ukuran', { exact: true })).toBeHidden();
  });

  test('searching the menu filters to matching products', async ({ page }) => {
    await page.goto(`t/${table.code}`);
    await expect(sel.menuList.productCard(page, PRODUCT_NAME)).toBeVisible();

    await sel.menuList.searchInput(page).fill('produk yang tidak ada sama sekali');
    await expect(sel.menuList.emptyView(page)).toBeVisible();
    await expect(sel.menuList.productCard(page, PRODUCT_NAME)).toBeHidden();

    await sel.menuList.searchInput(page).fill(PRODUCT_NAME);
    await expect(sel.menuList.productCard(page, PRODUCT_NAME)).toBeVisible();
    await expect(
      sel.menuList.productCard(page, DECOY_PRODUCT_NAME)
    ).toBeHidden();
  });

  test('searching by option value finds the product that has it', async ({
    page,
  }) => {
    await page.goto(`t/${table.code}`);
    await expect(sel.menuList.productCard(page, PRODUCT_NAME)).toBeVisible();

    await sel.menuList.searchInput(page).fill('Besar');
    await expect(sel.menuList.productCard(page, PRODUCT_NAME)).toBeVisible();
    await expect(
      sel.menuList.productCard(page, DECOY_PRODUCT_NAME)
    ).toBeHidden();

    await sel.menuList.searchInput(page).fill('BESAR');
    await expect(sel.menuList.productCard(page, PRODUCT_NAME)).toBeVisible();
    await expect(
      sel.menuList.productCard(page, DECOY_PRODUCT_NAME)
    ).toBeHidden();
  });

  test('category chips filter the menu to that category', async ({ page }) => {
    await page.goto(`t/${table.code}`);
    await expect(sel.menuList.productCard(page, PRODUCT_NAME)).toBeVisible();
    await expect(
      sel.menuList.productCard(page, DECOY_PRODUCT_NAME)
    ).toBeVisible();

    await sel.menuList.categoryChip(page, CATEGORY_NAME).click();
    await expect(sel.menuList.productCard(page, PRODUCT_NAME)).toBeVisible();
    await expect(
      sel.menuList.productCard(page, DECOY_PRODUCT_NAME)
    ).toBeHidden();

    await sel.menuList.categoryChip(page, 'Semua').click();
    await expect(
      sel.menuList.productCard(page, DECOY_PRODUCT_NAME)
    ).toBeVisible();
  });

  test('opens an item, selects an option, sets quantity and a note, and adds it to the cart', async ({
    page,
  }) => {
    await page.goto(`t/${table.code}`);
    await expect(sel.menuList.productCard(page, PRODUCT_NAME)).toBeVisible();

    const apiRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/api/')) apiRequests.push(request.url());
    });

    await sel.menuList.productCard(page, PRODUCT_NAME).click();

    await expect(page).toHaveURL(new RegExp(`\\?product=${product.id}$`));
    await expect(page.getByText(PRODUCT_NAME).last()).toBeVisible();
    expect(apiRequests).toEqual([]);

    await expect(
      page.getByRole('button', { name: 'Tambah ke Keranjang', exact: true })
    ).toBeVisible();

    await sel.itemDetail.optionValueChip(page, 'Reguler').click();
    await expect(
      page.getByRole('button', {
        name: `Tambah ke Keranjang · ${formatRupiah(REGULAR_PRICE)}`,
      })
    ).toBeVisible();

    await sel.itemDetail.increaseAmountButton(page).click();
    await expect(
      page.getByRole('button', {
        name: `Tambah ke Keranjang · ${formatRupiah(REGULAR_PRICE * 2)}`,
      })
    ).toBeVisible();

    await sel.itemDetail.noteInput(page).fill(NOTE);
    await sel.itemDetail.addToCartButton(page).click();

    await expect(page).toHaveURL(new RegExp(`/t/${table.code}$`));
    await expect(sel.cartBar.viewCartButton(page)).toContainText('2 item');
  });

  test('the cart survives a full page reload', async ({ page }) => {
    await page.goto(`t/${table.code}`);
    await expect(sel.cartBar.viewCartButton(page)).toBeVisible();

    await page.reload();

    await expect(sel.cartBar.viewCartButton(page)).toBeVisible({
      timeout: 15_000,
    });
    await expect(sel.cartBar.viewCartButton(page)).toContainText('2 item');
  });

  test('the cart screen shows the line item and updates the total when quantity changes', async ({
    page,
  }) => {
    await page.goto(`t/${table.code}`);
    await sel.cartBar.openCart(page);

    await expect(page).toHaveURL(new RegExp(`/t/${table.code}/cart$`));
    await expect(sel.cartScreen.lineItemName(page, PRODUCT_NAME)).toBeVisible();
    await expect(page.getByText('Reguler')).toBeVisible();
    await expect(sel.cartScreen.lineItemNote(page, NOTE)).toBeVisible();
    await expect(
      sel.cartScreen.total(page, formatRupiah(REGULAR_PRICE * 2))
    ).toBeVisible();

    const amountSaved = cartItemWriteFinished(page, 'PUT');
    await sel.itemDetail.increaseAmountButton(page).click();
    await amountSaved;

    await expect(
      sel.cartScreen.total(page, formatRupiah(REGULAR_PRICE * 3))
    ).toBeVisible({ timeout: 10_000 });
  });

  test('editing a cart line\'s amount and note updates the line and the total', async ({
    page,
  }) => {
    const EDITED_NOTE = 'extra pahit';

    await page.goto(`t/${table.code}/cart`);
    await expect(sel.cartScreen.lineItemName(page, PRODUCT_NAME)).toBeVisible();

    const apiRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/api/')) apiRequests.push(request.url());
    });

    await sel.cartScreen.editButton(page, PRODUCT_NAME).click();
    await expect(page).toHaveURL(new RegExp(`/t/${table.code}/cart\\?item=\\d+$`));
    expect(apiRequests).toEqual([]);

    await expect(sel.cartItemEdit.noteInput(page)).toHaveValue(NOTE);
    await sel.cartItemEdit.increaseAmountButton(page).click();
    await sel.cartItemEdit.noteInput(page).fill(EDITED_NOTE);
    await sel.cartItemEdit.saveButton(page).click();

    await expect(page).toHaveURL(new RegExp(`/t/${table.code}/cart$`));
    await expect(sel.cartScreen.lineItemNote(page, EDITED_NOTE)).toBeVisible();
    await expect(
      sel.cartScreen.total(page, formatRupiah(REGULAR_PRICE * 4))
    ).toBeVisible({ timeout: 10_000 });
  });

  test('removing the item empties the cart', async ({ page }) => {
    await page.goto(`t/${table.code}/cart`);
    await expect(sel.cartScreen.lineItemName(page, PRODUCT_NAME)).toBeVisible();

    const itemRemoved = cartItemWriteFinished(page, 'DELETE');
    await sel.cartScreen.removeButton(page, PRODUCT_NAME).click();
    await itemRemoved;

    await expect(sel.cartScreen.emptyView(page)).toBeVisible({
      timeout: 10_000,
    });
  });

  test('re-adding an item and opening the name sheet does not submit an order', async ({
    page,
  }) => {
    await page.goto(`t/${table.code}`);
    await sel.menuList.productCard(page, PRODUCT_NAME).click();
    await sel.itemDetail.optionValueChip(page, 'Besar').click();
    await expect(
      page.getByRole('button', {
        name: `Tambah ke Keranjang · ${formatRupiah(LARGE_PRICE)}`,
      })
    ).toBeVisible();
    await sel.itemDetail.addToCartButton(page).click();

    await sel.cartBar.openCart(page);
    await expect(sel.cartScreen.lineItemName(page, PRODUCT_NAME)).toHaveCount(1);

    await sel.cartScreen.checkoutButton(page).click();
    await expect(sel.cartScreen.nameInput(page)).toBeVisible();

    await sel.cartScreen.cancelNameButton(page).click();
    await expect(sel.cartScreen.nameInput(page)).toBeHidden();
    await expect(sel.cartScreen.lineItemName(page, PRODUCT_NAME)).toBeVisible();
  });

  test('a hard-navigated deep link with a selected product renders the item sheet over the menu', async ({
    browser,
  }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    const response = await page.goto(`t/${table.code}?product=${product.id}`);
    expect(response?.status()).toBe(200);

    await expect(sel.tableResolve.tableLabel(page, TABLE_LABEL)).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(PRODUCT_NAME).last()).toBeVisible();
    await expect(sel.itemDetail.optionValueChip(page, 'Reguler')).toBeVisible();

    await context.close();
  });
});
