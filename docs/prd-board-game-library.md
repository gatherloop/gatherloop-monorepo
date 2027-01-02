# PRD: Board Game Library

## Problem Statement

The cafe's board games exist in the POS only as rental products. A product has no player count,
playing time, minimum age or complexity, so neither customers nor game masters can look up which
game suits a group. A customer-facing catalog needs that data to exist first, and game masters need
a place to enter it.

## Alternatives Considered

### Option A: Add game fields to products

- ✅ No new pages.
- ❌ Every drink and snack would carry empty game fields.
- ❌ Games that are not rented out would still need a product and a price.

### Option B: A separate library (**Recommended**)

- ✅ Describes games without touching sales, rentals or pricing.
- ✅ Access can be given to game masters without access to products.
- ❌ A game that is also rented out is entered in both places.

## Proposed Solution

- **FR-1** Game masters manage game categories, such as "Adu Strategi" and "Adu Bohong".
- **FR-2** Game masters create, edit, search and delete games.
- **FR-3** A game has a title, description, category, player range, playing time range in minutes,
  minimum age, complexity and an optional cover image URL.
- **FR-4** Both are managed from the POS on web and mobile, each with its own permissions.

## Design decisions

- **D1: A game has exactly one category.** Each game then has one place in the customer catalog.
- **D2: Game categories are separate from product categories**, which decide the kitchen or bar
  station.
- **D3: The library is not linked to products or rentals.**
- **D4: A category that still has games cannot be deleted**, so no game is left without one.
- **D5: Category names are unique, ignoring case.** The API checks this rather than a database
  constraint, so the name of a deleted category can be used again.
- **D6: Complexity runs from 1.0 to 5.0 with one decimal.**
- **D7: The cover image is optional**, so a game can be entered before its picture is ready.
- **D8: The form and the API both check the rules.** Minimums are at least 1 player and 1 minute, a
  maximum is never below its minimum, and the minimum age can be 0.
- **D9: Categories and games have separate permission modules**, `game_category` and `game`.

## Phased plan

| Phase | Scope | Accepted when |
| --- | --- | --- |
| 1 | Game category API and permissions | categories can be managed through the API |
| 2 | Game category pages | categories can be managed in the POS |
| 3 | Game API | games can be managed, and a category in use cannot be deleted |
| 4 | Game pages | games can be managed in the POS |
| 5 | Documentation and e2e | the docs site describes the feature |

## Rollout Notes

- Run the migrations before deploying the API. Deploy workflows do not run them.
- Existing custom roles get no access until a super admin grants the new permissions.

## Out of Scope

- The customer-facing catalog and its public endpoints.
- Image upload, copies or stock per game, and links to rental products.
