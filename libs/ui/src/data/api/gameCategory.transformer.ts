// eslint-disable-next-line @nx/enforce-module-boundaries
import { GameCategory as ApiGameCategory } from '../../../../api-contract/src';
import { GameCategory, GameCategoryForm } from '../../domain';

export function toGameCategory(gameCategory: ApiGameCategory): GameCategory {
  return {
    id: gameCategory.id,
    createdAt: gameCategory.createdAt,
    name: gameCategory.name,
    gameCount: gameCategory.gameCount,
  };
}

export function toApiGameCategory(form: GameCategoryForm) {
  return {
    name: form.name,
  };
}
