# PRD: Role-Based Access Control for the POS

## Problem Statement

Every logged-in POS user can open every page and perform every action. A cashier can delete a
wallet, edit a budget or change product prices.

- **The API only checks that someone is logged in.** `CheckAuth`
  (`apps/api/presentation/restapi/base_middlewares.go`) validates the JWT and passes the request
  on. Over 100 routes are wrapped in it and none asks who the user is.
- **Users have no role.** `users` holds a username, name and password. Users can only be added
  directly in the database.
- **The POS shows everything.** `Sidebar.state.tsx` lists every module for everyone, and each page
  in `apps/pos-web/src/pages` checks only that an `Authorization` cookie exists.

## Alternatives Considered

### Option A: Fixed roles checked in code (`if role == "cashier"`)

- ❌ Changing what a cashier can do needs a deployment.
- ❌ Cannot express "Products, but not create product" without another hardcoded role.

### Option B: A list of blocked permissions per role

- ✅ Matches how the request is phrased: "block create product".
- ❌ Every new feature is open to every role until someone remembers to block it.

### Option C: A list of allowed permissions per role (**Recommended**)

- ✅ Expresses both a blocked module and a blocked feature.
- ✅ New features stay closed to custom roles until granted.
- ✅ The super admin edits access without a deployment.

## Proposed Solution

- **FR-1** Each user has exactly one role. A role holds a list of allowed permissions.
- **FR-2** Removing a module's `view` blocks the whole module. Removing one action blocks only that
  action.
- **FR-3** A super admin can create, rename, delete and change the access of roles.
- **FR-4** A super admin can create users, assign their role, reset their password and deactivate
  them.
- **FR-5** No other role can manage roles or users, including its own.
- **FR-6** Blocked modules and actions are hidden in the POS and rejected by the API.

### Permission catalogue

`PermissionModules` in `apps/api/domain/role_entity.go` is the source of truth. The `Permission`
enum in `libs/api-contract/src/api.yaml` mirrors it, and `profile_transformer_test.go` fails when
they differ.

| Module | Actions |
| --- | --- |
| dashboard | view |
| transaction | view, create, update, delete, pay, unpay, complete, uncomplete, verify |
| rental | view, checkin, checkout, delete |
| product | view, create, update, delete |
| recipe | view |
| category, coupon, ticket, material, supplier, stock_check, expense, budget | view, create, update, delete |
| tag | view, create, update, delete, assign |
| table | view, create, update, delete, regenerate_code |
| calculation | view, create, update, delete, complete |
| wallet | view, create, update, delete, transfer |
| availability | view, update |
| kds_device | view, manage |

### Lookup endpoints

Some modules are needed by pages of other modules. These `GET` endpoints accept any one of several
permissions:

| Endpoint | Also allowed for |
| --- | --- |
| `/products`, `/variants` | transaction create/update, rental checkin; variants also recipe view, tag assign |
| `/wallets` | transaction view, expense view, calculation create/update |
| `/coupons` | transaction create/update |
| `/tickets` | rental checkin |
| `/budgets` | dashboard view, expense view |
| `/categories`, `/tags` | product create/update |
| `/materials` | product create/update, stock check create/update |
| `/suppliers` | material create/update |

## Design decisions

- **D1: Super Admin is a flag on the role, not a set of permissions.** It always has full access,
  including features added later, and it cannot be edited or deleted.
- **D2: Managing roles and users is not a permission.** It requires the super admin flag, so it can
  never be granted to another role by mistake.
- **D3: The API enforces access; the POS only hides.** A hidden button is not a control.
- **D4: Access is read from the database on each request, not stored in the JWT.** Tokens have no
  expiry, so access stored in them could never be withdrawn. **Superseded by D12 from phase 4**, once
  tokens expire.
- **D5: Every action needs its module's `view`.** The API adds it when a role is saved.
- **D6: Variants belong to `product`.** Adding, editing or deleting a variant needs
  `product.update`.
- **D7: The purchase list belongs to `stock_check`** and needs `stock_check.view`.
- **D8: Every existing user becomes Super Admin** in migration `000053`, so nobody loses access on
  release.
- **D9: The last active super admin cannot be demoted or deactivated.**
- **D10: Unknown stored permissions are ignored**, so retiring one needs no data cleanup.
- **D11: The catalogue lives only in Go; there is no `permissions` table.** Each route names its
  permission in code, so a row added only in the database would block nothing. Saving a role
  rejects any permission outside `PermissionModules`. **Alternative rejected:** a `permissions`
  table with a foreign key also catches typos in manual SQL, but every new permission would need a
  migration as well as a code change.
- **D12: Access tokens last 10 minutes and carry the permissions.** Refreshing re-reads the user, so
  a role change or deactivation applies within 10 minutes. Managing roles and users still checks the
  database, so a demoted super admin loses that at once.
- **D13: The refresh token is a random value stored only as a SHA-256 hash.** It lasts 30 days,
  extended on each use, and can be revoked. A leaked database does not leak sessions.
- **D14: The refresh token is not replaced on each use.** Several tabs and server-rendered pages
  refresh at the same time. **Alternative rejected:** replacing it each time detects a stolen token,
  but logs out whichever request arrives second.
- **D15: Web scripts never see the refresh token.** It travels in an HttpOnly cookie. The mobile apps
  ask for it at login with `includeRefreshToken` and send it back as `X-Refresh-Token`.
- **D16: `UserInfo` is a readable cookie for display only.** The API never reads it, so editing it
  reveals buttons but grants nothing.
- **D17: A role assigned to an active user cannot be deleted.** Deactivated users do not block it;
  migration `000055` clears their role instead.
- **D18: Resetting a password or deactivating a user revokes all their refresh tokens.** Passwords
  are 8 to 72 characters, bcrypt's limit, and are never returned.
- **D19: Usernames of deactivated users stay taken**, so past activity cannot be mistaken for a new
  person's.
- **D20: Page access is checked around the page, not inside it.** `withPageAccess` on web and
  `PageAccess` on mobile name the permission where the page is registered, so a blocked page never
  loads its data. A blocked home page moves on to the first page the user can open.
- **D21: Without readable user info nothing is hidden.** The API still rejects the request, and a
  rejected web page load shows the "no access" page.
- **D22: A handler passes an action to its screen only when the role allows it.** The screen hides
  any control whose action is missing, so views need no knowledge of permissions. Without `update`,
  a row does not open its edit page; a transaction opens its details instead.
- **D23: A sale can be created without `transaction.pay`.** The payment step is skipped and the
  transaction stays unpaid for someone who can take payment.
- **D24: Super admin pages use the requirement `super_admin`, which is not a permission.** The page
  and sidebar checks accept it, but it is missing from the catalogue, so no role can be granted it.
- **D25: Any action in the role form turns on `view`, and removing `view` clears the module.** The
  form shows what the API will save, instead of the API adding `view` afterwards.
- **D26: Resetting a password is a separate form on the user's page.** Saving a name or role never
  touches the password.
- **D27: The Users page offers no "Deactivate" on your own account.** There is no way to reactivate a
  user yet, so a slip would lock you out. The API still allows it unless you are the last super admin.

## Phased plan

Each phase is one commit. Nobody has a restricted role until phase 9, so every phase can ship on its
own.

| Phase | Scope | Acceptance check |
| --- | --- | --- |
| 1 | Role tables, permission catalogue, role and permissions in `GET /profile` | Existing users report full access |
| 2 | Permission required on every authenticated route | A role with no permissions gets 403 everywhere |
| 3 | Refresh tokens in the API; access tokens do not expire yet | A refresh issues a new token until logout |
| 4 | Clients refresh; access tokens expire and carry permissions | Users stay logged in past 10 minutes |
| 5 | Role and user management endpoints | Only a super admin can call them |
| 6 | Page and sidebar access in the POS | A blocked module is hidden and its URL redirects |
| 7 | Action access in the POS | Products is visible without a way to create one |
| 8 | Roles page | A super admin edits a role's access |
| 9 | Users page | A super admin moves a user to a restricted role |
| 10 | End-to-end spec, docs site, contributor docs | The new spec passes |

## Risks

- **Wallet balances.** `/wallets` returns balances, so a cashier's session can read them through the
  API even when the Wallets page is hidden.
- **A lookup missing from the table above** would break a page for a restricted role. Phase 7 is
  checked by completing a sale without product access.

## Rollout Notes

- Run migrations `000053` to `000055` before deploying the API. Deployments do not run migrations,
  and the new API fails without the new tables. The previous API works with them.
- Release phases 1 to 3 of the API first. Then release `pos-web` and the mobile builds, which need
  `/auth/refresh`, and only then the phase 4 API, which starts expiring access tokens.
- Phase 4 asks for a new login once from anyone whose session has no refresh token. Older mobile and
  KDS builds need a new login every 10 minutes until they are updated.
- `ACCESS_TOKEN_LIFETIME_SECONDS` defaults to 600; a lower value makes expiry easy to test.
- Keep the end-to-end test account on Super Admin. KDS tablet accounts need `kds_device` access.

## Out of Scope

- Several roles per user, and per-user exceptions.
- Showing the name and username from `UserInfo` instead of `/profile`.
