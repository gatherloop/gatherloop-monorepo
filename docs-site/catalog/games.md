# Board Games

## What it does

The board game library is the cafe's list of every game on the shelf. For each game, a game master records what a table asks about before choosing one: how many people can play, how long it takes, the minimum age, and how complex it is.

Games are grouped into **game categories** that the cafe names itself, such as "Adu Strategi", "Adu Bohong", or "Adu Reflek & Kecepatan". Both are managed in the POS sidebar under **Board Games**.

## Why it matters

"We're five people, we have half an hour, and two of us never play board games. What do you suggest?" Answering that used to depend on which game master was on shift. With the library, anyone on the team can look up a game and give the same answer.

The library only describes games. Prices and check-in stay with [Board-game Rentals](/sales/rentals), so adding or editing a game here never changes what a customer pays.

## Screenshot

![Board Games screenshot](/screenshots/games.png)

## Key capabilities

- **The facts that matter at the table** — every game has a title, a category, minimum and maximum players, minimum and maximum playing time in minutes, and a minimum age. A description and a cover image URL are optional, and a game without a cover shows a dice icon.
- **Complexity from 1 to 5** — one decimal is allowed, so a light party game can be 1.2 and a long strategy game 3.8.
- **Mistakes are caught in the form** — for example, the maximum players can't be lower than the minimum. The message appears next to the field that needs fixing.
- **Search by title** — the list shows the newest games first, 10 per page.
- **Your own categories** — names are unique, ignoring upper and lower case, and the list shows how many games each category holds.
- **No game loses its category** — a category that still has games can't be deleted. Move its games to another category or delete them first.
- **Separate access** — **Games** and **Game Categories** are two modules on the [Roles](/operations/roles-and-users) page, each with View, Create, Update, and Delete. Roles other than Super Admin don't have them until a super admin turns them on.

### Example: a game master

| Module | Allow |
|---|---|
| Games | View, Create, Update, Delete |
| Game Categories | View, Create, Update, Delete |

For staff who only look games up, tick just **View** on Games.

## For engineers

- Screens: `libs/ui/src/presentation/views/screens/pos/{Game,GameCategory}{List,Create,Update}Screen.tsx`; components in `libs/ui/src/presentation/views/components/games/` and `gameCategories/`
- Entities and form rules: `libs/ui/src/domain/entities/Game.ts`, `GameCategory.ts`
- Backend: `apps/api/domain/game_service.go` and `game_category_service.go` check the same rules again; `game_category_usecase.go` refuses to delete a category in use
- API: `/games` and `/game-categories` in `libs/api-contract/src/api.yaml`
- End-to-end coverage: `apps/pos-web-e2e/src/games.spec.ts`
- Design: `docs/prd-board-game-library.md`
