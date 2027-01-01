# Roles & Users

## What it does

Every person who logs in to the POS has one **role**, and the role decides what they can see and do. A role can block a whole module, such as Wallets, or a single action, such as creating a product.

**Super Admin** is built in and always has full access. Only super admins see **Users** and **Roles** under **Settings**, where they create roles, add users, and choose who gets which role.

## Why it matters

A cashier needs to take orders and payments, not edit prices or read wallet balances. The person counting stock needs materials and suppliers, not the sales figures. Giving everyone the same access means one wrong tap can change a price or delete a product, and it shows the cafe's finances to people who don't need them.

## Screenshots

![Editing the access of a role](/screenshots/roles.png)

![Users screenshot](/screenshots/users.png)

## Key capabilities

- **Block a module or one action** — each module has a switch for everything in it and a checkbox per action. Switching a module on allows all its actions, including delete; for view-only access, tick just **View**.
- **Blocked things disappear** — menu items, buttons, and row actions a role can't use are hidden. Opening a blocked page by its address shows "You don't have access to this page".
- **Checked on the server too** — a blocked action is refused even if someone gets around the screen.
- **Selling works without Products** — a cashier can pick items, use coupons, and take payment without access to the Products, Coupons, or Wallets pages.
- **Changes arrive within 10 minutes** — nobody has to log out. Losing super admin access to roles and users takes effect immediately.
- **Manage people** — add a user with a password of at least 8 characters, change their role, or reset a forgotten password. A reset logs them out everywhere within 10 minutes.
- **Deactivate instead of delete** — a deactivated user can't log in again and their username stays taken. This can't be undone from the POS.
- **Hard to lock yourself out** — the Super Admin role can't be changed, the last super admin can't be demoted or deactivated, and a role still in use can't be deleted.

### Example: a cashier

| Module | Allow |
|---|---|
| Transactions | View, Create, Pay |
| Rentals | View, Check in, Check out |

Leave everything else off. Add **Mark as ready** if the cashier also hands out orders. Tablets running the [kitchen display](/sales/kds) app need a user with **Kitchen Displays** access.

## For engineers

- Screens: `libs/ui/src/presentation/views/screens/pos/{Role,User}{List,Create,Update}Screen.tsx`
- Permission catalogue: `apps/api/domain/role_entity.go`, mirrored in `libs/ui/src/domain/entities/Permission.ts`; tests keep both equal to `libs/api-contract/src/api.yaml`
- API enforcement: `apps/api/presentation/restapi/auth_middleware.go`; each `*_route.go` names the permission it needs
- Page access: `apps/pos-web/src/utils/withPageAccess.ts` on web, `PageAccess` in `libs/ui/src/app/pos/PageAccess.tsx` on mobile
- Design doc: `docs/prd-rbac.md`
