# Product Variants

## What it does

A variant is the thing that's actually sold: one concrete combination of a [product's](/catalog/products) option values — "Iced Latte, Large" — with its own price and, critically, its own **bill of materials**: a list of [materials](/catalog/materials) and the quantity of each one consumed whenever this variant is sold. Staff build the bill of materials right there on the variant form, picking a material and entering an amount for each ingredient, and the screen shows the resulting **food cost** and **food cost percentage** update live as it's edited.

Most of a variant's bill of materials usually comes from its product. A product's [shared materials](/catalog/products) are inherited by every variant, so the variant form only needs what this variant adds — the vanilla syrup on "Es Kopi Susu Vanilla," nothing at all on "Original." The Materials tab shows the inherited ones in a read-only **From Product** section above the variant's own list, so the whole recipe is visible in one place.

A variant also has its own **recipe** field — separate from the bill of materials above. Where the bill of materials is *what gets consumed* (for costing and stock), the recipe is *how to make it*: free-form Markdown preparation steps, edited in the variant form's "Recipe" tab. It's staff-only and is never returned by any public API response, so it never reaches the table-ordering app. The variant's plain-text **description**, by contrast, is what a customer *does* see — see [Products](/catalog/products) for the full description/recipe split.

For rental products, a variant looks a little different: instead of one flat price, it carries a table of **pricing tiers** (price by duration) — the mechanism behind [board-game rental](/sales/rentals) pricing.

## Why it matters

This is the bill-of-materials-to-price link that makes the catalog's numbers trustworthy instead of guessed. Every material has a known cost; a variant's bill of materials says exactly how much of each material one sale consumes; multiply and sum, and the system tells staff the true cost of making that Large Iced Latte *before* it's ever sold, sitting right next to the price they're about to set. A manager can see immediately whether "Large" is priced with a healthy margin or is quietly losing money on milk, without exporting anything to a spreadsheet — and that same bill of materials is what [material usage](/catalog/materials) and restocking are calculated from later.

Keeping the recipe (preparation steps) separate from the description matters just as much: before this split, staff wrote prep notes into the description field a customer would eventually see on their phone — the recipe field gives that text a home that's guaranteed staff-only.

## Screenshot

![Product Variants screenshot](/screenshots/variants.png)

## Key capabilities

- **One variant per option combination** — belongs to a single product and picks exactly one value for each of that product's options.
- **Inherited plus own materials** — a variant's full bill of materials is its product's shared materials plus the materials listed on the variant. The inherited ones appear read-only under "From Product"; they're edited on the product.
- **Override by listing the same material** — if a variant lists a material the product already shares, the variant's amount replaces the shared amount for that variant only. The inherited row is struck through and marked "Overridden on this variant", and it's counted once, at the variant's amount. This is how a size variant uses more milk without copying the rest of the recipe.
- **Bill of materials = materials + amounts** — each line references a material and an amount, in that material's own costing unit (e.g. grams), so no unit conversion is needed at costing time.
- **Live food cost math** — Total Food Cost is the sum of `material price × amount` across the full bill of materials, inherited lines included and overrides applied; Food Cost % is that total divided by the variant's price. Both recalculate as the list is edited, before saving. The same full list is what's costed when the variant is sold.
- **Recipe (staff-only, Markdown)** — free-text preparation steps, separate from both the bill of materials (costing) and the description (customer-facing). Edited in its own tab; never exposed publicly.
- **Flat price for purchase items** — a `purchase`-type variant must have a price greater than zero and cannot carry pricing tiers.
- **Pricing tiers for rentals** — a `rental`-type variant instead defines one or more tiers (duration → price) with strictly increasing durations; its own flat price is always zero. See [Board-game Rentals](/sales/rentals) for how a single tier becomes a flat "All Day" rate and multiple tiers become hourly step pricing.
- **Nested management** — variants are created, edited, and deleted from inside their parent product's screen rather than a standalone catalog section.

## For engineers

- Screens/components: `libs/ui/src/presentation/components/variants/VariantFormView.tsx` (bill-of-materials UI, live cost math, pricing tier editor, and the "Recipe" tab holding the Markdown preparation-notes field)
- Entity: `libs/ui/src/domain/entities/Variant.ts`
- Backend: `apps/api/domain/variant_entity.go`, `variant_usecase.go` (`validateVariantForSaleType`)
- `recipe` column and public-transformer strip: `apps/api/presentation/restapi/variant_transformer.go` (`ToApiVariant` vs. `ToPublicApiVariant`), migration `000022_add_product_variant_recipe`
- Inherited materials: the merge rule lives in one place per side — `Variant.EffectiveMaterials()` in `apps/api/domain/variant_entity.go` (returned read-only as `effectiveMaterials`, and used for food cost on payment and for material weekly usage) and `getEffectiveMaterials` in `libs/ui/src/domain/entities/Variant.ts`. The "From Product" section is `libs/ui/src/presentation/views/components/variants/VariantInheritedMaterials.tsx`. Migration `000051_move_shared_variant_materials_to_products` moved materials that every live variant of a product had with the same amount onto the product. Design in `docs/prd-product-materials.md`
- Related: [Recipes](/catalog/recipes) for the read-only view baristas use, and [Materials](/catalog/materials) for where bill-of-materials costs come from. This per-item Food Cost % *is* the product's cost/profit picture — it's calculated fresh here, live, rather than in a separate report.
