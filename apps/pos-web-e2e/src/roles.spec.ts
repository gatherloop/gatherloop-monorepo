import { type BrowserContext, type Page } from '@playwright/test';
import {
  roleDeleteById,
  roleList,
  roleUpdateById,
  userCreate,
  userDeleteById,
} from '@gatherloop-pos/api-contract';
import { test, expect } from './fixtures';
import * as sel from './utils/selectors';

const TS = Date.now();
const ROLE_NAME = `E2E Role ${TS}`;
const USERNAME = `e2e-role-${TS}`;
const PASSWORD = `e2e-password-${TS}`;

test.describe.serial('Role access', () => {
  let roleId: number | undefined;
  let userId: number | undefined;
  let restrictedContext: BrowserContext;
  let restrictedPage: Page;

  test.beforeAll(async ({ browser }) => {
    restrictedContext = await browser.newContext({
      storageState: { cookies: [], origins: [] },
    });
    restrictedPage = await restrictedContext.newPage();
  });

  test.afterAll(async () => {
    await restrictedContext.close();
    if (userId !== undefined) {
      await userDeleteById(userId).catch(() => {
        // Ignore — user may already be gone
      });
    }
    if (roleId !== undefined) {
      await roleDeleteById(roleId).catch(() => {
        // Ignore — role may already be gone
      });
    }
  });

  test('should create a role that can do everything with products except create them', async ({
    page,
  }) => {
    await page.goto('/roles/create');

    await sel.roleForm.nameInput(page).fill(ROLE_NAME);
    await sel.roleForm.moduleSwitch(page, 'Products').click();
    await sel.roleForm.actionCheckbox(page, 'Products', 'Create').click();
    await expect(
      sel.roleForm.actionCheckbox(page, 'Products', 'Create')
    ).not.toBeChecked();
    await expect(
      sel.roleForm.actionCheckbox(page, 'Products', 'View')
    ).toBeChecked();
    await sel.roleForm.submitButton(page).click();

    await page.waitForURL('/roles', { timeout: 15_000 });

    const role = (await roleList()).data.find(({ name }) => name === ROLE_NAME);
    roleId = role?.id;
    expect(role?.permissions.sort()).toEqual([
      'product.delete',
      'product.update',
      'product.view',
    ]);
  });

  test('should take a user with the role to the first page they can open', async () => {
    if (roleId === undefined) throw new Error('Role was not created');
    userId = (
      await userCreate({
        name: ROLE_NAME,
        username: USERNAME,
        password: PASSWORD,
        roleId,
      })
    ).data.id;

    await restrictedPage.goto('/auth/login');
    await sel.auth.usernameInput(restrictedPage).fill(USERNAME);
    await sel.auth.passwordInput(restrictedPage).fill(PASSWORD);
    await sel.auth.submitButton(restrictedPage).click();

    await restrictedPage.waitForURL('/products', { timeout: 15_000 });
    await expect(
      sel.sidebar.navItem(restrictedPage, 'Inventory')
    ).toBeVisible();
    for (const group of ['Dashboard', 'Sales', 'Finance', 'Settings']) {
      await expect(sel.sidebar.navItem(restrictedPage, group)).toHaveCount(0);
    }
  });

  test('should hide the create button and block the pages by URL', async () => {
    await expect(sel.productList.createLink(restrictedPage)).toHaveCount(0);

    for (const path of ['/products/create', '/wallets', '/roles', '/users']) {
      await restrictedPage.goto(path);
      await expect(restrictedPage).toHaveURL('/no-access');
    }
  });

  test('should refuse the blocked actions in the API', async () => {
    const createProduct = await restrictedPage.request.post('/api/products', {
      data: {},
    });
    expect(createProduct.status()).toBe(403);

    const editOwnRole = await restrictedPage.request.put(
      `/api/roles/${roleId}`,
      { data: { name: ROLE_NAME, permissions: ['product.create'] } }
    );
    expect(editOwnRole.status()).toBe(403);
  });

  test('should show the create button once the role allows it', async () => {
    if (roleId === undefined) throw new Error('Role was not created');
    await roleUpdateById(roleId, {
      name: ROLE_NAME,
      permissions: ['product.view', 'product.create'],
    });
    const refresh = await restrictedPage.request.post('/api/auth/refresh');
    expect(refresh.ok()).toBe(true);

    await restrictedPage.goto('/products');
    await expect(sel.productList.createLink(restrictedPage)).toBeVisible();

    await restrictedPage.goto('/products/create');
    await expect(restrictedPage).toHaveURL('/products/create');
  });
});
