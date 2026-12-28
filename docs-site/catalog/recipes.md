# Recipes

## What it does

Recipes is a read-only page for the people making the drinks. It lists every menu [variant](/catalog/variants) — drafts and unavailable ones included, board-game rentals and variants of deleted products left out — with a search box that matches either the product or the variant name, so typing "kopi susu" finds every Es Kopi Susu variant at once. There are no prices and no edit buttons.

Tapping a variant opens its full recipe: the product and variant names with their option values, then every material with its amount in large type, then the product's preparation notes followed by the variant's own. Each material is tagged with where it comes from:

- **Product** — a [shared material](/catalog/products) the variant inherits as is.
- **Variant** — a material only this variant uses, like the syrup in a Vanilla.
- **Overrides product** — a shared material this variant uses in a different amount, like the extra milk in a Large. Only the variant's amount is shown.

## Why it matters

A barista making a Large Es Kopi Susu shouldn't have to open the product, read its shared materials, then open the variant and work out which amounts it changes. Before this page, the full recipe only existed in someone's head or as a sum across two edit forms, both one tap away from accidentally changing a price.

Recipes puts the answer on one screen, worked out by the same rule the system uses for food cost and stock usage — so what the barista reads is exactly what the cafe is costing. Including drafts means staff can practise a new menu item before it goes on sale.

## Key capabilities

- **Every menu variant, one list** — all non-deleted variants of non-deleted purchase products, regardless of draft status or availability, sorted by product name and then variant name so each product's variants sit together, paginated, with the product name and option values on each row. Rentals have no recipe, so they're left out.
- **Search by product or variant name** — one box covers both, so a product name finds all of its variants.
- **Full recipe on one screen** — inherited and variant-only materials merged, overrides applied, each listed once with its amount and unit.
- **Source tags** — Product, Variant, or Overrides product on every material, so it's clear what to change and where.
- **Both preparation notes** — the product recipe, then the variant recipe, rendered from their Markdown. Empty sections are hidden.
- **Read-only, price-free** — nothing on these pages can change the catalog, and nothing shows a price or a cost.

## For engineers

- Pages: `apps/pos-web/src/pages/recipes/index.tsx`, `apps/pos-web/src/pages/recipes/[variantId].tsx` (and the `recipes` routes in `apps/pos-mobile/src/app/App.tsx`); sidebar entry in `libs/ui/src/presentation/views/components/base/Sidebar/Sidebar.state.tsx`
- List: `RecipeListScreen.tsx` / `RecipeListHandler.tsx`, reusing `VariantListUsecase` unchanged
- Detail: `RecipeDetailScreen.tsx` / `RecipeDetailHandler.tsx`, `libs/ui/src/domain/usecases/recipeDetail.ts`; materials merged by `getEffectiveMaterials` in `libs/ui/src/domain/entities/Variant.ts`
- Backend: `GetVariantList` in `apps/api/data/mysql/variant_repo_port.go` joins only live `products` (so no variant of a deleted product is ever listed), matches the query against `variants.name` or `products.name`, and takes an optional `saleType`, which the Recipes page sets to `purchase`. The total counts the same matches
- Design: `docs/prd-product-materials.md`
