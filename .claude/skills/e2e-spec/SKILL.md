---
name: e2e-spec
description: >-
  Write or debug a Playwright end-to-end spec for pos-web-e2e or order-web-e2e. Use when adding
  e2e coverage for a user flow, or when an e2e suite fails locally or in the manual E2E
  workflow.
---

# e2e-spec

Two suites, each driving a different app. Neither runs in `pr-test.yml`, and
`.github/workflows/e2e-main.yml` is `workflow_dispatch` only — nothing runs them automatically, so
a broken spec is only found when someone runs it. Run it locally before you push.

## 1. Where specs live

| Suite | Drives (default) | Config |
|---|---|---|
| `apps/pos-web-e2e/src/*.spec.ts` | staging pos-web, `https://gatherloop-pos-preview.vercel.app` | `apps/pos-web-e2e/playwright.config.ts` |
| `apps/order-web-e2e/src/*.spec.ts` | staging order-web, `https://gatherloop-order-preview.vercel.app` | `apps/order-web-e2e/playwright.config.ts` |

`apps/pos-mobile-e2e` is still the unmodified Nx Playwright scaffold (all three browsers, no
CI wiring) and is not run in CI or covered by this skill — see the `pos-mobile` note in §8 of
`docs/plan-claude-md-and-skills.md` before adding real specs there.

## 2. Seeding data: generated clients only

Seed and clean up through the **generated `@gatherloop-pos/api-contract` clients and types** —
never a hand-written request or response type. When the contract changes, `tsc` flags every
spec that needs updating.

```ts
import { test, expect } from './fixtures';
import { Category, categoryCreate, categoryDeleteById } from '@gatherloop-pos/api-contract';

let category: Category;
test.beforeAll(async () => {
  category = (await categoryCreate({ name: CATEGORY_NAME, station: 'NONE' })).data;
});
test.afterAll(async () => {
  await categoryDeleteById(category.id).catch(() => {
    // Ignore — may already be gone
  });
});
```

- **Import `test`/`expect` from `./fixtures`, not `@playwright/test`.** Its worker-scoped auto
  fixture points `axiosInstance` at `<baseURL>/api` (the app's rewrite to the API), logs in once
  with `authLogin`, and sets the `Bearer` token — without it every generated call fails with
  `Invalid URL`. Import `type Page` etc. from `@playwright/test` separately. A spec that needs
  its own fixtures extends this `test`, not Playwright's (see `table-ordering.spec.ts`).
- Responses keep the API's envelope: `(await xCreate(...)).data`.
- Required fields are required — `station` on categories, `status` on products, `isPaymentTarget`
  on wallets, `floorNumber` on tables. There are no silent defaults.
- An expected API failure is asserted on the fixture's one-line error, e.g.
  `await expect(transactionPayById(...)).rejects.toThrow(/ failed: 400 /)`.
- pos-web-e2e's `utils/guestOrder.ts` (`checkoutGuestOrder`) is the one composed helper: the guest cart flow
  (`cartUpdateTable` → `cartItemCreate` → `paymentCheckout`) for a `source='order'` transaction,
  which the staff `/transactions` endpoint cannot create.
- Both e2e tsconfigs are `strict` — without it the generated react-query hooks pulled in by the
  barrel fail to typecheck. Both `e2e` targets depend on `api-contract:generate:ts`, so codegen
  runs first on a fresh checkout.

Other helpers in `src/utils/`: `selectors.ts` (role/label-based locators, grouped by
screen/component), `credentials.ts`, `db.ts`, `dokuStub.ts` (order-web-e2e adds
`fonnteStub.ts` and the env-gate helpers below).

## 3. Environment and auth (pos-web-e2e)

`apps/pos-web-e2e/.env` (gitignored, loaded by Nx) needs `E2E_USERNAME`/`E2E_PASSWORD` — a
staff account on the target environment. There is no fallback; `utils/credentials.ts` throws.
`global-setup.ts` logs in through the UI once and saves `src/.auth/storageState.json`, which
every project except `chromium-no-auth` reuses, so specs start authenticated.

Specs that depend on infrastructure staging does not expose skip themselves unless configured:

- `transactions.kdsNotifications.spec.ts` needs `DB_*` (reads `kds_notifications` with the
  `mysql` CLI — there is no endpoint by design).
- `transactions.fulfillment.spec.ts` needs `DOKU_STUB_URL` (marks the order paid through
  `apps/api/cmd/dokustub`).

The staff account must stay **Super Admin**: specs seed data in every module, and `roles.spec.ts`
manages roles and users. That spec logs its restricted user in through a second browser context,
and each run leaves one deactivated `e2e-role-<timestamp>` user, since users are never hard-deleted.

Project routing:

- A spec that must run **unauthenticated** goes in `auth.spec.ts` — that filename routes it to
  `chromium-no-auth`, which starts from an empty storage state.
- A **mobile-viewport** spec is named `*.mobile.spec.ts` **and** listed in both the `chromium`
  project's `testIgnore` and the `mobile-chromium` project's `testMatch` — routing is
  config-driven, not inferred from the suffix.

## 3b. Environment (order-web-e2e)

`order-web-e2e` has no `global-setup.ts` or storage state: the customer app it drives is
anonymous by design; the fixture's staff login is used only for seeding. `apps/order-web-e2e/.env`
needs `E2E_USERNAME`/`E2E_PASSWORD` and `ORDER_PAYMENT_WALLET_ID` (must equal the target API's
secret of the same name; CI reads it from the `staging` environment). Tests that need what staging
lacks skip themselves unless configured (see `.env.example`):

| Env | Unlocks |
|---|---|
| `E2E_WHATSAPP_NUMBER` | every test that submits a checkout — staging's API checks the number against real Fonnte |
| `E2E_CASH_PAYMENT_ENABLED=true` | cash-at-counter tests; the target must be built with `NEXT_PUBLIC_ORDER_CASH_PAYMENT_ENABLED=true` |
| `DOKU_STUB_URL` | tests that mark a QRIS payment paid through `apps/api/cmd/dokustub` |
| `FONNTE_STUB_URL` | `whatsappNumberValidation.spec.ts` (asserts on the stub's call counter) |
| `DB_*` | `orderWhatsapp.spec.ts` (reads the notification row) |

Gate a test with `test.skip(!isXConfigured, reason)` from the matching `utils/` module, per test
where only some tests need it.

## 4. Run it locally

```sh
npx playwright install chromium   # once
npx nx run pos-web-e2e:e2e        # against staging; nothing to start locally
npx nx run order-web-e2e:e2e      # same
```

The suite writes real rows to the staging database, prefixed `E2E … <timestamp>`. Specs delete
what they create, but paid transactions cannot be deleted and a failed run leaves rows behind.

**Testing unmerged UI changes:** staging serves what is deployed from `main`, so a UI fix is only
visible there after merge. To run against your branch, build pos-web pointed at the staging API
and serve it — the committed `apps/pos-web/.env.local` points at `localhost:8000`, so override at
build time:

```sh
export NEXT_PUBLIC_API_BASE_URL=https://api-staging.188-166-250-3.sslip.io
export API_INTERNAL_BASE_URL=$NEXT_PUBLIC_API_BASE_URL
npx nx run pos-web:build && (cd apps/pos-web && npx next start -p 3000)
BASE_URL=http://localhost:3000 npx nx run pos-web-e2e:e2e
```

order-web works the same way with `order-web:build` and `order-web-e2e`.

Prefer a production build to `next dev`: dev compiles each page on first hit and blows the 15 s
`navigationTimeout`. Both configs are Chromium-only unless `FULL_BROWSER_MATRIX` is set.

## 5. Gotchas

- **Use `localhost`, never `127.0.0.1`, in `BASE_URL`.** The API stamps the session cookie with
  `Domain=<the request's Origin host>` (`GetOriginDomain` in
  `apps/api/presentation/restapi/base_transformers.go`), and browsers reject a bare-IP `Domain`,
  so against `127.0.0.1` the cookie is silently dropped and global setup times out.
- **A `BASE_URL` left in either suite's `.env` silently wins** over the staging default — if
  login times out against `localhost:3000`, check there first.
- **Both apps default to port 3000** — run one local suite at a time.
- **Marking a QRIS payment paid needs `apps/api/cmd/dokustub`**, a stand-in for DOKU's sandbox,
  behind the target API. Drive it through `utils/dokuStub.ts` (`markPaid(partnerReferenceNo)`
  POSTs to the stub's `/_stub/pay`) with `DOKU_STUB_URL` set.
- **Each Playwright test gets a fresh browser context**, so an order-web spec that builds one
  guest cart across tests must share a context (worker-scoped fixture in `table-ordering.spec.ts`),
  and must await the cart write's response before the test ends or the closing page aborts it.
- **The jest `tamagui` mock is not the browser.** react-native-web ignores
  `accessibilityState`, so state that must reach the DOM (`aria-checked`, …) has to be set as an
  `aria-*` prop — a unit test passing on the mock proves nothing about the rendered attribute.
- **`pos-mobile-e2e` is not run in CI** and is still the stock Nx scaffold — do not treat it as
  a reference for either suite's conventions.
- On a failed CI run, the Playwright HTML report is uploaded as `playwright-report-<project>`.

## 6. Verify

```sh
npx tsc -p apps/pos-web-e2e/tsconfig.json --noEmit   # or apps/order-web-e2e
npx nx run pos-web-e2e:e2e      # or order-web-e2e:e2e
```
