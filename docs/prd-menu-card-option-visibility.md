# PRD: Show Product Options on the Order App's Menu Card

The order app's menu card shows a product's name and nothing about its options. A guest
looking for "Es Kopi Susu Gula Aren" sees a card reading "Es Kopi Susu" and has no way to
tell, without tapping every coffee, which product carries the Gula Aren option value.

This document adds a per-option switch that an admin sets in POS. Options with the switch
on are listed on the order app's product card as the option name followed by its values.

## Problem Statement

`MenuProductCard` (`libs/ui/src/presentation/views/components/menu/MenuProductCard.tsx`)
renders the thumbnail, name, tag badges, search-match chips, description and starting
price. `product.options` is already on the `Product` it receives, but nothing renders it.
Option values first appear in `OptionValueChipGroup`, inside the detail sheet the guest
opens by tapping the card.

Menu search can find a product by option value (`docs/prd-menu-search-option-values.md`),
but only a guest who already knows the value exists will search for it. A guest who is
browsing never finds out.

### Root cause

The card has no way of knowing which options are worth showing. "Rasa" (Original / Gula
Aren / Pandan) tells a guest which product to tap. "Suhu" (Panas / Dingin) is on almost every
drink and tells them nothing. Showing every option on every card would bury the useful ones,
so the choice belongs to the operator, per option.

## Alternatives Considered

### Option A: A per-option boolean, set in the POS product form

- ✅ The operator chooses per product: show "Rasa" on the latte and hide "Suhu".
- ✅ Turning every switch off hides all options, so no separate "hide all" control is needed.
- ✅ One column on `options`. It travels through the existing `Option` schema and the
  `FullSaveAssociations` upsert in `UpdateProductById`.

### Option B: Show every option on every card

- ✅ No schema change, no admin work.
- ❌ It puts "Suhu: Panas, Dingin" on every drink and makes every card taller. That is the
  noise the operator asked to switch off.

### Option C: A per-product "show options" switch

- ✅ Simpler form.
- ❌ All or nothing per product. It cannot show "Rasa" while hiding "Suhu" on the same latte,
  which is the example in the request.

### Recommended

**Option A.**

## Proposed Solution

- **FR-1** Every option has a `showOnMenuCard` boolean. It is stored as
  `options.show_on_menu_card` and returned on the `Option` schema by both `GET /products` and
  `GET /public/products`.
- **FR-2** In the POS product form's Options tab, each option card has a "Show on menu card"
  switch.
- **FR-3** The order app's product card lists each option whose switch is on: the option
  name, then its values as static pills.
- **FR-4** A product with every switch off shows no options on its card, so it looks the
  same as it does today.
- **FR-5** The POS Options tab shows a live preview of what the card will list. With nothing
  switched on, the preview says so.

## Design decisions

- **D1: Off by default.** The migration adds the column with `DEFAULT 0`, and an
  `OptionRequest` that omits the field saves `false`. The order app is unchanged until an
  operator switches an option on.
  *Alternative rejected:* on by default. That fixes discovery immediately, but it changes
  every card in one deploy and puts noise options like "Suhu" in front of guests before
  anyone has curated them.
- **D2: The flag is per option, not per option value.** The guest needs to see the set of
  choices. Hiding individual values would make the card disagree with the detail sheet.
- **D3: `showOnMenuCard` is required on the response `Option` and optional on
  `OptionRequest`.** Clients that do not send it (older POS builds, e2e seeds) keep working,
  and their options save as hidden.
- **D4: No new endpoint and no new screen prop.** `toProduct` passes `options` straight
  through (`libs/ui/src/data/api/product.transformer.ts`), and the card already receives the
  full `Product`.
- **D5: The values on the card are static text, not buttons.** The card stays a single press
  target that opens the detail sheet, which is where values are chosen. If an option has many
  values, the card shows the first six and a "+N" pill.
- **D6: A search match on a value the card already shows is highlighted where it is shown.**
  It is not repeated as a separate chip. Matches on hidden options keep the existing chip.
- **D7: No explicit per-option update after the upsert.** GORM's `Updates(&struct)` skips
  zero values on the parent row, but the `FullSaveAssociations` upsert writes
  `show_on_menu_card=VALUES(show_on_menu_card)` for every option, including `false`.
  `apps/api/data/mysql/option_show_on_menu_card_test.go` pins this.

## Phased plan

| Phase | Title | Files | Acceptance |
| --- | --- | --- | --- |
| P1 | Column, contract, Go mapping | migration `000049`, `api.yaml`, `domain/product_entity.go`, `data/mysql/product_entity.go` and `_transformer.go`, `presentation/restapi/product_transformer.go`, tests | `npx nx run api:test` |
| P2 | POS switch and card preview | `domain/entities/Product.ts`, `ProductFormView.tsx`, `menu/MenuOptionSummary.tsx`, mocks, stories, tests | `npx nx run ui:test`, Storybook |
| P3 | Order app product card | `MenuProductCard.tsx`, stories, `MenuListHandler.test.tsx` | `npx nx run ui:test`, local order app |
| P4 | Docs site and e2e | `docs-site/catalog/products.md`, `docs-site/sales/table-ordering.md`, `table-ordering.spec.ts` | `npx nx run docs-site:build`, local Playwright |

## Risks

- **R1: Existing products show nothing until someone curates them** (D1). This is intended.
  The docs-site page in P4 tells operators where the switch is.
- **R2: Card height grows with long value lists.** Capped by D5, and the description drops
  to one line when options are shown.

## Out of Scope

- `MenuHighlightEntryCard` and the tag-filtered view. Either can reuse `MenuOptionSummary`
  later.
- Marking sold-out values on the card. The detail sheet already does this.
