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
  expiry, so access stored in them could never be withdrawn.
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

## Phased plan

Each phase is one commit. Nobody has a restricted role until phase 7, so every phase can ship on its
own.

| Phase | Scope | Acceptance check |
| --- | --- | --- |
| 1 | Role tables, permission catalogue, role and permissions in `GET /profile` | Existing users report full access |
| 2 | Permission required on every authenticated route | A role with no permissions gets 403 everywhere |
| 3 | Role and user management endpoints | Only a super admin can call them |
| 4 | Page and sidebar access in the POS | A blocked module is hidden and its URL redirects |
| 5 | Action access in the POS | Products is visible without a way to create one |
| 6 | Roles page | A super admin edits a role's access |
| 7 | Users page | A super admin moves a user to a restricted role |
| 8 | End-to-end spec, docs site, contributor docs | The new spec passes |

## Risks

- **Wallet balances.** `/wallets` returns balances, so a cashier's session can read them through the
  API even when the Wallets page is hidden.
- **A lookup missing from the table above** would break a page for a restricted role. Phase 5 is
  checked by completing a sale without product access.

## Rollout Notes

- Run migration `000053` before deploying the API. Deployments do not run migrations, and the new
  API fails without the new tables. The previous API works with them.
- Deploy the API before the POS apps.
- Keep the end-to-end test account on Super Admin. KDS tablet accounts need `kds_device` access.

## Out of Scope

- Several roles per user, and per-user exceptions.
- Token expiry. Resetting a password does not end open sessions; deactivating the user does.
