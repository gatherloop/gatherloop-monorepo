# PRD: Shared Product Materials and a Recipes Page

Materials are attached to variants only. Variants of one product share almost the same recipe:
"Es Kopi Susu Original", "Es Kopi Susu Vanilla" and "Es Kopi Susu Banana" differ only by a
syrup. So staff enter the same coffee, milk and sugar three times, and a recipe change has to
be made on every variant.

This document lets a product carry the materials that all its variants share. A variant then
lists only what is unique to it, and it can override the amount of a shared material. It also
adds a read-only Recipes page in POS, where a barista can look up any variant's full recipe
without opening the product and variant forms.

## Problem Statement

Each variant owns its rows in `variant_materials` (`apps/api/data/mysql/migrations/000001_initial_schema.up.sql`,
`domain.VariantMaterial` in `apps/api/domain/variant_entity.go`). `products` has no material
relation. Everything that reads materials reads them from the variant:

- **Food cost on payment.** `PaymentService` sums `item.Variant.Materials` × `Material.Price`
  into `foodCost` and stores `TotalIncome` (`apps/api/domain/payment_service.go`).
- **Weekly usage.** `GetMaterialsWeeklyUsage` joins `variant_materials` to `transaction_items`
  (`apps/api/data/mysql/material_repo_port.go`). It feeds the material list, the stock checks and the purchase list.
- **Cost and margin in the variant form.** These are computed live from the form's `materials` field array
  (`libs/ui/src/presentation/views/components/variants/VariantFormView.tsx`).

The material list is edited in the variant form's Materials tab, one variant at a time.

### Root cause

The recipe is modelled one level too low. The shared part belongs to the product, and only the
difference belongs to the variant. The product already has a shared `recipe` text field next to
the variant's own `recipe`, so the materials list is the part that lacks a product level.

Baristas have the same problem from the other side. The only place a variant's materials appear
is the variant edit form, which sits behind the product form and shows prices and edit controls.

## Alternatives Considered

### Option A: Product materials, with variant materials adding to or overriding them

- ✅ Shared materials are entered once, and a change to the shared recipe is one edit.
- ✅ A size variant ("Large", more milk) lists milk with its own amount, and every other variant
  keeps inheriting the product amount.
- ✅ The effective list is derived in one place and nothing is copied. Existing consumers switch
  from `Materials` to the effective list.

### Option B: Product materials, variant materials purely additive

- ✅ Simplest rule: effective = product + variant.
- ❌ A size variant can't change a shared amount. Listing milk again adds a second portion of
  milk, which is easy to get wrong without noticing.

### Option C: A "copy materials from another variant" button

- ✅ No schema change.
- ❌ It saves typing once but not on update. Adding sugar still means editing every variant, which
  is half of the request.

### Option D: Reusable "recipe templates" assigned to variants

- ✅ Recipes could be shared across products (e.g. one espresso base for many drinks).
- ❌ It adds a new entity and a new screen for a need nobody has raised. Option A can grow into
  this later.

### Recommended

**Option A.**

## Proposed Solution

- **FR-1** A product has a list of materials (`product_materials`: material and amount), edited in
  a new Materials tab on the POS product form.
- **FR-2** A variant's **effective materials** are the product's materials, plus the variant's
  own. When both list the same material, the variant's amount replaces the product's for that variant.
- **FR-3** Food cost on payment and the weekly material usage are computed from effective
  materials.
- **FR-4** The variant form's Materials tab shows the product's materials read-only as "From
  product", above the editable variant-specific list. A variant row for a material that is on the
  product is shown as overriding it. Cost and margin use effective materials.
- **FR-5** A one-off migration moves materials that every live variant of a product shares to the
  product, so existing products benefit without anyone editing them (D4).
- **FR-6** A **Recipes** page in POS (`/recipes`) lists all non-deleted variants of live purchase
  products with a search box that matches variant and product names (D8, D11). It shows no prices
  or edit actions.
- **FR-7** A recipe detail page (`/recipes/[variantId]`) shows the variant's effective materials
  with name, amount and unit. Each row is tagged _Product_, _Variant_ or _Overrides product_. Below
  the materials it shows the product's recipe text, then the variant's.

## Design decisions

- **D1: The override is keyed by material id.** Effective materials start from the product's rows.
  Any product row whose material appears in the variant's rows is dropped, and then all the
  variant's rows are appended. The rule lives in one Go method, `Variant.EffectiveMaterials()`,
  and is mirrored by one pure UI helper, `getEffectiveMaterials`, because the variant form computes
  it live while unsaved.
  _Alternative rejected:_ summing duplicate amounts (Option B).
- **D2: `Variant.materials` keeps meaning the variant's own rows.** A new read-only
  `Variant.effectiveMaterials` carries the merged list. The variant form needs the own rows to edit,
  and every other client reads the merged list without re-implementing D1.
- **D3: `ProductRequest.materials` is optional and `Product.materials` is required.** Older POS
  builds and the e2e seeds keep working. A product update that omits `materials` (`nil` after
  decoding) leaves the product's materials untouched. Only an explicit empty array clears them.
- **D4: The data migration moves only exact consensus.** For each product with at least two live
  variants, a material moves to the product when every live variant has exactly one row for it with
  the same amount. It is then deleted from those variants. Effective materials are therefore
  identical before and after for every live variant, so food cost doesn't change. A material that
  some live variants lack, or have in different amounts, stays where it is. Single-variant products
  are left alone. Deleted variants don't count towards consensus, so one that lacked a moved
  material now inherits it. Deleted variants can't be sold, so this only shifts weekly usage for
  transactions in the last 14 days on variants deleted within that window. Accepted in review.
  _Alternative rejected:_ requiring deleted variants to agree too. It keeps every total exact,
  but one deleted variant with an old recipe would block moving that material for its whole product.
  _Alternative rejected:_ moving the most common amount and adding variant overrides for the
  others. It is more aggressive and gives the same totals, but it rewrites rows the operator never
  thought of as shared.
- **D5: The migration is reversible.** down copies each product material back into every live
  variant that has no row for that material, then empties `product_materials`. This restores the
  pre-migration effective lists, though not the original row ids.
- **D6: The move ships in the same phase as the consumers that read product materials (P2).** If
  the move shipped first, food cost and weekly usage would drop for every moved material until the
  consumers caught up.
- **D7: The Recipes page reuses `GET /variants` and `GET /variants/{variantId}`.** It adds
  no endpoint. The list query also matches `products.name`, so "kopi susu" finds every Es Kopi Susu
  variant whatever the variant is named.
- **D8: The Recipes page shows all non-deleted variants, drafts and unavailable included.** Baristas
  learn a new menu item before it is published. Narrowed by D11.
- **D9: The public API exposes neither materials nor effective materials.** `public_transformer.go`
  already blanks `Variant.materials`. It also blanks `effectiveMaterials` and `Product.materials`.
- **D10: `effectiveMaterials` has its own `EffectiveMaterial` schema (refines D2).** Its fields are
  `materialId`, `material`, `amount` and `source`, which is one of `product`, `variant` or `override`.
  An inherited row has no `variant_materials` id to report, so reusing `VariantMaterial` would mean
  inventing one. `source` is exactly what the Recipes page tags each row with (FR-7), so the client
  does not re-derive D1.
- **D11: Variants of deleted products are never listed, and the Recipes page hides rentals (settled
  in review, narrows D8).** Deleting a product only sets `products.deleted_at`; its variants stay
  live, so on a copy of production 42 of 113 live variants belonged to deleted products.
  `GET /variants` now joins only live products, for every caller, because a deleted product's
  variant can be neither sold nor tagged. Rentals are excluded on the Recipes page only, through a new
  optional `saleType` filter on `GET /variants` (the same `SaleType` parameter `GET /products`
  takes): a board-game rental has no recipe to read. Other variant lists keep showing rentals.
  _Alternative rejected:_ soft-deleting a product's variants when the product is deleted. It fixes
  new deletions but not the 42 existing rows without a data migration, and it changes delete
  behaviour this PRD does not own.

## Phased plan

| Phase | Title                                   | Files                                                                                                                                                                                                                                         | Acceptance                                                                                                                         |
| ----- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| P1    | Product materials CRUD                  | migration `000050_create_product_materials`, `api.yaml`, `domain/product_entity.go`, `data/mysql/product_entity.go`, `_transformer.go`, `product_repo_port.go`, `presentation/restapi/product_transformer.go`, `public_transformer.go`, tests | `npx nx run api:test`, migrate up/down locally                                                                                     |
| P2    | Effective materials and data move       | `domain/variant_entity.go`, `payment_service.go`, `material_repo_port.go`, the variant, transaction and rental repo preloads, `restapi/variant_transformer.go`, migration `000051_move_shared_variant_materials_to_products`, tests           | `npx nx run api:test`. On a copy of production data, effective materials and weekly usage are equal before and after the migration |
| P3    | POS product form Materials tab          | `domain/entities/Product.ts`, `data/api/product.transformer.ts`, mocks, `productCreate`/`productUpdate` use cases, `ProductFormView.tsx`, a shared material field-array component, product handlers, tests, stories                           | `npx nx run ui:test`, local pos-web                                                                                                |
| P4    | Inherited materials on the variant form | `domain/entities/Variant.ts` (`getEffectiveMaterials`), `data/api/variant.transformer.ts`, `VariantFormView.tsx`, variant handlers, tests, stories                                                                                            | `npx nx run ui:test`, local pos-web                                                                                                |
| P5    | Recipes list page                       | `variant_repo_port.go` (product-name search), `recipeList` use case, `RecipeListHandler`, `RecipeListScreen`, `apps/pos-web/pages/recipes/index.tsx`, sidebar, tests, stories                                                                 | `npx nx run api:test ui:test`, local pos-web                                                                                       |
| P6    | Recipe detail page                      | `recipeDetail` use case, `RecipeDetailHandler`, `RecipeDetailScreen`, `pages/recipes/[variantId].tsx`, tests, stories                                                                                                                         | `npx nx run ui:test`, local pos-web                                                                                                |
| P7    | Docs site                               | `docs-site/catalog/products.md`, `variants.md`, a new Recipes page, sidebar                                                                                                                                                                   | `npx nx run docs-site:build`                                                                                                       |

## Risks

- **R1: The migration misjudges what is shared.** This is limited by D4 (exact consensus only) and
  checked in P2 by comparing every variant's effective list before and after on a copy of
  production data. It is reversible by D5.
- **R2: A product-material edit silently changes every variant's cost.** That is the point of the
  feature. P4 shows inherited rows in the variant form, so the effect is visible.
- **R3: An omitted `materials` field in a product update wipes product materials.** Guarded by D3
  and pinned by a repository test in P1.

## Out of Scope

- Recipe templates shared across products (Option D).
- Scaling a recipe by quantity on the Recipes page.
- The order app. Materials stay internal (D9).
- Food cost ignoring `transaction_items.amount` (quantity) in `PaymentService`. This bug predates
  this work and is tracked separately.
