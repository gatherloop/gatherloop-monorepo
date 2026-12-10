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
  Tag,
  tagCreate,
  tagDeleteById,
  tagSetVariants,
  Variant,
  variantCreate,
  variantDeleteById,
} from '@gatherloop-pos/api-contract';
import * as sel from './utils/selectors';

const TS = Date.now();
const CATEGORY_NAME = `E2E TagKategori ${TS}`;
const TABLE_LABEL = `E2E TagMeja ${TS}`;
const PRODUCT_NAME = `E2E Pancong ${TS}`;
const TAG_NAME = `E2E Baru ${TS}`;
const TAGGED_VARIANT_NAME = 'Es Krim';
const UNTAGGED_VARIANT_NAME = 'Coklat';
const TAGGED_VARIANT_PRICE = 22_000;
const UNTAGGED_VARIANT_PRICE = 15_000;

test.describe.serial('Highlighted tags (order app)', () => {
  let category: Category;
  let table: Table;
  let product: Product;
  let taggedVariant: Variant;
  let untaggedVariant: Variant;
  let tag: Tag;

  test.beforeAll(async () => {
    category = (await categoryCreate({
      name: CATEGORY_NAME,
      station: 'NONE',
    })).data;
    table = (await tableCreate({ label: TABLE_LABEL, floorNumber: 1 })).data;

    product = (await productCreate({
      categoryId: category.id,
      name: PRODUCT_NAME,
      imageUrl: '',
      saleType: 'purchase',
      status: 'published',
      options: [
        {
          name: 'Topping',
          values: [
            { name: UNTAGGED_VARIANT_NAME },
            { name: TAGGED_VARIANT_NAME },
          ],
        },
      ],
    })).data;
    const [untaggedValue, taggedValue] = product.options[0].values;

    untaggedVariant = (await variantCreate({
      productId: product.id,
      name: UNTAGGED_VARIANT_NAME,
      price: UNTAGGED_VARIANT_PRICE,
      materials: [],
      values: [{ optionValueId: untaggedValue.id }],
    })).data;
    taggedVariant = (await variantCreate({
      productId: product.id,
      name: TAGGED_VARIANT_NAME,
      price: TAGGED_VARIANT_PRICE,
      materials: [],
      values: [{ optionValueId: taggedValue.id }],
    })).data;

    tag = (await tagCreate({
      name: TAG_NAME,
      color: 'green',
      isHighlighted: true,
      sortOrder: 0,
    })).data;
    await tagSetVariants(tag.id, { variantIds: [taggedVariant.id] });
  });

  test.afterAll(async () => {
    const cleanup = [
      () => tagDeleteById(tag.id),
      () => variantDeleteById(taggedVariant.id),
      () => variantDeleteById(untaggedVariant.id),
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

  test('a highlight section appears above the categories', async ({
    page,
  }) => {
    await page.goto(`t/${table.code}`);

    const highlightCard = sel.menuList.highlightCard(
      page,
      PRODUCT_NAME,
      TAGGED_VARIANT_NAME
    );
    await expect(highlightCard).toBeVisible();
    await expect(
      sel.menuList.tagSectionHeading(page, TAG_NAME).first()
    ).toBeVisible();

    const regularCard = sel.menuList.productCard(page, PRODUCT_NAME);
    await expect(regularCard).toBeVisible();

    const highlightBox = await highlightCard.boundingBox();
    const regularBox = await regularCard.boundingBox();
    expect(highlightBox?.y).toBeLessThan(regularBox?.y ?? Number.NEGATIVE_INFINITY);
  });

  test('a variant card opens the item with its option pre-selected', async ({
    page,
  }) => {
    await page.goto(`t/${table.code}`);

    await sel.menuList
      .highlightCard(page, PRODUCT_NAME, TAGGED_VARIANT_NAME)
      .click();

    await expect(sel.itemDetail.addToCartButton(page)).toBeEnabled();
    await expect(
      sel.itemDetail.addToCartButton(page).getByText(/22\.000/)
    ).toBeVisible();
  });

  test('the tag chip filters the menu to that tag', async ({ page }) => {
    await page.goto(`t/${table.code}`);

    await sel.menuList.tagChip(page, TAG_NAME).click();

    await expect(
      sel.menuList.highlightCard(page, PRODUCT_NAME, TAGGED_VARIANT_NAME)
    ).toBeVisible();
    await expect(
      sel.menuList.productCard(page, PRODUCT_NAME)
    ).toBeHidden();

    await sel.menuList.categoryChip(page, 'Semua').click();

    await expect(sel.menuList.productCard(page, PRODUCT_NAME)).toBeVisible();
  });

  test('highlight sections are hidden while searching', async ({ page }) => {
    await page.goto(`t/${table.code}`);

    await sel.menuList.searchInput(page).fill(PRODUCT_NAME);

    await expect(sel.menuList.productCard(page, PRODUCT_NAME)).toBeVisible();
    await expect(
      sel.menuList.highlightCard(page, PRODUCT_NAME, TAGGED_VARIANT_NAME)
    ).toBeHidden();
  });
});
