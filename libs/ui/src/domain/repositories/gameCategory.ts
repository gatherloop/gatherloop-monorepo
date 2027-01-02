import { GameCategory, GameCategoryForm } from '../entities';

export interface GameCategoryRepository {
  fetchGameCategoryList: () => Promise<GameCategory[]>;

  fetchGameCategoryById: (gameCategoryId: number) => Promise<GameCategory>;

  deleteGameCategoryById: (gameCategoryId: number) => Promise<void>;

  createGameCategory: (formValues: GameCategoryForm) => Promise<void>;

  updateGameCategory: (
    formValues: GameCategoryForm,
    gameCategoryId: number
  ) => Promise<void>;
}
